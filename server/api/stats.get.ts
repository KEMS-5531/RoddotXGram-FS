import { failSupabase } from '../utils/db'
import { useSupabase } from '../utils/supabase'

export default defineEventHandler(async (event) => {
  const supabase = useSupabase()
  const count = async (table: string): Promise<number> => {
    const { count, error } = await supabase.from(table).select('*', { count: 'exact', head: true })
    if (error) failSupabase(error, `Impossible de compter ${table}.`)
    return count ?? 0
  }
  const [lessons, chapters, docs, videos, archives, members, sections] = await Promise.all([
    count('lessons'),
    count('lesson_chapters'),
    count('lesson_docs'),
    count('lesson_videos'),
    count('lesson_archives'),
    count('users'),
    count('sections')
  ])
  return {
    lessons,
    chapters,
    docs,
    videos,
    archives,
    members,
    sections
  }
})
