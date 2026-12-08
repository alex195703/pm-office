'use client'

// ============================================================
// СИМУЛЯТОР ЕКЗАМЕНУ — клієнтський компонент сторінки /ekzamen
// ------------------------------------------------------------
// За методичкою викладача (розд. 7) і друкованим комплектом
// білетів: білет = два теоретичні питання (по 15 балів) +
// практичне завдання (20 балів) = 50 балів; 25 хвилин
// підготовки; після відповіді студент звіряє її з опорними
// точками ключа і ставить собі попередній бал за критеріями.
// Білети — 30 шт. з друкованого комплекту (exam-tickets.ts),
// один до одного з бланком і ключем викладача.
// Підсумкова оцінка дисципліни складається з попередніх балів
// поточного контролю (до 50) та оцінки за екзамен (до 50);
// ECTS — за таблицею робочої програми (ectsOfFinal), допуск до
// екзамену — від 21 бала поточного контролю.
// Режими:
//   «Білет» — екзамен з таймером 25 хв або тренування без
//             таймера (екзамен/тренування);
//   «Швидкий прогін» — 10 випадкових тестових питань з банку
//             MCQ_BANK (exam-bank.ts) як швидка перевірка теорії.
// Історія спроб — localStorage pm-office-exam-v1.
// Мова інтерфейсу — uk/en через ?lang (pm-i18n); тексти білетів
// — українською, як у друкованому комплекті.
// ============================================================

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useL, useLang, useTitle } from '@/lib/pm-i18n'
import { MCQ_BANK, type ExamQ } from '@/lib/exam-bank'
import {
  ectsOfFinal,
  EXAM_MAX,
  gradeOfTicket,
  PRACT_CRITERIA,
  PRINTED_TICKETS,
  THEORY_CRITERIA,
  type PrintedTicket,
} from '@/lib/exam-tickets'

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
  /** лекції білету (для посилань на повторення) */
  lectures?: number[]
  /** старі спроби (до переходу на друковані білети) */
  weakLectures?: number[]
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
type Stage = 'prep' | 'assess' // білет: підготовка → самооцінювання
type Screen = 'intro' | 'run' | 'result'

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

// ---------------- САМООЦІНЮВАННЯ ----------------

type Scores = { t1: number[]; t2: number[]; pr: number[] }

const zeroScores = (): Scores => ({
  t1: THEORY_CRITERIA.map(() => 0),
  t2: THEORY_CRITERIA.map(() => 0),
  pr: PRACT_CRITERIA.map(() => 0),
})

const sumOf = (arr: number[]) => arr.reduce((a, b) => a + b, 0)

const scoreOf = (s: Scores) => sumOf(s.t1) + sumOf(s.t2) + sumOf(s.pr)

function Stepper({
  label,
  max,
  value,
  onChange,
}: {
  label: string
  max: number
  value: number
  onChange: (v: number) => void
}) {
  return (
    <div className="flex items-center justify-between gap-3 py-1.5">
      <span className="text-sm leading-snug text-stone-700">
        {label} <span className="text-stone-400">· {max}</span>
      </span>
      <input
        type="number"
        inputMode="numeric"
        min={0}
        max={max}
        value={value}
        onChange={(e) => {
          const v = Math.max(0, Math.min(max, Math.floor(Number(e.target.value) || 0)))
          onChange(v)
        }}
        className="w-16 rounded-lg border border-stone-300 bg-white px-2 py-1 text-center text-sm font-bold text-stone-800 outline-none focus:border-[#15857A] focus:ring-2 focus:ring-[#15857A]/20"
        aria-label={`${label} (0–${max} балів)`}
      />
    </div>
  )
}

/** Розкривний блок «опорні точки / розв'язок» */
function KeyBlock({ title, items, note }: { title: string; items: string[]; note?: string }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="mt-3 rounded-xl bg-stone-50 ring-1 ring-stone-200">
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between px-4 py-2.5 text-left text-sm font-semibold text-stone-700"
      >
        <span>{open ? '▾' : '▸'} {title}</span>
        <span className="text-xs font-normal text-stone-400">{open ? '' : `${items.length} п.`}</span>
      </button>
      {open && (
        <div className="border-t border-stone-200 px-4 py-3">
          <ul className="list-disc space-y-1.5 pl-4 text-sm leading-relaxed text-stone-600">
            {items.map((it, i) => (
              <li key={i}>{it}</li>
            ))}
          </ul>
          {note && <p className="mt-2 text-xs font-semibold text-[#15857A]">{note}</p>}
        </div>
      )}
    </div>
  )
}

