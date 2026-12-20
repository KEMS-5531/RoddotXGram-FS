import type { SupabaseClient } from '@supabase/supabase-js'
import { failSupabase, unwrap } from './db'
import { apiError } from './http'
import { useSupabase } from './supabase'
import { slugify } from './validation'

export async function isAdminUser(userId: number): Promise<boolean> {
  const { data, error } = await useSupabase()
    .from('users')
    .select('role')
    .eq('id', userId)
    .maybeSingle<{ role: string }>()
  if (error) failSupabase(error, 'Impossible de vérifier les droits du compte.')
  return data?.role === 'admin'
}

export async function uniqueLessonSlug(title: string): Promise<string> {
  const root = slugify(title) || 'lecon'
  const supabase = useSupabase()
  let candidate = root
  let index = 2
  for (;;) {
    const { data, error } = await supabase.from('lessons').select('id').eq('slug', candidate).maybeSingle()
    if (error) failSupabase(error, 'Impossible de vérifier l’adresse de la leçon.')
    if (!data) return candidate
    candidate = `${root}-${index}`
    index += 1
  }
}

export interface LessonRow {
  id: number
  slug: string | null
  title: string
  domain: string
  level: string
  tagline: string
  description: string
  duration: string
  isCustom: boolean
  createdBy: number | null
  createdByPseudo: string | null
  createdAt: string
  enrolled: boolean
  chapterCount: number
  chapterDone: number
  roadmapCount: number
  roadmapDone: number
  docCount: number
  videoCount: number
  archiveCount: number
  estimatedMinutes: number
}

export interface LessonListItem {
  id: number
  slug: string | null
  title: string
  domain: string
  level: string
  tagline: string
  description: string
  duration: string
  isCustom: boolean
  createdBy: number | null
  createdByPseudo: string | null
  createdAt: string
  enrolled: boolean
  chapterCount: number
  chapterDone: number
  roadmapCount: number
  roadmapDone: number
  docCount: number
  videoCount: number
  archiveCount: number
  estimatedMinutes: number
  chapterProgress: number
  roadmapProgress: number
  progress: number
}

export interface LessonChapterDto {
  id: number
  position: number
  title: string
  summary: string
  content: string
  durationMin: number
  done: boolean
}

export interface LessonRoadmapDto {
  id: number
  position: number
  title: string
  description: string
  done: boolean
}

export interface LessonDocDto {
  id: number
  position: number
  title: string
  description: string
  content: string
  url: string
}

export interface LessonVideoDto {
  id: number
  position: number
  title: string
  description: string
  url: string
  duration: string
}

export interface LessonArchiveDto {
  id: number
  position: number
  title: string
  description: string
  url: string
  kind: string
  sizeLabel: string
}

export interface LessonDetail extends LessonListItem {
  chapters: LessonChapterDto[]
  roadmap: LessonRoadmapDto[]
  docs: LessonDocDto[]
  videos: LessonVideoDto[]
  archives: LessonArchiveDto[]
}

export const ITEM_KINDS = ['chapters', 'roadmap', 'docs', 'videos', 'archives'] as const
export type ItemKind = (typeof ITEM_KINDS)[number]

interface LessonRecord {
  id: number
  slug: string | null
  title: string
  domain: string
  level: string
  tagline: string
  description: string
  duration: string
  is_custom: boolean
  created_by: number | null
  created_at: string
}

interface ChapterMeta {
  id: number
  lesson_id: number
  duration_min: number
}

interface RoadmapMeta {
  id: number
  lesson_id: number
}

interface TableRow {
  id: number
  lesson_id: number
  position: number
  title: string
  description?: string
  content?: string
  url?: string
  duration?: string
  kind?: string
  size_label?: string
  summary?: string
  duration_min?: number
}

interface UserPseudo {
  id: number
  pseudo: string
}

function pct(done: number, total: number): number {
  return total > 0 ? Math.round((done / total) * 100) : 0
}

export function mapLessonRow(row: LessonRow): LessonListItem {
  const total = row.chapterCount + row.roadmapCount
  const done = row.chapterDone + row.roadmapDone
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    domain: row.domain,
    level: row.level,
    tagline: row.tagline,
    description: row.description,
    duration: row.duration,
    isCustom: row.isCustom,
    createdBy: row.createdBy,
    createdByPseudo: row.createdByPseudo ?? null,
    createdAt: row.createdAt,
    enrolled: row.enrolled,
    chapterCount: row.chapterCount,
    chapterDone: row.chapterDone,
    roadmapCount: row.roadmapCount,
    roadmapDone: row.roadmapDone,
    docCount: row.docCount,
    videoCount: row.videoCount,
    archiveCount: row.archiveCount,
    estimatedMinutes: row.estimatedMinutes,
    chapterProgress: pct(row.chapterDone, row.chapterCount),
    roadmapProgress: pct(row.roadmapDone, row.roadmapCount),
    progress: pct(done, total)
  }
}

