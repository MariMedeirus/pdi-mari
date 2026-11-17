import { useMemo, useState, type FormEvent } from 'react'
import { formatDeadline } from '../dates'
import type { Course, CourseStatus } from '../types'
import { uid, usePlanner } from '../store'
import { DeleteButton } from './Icons'
import { EmptyState, Field, Modal } from './Modal'
import { ProgressBar } from './Progress'

const columns: { status: CourseStatus; title: string; hint: string }[] = [
  { status: 'em_andamento', title: 'Em andamento', hint: 'O que está na mesa agora.' },
  { status: 'futuro', title: 'Futuros', hint: 'Fila consciente, sem culpa.' },
  { status: 'realizado', title: 'Realizados', hint: 'Já virou repertório.' },
]

const emptyCourse = (): Course => ({
  id: uid('course'),
  title: '',
  platform: '',
  status: 'futuro',
  notes: '',
  url: '',
  deadline: '',
  totalLessons: 0,
  currentLesson: 0,
})

function courseProgress(course: Course) {
  const total = Math.max(0, course.totalLessons || 0)
  if (total <= 0) return 0
  const current = Math.min(Math.max(0, course.currentLesson || 0), total)
  return Math.round((current / total) * 100)
}

function clampLesson(current: number, total: number) {
  const t = Math.max(0, total)
  const c = Math.max(0, current)
  return t > 0 ? Math.min(c, t) : c
}

