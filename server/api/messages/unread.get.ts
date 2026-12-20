import { failSupabase } from '../../utils/db'
import { useSupabase } from '../../utils/supabase'

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const supabase = useSupabase()
  const { count, error } = await supabase
    .from('direct_messages')
    .select('*', { count: 'exact', head: true })
    .eq('recipient_id', user.id)
    .is('read_at', null)
  if (error) failSupabase(error, 'Impossible de compter les messages non lus.')
  return { count: Number(count) }
})
