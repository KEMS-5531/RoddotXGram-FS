import { d as defineEventHandler, e as getQuery, g as getRouterParam } from '../../../../nitro/nitro.mjs';
import { r as requireUser, g as getUserAvatarUrl } from '../../../../_/auth.mjs';
import { u as useSupabase, a as apiError, p as parseId, f as failSupabase } from '../../../../_/supabase.mjs';
import 'unhead/server';
import '../../../../_/vue.mjs';
import 'unhead/legacy';
import 'unhead/plugins';
import 'node:http';
import 'node:https';
import 'node:events';
import 'node:buffer';
import 'node:fs';
import 'node:path';
import 'node:crypto';
import 'node:url';
import '../../../../_/emailVerification.mjs';
import '../../../../_/mail.mjs';
import '@supabase/supabase-js';

const _id__get = defineEventHandler(async (event) => {
  const user = await requireUser(event);
  const isAdmin = user.role === "admin";
  const supabase = useSupabase();
  const query = getQuery(event);
  const withRaw = typeof query.with === "string" ? query.with.trim() : "";
  if (withRaw) {
    if (!isAdmin) throw apiError(403, "Acc\xE8s administrateur requis.");
    const firstId = parseId(getRouterParam(event, "id"));
    const secondId = parseId(withRaw);
    if (firstId === secondId) throw apiError(400, "Participants invalides.");
    const { data: participants, error: participantsError } = await supabase.from("users").select("id, pseudo, bio, createdAt:created_at").in("id", [firstId, secondId]).returns();
    if (participantsError) failSupabase(participantsError, "Impossible de charger les membres.");
    if ((participants != null ? participants : []).length < 2) {
      throw apiError(404, "Un des membres n'existe pas ou n'existe plus.");
    }
    const peer2 = participants.find((row) => row.id === firstId);
    const peer22 = participants.find((row) => row.id === secondId);
    const [peerAvatar, peer2Avatar] = await Promise.all([
      getUserAvatarUrl(peer2.id),
      getUserAvatarUrl(peer22.id)
    ]);
    const { data: messages2, error: messagesError2 } = await supabase.from("direct_messages").select("id, content, created_at, sender_id, recipient_id").or(
      `and(sender_id.eq.${firstId},recipient_id.eq.${secondId}),and(sender_id.eq.${secondId},recipient_id.eq.${firstId})`
    ).order("id", { ascending: true }).limit(1e3).returns();
    if (messagesError2) failSupabase(messagesError2, "Impossible de charger les messages.");
    return {
      peer: { ...peer2, avatarUrl: peerAvatar },
      peer2: { ...peer22, avatarUrl: peer2Avatar },
      messages: (messages2 != null ? messages2 : []).map((row) => ({
        id: row.id,
        content: row.content,
        createdAt: row.created_at,
        senderId: row.sender_id,
        mine: row.sender_id === user.id,
        canDelete: true
      }))
    };
  }
  const peerId = parseId(getRouterParam(event, "id"));
  if (peerId === user.id) {
    throw apiError(400, "Vous ne pouvez pas ouvrir une conversation avec vous-m\xEAme.");
  }
  const { data: peer, error: peerError } = await supabase.from("users").select("id, pseudo, bio, createdAt:created_at").eq("id", peerId).maybeSingle();
  if (peerError) failSupabase(peerError, "Impossible de charger le membre.");
  if (!peer) {
    throw apiError(404, "Ce membre n'existe pas ou n'existe plus.");
  }
  const avatarUrl = await getUserAvatarUrl(peerId);
  const { data: messages, error: messagesError } = await supabase.from("direct_messages").select("id, content, created_at, sender_id").or(
    `and(sender_id.eq.${user.id},recipient_id.eq.${peerId}),and(sender_id.eq.${peerId},recipient_id.eq.${user.id})`
  ).order("id", { ascending: true }).limit(500).returns();
  if (messagesError) failSupabase(messagesError, "Impossible de charger les messages.");
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const { error: readError } = await supabase.from("direct_messages").update({ read_at: now }).eq("sender_id", peerId).eq("recipient_id", user.id).is("read_at", null);
  if (readError) failSupabase(readError, "Impossible de marquer les messages comme lus.");
  return {
    peer: { ...peer, avatarUrl },
    messages: (messages != null ? messages : []).map((row) => ({
      id: row.id,
      content: row.content,
      createdAt: row.created_at,
      senderId: row.sender_id,
      mine: row.sender_id === user.id,
      canDelete: isAdmin || row.sender_id === user.id
    }))
  };
});

export { _id__get as default };
//# sourceMappingURL=_id_.get.mjs.map
