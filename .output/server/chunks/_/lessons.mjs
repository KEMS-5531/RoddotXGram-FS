import { a as apiError, u as useSupabase, f as failSupabase, b as unwrap } from './supabase.mjs';
import { s as slugify } from './validation.mjs';

async function isAdminUser(userId) {
  const { data, error } = await useSupabase().from("users").select("role").eq("id", userId).maybeSingle();
  if (error) failSupabase(error, "Impossible de v\xE9rifier les droits du compte.");
  return (data == null ? void 0 : data.role) === "admin";
}
async function uniqueLessonSlug(title) {
  const root = slugify(title);
  const supabase = useSupabase();
  let candidate = root;
  let index = 2;
  for (; ; ) {
    const { data, error } = await supabase.from("lessons").select("id").eq("slug", candidate).maybeSingle();
    if (error) failSupabase(error, "Impossible de v\xE9rifier l\u2019adresse de la le\xE7on.");
    if (!data) return candidate;
    candidate = `${root}-${index}`;
    index += 1;
  }
}
const ITEM_KINDS = ["chapters", "roadmap", "docs", "videos", "archives"];
function pct(done, total) {
  return total > 0 ? Math.round(done / total * 100) : 0;
}
function mapLessonRow(row) {
  var _a;
  const total = row.chapterCount + row.roadmapCount;
  const done = row.chapterDone + row.roadmapDone;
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
    createdByPseudo: (_a = row.createdByPseudo) != null ? _a : null,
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
  };
}
async function loadLessonRows(userId, filter = {}) {
  var _a, _b, _c, _d, _e, _f, _g, _h, _i, _j, _k, _l;
  const supabase = useSupabase();
  const admin = await isAdminUser(userId);
  let query = supabase.from("lessons").select("id, slug, title, domain, level, tagline, description, duration, is_custom, created_by, created_at");
  if (filter.lessonId !== void 0) query = query.eq("id", filter.lessonId);
  if (filter.slug !== void 0) query = query.eq("slug", filter.slug);
  if (!admin) query = query.or(`is_custom.eq.false,created_by.eq.${userId}`);
  const { data: lessons, error } = await query.returns();
  if (error) failSupabase(error, "Impossible de charger les le\xE7ons.");
  if (!(lessons == null ? void 0 : lessons.length)) return [];
  const ids = lessons.map((lesson) => lesson.id);
  const ownerIds = [
    ...new Set(lessons.map((lesson) => lesson.created_by).filter((id) => id !== null))
  ];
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
    supabase.from("lesson_chapters").select("id, lesson_id, duration_min").in("lesson_id", ids),
    supabase.from("lesson_roadmap").select("id, lesson_id").in("lesson_id", ids),
    supabase.from("lesson_docs").select("lesson_id").in("lesson_id", ids),
    supabase.from("lesson_videos").select("lesson_id").in("lesson_id", ids),
    supabase.from("lesson_archives").select("lesson_id").in("lesson_id", ids),
    supabase.from("user_lessons").select("lesson_id").eq("user_id", userId).in("lesson_id", ids),
    supabase.from("user_chapter_progress").select("chapter_id").eq("user_id", userId),
    supabase.from("user_roadmap_progress").select("step_id").eq("user_id", userId),
    ownerIds.length ? supabase.from("users").select("id, pseudo").in("id", ownerIds) : Promise.resolve({ data: [], error: null })
  ]);
  const chapters = (_a = unwrap(chaptersRes, "Impossible de charger les chapitres.")) != null ? _a : [];
  const roadmap = (_b = unwrap(roadmapRes, "Impossible de charger les \xE9tapes.")) != null ? _b : [];
  const docs = (_c = unwrap(docsRes, "Impossible de charger les documents.")) != null ? _c : [];
  const videos = (_d = unwrap(videosRes, "Impossible de charger les vid\xE9os.")) != null ? _d : [];
  const archives = (_e = unwrap(archivesRes, "Impossible de charger les t\xE9l\xE9chargements.")) != null ? _e : [];
  const enrollments = (_f = unwrap(enrollRes, "Impossible de charger les inscriptions.")) != null ? _f : [];
  const chapterProgress = (_g = unwrap(chapterProgressRes, "Impossible de charger la progression.")) != null ? _g : [];
  const roadmapProgress = (_h = unwrap(roadmapProgressRes, "Impossible de charger la progression.")) != null ? _h : [];
  const owners = (_i = unwrap(ownersRes, "Impossible de charger les auteurs.")) != null ? _i : [];
  const enrolledIds = new Set(enrollments.map((item) => item.lesson_id));
  const doneChapterIds = new Set(chapterProgress.map((item) => item.chapter_id));
  const doneStepIds = new Set(roadmapProgress.map((item) => item.step_id));
  const pseudoById = new Map(owners.map((owner) => [owner.id, owner.pseudo]));
  const chapterStats = /* @__PURE__ */ new Map();
  for (const chapter of chapters) {
    const stats = (_j = chapterStats.get(chapter.lesson_id)) != null ? _j : { count: 0, done: 0, minutes: 0 };
    stats.count += 1;
    stats.minutes += (_k = chapter.duration_min) != null ? _k : 0;
    if (doneChapterIds.has(chapter.id)) {
      stats.done += 1;
    }
    chapterStats.set(chapter.lesson_id, stats);
  }
  const roadmapStats = /* @__PURE__ */ new Map();
  for (const step of roadmap) {
    const stats = (_l = roadmapStats.get(step.lesson_id)) != null ? _l : { count: 0, done: 0 };
    stats.count += 1;
    if (doneStepIds.has(step.id)) stats.done += 1;
    roadmapStats.set(step.lesson_id, stats);
  }
  const countByLesson = (rows2) => {
    var _a2;
    const map = /* @__PURE__ */ new Map();
    for (const row of rows2) map.set(row.lesson_id, ((_a2 = map.get(row.lesson_id)) != null ? _a2 : 0) + 1);
    return map;
  };
  const docCount = countByLesson(docs);
  const videoCount = countByLesson(videos);
  const archiveCount = countByLesson(archives);
  const rows = lessons.map((lesson) => {
    var _a2, _b2, _c2, _d2, _e2, _f2;
    const cStats = (_a2 = chapterStats.get(lesson.id)) != null ? _a2 : { count: 0, done: 0, minutes: 0 };
    const rStats = (_b2 = roadmapStats.get(lesson.id)) != null ? _b2 : { count: 0, done: 0 };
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
      createdByPseudo: lesson.created_by !== null ? (_c2 = pseudoById.get(lesson.created_by)) != null ? _c2 : null : null,
      createdAt: lesson.created_at,
      enrolled: enrolledIds.has(lesson.id),
      chapterCount: cStats.count,
      chapterDone: cStats.done,
      roadmapCount: rStats.count,
      roadmapDone: rStats.done,
      docCount: (_d2 = docCount.get(lesson.id)) != null ? _d2 : 0,
      videoCount: (_e2 = videoCount.get(lesson.id)) != null ? _e2 : 0,
      archiveCount: (_f2 = archiveCount.get(lesson.id)) != null ? _f2 : 0,
      estimatedMinutes: cStats.minutes
    };
  });
  rows.sort((a, b) => {
    if (a.isCustom !== b.isCustom) return a.isCustom ? 1 : -1;
    const domain = a.domain.localeCompare(b.domain, "fr", { sensitivity: "base" });
    if (domain !== 0) return domain;
    return a.title.localeCompare(b.title, "fr", { sensitivity: "base" });
  });
  return rows;
}
async function listLessons(userId) {
  const rows = await loadLessonRows(userId);
  return rows.map(mapLessonRow);
}
async function findLessonRow(userId, id) {
  const rows = await loadLessonRows(userId, { lessonId: id });
  return rows[0];
}
async function getLessonDetail(userId, id) {
  const row = await findLessonRow(userId, id);
  if (!row) return null;
  const supabase = useSupabase();
  const [
    chaptersRes,
    roadmapRes,
    docsRes,
    videosRes,
    archivesRes,
    chapterProgressRes,
    roadmapProgressRes
  ] = await Promise.all([
    supabase.from("lesson_chapters").select("id, position, title, summary, content, duration_min").eq("lesson_id", id).order("position", { ascending: true }).order("id", { ascending: true }),
    supabase.from("lesson_roadmap").select("id, position, title, description").eq("lesson_id", id).order("position", { ascending: true }).order("id", { ascending: true }),
    supabase.from("lesson_docs").select("id, position, title, description, content, url").eq("lesson_id", id).order("position", { ascending: true }).order("id", { ascending: true }),
    supabase.from("lesson_videos").select("id, position, title, description, url, duration").eq("lesson_id", id).order("position", { ascending: true }).order("id", { ascending: true }),
    supabase.from("lesson_archives").select("id, position, title, description, url, kind, size_label").eq("lesson_id", id).order("position", { ascending: true }).order("id", { ascending: true }),
    supabase.from("user_chapter_progress").select("chapter_id").eq("user_id", userId),
    supabase.from("user_roadmap_progress").select("step_id").eq("user_id", userId)
  ]);
  const chapters = unwrap(chaptersRes, "Impossible de charger les chapitres.");
  const roadmap = unwrap(roadmapRes, "Impossible de charger les \xE9tapes.");
  const docs = unwrap(docsRes, "Impossible de charger les documents.");
  const videos = unwrap(videosRes, "Impossible de charger les vid\xE9os.");
  const archives = unwrap(archivesRes, "Impossible de charger les t\xE9l\xE9chargements.");
  const chapterProgress = unwrap(chapterProgressRes, "Impossible de charger la progression.");
  const roadmapProgress = unwrap(roadmapProgressRes, "Impossible de charger la progression.");
  const doneChapters = new Set((chapterProgress != null ? chapterProgress : []).map((item) => item.chapter_id));
  const doneSteps = new Set((roadmapProgress != null ? roadmapProgress : []).map((item) => item.step_id));
  return {
    ...mapLessonRow(row),
    chapters: (chapters != null ? chapters : []).map((chapter) => ({
      id: chapter.id,
      position: chapter.position,
      title: chapter.title,
      summary: chapter.summary,
      content: chapter.content,
      durationMin: chapter.duration_min,
      done: doneChapters.has(chapter.id)
    })),
    roadmap: (roadmap != null ? roadmap : []).map((step) => ({
      id: step.id,
      position: step.position,
      title: step.title,
      description: step.description,
      done: doneSteps.has(step.id)
    })),
    docs: (docs != null ? docs : []).map((doc) => ({
      id: doc.id,
      position: doc.position,
      title: doc.title,
      description: doc.description,
      content: doc.content,
      url: doc.url
    })),
    videos: (videos != null ? videos : []).map((video) => ({
      id: video.id,
      position: video.position,
      title: video.title,
      description: video.description,
      url: video.url,
      duration: video.duration
    })),
    archives: (archives != null ? archives : []).map((archive) => ({
      id: archive.id,
      position: archive.position,
      title: archive.title,
      description: archive.description,
      url: archive.url,
      kind: archive.kind,
      sizeLabel: archive.size_label
    }))
  };
}
async function logActivity(userId, kind, label, lessonId = null) {
  const { error } = await useSupabase().from("activity").insert({
    user_id: userId,
    kind,
    label,
    lesson_id: lessonId,
    created_at: (/* @__PURE__ */ new Date()).toISOString()
  });
  if (error) console.error("[supabase]", error.code, error.message);
}
async function requireLesson(userId, lessonId) {
  const row = await findLessonRow(userId, lessonId);
  if (!row) throw apiError(404, "Le\xE7on introuvable.");
  return row;
}
async function requireOwner(row, userId) {
  if (await isAdminUser(userId)) return;
  if (!row.isCustom || row.createdBy !== userId) {
    throw apiError(403, "Seul le cr\xE9ateur de cette le\xE7on peut modifier son contenu.");
  }
}
async function requireContributor(row, userId) {
  if (await isAdminUser(userId)) return;
  if (row.isCustom && row.createdBy !== userId) {
    throw apiError(403, "Vous ne pouvez pas modifier cette le\xE7on.");
  }
}
async function nextPosition(supabase, table, lessonId) {
  var _a;
  const { data, error } = await supabase.from(table).select("position").eq("lesson_id", lessonId).order("position", { ascending: false }).limit(1).maybeSingle();
  if (error) failSupabase(error, "Impossible de calculer la position du contenu.");
  return ((_a = data == null ? void 0 : data.position) != null ? _a : -1) + 1;
}
async function resolveLessonId(userId, value) {
  const raw = String(value != null ? value : "");
  const id = Number(raw);
  if (Number.isInteger(id) && id > 0) return id;
  if (!/^[a-z0-9-]{2,120}$/.test(raw)) throw apiError(404, "Le\xE7on introuvable.");
  const rows = await loadLessonRows(userId, { slug: raw });
  if (!rows.length) throw apiError(404, "Le\xE7on introuvable.");
  return rows[0].id;
}

export { ITEM_KINDS as I, requireLesson as a, logActivity as b, requireOwner as c, requireContributor as d, getLessonDetail as g, isAdminUser as i, listLessons as l, nextPosition as n, resolveLessonId as r, uniqueLessonSlug as u };
//# sourceMappingURL=lessons.mjs.map
