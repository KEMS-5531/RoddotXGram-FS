import { failSupabase } from '../../../utils/db'
import { useSupabase } from '../../../utils/supabase'

interface PeerRow {
  id: number
  pseudo: string
  bio: string
  createdAt: string
}

interface MessageRow {
  id: number
  content: string
  created_at: string
  sender_id: number
}

interface DirectMessageRow {
  id: number
  content: string
  created_at: string
  sender_id: number
  recipient_id: number
}

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const isAdmin = user.role === 'admin'
  const supabase = useSupabase()
  const query = getQuery(event)
  const withRaw = typeof query.with === 'string' ? query.with.trim() : ''

  // Sudo : un administrateur peut lire n'importe quelle conversation entre deux membres.
  if (withRaw) {
    if (!isAdmin) throw apiError(403, 'Accès administrateur requis.')
    const firstId = parseId(getRouterParam(event, 'id'))
    const secondId = parseId(withRaw)
    if (firstId === secondId) throw apiError(400, 'Participants invalides.')

    const { data: participants, error: participantsError } = await supabase
      .from('users')
      .select('id, pseudo, bio, createdAt:created_at')
      .in('id', [firstId, secondId])
      .returns<PeerRow[]>()
    if (participantsError) failSupabase(participantsError, 'Impossible de charger les membres.')
    if ((participants ?? []).length < 2) {
      throw apiError(404, "Un des membres n'existe pas ou n'existe plus.")
    }

    const peer = participants!.find((row) => row.id === firstId)!
    const peer2 = participants!.find((row) => row.id === secondId)!
    const [peerAvatar, peer2Avatar] = await Promise.all([
      getUserAvatarUrl(peer.id),
      getUserAvatarUrl(peer2.id)
    ])

    const { data: messages, error: messagesError } = await supabase
      .from('direct_messages')
      .select('id, content, created_at, sender_id, recipient_id')
      .or(
        `and(sender_id.eq.${firstId},recipient_id.eq.${secondId}),and(sender_id.eq.${secondId},recipient_id.eq.${firstId})`
      )
      .order('id', { ascending: true })
      .limit(1000)
      .returns<DirectMessageRow[]>()
    if (messagesError) failSupabase(messagesError, 'Impossible de charger les messages.')

    return {
      peer: { ...peer, avatarUrl: peerAvatar },
      peer2: { ...peer2, avatarUrl: peer2Avatar },
      messages: (messages ?? []).map((row) => ({
        id: row.id,
        content: row.content,
        createdAt: row.created_at,
        senderId: row.sender_id,
        mine: row.sender_id === user.id,
        canDelete: true
      }))
    }
  }

  const peerId = parseId(getRouterParam(event, 'id'))

  if (peerId === user.id) {
    throw apiError(400, 'Vous ne pouvez pas ouvrir une conversation avec vous-même.')
  }

  const { data: peer, error: peerError } = await supabase
    .from('users')
    .select('id, pseudo, bio, createdAt:created_at')
    .eq('id', peerId)
    .maybeSingle<PeerRow>()

  if (peerError) failSupabase(peerError, 'Impossible de charger le membre.')
  if (!peer) {
    throw apiError(404, "Ce membre n'existe pas ou n'existe plus.")
  }
  const avatarUrl = await getUserAvatarUrl(peerId)

  const { data: messages, error: messagesError } = await supabase
    .from('direct_messages')
    .select('id, content, created_at, sender_id')
    .or(
      `and(sender_id.eq.${user.id},recipient_id.eq.${peerId}),and(sender_id.eq.${peerId},recipient_id.eq.${user.id})`
    )
    .order('id', { ascending: true })
    .limit(500)
    .returns<MessageRow[]>()

  if (messagesError) failSupabase(messagesError, 'Impossible de charger les messages.')

  // Marquer les messages envoyés par le pair comme lus
  const now = new Date().toISOString()
  const { error: readError } = await supabase
    .from('direct_messages')
    .update({ read_at: now })
    .eq('sender_id', peerId)
    .eq('recipient_id', user.id)
    .is('read_at', null)

  if (readError) failSupabase(readError, 'Impossible de marquer les messages comme lus.')

  return {
    peer: { ...peer, avatarUrl },
    messages: (messages ?? []).map((row) => ({
      id: row.id,
      content: row.content,
      createdAt: row.created_at,
      senderId: row.sender_id,
      mine: row.sender_id === user.id,
      canDelete: isAdmin || row.sender_id === user.id
    }))
  }
})
