// ============================================================
// ЛЕКЦІЙНИЙ КУРС «Проєктний офіс громади» — модуль даних
// ------------------------------------------------------------
// Джерело: scripts/lectures_v2 (16 лекцій, записка, мапа курсу,
// 3 акти, поглиблення, додатки А–Г). Файли перенесені в
// pm-lectures-src/*.js дослівно; єдине перетворення —
// `module.exports` → `export default`.
// Цей модуль лише агрегує дані, типізує їх і дає зв'язку
// «кейс → лекція» для хаба. Логіка тренажерів (pm-office.ts)
// від цього модуля НЕ залежить.
// Тексти лекцій — українською; EN-переклад — окремий етап.
// ============================================================

import metaJs from './pm-lectures-src/meta'
import l0102 from './pm-lectures-src/l01_02'
import l0304 from './pm-lectures-src/l03_04'
import l0506 from './pm-lectures-src/l05_06'
import l0708 from './pm-lectures-src/l07_08'
import l0910 from './pm-lectures-src/l09_10'
import l1112 from './pm-lectures-src/l11_12'
import l1314 from './pm-lectures-src/l13_14'
import l1516 from './pm-lectures-src/l15_16'
import deepenJs from './pm-lectures-src/deepen'
import appendicesJs from './pm-lectures-src/appendices'

// ---------- Типи (форма даних із лекційних файлів) ----------

/** Одна лекція (поля ідентичні джерелу) */
export interface Lecture {
  num: number
  title: string
  topic: string
  trainer: string
  intro: string[]
  problem: string[]
  contradictionThesis: string
  contradiction: string[]
  resolution: string[]
  concepts: string
  bridge: string
  questions: string[]
}

/** Блоки «Поглибити в підручнику» і «Практичне завдання» (ключ — номер лекції) */
export interface LectureDeepen {
  deepen: string[]
  practice: string[]
}

/** Мапа курсу: відповідність лекція ↔ розділ підручника ↔ тренажер */
export interface CourseMapSection {
  title: string
  intro: string[]
  header: string[]
  rows: string[][]
}

/** Акт курсу */
export interface CourseAct {
  title: string
  intro: string[]
}

/** Мета-структура курсу (meta.js) */
export interface CourseMeta {
  explanatoryNote: { title: string; paras: string[] }
  mapSection: CourseMapSection
  acts: CourseAct[]
}

/** Додаток (А–Г) */
export interface Appendix {
  h1: string
  paras: string[]
}

// ---------- Агрегація даних ----------

export const COURSE_META: CourseMeta = metaJs

export const DEEPEN = deepenJs as unknown as Record<number, LectureDeepen>

export const APPENDICES: Appendix[] = appendicesJs

export const LECTURES: Lecture[] = (
  [
    ...l0102,
    ...l0304,
    ...l0506,
    ...l0708,
    ...l0910,
    ...l1112,
    ...l1314,
    ...l1516,
  ] as Lecture[]
).slice().sort((a, b) => a.num - b.num)

// ---------- Довідники та зв'язки ----------

export const TOTAL_LECTURES = 16

/** Індекс акта для лекції: 0 — Акт I (1–10), 1 — Акт II (11–15), 2 — Фінал (16) */
export function actOf(num: number): number {
  if (num <= 10) return 0
  if (num <= 15) return 1
  return 2
}

export function lectureByNum(num: number): Lecture | undefined {
  return LECTURES.find((l) => l.num === num)
}

export function deepenFor(num: number): LectureDeepen | undefined {
  return DEEPEN[num]
}

/**
 * Зв'язка «кейс курсу → теорія»: номер лекції, яка готує до кейса.
 * Використовується кнопками «Теорія» на карточках хаба.
 * kr1 підсумовує лекції 1–10 (теорія — лекція 10), kr2 — ризиковий
 * блок (теорія — лекція 13), cap і exam спираються на лекцію 16.
 */
export const CASE_TO_LECTURE: Record<string, number> = {
  g1: 1,
  g2: 2,
  g3: 3,
  g4: 4,
  g5: 5,
  g6: 6,
  g7: 7,
  g8: 8,
  g9: 9,
  g10: 10,
  kr1: 10,
  g11: 11,
  g12: 12,
  g13: 13,
  g14: 14,
  g15: 15,
  kr2: 13,
  cap: 16,
  exam: 16,
}

export function theoryOf(gameId: string): number | null {
  return CASE_TO_LECTURE[gameId] ?? null
}

// ---------- Прогрес прочитання (окремий ключ, чіпати інші заборонено) ----------

/** Новий, окремий від тренажерів ключ localStorage для позначок «прочитано» */
export const LECTURES_STORAGE_KEY = 'pm-office-lectures-v1'

export interface LecturesReadState {
  v: 1
  /** номери прочитаних лекцій */
  read: number[]
}

export function emptyReadState(): LecturesReadState {
  return { v: 1, read: [] }
}

/** Безпечне читання стану з localStorage (приватний режим → порожній стан) */
export function loadReadState(): LecturesReadState {
  if (typeof window === 'undefined') return emptyReadState()
  try {
    const raw = window.localStorage.getItem(LECTURES_STORAGE_KEY)
    if (!raw) return emptyReadState()
    const parsed = JSON.parse(raw) as unknown
    if (
      parsed &&
      typeof parsed === 'object' &&
      (parsed as { v?: unknown }).v === 1 &&
      Array.isArray((parsed as { read?: unknown }).read)
    ) {
      const read = ((parsed as { read: unknown[] }).read).filter(
        (n): n is number => typeof n === 'number' && n >= 1 && n <= TOTAL_LECTURES,
      )
      return { v: 1, read: [...new Set(read)] }
    }
    return emptyReadState()
  } catch {
    return emptyReadState()
  }
}

/** Безпечний запис стану (приватний режим — мовчки ігноруємо) */
export function saveReadState(state: LecturesReadState): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(LECTURES_STORAGE_KEY, JSON.stringify(state))
  } catch {
    /* приватний режим */
  }
}
