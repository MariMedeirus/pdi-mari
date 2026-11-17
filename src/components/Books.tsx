import { useMemo, useState, type FormEvent } from 'react'
import { formatDeadline } from '../dates'
import type { Book, BookStatus } from '../types'
import { uid, usePlanner } from '../store'
import { DeleteButton } from './Icons'
import { EmptyState, Field, Modal } from './Modal'
import { ProgressBar } from './Progress'

const columns: { status: BookStatus; title: string; hint: string }[] = [
  { status: 'em_andamento', title: 'Em andamento', hint: 'O que está na mesa agora.' },
  { status: 'futuro', title: 'Futuros', hint: 'Fila consciente, sem culpa.' },
  { status: 'realizado', title: 'Lidos', hint: 'Já virou repertório.' },
]

const emptyBook = (): Book => ({
  id: uid('book'),
  title: '',
  platform: '',
  status: 'futuro',
  notes: '',
  url: '',
  deadline: '',
  totalPages: 0,
  currentPage: 0,
})

function bookProgress(book: Book) {
  const total = Math.max(0, book.totalPages || 0)
  if (total <= 0) return 0
  const current = Math.min(Math.max(0, book.currentPage || 0), total)
  return Math.round((current / total) * 100)
}

function clampPage(current: number, total: number) {
  const t = Math.max(0, total)
  const c = Math.max(0, current)
  return t > 0 ? Math.min(c, t) : c
}

export function Books() {
  const { state, dispatch } = usePlanner()
  const books = state.books ?? []
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState<Book>(emptyBook())
  const [editing, setEditing] = useState(false)

  const grouped = useMemo(() => {
    return {
      realizado: books.filter((b) => b.status === 'realizado'),
      em_andamento: books.filter((b) => b.status === 'em_andamento'),
      futuro: books.filter((b) => b.status === 'futuro'),
    }
  }, [books])

  function save(event: FormEvent) {
    event.preventDefault()
    if (!draft.title.trim()) return
    const totalPages = Math.max(0, Math.floor(Number(draft.totalPages) || 0))
    const currentPage = clampPage(
      Math.floor(Number(draft.currentPage) || 0),
      totalPages,
    )
    dispatch({
      type: editing ? 'update-book' : 'add-book',
      book: {
        ...draft,
        title: draft.title.trim(),
        totalPages,
        currentPage,
      },
    })
    setOpen(false)
  }

  return (
    <div className="stack">
      <header className="section-head">
        <div>
          <p className="eyebrow">Formação</p>
          <h1>Livros</h1>
        </div>
        <button
          type="button"
          className="btn"
          onClick={() => {
            setDraft(emptyBook())
            setEditing(false)
            setOpen(true)
          }}
        >
          Adicionar livro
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
                text="Adicione um livro ou mova um card mudando o status."
              />
            ) : (
              grouped[column.status].map((book) => {
                const total = book.totalPages || 0
                const current = clampPage(book.currentPage || 0, total)
                const percent = bookProgress(book)
                return (
                  <article key={book.id} className="course-card">
                    <h3>{book.title}</h3>
                    <div className="goal-top">
                      <p className="muted">{book.platform || 'Autor / origem livre'}</p>
                      {book.deadline && (
                        <time className="muted" dateTime={book.deadline}>
                          até {formatDeadline(book.deadline)}
                        </time>
                      )}
                    </div>
                    {book.notes && <p>{book.notes}</p>}
                    {book.url && (
                      <a href={book.url} target="_blank" rel="noreferrer">
                        Material
                      </a>
                    )}
                    {total > 0 ? (
                      <div className="item-progress">
                        <div className="item-progress-meta">
                          <label className="item-progress-label" htmlFor={`page-${book.id}`}>
                            Página
                          </label>
                          <span className="item-progress-pct">{percent}%</span>
                        </div>
                        <div className="progress-readout">
                          <input
                            id={`page-${book.id}`}
                            className="progress-readout-input"
                            type="number"
                            inputMode="numeric"
                            min={0}
                            max={total}
                            value={current}
                            aria-label={`Página atual de ${book.title}`}
                            onChange={(event) => {
                              const next = clampPage(
                                Math.floor(Number(event.target.value) || 0),
                                total,
                              )
                              dispatch({
                                type: 'update-book',
                                book: { ...book, currentPage: next },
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
                        Defina o total de páginas em Editar para acompanhar o progresso.
                      </p>
                    )}
                    <div className="row-actions">
                      <label className="sr-only" htmlFor={`book-st-${book.id}`}>
                        Status
                      </label>
                      <select
                        id={`book-st-${book.id}`}
                        value={book.status}
                        onChange={(event) =>
                          dispatch({
                            type: 'update-book',
                            book: {
                              ...book,
                              status: event.target.value as BookStatus,
                            },
                          })
                        }
                      >
                        <option value="em_andamento">Em andamento</option>
                        <option value="futuro">Futuro</option>
                        <option value="realizado">Lido</option>
                      </select>
                      <button
                        type="button"
                        className="text-btn"
                        onClick={() => {
                          setDraft({
                            ...book,
                            totalPages: book.totalPages ?? 0,
                            currentPage: book.currentPage ?? 0,
                          })
                          setEditing(true)
                          setOpen(true)
                        }}
                      >
                        Editar
                      </button>
                      <DeleteButton
                        label="este livro"
                        onClick={() => dispatch({ type: 'delete-book', id: book.id })}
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
        title={editing ? 'Editar livro' : 'Novo livro'}
        onClose={() => setOpen(false)}
      >
        <form className="form" onSubmit={save}>
          <Field label="Nome">
            <input
              required
              value={draft.title}
              onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              placeholder="Ex.: Designing Data-Intensive Applications"
            />
          </Field>
          <Field label="Autor ou origem">
            <input
              value={draft.platform}
              onChange={(e) => setDraft({ ...draft, platform: e.target.value })}
              placeholder="Autor, editora, indicação do time…"
            />
          </Field>
          <Field label="Status">
            <select
              value={draft.status}
              onChange={(e) =>
                setDraft({ ...draft, status: e.target.value as BookStatus })
              }
            >
              <option value="em_andamento">Em andamento</option>
              <option value="futuro">Futuro</option>
              <option value="realizado">Lido</option>
            </select>
          </Field>
          <div className="form-grid">
            <Field label="Total de páginas">
              <input
                className="input-count"
                type="number"
                inputMode="numeric"
                min={0}
                value={draft.totalPages || 0}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    totalPages: Math.max(0, Math.floor(Number(e.target.value) || 0)),
                  })
                }
                placeholder="Ex.: 320"
              />
            </Field>
            <Field label="Página atual">
              <input
                className="input-count"
                type="number"
                inputMode="numeric"
                min={0}
                max={draft.totalPages || undefined}
                value={draft.currentPage || 0}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    currentPage: Math.max(0, Math.floor(Number(e.target.value) || 0)),
                  })
                }
                placeholder="Ex.: 40"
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
              placeholder="Por que este livro entra no caminho para júnior?"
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