export function Courses() {
  const { state, dispatch } = usePlanner()
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState<Course>(emptyCourse())
  const [editing, setEditing] = useState(false)

  const grouped = useMemo(() => {
    return {
      realizado: state.courses.filter((c) => c.status === 'realizado'),
      em_andamento: state.courses.filter((c) => c.status === 'em_andamento'),
      futuro: state.courses.filter((c) => c.status === 'futuro'),
    }
  }, [state.courses])

  function save(event: FormEvent) {
    event.preventDefault()
    if (!draft.title.trim()) return
    const totalLessons = Math.max(0, Math.floor(Number(draft.totalLessons) || 0))
    const currentLesson = clampLesson(
      Math.floor(Number(draft.currentLesson) || 0),
      totalLessons,
    )
    dispatch({
      type: editing ? 'update-course' : 'add-course',
      course: {
        ...draft,
        title: draft.title.trim(),
        totalLessons,
        currentLesson,
      },
    })
    setOpen(false)
  }

  return (
    <div className="stack">
      <header className="section-head">
        <div>
          <p className="eyebrow">Formação</p>
          <h1>Cursos</h1>
        </div>
        <button
          type="button"
          className="btn"
          onClick={() => {
            setDraft(emptyCourse())
            setEditing(false)
            setOpen(true)
          }}
        >
          Adicionar curso
        </button>
      </header>

      <div className="kanban">
        {columns.map((column) => (
          <section key={column.status} className="kanban-col">
            <header>
              <h2>{column.title}</h2>
              <span>{grouped[column.status].length}</span>
            </header>
            <p className="hint">{column.hint}</p>
            {grouped[column.status].length === 0 ? (
              <EmptyState
                title="Nada por aqui"
                text="Adicione um curso ou mova um card mudando o status."
              />
            ) : (
              grouped[column.status].map((course) => {
                const total = course.totalLessons || 0
                const current = clampLesson(course.currentLesson || 0, total)
                const percent = courseProgress(course)
                return (
                  <article key={course.id} className="course-card">
                    <h3>{course.title}</h3>
                    <div className="goal-top">
                      <p className="muted">{course.platform || 'Plataforma livre'}</p>
                      {course.deadline && (
                        <time className="muted" dateTime={course.deadline}>
                          até {formatDeadline(course.deadline)}
                        </time>
                      )}
                    </div>
                    {course.notes && <p>{course.notes}</p>}
                    {course.url && (
                      <a href={course.url} target="_blank" rel="noreferrer">
                        Material
                      </a>
                    )}
                    {total > 0 ? (
                      <div className="item-progress">
                        <div className="item-progress-meta">
                          <label className="item-progress-label" htmlFor={`lesson-${course.id}`}>
                            Aula
                          </label>
                          <span className="item-progress-pct">{percent}%</span>
                        </div>
                        <div className="progress-readout">
                          <input
                            id={`lesson-${course.id}`}
                            className="progress-readout-input"
                            type="number"
                            inputMode="numeric"
                            min={0}
                            max={total}
                            value={current}
                            aria-label={`Aula atual de ${course.title}`}
                            onChange={(event) => {
                              const next = clampLesson(
                                Math.floor(Number(event.target.value) || 0),
                                total,
                              )
                              dispatch({
                                type: 'update-course',
                                course: { ...course, currentLesson: next },
                              })
                            }}
                          />
                          <span className="progress-readout-sep" aria-hidden="true">
                            /
                          </span>
                          <span className="progress-readout-total">{total}</span>
                        </div>
                        <ProgressBar value={percent} />
                      </div>
                    ) : (
                      <p className="hint item-progress-empty">
                        Defina o total de aulas em Editar para acompanhar o progresso.
                      </p>
                    )}
                    <div className="row-actions">
                      <label className="sr-only" htmlFor={`st-${course.id}`}>
                        Status
                      </label>
                      <select
                        id={`st-${course.id}`}
                        value={course.status}
                        onChange={(event) =>
                          dispatch({
                            type: 'update-course',
                            course: {
                              ...course,
                              status: event.target.value as CourseStatus,
                            },
                          })
                        }
                      >
                        <option value="em_andamento">Em andamento</option>
                        <option value="futuro">Futuro</option>
                        <option value="realizado">Realizado</option>
                      </select>
                      <button
                        type="button"
                        className="text-btn"
                        onClick={() => {
                          setDraft({
                            ...course,
                            totalLessons: course.totalLessons ?? 0,
                            currentLesson: course.currentLesson ?? 0,
                          })
                          setEditing(true)
                          setOpen(true)
                        }}
                      >
                        Editar
                      </button>
                      <DeleteButton
                        onClick={() => dispatch({ type: 'delete-course', id: course.id })}
                      />
                    </div>
                  </article>
                )
              })
            )}
          </section>
        ))}
      </div>

      <Modal
        open={open}
        title={editing ? 'Editar curso' : 'Novo curso'}
        onClose={() => setOpen(false)}
      >
        <form className="form" onSubmit={save}>
          <Field label="Nome">
            <input
              required
              value={draft.title}
              onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              placeholder="Ex.: Observabilidade na prática"
            />
          </Field>
          <Field label="Plataforma ou origem">
            <input
              value={draft.platform}
              onChange={(e) => setDraft({ ...draft, platform: e.target.value })}
              placeholder="Alura, YouTube, time, livro…"
            />
          </Field>
          <Field label="Status">
            <select
              value={draft.status}
              onChange={(e) =>
                setDraft({ ...draft, status: e.target.value as CourseStatus })
              }
            >
              <option value="em_andamento">Em andamento</option>
              <option value="futuro">Futuro</option>
              <option value="realizado">Realizado</option>
            </select>
          </Field>
          <div className="form-grid">
            <Field label="Total de aulas">
              <input
                className="input-count"
                type="number"
                inputMode="numeric"
                min={0}
                value={draft.totalLessons || 0}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    totalLessons: Math.max(0, Math.floor(Number(e.target.value) || 0)),
                  })
                }
                placeholder="Ex.: 24"
              />
            </Field>
            <Field label="Aula atual">
              <input
                className="input-count"
                type="number"
                inputMode="numeric"
                min={0}
                max={draft.totalLessons || undefined}
                value={draft.currentLesson || 0}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    currentLesson: Math.max(0, Math.floor(Number(e.target.value) || 0)),
                  })
                }
                placeholder="Ex.: 5"
              />
            </Field>
          </div>
          <Field label="Prazo (opcional)">
            <input
              type="date"
              value={draft.deadline ?? ''}
              onChange={(e) => setDraft({ ...draft, deadline: e.target.value })}
            />
          </Field>
          <Field label="Link (opcional)">
            <input
              value={draft.url}
              onChange={(e) => setDraft({ ...draft, url: e.target.value })}
              placeholder="https://"
            />
          </Field>
          <Field label="Notas">
            <textarea
              rows={4}
              value={draft.notes}
              onChange={(e) => setDraft({ ...draft, notes: e.target.value })}
              placeholder="Por que este curso entra no caminho para júnior?"
            />
          </Field>
          <div className="form-actions">
            <button type="button" className="btn ghost" onClick={() => setOpen(false)}>
              Cancelar
            </button>
            <button type="submit" className="btn">
              Salvar
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
