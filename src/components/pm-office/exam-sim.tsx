'use client'

// ============================================================
// СИМУЛЯТОР ЕКЗАМЕНУ — клієнтський компонент сторінки /ekzamen
// ------------------------------------------------------------
// Два режими:
//   «Білет»      — структура справжнього білету: частина А
//                  (6 тестових × 10), Б (сильна відповідь × 20),
//                  В (практичне завдання × 20) = 100 балів;
//                  таймер 25 хв у режимі «Екзамен», розбір — після
//                  здачі. Білет №N детермінований (exam-bank.ts),
//                  номер можна ввести або витягнути випадково.
//   «Швидкий прогін» — 10 випадкових тестових питань з усього
//                  банку, без таймера, розбір після кожної
//                  відповіді.
// Результат: бали, ECTS (орієнтовно), внесок у 50 екзаменаційних
// балів дисципліни, теми для повторення з посиланнями на
// /lektsii. Історія спроб — localStorage pm-office-exam-v1.
// Мова інтерфейсу — uk/en через ?lang (pm-i18n).
// ============================================================

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useBi, useL, useLang, useTitle } from '@/lib/pm-i18n'
import {
  buildTicket,
  disciplineContribution,
  ectsOf,
  MCQ_BANK,
  MCQ_POINTS,
  PRACT_POINTS,
  STRONG_POINTS,
  TICKET_COUNT,
  TICKET_MAX,
  type ExamQ,
  type ExamTicket,
  type PracTask,
  type StrongQ,
} from '@/lib/exam-bank'

// ---------------- ІСТОРІЯ СПРОБ ----------------

const EXAM_STORAGE_KEY = 'pm-office-exam-v1'
const EXAM_SECONDS = 25 * 60

interface Attempt {
  v: 1
  date: string // ISO
  mode: 'ticket' | 'quick'
  ticketNo: number | null
  score: number
  max: number
  pct: number
  weakLectures: number[]
}

function loadAttempts(): Attempt[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(EXAM_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    if (Array.isArray(parsed)) {
      return parsed.filter(
        (a): a is Attempt =>
          !!a &&
          typeof a === 'object' &&
          (a as Attempt).v === 1 &&
          typeof (a as Attempt).pct === 'number',
      )
    }
    return []
  } catch {
    return []
  }
}

function saveAttempts(list: Attempt[]): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(EXAM_STORAGE_KEY, JSON.stringify(list.slice(-30)))
  } catch {
    /* приватний режим */
  }
}

// ---------------- ТИПИ СТАНУ ----------------

type Mode = 'ticket' | 'quick'
type ExamKind = 'exam' | 'train' // білет: екзамен з таймером / тренування без
type Screen = 'intro' | 'run' | 'result'

/** Уніфіковане питання прогону */
interface QuizItem {
  kind: 'mcq' | 'strong' | 'pract'
  src: ExamQ | StrongQ | PracTask
}

const stemOf = (item: QuizItem) =>
  item.kind === 'strong' ? (item.src as StrongQ).question : item.kind === 'mcq' ? (item.src as ExamQ).text : (item.src as PracTask).intro

const optionsOf = (item: QuizItem) => (item.src as { options: { uk: string; en: string }[] }).options

/** індекс вірного варіанта (для pract — варіант з якістю best) */
const correctOf = (item: QuizItem) =>
  item.kind === 'pract'
    ? (item.src as PracTask).options.findIndex((o) => o.quality === 'best')
    : (item.src as { correct: number }).correct

const whyOf = (item: QuizItem) => (item.src as { why?: { uk: string; en: string } }).why

const fmtTime = (s: number): string => {
  const m = Math.floor(s / 60)
  const ss = s % 60
  return `${m}:${ss < 10 ? '0' : ''}${ss}`
}

/** Детерміноване перемішування варіантів відповідей (FNV-1a за id
 *  питання): у банку вірний варіант завжди перший, але на екрані
 *  порядок стабільний для кожного питання і не «палить» підказку. */
