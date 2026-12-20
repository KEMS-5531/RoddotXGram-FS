interface ChapterRow {
  id: number
  lesson_id: number
  position: number
  title: string
  duration_min: number
}

interface RoadmapRow {
  id: number
  lesson_id: number
  position: number
  title: string
  description: string
}

interface ActivityRow {
  id: number
  kind: string
  label: string
  lesson_id: number | null
  created_at: string
}

interface ProgressRow {
  chapter_id?: number
  step_id?: number
}

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const supabase = useSupabase()
  const lessons = await listLessons(user.id)
  const enrolled = lessons.filter((lesson) => lesson.enrolled)
  const lessonById = new Map(lessons.map((lesson) => [lesson.id, lesson]))

  const chapterTotal = enrolled.reduce((sum, lesson) => sum + lesson.chapterCount, 0)
  const chapterDone = enrolled.reduce((sum, lesson) => sum + lesson.chapterDone, 0)
  const roadmapTotal = enrolled.reduce((sum, lesson) => sum + lesson.roadmapCount, 0)
  const roadmapDone = enrolled.reduce((sum, lesson) => sum + lesson.roadmapDone, 0)
  const totalItems = chapterTotal + roadmapTotal
  const doneItems = chapterDone + roadmapDone
  const overallProgress = totalItems ? Math.round((doneItems / totalItems) * 100) : 0
  const completedLessons = enrolled.filter(
    (lesson) => lesson.chapterCount + lesson.roadmapCount > 0 && lesson.progress === 100
  ).length

  const enrolledIds = enrolled.map((lesson) => lesson.id)
  const weekStart = new Date(Date.now() - 7 * 86400000).toISOString()

  const [
    chaptersRes,
    roadmapRes,
    chapterProgressRes,
    roadmapProgressRes,
    activityRes,
    weekRes,
    unreadRes,
    membersRes,
    sectionsRes
  ] = await Promise.all([
    enrolledIds.length
      ? supabase
          .from('lesson_chapters')
          .select('id, lesson_id, position, title, duration_min')
          .in('lesson_id', enrolledIds)
          .order('position', { ascending: true })
          .order('id', { ascending: true })
          .returns<ChapterRow[]>()
      : Promise.resolve({ data: [] as ChapterRow[], error: null }),
    enrolledIds.length
      ? supabase
          .from('lesson_roadmap')
          .select('id, lesson_id, position, title, description')
          .in('lesson_id', enrolledIds)
          .order('position', { ascending: true })
          .order('id', { ascending: true })
          .returns<RoadmapRow[]>()
      : Promise.resolve({ data: [] as RoadmapRow[], error: null }),
    supabase
      .from('user_chapter_progress')
      .select('chapter_id')
      .eq('user_id', user.id)
      .returns<ProgressRow[]>(),
    supabase
      .from('user_roadmap_progress')
      .select('step_id')
      .eq('user_id', user.id)
      .returns<ProgressRow[]>(),
    supabase
      .from('activity')
      .select('id, kind, label, lesson_id, created_at')
      .eq('user_id', user.id)
      .neq('kind', 'email_verification')
      .neq('kind', 'email_verified')
      .neq('kind', 'password_reset')
      .neq('kind', 'avatar_change')
      .order('created_at', { ascending: false })
      .order('id', { ascending: false })
      .limit(10)
      .returns<ActivityRow[]>(),
    supabase
      .from('activity')
      .select('created_at, kind')
      .eq('user_id', user.id)
      .gte('created_at', weekStart)
      .in('kind', ['chapter', 'roadmap'])
      .returns<Array<{ created_at: string; kind: string }>>(),
    supabase
      .from('direct_messages')
      .select('*', { count: 'exact', head: true })
      .eq('recipient_id', user.id)
      .is('read_at', null),
    supabase.from('users').select('*', { count: 'exact', head: true }),
    supabase.from('sections').select('*', { count: 'exact', head: true })
  ])

  const chapters = unwrap(chaptersRes, 'Impossible de charger les chapitres.')
  const roadmap = unwrap(roadmapRes, 'Impossible de charger les étapes.')
  const chapterProgress = unwrap(chapterProgressRes, 'Impossible de charger la progression.')
  const roadmapProgress = unwrap(roadmapProgressRes, 'Impossible de charger la progression.')
  const activityRows = unwrap(activityRes, 'Impossible de charger l’activité.')
  const weekActivities = unwrap(weekRes, 'Impossible de charger l’activité de la semaine.')

  if (unreadRes.error) failSupabase(unreadRes.error, 'Impossible de compter les messages non lus.')
  if (membersRes.error) failSupabase(membersRes.error, 'Impossible de compter les membres.')
  if (sectionsRes.error) failSupabase(sectionsRes.error, 'Impossible de compter les sections.')

  const doneChapterIds = new Set((chapterProgress ?? []).map((row) => row.chapter_id))
  const doneStepIds = new Set((roadmapProgress ?? []).map((row) => row.step_id))

  const chaptersByLesson = new Map<number, ChapterRow[]>()
  for (const chapter of chapters ?? []) {
    const list = chaptersByLesson.get(chapter.lesson_id) ?? []
    list.push(chapter)
    chaptersByLesson.set(chapter.lesson_id, list)
  }

  const roadmapNext = (roadmap ?? [])
    .filter((step) => !doneStepIds.has(step.id))
    .filter((step) => lessonById.has(step.lesson_id) && lessonById.get(step.lesson_id)!.enrolled)
    .sort((a, b) => {
      const lessonA = lessonById.get(a.lesson_id)!
      const lessonB = lessonById.get(b.lesson_id)!
      if (lessonA.isCustom !== lessonB.isCustom) return lessonA.isCustom ? 1 : -1
      if (lessonA.id !== lessonB.id) return lessonA.id - lessonB.id
      if (a.position !== b.position) return a.position - b.position
      return a.id - b.id
    })
    .slice(0, 5)
    .map((step) => ({
      id: step.id,
      title: step.title,
      description: step.description,
      lessonId: step.lesson_id,
      lessonTitle: lessonById.get(step.lesson_id)?.title ?? ''
    }))

  const activity = (activityRows ?? []).map((row) => ({
    id: row.id,
    kind: row.kind,
    label: row.label,
    lessonId: row.lesson_id,
    createdAt: row.created_at
  }))

  const dayKey = (date: Date) => {
    const y = date.getFullYear()
    const m = String(date.getMonth() + 1).padStart(2, '0')
    const d = String(date.getDate()).padStart(2, '0')
    return `${y}-${m}-${d}`
  }

  const days: { key: string; label: string; count: number; isToday: boolean }[] = []
  for (let offset = 6; offset >= 0; offset--) {
    const date = new Date()
    date.setHours(0, 0, 0, 0)
    date.setDate(date.getDate() - offset)
    days.push({
      key: dayKey(date),
      label: date.toLocaleDateString('fr-FR', { weekday: 'short' }).replace('.', ''),
      count: 0,
      isToday: offset === 0
    })
  }
  const byKey = new Map(days.map((day) => [day.key, day]))
  for (const item of weekActivities ?? []) {
    const entry = byKey.get(dayKey(new Date(item.created_at)))
    if (entry) entry.count += 1
  }

  const chapterIdsDone = (chapterProgress ?? [])
    .map((row) => row.chapter_id)
    .filter((id): id is number => typeof id === 'number')
  let minutesDone = 0
  if (chapterIdsDone.length) {
    const { data: doneChapters, error: doneChaptersError } = await supabase
      .from('lesson_chapters')
      .select('duration_min')
      .in('id', chapterIdsDone)
      .returns<Array<{ duration_min: number }>>()
    if (doneChaptersError) failSupabase(doneChaptersError, 'Impossible de calculer le temps de lecture.')
    minutesDone = (doneChapters ?? []).reduce((sum, chapter) => sum + (chapter.duration_min ?? 0), 0)
  }

  const inProgress = enrolled
    .map((lesson) => {
      const lessonChapters = chaptersByLesson.get(lesson.id) ?? []
      const next = lessonChapters.find((chapter) => !doneChapterIds.has(chapter.id))
      return {
        ...lesson,
        nextChapter: next
          ? {
              id: next.id,
              title: next.title,
              index: next.position + 1,
              durationMin: next.duration_min
            }
          : null
      }
    })
    .sort((a, b) => {
      const aDone = a.progress === 100 && a.chapterCount + a.roadmapCount > 0 ? 1 : 0
      const bDone = b.progress === 100 && b.chapterCount + b.roadmapCount > 0 ? 1 : 0
      if (aDone !== bDone) return aDone - bDone
      return b.progress - a.progress
    })

  return {
    stats: {
      lessonsEnrolled: enrolled.length,
      lessonsCompleted: completedLessons,
      chapterDone,
      chapterTotal,
      roadmapDone,
      roadmapTotal,
      overallProgress,
      minutesDone,
      unreadMessages: Number(unreadRes.count ?? 0),
      membersCount: Number(membersRes.count ?? 0),
      sectionsCount: Number(sectionsRes.count ?? 0)
    },
    lessons: inProgress,
    roadmapNext,
    activity,
    week: days
  }
})
