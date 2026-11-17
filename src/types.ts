export type SectionId =
  | 'inicio'
  | 'cursos'
  | 'livros'
  | 'skills-tec'
  | 'skills-beh'
  | 'metas'
  | 'topicos'
  | 'tarefas'
  | 'atividades'

export type CourseStatus = 'realizado' | 'em_andamento' | 'futuro'

export interface Course {
  id: string
  title: string
  platform: string
  status: CourseStatus
  notes: string
  url: string
  deadline: string
  /** Total de aulas do curso (0 = progresso não configurado). */
  totalLessons: number
  /** Aula atual (1-based ou 0 se ainda não começou). */
  currentLesson: number
}

export type BookStatus = CourseStatus

export interface Book {
  id: string
  title: string
  platform: string
  status: BookStatus
  notes: string
  url: string
  deadline: string
  /** Total de páginas do livro (0 = progresso não configurado). */
  totalPages: number
  /** Página atual. */
  currentPage: number
}

export type SkillCategory = 'tecnica' | 'comportamental'

export interface SkillCheck {
  id: string
  label: string
  detail: string
  done: boolean
  custom?: boolean
}

export interface SkillPillar {
  id: string
  name: string
  description: string
  category: SkillCategory
  color: string
  checks: SkillCheck[]
}

export type GoalHorizon = 'curto' | 'medio' | 'longo'
export type GoalStatus = 'nao_iniciada' | 'em_andamento' | 'concluida'

export interface Goal {
  id: string
  title: string
  description: string
  horizon: GoalHorizon
  status: GoalStatus
  deadline: string
}

export type TopicStatus = 'pendente' | 'pesquisado'

export interface Topic {
  id: string
  term: string
  context: string
  status: TopicStatus
  notes: string
  createdAt: string
  researchedAt: string
}

export type TaskStatus = 'a_fazer' | 'em_andamento' | 'feita'

export interface WorkTask {
  id: string
  title: string
  description: string
  status: TaskStatus
  date: string
  deadline: string
  skillIds: string[]
  notes: string
}

export interface PracticeActivity {
  id: string
  title: string
  context: string
  period: string
  description: string
  skillsNote: string
  skillIds: string[]
}

export interface PlannerState {
  courses: Course[]
  books: Book[]
  pillars: SkillPillar[]
  goals: Goal[]
  topics: Topic[]
  tasks: WorkTask[]
  activities: PracticeActivity[]
  removedCheckIds: string[]
}

export type PlannerAction =
  | { type: 'add-course'; course: Course }
  | { type: 'update-course'; course: Course }
  | { type: 'delete-course'; id: string }
  | { type: 'add-book'; book: Book }
  | { type: 'update-book'; book: Book }
  | { type: 'delete-book'; id: string }
  | { type: 'toggle-check'; pillarId: string; checkId: string }
  | { type: 'add-check'; pillarId: string; check: SkillCheck }
  | { type: 'delete-check'; pillarId: string; checkId: string }
  | { type: 'add-goal'; goal: Goal }
  | { type: 'update-goal'; goal: Goal }
  | { type: 'delete-goal'; id: string }
  | { type: 'add-topic'; topic: Topic }
  | { type: 'update-topic'; topic: Topic }
  | { type: 'delete-topic'; id: string }
  | { type: 'add-task'; task: WorkTask }
  | { type: 'update-task'; task: WorkTask }
  | { type: 'delete-task'; id: string }
  | { type: 'add-activity'; activity: PracticeActivity }
  | { type: 'update-activity'; activity: PracticeActivity }
  | { type: 'delete-activity'; id: string }
  | { type: 'replace-state'; state: PlannerState }
