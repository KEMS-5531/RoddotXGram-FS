import { failSupabase } from '../../utils/db'
import { useSupabase } from '../../utils/supabase'

interface UserRow {
  id: number
  pseudo: string
  bio: string
  createdAt: string
}

interface StudyRow {
  user_id: number
  lessons: { title: string } | { title: string }[] | null
}

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const query = getQuery(event)
  const rawSearch = cleanText(query.search, 50)
  // Retire les caractères qui ont un sens spécial dans les filtres PostgREST.
  const search = rawSearch.replace(/[(),]/g, ' ').trim()
  const supabase = useSupabase()

  let usersQuery = supabase
    .from('users')
    .select('id, pseudo, bio, createdAt:created_at')
    .neq('id', user.id)
    .order('pseudo', { ascending: true })
    .limit(100)

  if (search) {
    usersQuery = usersQuery.or(`pseudo.ilike.%${search}%,bio.ilike.%${search}%`)
  }

  const { data: users, error: usersError } = await usersQuery.returns<UserRow[]>()
  if (usersError) failSupabase(usersError, 'Impossible de charger les membres.')

  // Récupérer toutes les études (user_lessons join lessons)
  const { data: studyRows, error: studyError } = await supabase
    .from('user_lessons')
    .select('user_id, lessons!inner(title)')
    .order('created_at', { ascending: true })
    .returns<StudyRow[]>()

  if (studyError) failSupabase(studyError, 'Impossible de charger les études.')

  const studiesByUser = new Map<number, string[]>()
  for (const row of studyRows ?? []) {
    const lesson = Array.isArray(row.lessons) ? row.lessons[0] : row.lessons
    const list = studiesByUser.get(row.user_id) ?? []
    list.push(lesson?.title ?? 'Leçon')
    studiesByUser.set(row.user_id, list)
  }

  const avatarByUser = await getUsersAvatarUrls((users ?? []).map((row) => row.id))

  return {
    users: (users ?? []).map((row) => {
      const titles = studiesByUser.get(row.id) ?? []
      return {
        ...row,
        avatarUrl: avatarByUser.get(row.id) ?? null,
        studies: titles.slice(0, 4),
        studyCount: titles.length
      }
    })
  }
})