export default function ExamSim() {
  const t = useL()
  const lang = useLang()
  useTitle(
    'Симулятор екзамену — Проєктний офіс громади · проф. Орлова О.В.',
    'Exam Simulator — Community PM Office · Prof. Orlov O.V.',
  )

  const [screen, setScreen] = useState<Screen>('intro')
  const [mode, setMode] = useState<Mode>('ticket')
  const [kind, setKind] = useState<ExamKind>('exam')
  const [stage, setStage] = useState<Stage>('prep')
  const [ticketNoInput, setTicketNoInput] = useState<string>('')
  const [attempts, setAttempts] = useState<Attempt[]>([])
  const hydrated = useRef(false)

  // стан прогону
  const [ticket, setTicket] = useState<PrintedTicket | null>(null)
  const [quickQs, setQuickQs] = useState<ExamQ[]>([])
  const [qi, setQi] = useState(0)
  const [answers, setAnswers] = useState<Record<number, number>>({})
  const [revealed, setRevealed] = useState<Record<number, boolean>>({})
  const [scores, setScores] = useState<Scores>(zeroScores())
  const [prelimInput, setPrelimInput] = useState<string>('')
  const [secondsLeft, setSecondsLeft] = useState(EXAM_SECONDS)

  useEffect(() => {
    queueMicrotask(() => {
      setAttempts(loadAttempts())
      hydrated.current = true
    })
  }, [])

  // таймер підготовки (тільки білет у режимі «Екзамен», стадія «підготовка»);
  // на нулі інтервал зупиняється, а екран сам показує «час завершено»
  const timerOn = screen === 'run' && mode === 'ticket' && kind === 'exam' && stage === 'prep'
  const running = timerOn && secondsLeft > 0
  useEffect(() => {
    if (!running) return
    const id = window.setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000)
    return () => window.clearInterval(id)
  }, [running])

  const quickMax = 100 // 10 питань × 10 балів

  const startTicket = () => {
    let n: number
    const input = Number(ticketNoInput)
    if (Number.isInteger(input) && input >= 1 && input <= PRINTED_TICKETS.length) {
      n = input
    } else {
      n = Math.floor(Math.random() * PRINTED_TICKETS.length) + 1
    }
    setTicket(PRINTED_TICKETS[n - 1])
    setScores(zeroScores())
    setPrelimInput('')
    setSecondsLeft(EXAM_SECONDS)
    setStage('prep')
    setMode('ticket')
    setScreen('run')
    window.scrollTo({ top: 0 })
  }

  const startQuick = () => {
    // випадкові 10 з усього MCQ банку (client-only — після кліка «Почати»)
    const shuffled = [...MCQ_BANK].sort(() => Math.random() - 0.5).slice(0, 10)
    setQuickQs(shuffled)
    setTicket(null)
    setAnswers({})
    setRevealed({})
    setQi(0)
    setMode('quick')
    setScreen('run')
    window.scrollTo({ top: 0 })
  }

  const finishTicket = useCallback(() => {
    const tk = ticket
    if (!tk) return
    const score = scoreOf(scores)
    const pct = Math.round((score / EXAM_MAX) * 100)
    const attempt: Attempt = {
      v: 1,
      date: new Date().toISOString(),
      mode: 'ticket',
      ticketNo: tk.no,
      score,
      max: EXAM_MAX,
      pct,
      lectures: [tk.lec1, tk.lec2],
    }
    const next = [...attempts, attempt]
    setAttempts(next)
    saveAttempts(next)
    setScreen('result')
    window.scrollTo({ top: 0 })
  }, [attempts, scores, ticket])

  const finishQuick = useCallback(() => {
    if (!quickQs.length) return
    let score = 0
    quickQs.forEach((q, idx) => {
      if (answers[idx] === q.correct) score += 10
    })
    const pct = Math.round((score / quickMax) * 100)
    const attempt: Attempt = {
      v: 1,
      date: new Date().toISOString(),
      mode: 'quick',
      ticketNo: null,
      score,
      max: quickMax,
      pct,
    }
    const next = [...attempts, attempt]
    setAttempts(next)
    saveAttempts(next)
    setScreen('result')
    window.scrollTo({ top: 0 })
  }, [answers, attempts, quickQs])

  const current = quickQs[qi]
  const answeredCount = Object.keys(answers).length

  const choose = (optIdx: number) => {
    setAnswers((prev) => ({ ...prev, [qi]: optIdx }))
    setRevealed((prev) => ({ ...prev, [qi]: true })) // прогін: розбір одразу
  }

  const nextQ = () => {
    if (qi + 1 >= quickQs.length) {
      finishQuick()
      return
    }
    setQi(qi + 1)
    window.scrollTo({ top: 0 })
  }

  const prevQ = () => {
    if (qi > 0) setQi(qi - 1)
  }

  const setScore = (part: 't1' | 't2' | 'pr', i: number, v: number) => {
    setScores((prev) => ({
      ...prev,
      [part]: prev[part].map((x, j) => (j === i ? v : x)),
    }))
  }

  // ---------------- ЕКРАН: ІНТРО ----------------
  if (screen === 'intro') {
    const ticketAttempts = attempts.filter((a) => a.mode === 'ticket')
    const best =
      ticketAttempts.length > 0 ? Math.max(...ticketAttempts.map((a) => a.pct)) : null
    return (
      <div className="space-y-6">
        <section className="overflow-hidden rounded-2xl bg-white ring-1 ring-stone-200">
          <div className="bg-gradient-to-br from-[#15857A] to-[#0E6B62] p-5 text-white sm:p-6">
            <div className="text-[11px] font-bold uppercase tracking-widest text-white/70">
              {t('Екзаменаційна частина дисципліни · 50 балів', 'The exam part of the course · 50 points')}
            </div>
            <h2 className="mt-1 text-xl font-bold sm:text-2xl">
              🎓 {t('Симулятор екзамену', 'Exam Simulator')}
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/85">
              {t(
                'Білет — як на реальному екзамені: два теоретичні питання (по 15 балів) і практичне завдання (20 балів) = 50 балів; 25 хвилин підготовки. Після відповіді звірте її з опорними точками ключа і оцініть себе за критеріями. Підсумкова оцінка дисципліни = попередні бали поточного контролю (до 50) + оцінка за екзамен (до 50).',
                'A ticket exactly as at the real exam: two theory questions (15 points each) and a practical task (20 points) = 50 points; 25 minutes of preparation. After answering, check yourself against the key and grade by criteria. The final course score = current-control points (up to 50) + the exam score (up to 50).',
              )}
            </p>
          </div>
        </section>

        {/* Білет */}
        <section className="rounded-2xl bg-white p-5 ring-1 ring-stone-200 sm:p-6" aria-labelledby="tk-h">
          <h3 id="tk-h" className="text-base font-bold text-stone-800">
            📄 {t('Білет (25 хвилин підготовки)', 'A ticket (25 minutes of preparation)')}
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-stone-600">
            {t(
              '30 білетів — один до одного з друкованим комплектом і ключем викладача. Режим «Екзамен»: таймер 25 хвилин на підготовку плану відповіді і розрахунку, потім самооцінювання за критеріями. Режим «Тренування»: без таймера, з ключем одразу.',
              '30 tickets identical to the printed set and the teacher’s key. “Exam” mode: a 25-minute timer to prepare your answer plan and calculation, then self-assessment by criteria. “Practice” mode: no timer, the key available at once.',
            )}
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <label className="text-sm font-semibold text-stone-700" htmlFor="tno">
              {t('Номер білету (1–30):', 'Ticket number (1–30):')}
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
              🧘 {t('Тренування — без таймера, з ключем одразу', 'Practice — no timer, key available at once')}
            </label>
          </div>
        </section>

        {/* Швидкий прогін */}
        <section className="rounded-2xl bg-white p-5 ring-1 ring-stone-200 sm:p-6" aria-labelledby="qs-h">
          <h3 id="qs-h" className="text-base font-bold text-stone-800">
            ⚡ {t('Швидкий прогін (10 тестових питань)', 'Quick run (10 test questions)')}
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
              {best !== null && (
                <span className="text-xs text-stone-500">
                  {t(`найкращий білет: ${best}%`, `best ticket: ${best}%`)}
                </span>
              )}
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
                      {a.score} / {a.max}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <p className="px-1 text-xs leading-relaxed text-stone-500">
          {t(
            'Прогрес симулятора зберігається локально у вашому браузері й не пов’язаний з кар’єрою тренажера. Самооцінювання — попереднє: остаточні бали за екзамен ставить викладач. Шкала ECTS — за робочою програмою; допуск до екзамену — від 21 бала поточного контролю.',
            'Simulator progress is stored locally in your browser and is independent of the career progress. Self-assessment is preliminary: the lecturer awards the final exam points. The ECTS scale follows the course syllabus; exam eligibility requires 21+ current-control points.',
          )}
        </p>
      </div>
    )
  }

  // ---------------- ЕКРАН: БІЛЕТ ----------------
  if (screen === 'run' && mode === 'ticket' && ticket) {
    const sum = scoreOf(scores)
    return (
      <div className="space-y-4">
        {/* шапка */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-4 ring-1 ring-stone-200">
          <div className="flex items-center gap-3 text-sm">
            <span className="rounded-lg bg-[#15857A]/10 px-2.5 py-1 font-bold text-[#15857A]">
              📄 {t('білет', 'ticket')} №{ticket.no}
            </span>
            <span className="text-xs text-stone-400">
              {t(`лекції ${ticket.lec1} і ${ticket.lec2}`, `lectures ${ticket.lec1} and ${ticket.lec2}`)}
            </span>
          </div>
          <div className="flex items-center gap-3">
            {timerOn && (
              <span
                className={`rounded-lg px-2.5 py-1 font-mono text-sm font-bold ${
                  secondsLeft < 300 ? 'bg-orange-100 text-orange-700' : 'bg-stone-100 text-stone-600'
                }`}
                aria-live="off"
              >
                ⏱ {fmtTime(secondsLeft)}
              </span>
            )}
            {stage === 'assess' && (
              <span className="rounded-lg bg-[#15857A]/10 px-2.5 py-1 text-sm font-bold text-[#15857A]">
                {sum} / {EXAM_MAX}
              </span>
            )}
          </div>
        </div>

        {stage === 'prep' ? (
          <>
            {/* підготовка: білет без ключа */}
            <section className="rounded-2xl bg-white p-5 ring-1 ring-stone-200 sm:p-6">
              <div className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                {secondsLeft === 0
                  ? t('Час підготовки завершено — відповідь і самооцінювання', 'Preparation time is over — answer and self-assessment')
                  : t('Підготовка — план відповіді і розрахунок', 'Preparation — the answer plan and calculation')}
              </div>
              <h3 className="mt-1.5 text-lg font-bold text-stone-800">
                {t('Питання 1 (15 балів).', 'Question 1 (15 points).')}{' '}
                <span className="font-semibold">{ticket.q1}</span>
              </h3>
              <h3 className="mt-4 text-lg font-bold text-stone-800">
                {t('Питання 2 (15 балів).', 'Question 2 (15 points).')}{' '}
                <span className="font-semibold">{ticket.q2}</span>
              </h3>
              <div className="mt-5 rounded-xl bg-[#F4F1E9]/60 p-4 ring-1 ring-stone-200">
                <div className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                  {t(`Практичне завдання (20 балів) · ${ticket.type}`, `Practical task (20 points) · ${ticket.type}`)}
                </div>
                <p className="mt-2 text-sm leading-relaxed text-stone-700">{ticket.pract}</p>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-stone-600">
                {t(
                  'Під час підготовки складіть план сильної відповіді — визначення через ознаки → класифікація → зв’язки → приклад — і виконайте розрахунок практичного завдання. Калькулятор дозволений.',
                  'While preparing, outline the strong answer — features-based definition → classification → links → example — and perform the practical task’s calculation. A calculator is allowed.',
                )}
              </p>
            </section>
            <button
              onClick={() => setStage('assess')}
              className="w-full rounded-2xl bg-[#15857A] px-4 py-3.5 text-sm font-bold text-white transition hover:bg-[#0E6B62]"
            >
              ✍️ {t('Відповів(-ла) — розкрити ключ і оцінити відповідь', 'Answered — reveal the key and assess')}
            </button>
          </>
        ) : (
          <>
            {/* самооцінювання */}
            <section className="rounded-2xl bg-white p-5 ring-1 ring-stone-200 sm:p-6">
              <div className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                {t('Самооцінювання за критеріями', 'Self-assessment by criteria')}
              </div>
              <h3 className="mt-1.5 font-bold text-stone-800">
                {t('Питання 1 (15 балів).', 'Question 1 (15 points).')} {ticket.q1}
              </h3>
              <div className="mt-2">
                {THEORY_CRITERIA.map((c, i) => (
                  <Stepper key={i} label={c.label} max={c.max} value={scores.t1[i]} onChange={(v) => setScore('t1', i, v)} />
                ))}
                <KeyBlock title={t('Опорні точки відповіді', 'Key points of the answer')} items={ticket.keyTheory1} />
              </div>
              <h3 className="mt-5 font-bold text-stone-800">
                {t('Питання 2 (15 балів).', 'Question 2 (15 points).')} {ticket.q2}
              </h3>
              <div className="mt-2">
                {THEORY_CRITERIA.map((c, i) => (
                  <Stepper key={i} label={c.label} max={c.max} value={scores.t2[i]} onChange={(v) => setScore('t2', i, v)} />
                ))}
                <KeyBlock title={t('Опорні точки відповіді', 'Key points of the answer')} items={ticket.keyTheory2} />
              </div>
              <h3 className="mt-5 font-bold text-stone-800">
                {t('Практичне завдання (20 балів).', 'Practical task (20 points).')} {ticket.type}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-stone-600">{ticket.pract}</p>
              <div className="mt-2">
                {PRACT_CRITERIA.map((c, i) => (
                  <Stepper key={i} label={c.label} max={c.max} value={scores.pr[i]} onChange={(v) => setScore('pr', i, v)} />
                ))}
                <KeyBlock
                  title={t("Розв'язок практичного завдання", 'The practical task’s solution')}
                  items={ticket.solution}
                  note={t(`Що перевіряти: ${ticket.check}`, `What to check: ${ticket.check}`)}
                />
              </div>
              <div className="mt-5 flex items-center justify-between rounded-xl bg-[#15857A]/5 px-4 py-3 ring-1 ring-[#15857A]/20">
                <span className="text-sm font-semibold text-stone-700">
                  {t('Попередній бал за білет', 'The preliminary ticket score')}
                </span>
                <span className="text-xl font-bold text-[#15857A]">
                  {sum} / {EXAM_MAX}
                </span>
              </div>
            </section>
            <button
              onClick={finishTicket}
              className="w-full rounded-2xl bg-[#15857A] px-4 py-3.5 text-sm font-bold text-white transition hover:bg-[#0E6B62]"
            >
              🏁 {t('Завершити і побачити результат', 'Finish and see the result')}
            </button>
          </>
        )}
      </div>
    )
  }

  // ---------------- ЕКРАН: ШВИДКИЙ ПРОГІН ----------------
  if (screen === 'run' && mode === 'quick' && current) {
    const chosen = answers[qi]
    const isRevealed = revealed[qi] === true
    const order = orderFor(current.id, current.options.length)
    return (
      <div className="space-y-4">
        {/* шапка прогону */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-4 ring-1 ring-stone-200">
          <div className="flex items-center gap-3 text-sm">
            <span className="rounded-lg bg-stone-100 px-2.5 py-1 font-bold text-stone-600">⚡ {t('прогін', 'run')}</span>
            <span className="text-stone-500">
              {t(`питання ${qi + 1} з ${quickQs.length}`, `question ${qi + 1} of ${quickQs.length}`)}
            </span>
          </div>
          <span className="text-xs text-stone-400">
            {t(`відповідей: ${answeredCount}/${quickQs.length}`, `answered: ${answeredCount}/${quickQs.length}`)}
          </span>
        </div>

        {/* прогрес-бар */}
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-stone-200">
          <div
            className="h-full rounded-full bg-[#15857A] transition-all duration-300"
            style={{ width: `${((qi + 1) / quickQs.length) * 100}%` }}
          />
        </div>

        {/* питання */}
        <section className="rounded-2xl bg-white p-5 ring-1 ring-stone-200 sm:p-6">
          <div className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
            {t('Тестове питання', 'Test question')}
          </div>
          <h3 className="mt-1.5 text-base font-bold leading-relaxed text-stone-800 sm:text-lg">{current.text.uk}</h3>
          <ul className="mt-4 space-y-2">
            {order.map((origIdx, pos) => {
              const o = current.options[origIdx]
              const isChosen = chosen === origIdx
              const isCorrect = origIdx === current.correct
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
                    <span className={showRight ? 'font-semibold text-stone-800' : 'text-stone-700'}>{o.uk}</span>
                    {showRight && <span className="ml-2 font-bold text-green-700">✓</span>}
                    {showWrong && <span className="ml-2 font-bold text-orange-600">✗</span>}
                  </button>
                </li>
              )
            })}
          </ul>
          {isRevealed && (
            <div className="mt-4 rounded-xl bg-stone-50 p-4 text-sm leading-relaxed text-stone-600 ring-1 ring-stone-200">
              {chosen !== undefined && chosen !== current.correct && (
                <div className="mb-1 font-bold text-orange-600">
                  {t('Правильна відповідь — інша.', 'The correct answer is different.')}
                </div>
              )}
              {chosen === current.correct && (
                <div className="mb-1 font-bold text-green-700">{t('Правильно!', 'Correct!')}</div>
              )}
              <p>{current.why.uk}</p>
            </div>
          )}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <button
              onClick={prevQ}
              disabled={qi === 0}
              className="rounded-xl bg-stone-100 px-4 py-2 text-sm font-semibold text-stone-600 transition enabled:hover:bg-stone-200 disabled:opacity-40"
            >
              ← {t('Назад', 'Back')}
            </button>
            {revealed[qi] ? (
              <button
                onClick={nextQ}
                className="rounded-xl bg-[#15857A] px-6 py-2.5 text-sm font-bold text-white transition hover:bg-[#0E6B62]"
              >
                {qi + 1 >= quickQs.length ? `🏁 ${t('Завершити і побачити результат', 'Finish and see the result')}` : `${t('Далі', 'Next')} →`}
              </button>
            ) : (
              <span className="text-xs text-stone-400">{t('Оберіть варіант відповіді', 'Choose an answer')}</span>
            )}
          </div>
        </section>
      </div>
    )
  }

  // ---------------- ЕКРАН: РЕЗУЛЬТАТ ----------------
  if (screen === 'result') {
    const last = attempts[attempts.length - 1]
    if (!last) return null
    const isTicket = last.mode === 'ticket'
    const ticketTk = isTicket ? PRINTED_TICKETS[(last.ticketNo ?? 1) - 1] : null
    const grade = isTicket ? gradeOfTicket(last.score) : null
    const prelim = Math.max(0, Math.min(50, Math.floor(Number(prelimInput) || 0)))
    const total = isTicket ? last.score + prelim : null
    const ects = total !== null ? ectsOfFinal(total) : null
    const lectures = ticketTk ? [ticketTk.lec1, ticketTk.lec2] : (last.lectures ?? last.weakLectures ?? [])
    return (
      <div className="space-y-5">
        <section className="overflow-hidden rounded-2xl bg-white ring-1 ring-stone-200">
          <div className="bg-gradient-to-br from-[#15857A] to-[#0E6B62] p-5 text-white sm:p-6">
            <div className="text-[11px] font-bold uppercase tracking-widest text-white/70">
              {isTicket
                ? t('Білет оцінено (самооцінювання)', 'The ticket is assessed (self-assessment)')
                : t('Прогін завершено', 'The run is finished')}
            </div>
            <div className="mt-2 flex flex-wrap items-end gap-x-6 gap-y-2">
              <div>
                <div className="text-4xl font-bold">
                  {last.score} <span className="text-xl">/ {last.max}</span>
                </div>
                <div className="text-xs text-white/70">
                  {isTicket
                    ? t('екзаменаційних балів', 'exam points')
                    : t('балів прогону', 'run points')}
                </div>
              </div>
              {grade && (
                <div>
                  <div className="text-2xl font-bold">{grade.grade}</div>
                  <div className="text-xs text-white/70">{grade.noteUk}</div>
                </div>
              )}
              {!isTicket && (
                <div>
                  <div className="text-2xl font-bold">{last.pct}%</div>
                  <div className="text-xs text-white/70">{t('правильних відповідей', 'correct answers')}</div>
                </div>
              )}
            </div>
          </div>
          <div className="p-5 sm:p-6">
            {/* підсумкова оцінка: попередні бали + екзамен */}
            {isTicket && (
              <div className="rounded-xl bg-[#F4F1E9]/60 p-4 ring-1 ring-stone-200">
                <h3 className="text-sm font-bold text-stone-800">
                  {t('Підсумкова оцінка дисципліни (орієнтовна)', 'The final course score (indicative)')}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-stone-500">
                  {t(
                    'Підсумкова оцінка складається з попередніх балів поточного контролю (до 50: 30 семінари + 10 контрольні + 10 індивідуальні) та оцінки за екзамен (до 50). Введіть свої попередні бали — симулятор додасть бал білету і переведе суму за шкалою ECTS робочої програми.',
                    'The final score consists of current-control points (up to 50: 30 seminars + 10 tests + 10 assignments) and the exam score (up to 50). Enter your current-control points — the simulator adds the ticket score and converts the sum per the syllabus ECTS scale.',
                  )}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <label className="text-sm font-semibold text-stone-700" htmlFor="prelim">
                    {t('Попередні бали (0–50):', 'Current-control points (0–50):')}
                  </label>
                  <input
                    id="prelim"
                    inputMode="numeric"
                    value={prelimInput}
                    onChange={(e) => setPrelimInput(e.target.value.replace(/[^0-9]/g, ''))}
                    placeholder="0"
                    className="w-24 rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm font-semibold text-stone-800 outline-none focus:border-[#15857A] focus:ring-2 focus:ring-[#15857A]/20"
                  />
                  {ects && (
                    <span className="rounded-xl bg-[#15857A]/10 px-4 py-2 text-sm font-bold text-[#15857A]">
                      {t(`разом: ${total}/100`, `total: ${total}/100`)} · ECTS {ects.grade} ·{' '}
                      {lang === 'uk' ? ects.labelUk : ects.labelEn}
                    </span>
                  )}
                </div>
                {prelim > 0 && prelim < 21 && (
                  <p className="mt-2 rounded-lg bg-orange-50 px-3 py-2 text-xs font-semibold text-orange-800 ring-1 ring-orange-200">
                    ⚠️ {t(
                      'За поточний контроль 0–20 балів до екзамену не допускають (допуск — від 21 бала). Секретарат навчального відділу уточнює рішення.',
                      'With 0–20 current-control points a student is not admitted to the exam (admission requires 21+). The registrar’s office confirms the decision.',
                    )}
                  </p>
                )}
                {total !== null && total < 60 && (
                  <p className="mt-2 text-xs leading-relaxed text-stone-500">
                    {t(
                      'Зона FX/F (21–59 — перескладання, 0–20 — повторне вивчення дисципліни). Це попередня самооцінка: остаточні бали ставить викладач.',
                      'FX/F zone (21–59 — retake, 0–20 — course repetition). This is a preliminary self-assessment: the lecturer awards the final points.',
                    )}
                  </p>
                )}
              </div>
            )}

            {isTicket && (
              <p className="mt-4 text-sm leading-relaxed text-stone-600">
                {t(
                  'Кожен критерій з нулями — це частина відповіді, яку варто доопрацювати. Опорні точки ключа показують повну відповідь; повторіть білет у режимі «Тренування».',
                  'Every criterion scored zero marks a part of the answer worth improving. The key shows the full answer; repeat the ticket in “Practice” mode.',
                )}
              </p>
            )}
            {lectures.length > 0 && (
              <div className="mt-4">
                <div className="text-xs font-bold uppercase tracking-wider text-stone-400">
                  {t('Лекції білету', 'Ticket lectures')}
                </div>
                <div className="mt-2 flex flex-wrap gap-2">
                  {lectures.map((n) => (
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