async function loadLessonRows(
  userId: number,
  filter: { lessonId?: number; slug?: string } = {}
): Promise<LessonRow[]> {
  const supabase = useSupabase()
  const admin = await isAdminUser(userId)

  let query = supabase
    .from('lessons')
    .select('id, slug, title, domain, level, tagline, description, duration, is_custom, created_by, created_at')
  if (filter.lessonId !== undefined) query = query.eq('id', filter.lessonId)
  if (filter.slug !== undefined) query = query.eq('slug', filter.slug)
  if (!admin) query = query.or(`is_custom.eq.false,created_by.eq.${userId}`)

  const { data: lessons, error } = await query.returns<LessonRecord[]>()
  if (error) failSupabase(error, 'Impossible de charger les leçons.')
  if (!lessons?.length) return []

  const ids = lessons.map((lesson) => lesson.id)
  const ownerIds = [
    ...new Set(lessons.map((lesson) => lesson.created_by).filter((id): id is number => id !== null))
  ]

  const [
    chaptersRes,
    roadmapRes,
    docsRes,
    videosRes,
    archivesRes,
    enrollRes,
    chapterProgressRes,
    roadmapProgressRes,
    ownersRes
  ] = await Promise.all([
    supabase.from('lesson_chapters').select('id, lesson_id, duration_min').in('lesson_id', ids),
    supabase.from('lesson_roadmap').select('id, lesson_id').in('lesson_id', ids),
    supabase.from('lesson_docs').select('lesson_id').in('lesson_id', ids),
    supabase.from('lesson_videos').select('lesson_id').in('lesson_id', ids),
    supabase.from('lesson_archives').select('lesson_id').in('lesson_id', ids),
    supabase.from('user_lessons').select('lesson_id').eq('user_id', userId).in('lesson_id', ids),
    supabase.from('user_chapter_progress').select('chapter_id').eq('user_id', userId),
    supabase.from('user_roadmap_progress').select('step_id').eq('user_id', userId),
    ownerIds.length
      ? supabase.from('users').select('id, pseudo').in('id', ownerIds)
      : Promise.resolve({ data: [] as UserPseudo[], error: null })
  ])

  const chapters = unwrap(chaptersRes as { data: ChapterMeta[] | null; error: null }, 'Impossible de charger les chapitres.') ?? []
  const roadmap = unwrap(roadmapRes as { data: RoadmapMeta[] | null; error: null }, 'Impossible de charger les étapes.') ?? []
  const docs = unwrap(docsRes, 'Impossible de charger les documents.') ?? []
  const videos = unwrap(videosRes, 'Impossible de charger les vidéos.') ?? []
  const archives = unwrap(archivesRes, 'Impossible de charger les téléchargements.') ?? []
  const enrollments = unwrap(enrollRes, 'Impossible de charger les inscriptions.') ?? []
  const chapterProgress = unwrap(chapterProgressRes, 'Impossible de charger la progression.') ?? []
  const roadmapProgress = unwrap(roadmapProgressRes, 'Impossible de charger la progression.') ?? []
  const owners = unwrap(ownersRes, 'Impossible de charger les auteurs.') ?? []

  const enrolledIds = new Set(enrollments.map((item) => item.lesson_id))
  const doneChapterIds = new Set(chapterProgress.map((item) => item.chapter_id))
  const doneStepIds = new Set(roadmapProgress.map((item) => item.step_id))
  const pseudoById = new Map(owners.map((owner) => [owner.id, owner.pseudo]))

  const chapterStats = new Map<number, { count: number; done: number; minutes: number }>()
  for (const chapter of chapters) {
    const stats = chapterStats.get(chapter.lesson_id) ?? { count: 0, done: 0, minutes: 0 }
    stats.count += 1
    stats.minutes += chapter.duration_min ?? 0
    if (doneChapterIds.has(chapter.id)) {
      stats.done += 1
    }
    chapterStats.set(chapter.lesson_id, stats)
  }

  const roadmapStats = new Map<number, { count: number; done: number }>()
  for (const step of roadmap) {
    const stats = roadmapStats.get(step.lesson_id) ?? { count: 0, done: 0 }
    stats.count += 1
    if (doneStepIds.has(step.id)) stats.done += 1
    roadmapStats.set(step.lesson_id, stats)
  }

  const countByLesson = (rows: Array<{ lesson_id: number }>) => {
    const map = new Map<number, number>()
    for (const row of rows) map.set(row.lesson_id, (map.get(row.lesson_id) ?? 0) + 1)
    return map
  }
  const docCount = countByLesson(docs)
  const videoCount = countByLesson(videos)
  const archiveCount = countByLesson(archives)

  const rows = lessons.map((lesson): LessonRow => {
    const cStats = chapterStats.get(lesson.id) ?? { count: 0, done: 0, minutes: 0 }
    const rStats = roadmapStats.get(lesson.id) ?? { count: 0, done: 0 }
    return {
      id: lesson.id,
      slug: lesson.slug,
      title: lesson.title,
      domain: lesson.domain,
      level: lesson.level,
      tagline: lesson.tagline,
      description: lesson.description,
      duration: lesson.duration,
      isCustom: Boolean(lesson.is_custom),
      createdBy: lesson.created_by,
      createdByPseudo: lesson.created_by !== null ? (pseudoById.get(lesson.created_by) ?? null) : null,
      createdAt: lesson.created_at,
      enrolled: enrolledIds.has(lesson.id),
      chapterCount: cStats.count,
      chapterDone: cStats.done,
      roadmapCount: rStats.count,
      roadmapDone: rStats.done,
      docCount: docCount.get(lesson.id) ?? 0,
      videoCount: videoCount.get(lesson.id) ?? 0,
      archiveCount: archiveCount.get(lesson.id) ?? 0,
      estimatedMinutes: cStats.minutes
    }
  })

  rows.sort((a, b) => {
    if (a.isCustom !== b.isCustom) return a.isCustom ? 1 : -1
    const domain = a.domain.localeCompare(b.domain, 'fr', { sensitivity: 'base' })
    if (domain !== 0) return domain
    return a.title.localeCompare(b.title, 'fr', { sensitivity: 'base' })
  })
  return rows
}