const orderFor = (seed: string, n: number): number[] => {
  let h = 0x811c9dc5
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i)
    h = Math.imul(h, 0x01000193) >>> 0
  }
  const idx = Array.from({ length: n }, (_, i) => i)
  for (let i = n - 1; i > 0; i--) {
    h = (Math.imul(h, 0x01000193) ^ (h >>> 7)) >>> 0
    const j = h % (i + 1)
    ;[idx[i], idx[j]] = [idx[j], idx[i]]
  }
  if (idx.every((v, i) => v === i) && n > 1) [idx[0], idx[1]] = [idx[1], idx[0]]
  return idx
}

export default function ExamSim() {
  const t = useL()
  const B = useBi()
  const lang = useLang()
  useTitle(
    'Симулятор екзамену — Проєктний офіс громади · проф. Орлова О.В.',
    'Exam Simulator — Community PM Office · Prof. Orlov O.V.',
  )

  const [screen, setScreen] = useState<Screen>('intro')
  const [mode, setMode] = useState<Mode>('ticket')
  const [kind, setKind] = useState<ExamKind>('exam')
  const [ticketNoInput, setTicketNoInput] = useState<string>('')
  const [attempts, setAttempts] = useState<Attempt[]>([])
  const hydrated = useRef(false)

  // стан прогону
  const [ticket, setTicket] = useState<ExamTicket | null>(null)
  const [quickQs, setQuickQs] = useState<{ textIdx: number }[]>([])
  const [qi, setQi] = useState(0) // індекс поточного питання
  const [answers, setAnswers] = useState<Record<number, number>>({}) // idx → вибраний варіант
  const [revealed, setRevealed] = useState<Record<number, boolean>>({}) // train: розкрито
  const [secondsLeft, setSecondsLeft] = useState(EXAM_SECONDS)
  const [finishedByTimer, setFinishedByTimer] = useState(false)

  useEffect(() => {
    queueMicrotask(() => {
      setAttempts(loadAttempts())
      hydrated.current = true
    })
  }, [])

  // таймер (тільки білет у режимі «Екзамен»)
  const running = screen === 'run' && mode === 'ticket' && kind === 'exam'
  useEffect(() => {
    if (!running) return
    const id = window.setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000)
    return () => window.clearInterval(id)
  }, [running])

  const qs = useMemo<QuizItem[]>(() => {
    if (mode === 'ticket' && ticket) {
      const list: QuizItem[] = []
      ticket.mcq.forEach((q) => list.push({ kind: 'mcq', src: q }))
      list.push({ kind: 'strong', src: ticket.strong })
      list.push({ kind: 'pract', src: ticket.pract })
      return list
    }
    if (mode === 'quick') {
      // випадкові 10 з усього MCQ банку (client-only — після кліка «Почати»)
      const shuffled = [...MCQ_BANK].sort(() => Math.random() - 0.5).slice(0, 10)
      return shuffled.map((q) => ({ kind: 'mcq' as const, src: q }))
    }
    return []
  }, [mode, ticket])

  const startedRef = useRef(false)

  const startTicket = () => {
    let n: number
    const input = Number(ticketNoInput)
    if (Number.isInteger(input) && input >= 1 && input <= TICKET_COUNT) {
      n = input
    } else {
      n = Math.floor(Math.random() * TICKET_COUNT) + 1
    }
    setTicket(buildTicket(n))
    setAnswers({})
    setRevealed({})
    setQi(0)
    setSecondsLeft(EXAM_SECONDS)
    setFinishedByTimer(false)
    setMode('ticket')
    startedRef.current = true
    setScreen('run')
    window.scrollTo({ top: 0 })
  }

  const startQuick = () => {
    setTicket(null)
    setAnswers({})
    setRevealed({})
    setQi(0)
    setMode('quick')
    startedRef.current = true
    setScreen('run')
    window.scrollTo({ top: 0 })
  }

  const finish = useCallback(
    (byTimer = false) => {
      if (!startedRef.current) return
      startedRef.current = false
      setFinishedByTimer(byTimer)
      // підрахунок
      let score = 0
      const weak = new Set<number>()
      qs.forEach((item, idx) => {
        const chosen = answers[idx]
        const lecture = (item.src as { lecture: number }).lecture
        if (mode === 'quick') {
          // швидкий прогін: 10 питань × 10 балів
          if (chosen !== undefined && chosen === correctOf(item)) score += 10
          else if (item.kind === 'mcq') weak.add(lecture)
          return
        }
        if (item.kind === 'mcq' || item.kind === 'strong') {
          const pts = item.kind === 'mcq' ? MCQ_POINTS : STRONG_POINTS
          if (chosen === correctOf(item)) score += pts
          else weak.add(lecture)
        } else {
          const p = item.src as PracTask
          const chosenQuality = chosen !== undefined ? p.options[chosen].quality : undefined
          if (chosenQuality === 'best') score += PRACT_POINTS
          else weak.add(lecture)
        }
      })
      const pct = Math.round((score / TICKET_MAX) * 100)
      const attempt: Attempt = {
        v: 1,
        date: new Date().toISOString(),
        mode,
        ticketNo: mode === 'ticket' && ticket ? ticket.no : null,
        score,
        max: TICKET_MAX,
        pct,
        weakLectures: [...weak].sort((a, b) => a - b),
      }
      const next = [...attempts, attempt]
      setAttempts(next)
      saveAttempts(next)
      setScreen('result')
      window.scrollTo({ top: 0 })
    },
    [answers, attempts, mode, qs, ticket],
  )

  useEffect(() => {
    if (running && secondsLeft === 0) finish(true)
  }, [running, secondsLeft, finish])

  const current = qs[qi]
  const answeredCount = Object.keys(answers).length

  const choose = (optIdx: number) => {
    setAnswers((prev) => ({ ...prev, [qi]: optIdx }))
    // у тренуванні одразу розкриваємо розбір
    if (mode === 'quick' || (mode === 'ticket' && kind === 'train')) {
      setRevealed((prev) => ({ ...prev, [qi]: true }))
    }
  }

  const nextQ = () => {
    if (qi + 1 >= qs.length) {
      finish(false)
      return
    }
    setQi(qi + 1)
    window.scrollTo({ top: 0 })
  }

  const prevQ = () => {
    if (qi > 0) setQi(qi - 1)
  }

  // ---------------- ЕКРАН: ІНТРО ----------------
  if (screen === 'intro') {
    const best = attempts.length > 0 ? Math.max(...attempts.map((a) => a.pct)) : null
    return (
      <div className="space-y-6">
        <section className="overflow-hidden rounded-2xl bg-white ring-1 ring-stone-200">
          <div className="bg-gradient-to-br from-[#15857A] to-[#0E6B62] p-5 text-white sm:p-6">
            <div className="text-[11px] font-bold uppercase tracking-widest text-white/70">
              {t('Екзаменаційна частина дисципліни · 50 з 100 балів', 'The exam part of the course · 50 of 100 points')}
            </div>
            <h2 className="mt-1 text-xl font-bold sm:text-2xl">
              🎓 {t('Симулятор екзамену', 'Exam Simulator')}
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/85">
              {t(
                'Тренування за структурою білету: частина А — шість тестових питань (10 балів кожне), частина Б — питання сильної відповіді (20), частина В — практичне завдання (20). Разом 100 балів; у шкалу дисципліни білет дає половину суми (0–50). Бали дисципліни: 30 семінари + 10 контрольні + 10 індивідуальні + 50 екзамен.',
                'A rehearsal in the ticket structure: part A — six test questions (10 points each), part B — the strong-answer question (20), part C — a practical task (20). The ticket totals 100 points and contributes half of it (0–50) to the course scale. Course points: 30 seminars + 10 tests + 10 assignments + 50 exam.',
              )}
            </p>
          </div>
        </section>

        {/* Білет */}
        <section className="rounded-2xl bg-white p-5 ring-1 ring-stone-200 sm:p-6" aria-labelledby="tk-h">
          <h3 id="tk-h" className="text-base font-bold text-stone-800">
            📄 {t('Білет (25 хвилин)', 'A ticket (25 minutes)')}
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-stone-600">
            {t(
              'Витягніть білет — структура відповідає екзамену: тест, сильна відповідь, практика. Режим «Екзамен» — таймер 25 хвилин і розбір після здачі; режим «Тренування» — без таймера, розбір одразу після кожної відповіді.',
              'Draw a ticket — the structure mirrors the exam: tests, a strong answer, practice. “Exam” mode has a 25-minute timer with the review after submission; “Practice” mode has no timer and explains each answer immediately.',
            )}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <label className="text-sm font-semibold text-stone-700" htmlFor="tno">
              {t('Номер білету (1–24):', 'Ticket number (1–24):')}
            </label>
            <input
              id="tno"
              inputMode="numeric"
              value={ticketNoInput}
              onChange={(e) => setTicketNoInput(e.target.value.replace(/[^0-9]/g, ''))}
              placeholder={t('випадковий', 'random')}
              className="w-28 rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm font-semibold text-stone-800 outline-none focus:border-[#15857A] focus:ring-2 focus:ring-[#15857A]/20"
            />
            <button
              onClick={startTicket}
              className="rounded-xl bg-[#15857A] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#0E6B62]"
            >
              🎲 {t('Витягнути білет', 'Draw a ticket')}
            </button>
          </div>
          <div className="mt-3 flex flex-wrap gap-2 text-xs text-stone-500">
            <label className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="radio"
                name="kind"
                checked={kind === 'exam'}
                onChange={() => setKind('exam')}
                className="accent-[#15857A]"
              />
              ⏱ {t('Екзамен — таймер 25 хв', 'Exam — 25-minute timer')}
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2">
              <input
                type="radio"
                name="kind"
                checked={kind === 'train'}
                onChange={() => setKind('train')}
                className="accent-[#15857A]"
              />
              🧘 {t('Тренування — без таймера, з розбором', 'Practice — no timer, with explanations')}
            </label>
          </div>
        </section>

        {/* Швидкий прогін */}
        <section className="rounded-2xl bg-white p-5 ring-1 ring-stone-200 sm:p-6" aria-labelledby="qs-h">
          <h3 id="qs-h" className="text-base font-bold text-stone-800">
            ⚡ {t('Швидкий прогін (10 питань)', 'Quick run (10 questions)')}
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-stone-600">
            {t(
              'Десять випадкових тестових питань з усіх тем курсу — без таймера, з розбором після кожної відповіді. Найшвидший спосіб побачити, які теми «просіли», перед реальним білетом.',
              'Ten random test questions across all course topics — no timer, an explanation after each answer. The fastest way to spot weak topics before the real ticket.',
            )}
          </p>
          <button
            onClick={startQuick}
            className="mt-4 rounded-xl bg-stone-800 px-6 py-3 text-sm font-bold text-white transition hover:bg-stone-900"
          >
            ⚡ {t('Почати прогін', 'Start the run')}
          </button>
        </section>

        {/* Історія */}
        {attempts.length > 0 && (
          <section className="rounded-2xl bg-white p-5 ring-1 ring-stone-200 sm:p-6" aria-labelledby="hist-h">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 id="hist-h" className="text-base font-bold text-stone-800">
                📊 {t('Ваші спроби', 'Your attempts')}
              </h3>
              <span className="text-xs text-stone-500">
                {t(`найкращий результат: ${best}%`, `best result: ${best}%`)}
              </span>
            </div>
            <ul className="mt-3 divide-y divide-stone-100">
              {[...attempts].reverse().slice(0, 8).map((a, i) => (
                <li key={i} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
                  <span className="text-stone-600">
                    {a.mode === 'ticket'
                      ? `📄 ${t('білет', 'ticket')} №${a.ticketNo}`
                      : `⚡ ${t('прогін', 'run')}`}
                    <span className="ml-2 text-xs text-stone-400">
                      {new Date(a.date).toLocaleString(lang === 'uk' ? 'uk-UA' : 'en-GB', { dateStyle: 'short', timeStyle: 'short' })}
                    </span>
                  </span>
                  <span className="flex items-center gap-2">
                    <span className={`font-bold ${a.pct >= 60 ? 'text-[#15857A]' : 'text-orange-600'}`}>{a.pct}%</span>
                    <span className="rounded-md bg-stone-100 px-2 py-0.5 text-xs font-semibold text-stone-600">
                      {ectsOf(a.pct).grade}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <p className="px-1 text-xs leading-relaxed text-stone-500">
          {t(
            'Прогрес симулятора зберігається локально у вашому браузері й не пов’язаний з кар’єрою тренажера. Шкала ECTS — орієнтовна: уточнюйте перерахунок у викладача.',
            'Simulator progress is stored locally in your browser and is independent of the career progress. The ECTS scale is indicative — confirm the conversion with your lecturer.',
          )}
        </p>
      </div>
    )
  }

  // ---------------- ЕКРАН: ПРОГІН ----------------
  if (screen === 'run' && current) {
    const chosen = answers[qi]
    const isRevealed = revealed[qi] === true
    const qLabel =
      current.kind === 'mcq'
        ? t('Частина А · Тест', 'Part A · Test')
        : current.kind === 'strong'
          ? t('Частина Б · Сильна відповідь', 'Part B · Strong answer')
          : t('Частина В · Практичне завдання', 'Part C · Practical task')
    const stem = stemOf(current)
    const options = optionsOf(current)
    const correct = correctOf(current)
    const order = orderFor((current.src as { id: string }).id, options.length)

    return (
      <div className="space-y-4">
        {/* шапка прогону */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-4 ring-1 ring-stone-200">
          <div className="flex items-center gap-3 text-sm">
            <span className="rounded-lg bg-[#15857A]/10 px-2.5 py-1 font-bold text-[#15857A]">
              {mode === 'ticket' ? `📄 ${t('білет', 'ticket')} №${ticket?.no}` : `⚡ ${t('прогін', 'run')}`}
            </span>
            <span className="text-stone-500">
              {t(`питання ${qi + 1} з ${qs.length}`, `question ${qi + 1} of ${qs.length}`)}
            </span>
          </div>
          <div className="flex items-center gap-3">
            {running && (
              <span
                className={`rounded-lg px-2.5 py-1 font-mono text-sm font-bold ${
                  secondsLeft < 300 ? 'bg-orange-100 text-orange-700' : 'bg-stone-100 text-stone-600'
                }`}
                aria-live="off"
              >
                ⏱ {fmtTime(secondsLeft)}
              </span>
            )}
            <span className="text-xs text-stone-400">
              {t(`відповідей: ${answeredCount}/${qs.length}`, `answered: ${answeredCount}/${qs.length}`)}
            </span>
          </div>
        </div>

        {/* прогрес-бар */}
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-stone-200">
          <div
            className="h-full rounded-full bg-[#15857A] transition-all duration-300"
            style={{ width: `${((qi + 1) / qs.length) * 100}%` }}
          />
        </div>

        {/* питання */}
        <section className="rounded-2xl bg-white p-5 ring-1 ring-stone-200 sm:p-6">
          <div className="text-[11px] font-bold uppercase tracking-wider text-stone-400">{qLabel}</div>
          <h3 className="mt-1.5 text-base font-bold leading-relaxed text-stone-800 sm:text-lg">
            {stem ? B(stem) : ''}
          </h3>
          <ul className="mt-4 space-y-2">
            {order.map((origIdx, pos) => {
              const o = options[origIdx]
              const isChosen = chosen === origIdx
              const isCorrect = origIdx === correct
              const showRight = isRevealed && isCorrect
              const showWrong = isRevealed && isChosen && !isCorrect
              return (
                <li key={origIdx}>
                  <button
                    onClick={() => choose(origIdx)}
                    disabled={isRevealed}
                    className={`w-full rounded-xl px-4 py-3 text-left text-sm leading-relaxed ring-1 transition ${
                      showRight
                        ? 'bg-green-50 ring-green-500'
                        : showWrong
                          ? 'bg-orange-50 ring-orange-400'
                          : isChosen
                            ? 'bg-[#15857A]/10 ring-[#15857A]'
                            : 'bg-[#F4F1E9]/60 ring-stone-200 hover:ring-[#15857A]/40'
                    } ${isRevealed ? 'cursor-default' : 'cursor-pointer'}`}
                  >
                    <span className="mr-2 font-bold text-stone-400">{pos + 1}.</span>
                    <span className={showRight ? 'font-semibold text-stone-800' : 'text-stone-700'}>{B(o)}</span>
                    {showRight && <span className="ml-2 font-bold text-green-700">✓</span>}
                    {showWrong && <span className="ml-2 font-bold text-orange-600">✗</span>}
                  </button>
                </li>
              )
            })}
          </ul>

          {/* розбір у тренуванні/прогоні */}
          {isRevealed && current.kind !== 'pract' && (
            <div className="mt-4 rounded-xl bg-stone-50 p-4 text-sm leading-relaxed text-stone-600 ring-1 ring-stone-200">
              {chosen !== undefined && chosen !== correct && (
                <div className="mb-1 font-bold text-orange-600">
                  {t('Правильна відповідь — інша.', 'The correct answer is different.')}
                </div>
              )}
              {chosen === correct && (
                <div className="mb-1 font-bold text-green-700">{t('Правильно!', 'Correct!')}</div>
              )}
              <p>{B(whyOf(current) ?? { uk: '', en: '' })}</p>
            </div>
          )}
          {isRevealed && current.kind === 'pract' && chosen !== undefined && (
            <div
              className={`mt-4 rounded-xl p-4 text-sm leading-relaxed ring-1 ${
                (current.src as PracTask).options[chosen].quality === 'best'
                  ? 'bg-green-50 text-green-900 ring-green-300'
                  : (current.src as PracTask).options[chosen].quality === 'ok'
                    ? 'bg-orange-50 text-orange-900 ring-orange-300'
                    : 'bg-red-50 text-red-900 ring-red-300'
              }`}
            >
              <div className="mb-1 font-bold">
                {(current.src as PracTask).options[chosen].quality === 'best'
                  ? t('Рішення максимальної якості!', 'A maximum-quality decision!')
                  : (current.src as PracTask).options[chosen].quality === 'ok'
                    ? t('Робоче, але не оптимальне рішення.', 'A workable, but not optimal decision.')
                    : t('Слабке рішення — подивіться, як треба.', 'A weak decision — see how it should be done.')}
              </div>
              <p>{B((current.src as PracTask).options[chosen].outcome)}</p>
            </div>
          )}

          {/* навігація */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <button
              onClick={prevQ}
              disabled={qi === 0}
              className="rounded-xl bg-stone-100 px-4 py-2 text-sm font-semibold text-stone-600 transition enabled:hover:bg-stone-200 disabled:opacity-40"
            >
              ← {t('Назад', 'Back')}
            </button>
            {revealed[qi] || chosen !== undefined ? (
              <button
                onClick={nextQ}
                className="rounded-xl bg-[#15857A] px-6 py-2.5 text-sm font-bold text-white transition hover:bg-[#0E6B62]"
              >
                {qi + 1 >= qs.length ? `🏁 ${t('Завершити і побачити результат', 'Finish and see the result')}` : `${t('Далі', 'Next')} →`}
              </button>
            ) : (
              <span className="text-xs text-stone-400">{t('Оберіть варіант відповіді', 'Choose an answer')}</span>
            )}
          </div>
        </section>

        {/* дострокова здача */}
        {mode === 'ticket' && kind === 'exam' && (
          <button
            onClick={() => finish(false)}
            className="w-full rounded-2xl border border-stone-300 bg-white px-4 py-3 text-sm font-semibold text-stone-600 transition hover:border-stone-400 hover:text-stone-800"
          >
            {t('Здати білет зараз', 'Submit the ticket now')}
          </button>
        )}
      </div>
    )
  }

  // ---------------- ЕКРАН: РЕЗУЛЬТАТ ----------------
  if (screen === 'result') {
    const last = attempts[attempts.length - 1]
    const pct = last.pct
    const ects = ectsOf(pct)
    const contrib = disciplineContribution(pct)
    const weak = [...new Set(last.weakLectures)].sort((a, b) => a - b)
    return (
      <div className="space-y-5">
        <section className="overflow-hidden rounded-2xl bg-white ring-1 ring-stone-200">
          <div className="bg-gradient-to-br from-[#15857A] to-[#0E6B62] p-5 text-white sm:p-6">
            <div className="text-[11px] font-bold uppercase tracking-widest text-white/70">
              {finishedByTimer
                ? t('Час вийшов — білет здано автоматично', 'Time is up — the ticket was submitted automatically')
                : mode === 'ticket'
                  ? t('Білет здано', 'The ticket was submitted')
                  : t('Прогін завершено', 'The run is finished')}
            </div>
            <div className="mt-2 flex flex-wrap items-end gap-x-6 gap-y-2">
              <div>
                <div className="text-4xl font-bold">{pct}%</div>
                <div className="text-xs text-white/70">
                  {last.score} / {TICKET_MAX} {t('балів', 'points')}
                </div>
              </div>
              <div>
                <div className="text-2xl font-bold">{ects.grade}</div>
                <div className="text-xs text-white/70">ECTS · {lang === 'uk' ? ects.labelUk : ects.labelEn}</div>
              </div>
              <div>
                <div className="text-2xl font-bold">{contrib}</div>
                <div className="text-xs text-white/70">
                  {t('з 50 екзаменаційних балів', 'of 50 exam points')}
                </div>
              </div>
            </div>
          </div>
          <div className="p-5 sm:p-6">
            <h3 className="text-base font-bold text-stone-800">
              {pct >= 75
                ? `🎉 ${t('Рівень білету досягнуто', 'Ticket level reached')}`
                : pct >= 60
                  ? `📖 ${t('База є — доопрацюйте слабкі теми', 'The base is there — work on the weak topics')}`
                  : `🔁 ${t('Потрібне повторення курсу', 'Course revision is needed')}`}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-stone-600">
              {t(
                'Кожна помилка — це тема курсу, яку варто повторити перед реальним екзаменом. Посилання ведуть на відповідні лекції.',
                'Each mistake points to a course topic worth revising before the real exam. The links lead to the relevant lectures.',
              )}
            </p>
            {weak.length > 0 && (
              <div className="mt-4">
                <div className="text-xs font-bold uppercase tracking-wider text-stone-400">
                  {t('Теми для повторення', 'Topics to revise')}
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {weak.map((n) => (
                    <a
                      key={n}
                      href={`/lektsii/${n}?lang=${lang}`}
                      className="rounded-xl bg-orange-50 px-3 py-2 text-xs font-semibold text-orange-800 ring-1 ring-orange-200 transition hover:bg-orange-100"
                    >
                      📖 {t(`Лекція ${n}`, `Lecture ${n}`)}
                    </a>
                  ))}
                </div>
              </div>
            )}
            {weak.length === 0 && (
              <p className="mt-3 rounded-xl bg-green-50 px-4 py-3 text-sm font-semibold text-green-800 ring-1 ring-green-200">
                ✅ {t('Жодної помилки — ви готові до білету!', 'No mistakes — you are ready for the ticket!')}
              </p>
            )}
          </div>
        </section>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => {
              setScreen('intro')
              window.scrollTo({ top: 0 })
            }}
            className="rounded-xl bg-[#15857A] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#0E6B62]"
          >
            🎲 {t('Ще один білет', 'One more ticket')}
          </button>
          <a
            href={`/lektsii?lang=${lang}`}
            className="rounded-xl bg-stone-100 px-6 py-3 text-sm font-bold text-stone-700 transition hover:bg-stone-200"
          >
            📚 {t('До лекцій курсу', 'To the course lectures')}
          </a>
        </div>
      </div>
    )
  }

  // fallback (не має статись)
  return null
}
