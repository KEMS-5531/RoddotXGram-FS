export interface User {
  id: number
  pseudo: string
  email: string
  bio: string
  role: string
  emailVerified: boolean
  avatarUrl: string | null
  createdAt: string
}

export interface AvatarQuota {
  used: number
  remaining: number
  limit: number
  canChange: boolean
  nextChangeAt: string | null
  unlimited?: boolean
}

export interface PublicUser {
  id: number
  pseudo: string
  bio: string
  avatarUrl?: string | null
  createdAt: string
  studies?: string[]
  studyCount?: number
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

export interface LessonChapter {
  id: number
  position: number
  title: string
  summary: string
  content: string
  durationMin: number
  done: boolean
}

export interface LessonRoadmapStep {
  id: number
  position: number
  title: string
  description: string
  done: boolean
}

export interface LessonDoc {
  id: number
  position: number
  title: string
  description: string
  content: string
  url: string
}

export interface LessonVideo {
  id: number
  position: number
  title: string
  description: string
  url: string
  duration: string
}

export interface LessonArchive {
  id: number
  position: number
  title: string
  description: string
  url: string
  kind: string
  sizeLabel: string
}

export interface LessonDetail extends LessonListItem {
  chapters: LessonChapter[]
  roadmap: LessonRoadmapStep[]
  docs: LessonDoc[]
  videos: LessonVideo[]
  archives: LessonArchive[]
}

export interface DashboardLesson extends LessonListItem {
  nextChapter: { id: number; title: string; index: number; durationMin: number } | null
}

export interface DashboardActivity {
  id: number
  kind: string
  label: string
  lessonId: number | null
  createdAt: string
}

export interface DashboardData {
  stats: {
    lessonsEnrolled: number
    lessonsCompleted: number
    chapterDone: number
    chapterTotal: number
    roadmapDone: number
    roadmapTotal: number
    overallProgress: number
    minutesDone: number
    unreadMessages: number
    membersCount: number
    sectionsCount: number
  }
  lessons: DashboardLesson[]
  roadmapNext: {
    id: number
    title: string
    description: string
    lessonId: number
    lessonTitle: string
  }[]
  activity: DashboardActivity[]
  week: { key: string; label: string; count: number; isToday: boolean }[]
}

export interface Section {
  id: number
  name: string
  slug: string
  description: string
  category: string
  createdBy: number | null
  creatorPseudo: string | null
  creatorAvatarUrl?: string | null
  createdAt: string
  messageCount: number
  lastMessageAt: string | null
  isOwner?: boolean
  canModerate?: boolean
}

export interface CommunitySearchMessage {
  id: number
  content: string
  isHelp: boolean
  createdAt: string
  sectionId: number
  sectionName: string
  pseudo: string
}

export interface CommunityMessage {
  id: number
  sectionId?: number
  content: string
  isHelp: boolean
  createdAt: string
  userId: number | null
  pseudo: string
  avatarUrl?: string | null
  canDelete?: boolean
}

export interface DirectMessage {
  id: number
  content: string
  createdAt: string
  senderId: number
  mine: boolean
  canDelete?: boolean
}

export interface ConversationParticipant {
  id: number
  pseudo: string
  avatarUrl?: string | null
}

export interface Conversation {
  key?: string
  userId: number
  otherUserId?: number
  participants?: ConversationParticipant[]
  pseudo: string
  bio: string
  avatarUrl?: string | null
  lastMessage: string
  lastAt: string
  lastSenderId: number
  unreadCount: number
}

export interface Peer {
  id: number
  pseudo: string
  bio: string
  avatarUrl?: string | null
  createdAt: string
}