export async function listLessons(userId: number): Promise<LessonListItem[]> {
  const rows = await loadLessonRows(userId)
  return rows.map(mapLessonRow)
}

async function findLessonRow(userId: number, id: number): Promise<LessonRow | undefined> {
  const rows = await loadLessonRows(userId, { lessonId: id })
  return rows[0]
}

export async function getLessonDetail(userId: number, id: number): Promise<LessonDetail | null> {
  const row = await findLessonRow(userId, id)
  if (!row) return null

  const supabase = useSupabase()
  const [
    chaptersRes,
    roadmapRes,
    docsRes,
    videosRes,
    archivesRes,
    chapterProgressRes,
    roadmapProgressRes
  ] = await Promise.all([
    supabase
      .from('lesson_chapters')
      .select('id, position, title, summary, content, duration_min')
      .eq('lesson_id', id)
      .order('position', { ascending: true })
      .order('id', { ascending: true }),
    supabase
      .from('lesson_roadmap')
      .select('id, position, title, description')
      .eq('lesson_id', id)
      .order('position', { ascending: true })
      .order('id', { ascending: true }),
    supabase
      .from('lesson_docs')
      .select('id, position, title, description, content, url')
      .eq('lesson_id', id)
      .order('position', { ascending: true })
      .order('id', { ascending: true }),
    supabase
      .from('lesson_videos')
      .select('id, position, title, description, url, duration')
      .eq('lesson_id', id)
      .order('position', { ascending: true })
      .order('id', { ascending: true }),
    supabase
      .from('lesson_archives')
      .select('id, position, title, description, url, kind, size_label')
      .eq('lesson_id', id)
      .order('position', { ascending: true })
      .order('id', { ascending: true }),
    supabase.from('user_chapter_progress').select('chapter_id').eq('user_id', userId),
    supabase.from('user_roadmap_progress').select('step_id').eq('user_id', userId)
  ])

  const chapters = unwrap(chaptersRes, 'Impossible de charger les chapitres.')
  const roadmap = unwrap(roadmapRes, 'Impossible de charger les étapes.')
  const docs = unwrap(docsRes, 'Impossible de charger les documents.')
  const videos = unwrap(videosRes, 'Impossible de charger les vidéos.')
  const archives = unwrap(archivesRes, 'Impossible de charger les téléchargements.')
  const chapterProgress = unwrap(chapterProgressRes, 'Impossible de charger la progression.')
  const roadmapProgress = unwrap(roadmapProgressRes, 'Impossible de charger la progression.')

  const doneChapters = new Set((chapterProgress ?? []).map((item) => item.chapter_id))
  const doneSteps = new Set((roadmapProgress ?? []).map((item) => item.step_id))

  return {
    ...mapLessonRow(row),
    chapters: (chapters ?? []).map((chapter) => ({
      id: chapter.id,
      position: chapter.position,
      title: chapter.title,
      summary: chapter.summary,
      content: chapter.content,
      durationMin: chapter.duration_min,
      done: doneChapters.has(chapter.id)
    })),
    roadmap: (roadmap ?? []).map((step) => ({
      id: step.id,
      position: step.position,
      title: step.title,
      description: step.description,
      done: doneSteps.has(step.id)
    })),
    docs: (docs ?? []).map((doc) => ({
      id: doc.id,
      position: doc.position,
      title: doc.title,
      description: doc.description,
      content: doc.content,
      url: doc.url
    })),
    videos: (videos ?? []).map((video) => ({
      id: video.id,
      position: video.position,
      title: video.title,
      description: video.description,
      url: video.url,
      duration: video.duration
    })),
    archives: (archives ?? []).map((archive) => ({
      id: archive.id,
      position: archive.position,
      title: archive.title,
      description: archive.description,
      url: archive.url,
      kind: archive.kind,
      sizeLabel: archive.size_label
    }))
  }
}

export async function logActivity(
  userId: number,
  kind: string,
  label: string,
  lessonId: number | null = null
) {
  const { error } = await useSupabase().from('activity').insert({
    user_id: userId,
    kind,
    label,
    lesson_id: lessonId,
    created_at: new Date().toISOString()
  })
  if (error) console.error('[supabase]', error.code, error.message)
}

export async function requireLesson(userId: number, lessonId: number): Promise<LessonRow> {
  const row = await findLessonRow(userId, lessonId)
  if (!row) throw apiError(404, 'Leçon introuvable.')
  return row
}

export async function requireOwner(row: LessonRow, userId: number) {
  if (await isAdminUser(userId)) return
  if (!row.isCustom || row.createdBy !== userId) {
    throw apiError(403, 'Seul le créateur de cette leçon peut modifier son contenu.')
  }
}

export async function requireContributor(row: LessonRow, userId: number) {
  if (await isAdminUser(userId)) return
  if (row.isCustom && row.createdBy !== userId) {
    throw apiError(403, 'Vous ne pouvez pas modifier cette leçon.')
  }
}

export async function nextPosition(
  supabase: SupabaseClient,
  table: string,
  lessonId: number
): Promise<number> {
  const { data, error } = await supabase
    .from(table)
    .select('position')
    .eq('lesson_id', lessonId)
    .order('position', { ascending: false })
    .limit(1)
    .maybeSingle<{ position: number }>()
  if (error) failSupabase(error, 'Impossible de calculer la position du contenu.')
  return (data?.position ?? -1) + 1
}

export function embeddableUrl(url: string): string | null {
  try {
    const parsed = new URL(url)
    if (parsed.hostname === 'youtu.be') {
      return `https://www.youtube.com/embed/${parsed.pathname.slice(1)}`
    }
    if (parsed.hostname.endsWith('youtube.com')) {
      const id = parsed.searchParams.get('v')
      if (id) return `https://www.youtube.com/embed/${id}`
    }
    if (parsed.hostname.endsWith('vimeo.com')) {
      const id = parsed.pathname.split('/').filter(Boolean)[0]
      if (id && /^\d+$/.test(id)) return `https://player.vimeo.com/video/${id}`
    }
  } catch {
    return null
  }
  return null
}

export async function resolveLessonId(userId: number, value: string | undefined): Promise<number> {
  const raw = String(value ?? '')
  const id = Number(raw)
  if (Number.isInteger(id) && id > 0) return id
  if (!/^[a-z0-9-]{2,120}$/.test(raw)) throw apiError(404, 'Leçon introuvable.')
  const rows = await loadLessonRows(userId, { slug: raw })
  if (!rows.length) throw apiError(404, 'Leçon introuvable.')
  return rows[0]!.id
}
