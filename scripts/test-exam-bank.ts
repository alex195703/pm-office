// ============================================================
// ТЕСТ БАНКУ СИМУЛЯТОРА ЕКЗАМЕНУ (pm-office)
// Запуск: bun scripts/test-exam-bank.ts
// ============================================================

import {
  MCQ_BANK,
  STRONG_BANK,
  PRACT_BANK,
  buildTicket,
  TICKET_COUNT,
  TICKET_MAX,
  MCQ_POINTS,
  STRONG_POINTS,
  PRACT_POINTS,
  ectsOf,
  disciplineContribution,
} from '../src/lib/exam-bank'

let ok = 0
let fail = 0
function check(name: string, cond: boolean): void {
  if (cond) {
    ok++
  } else {
    fail++
    console.log('  ✗', name)
  }
}

// ---------- БАНК: ЦІЛІСНІСТЬ ----------

const allLectures = new Set<number>()
MCQ_BANK.forEach((q) => allLectures.add(q.lecture))
check('MCQ покриває всі 16 лекцій', allLectures.size === 16)
check('MCQ ≥ 45 питань', MCQ_BANK.length >= 45)

const ids = new Set<string>()
MCQ_BANK.forEach((q) => {
  ids.add('m' + q.id)
  check(`mcq ${q.id}: correct у межах`, q.correct >= 0 && q.correct < q.options.length)
  check(`mcq ${q.id}: 3 варіанти`, q.options.length === 3)
  check(`mcq ${q.id}: lecture 1..16`, q.lecture >= 1 && q.lecture <= 16)
  check(`mcq ${q.id}: непусті поля uk/en`, Object.values(q.text).every((s) => s.length > 0) && q.options.every((o) => o.uk.length > 0 && o.en.length > 0) && q.why.uk.length > 0 && q.why.en.length > 0)
})
STRONG_BANK.forEach((q) => {
  ids.add('s' + q.id)
  check(`strong ${q.id}: correct у межах`, q.correct >= 0 && q.correct < q.options.length)
  check(`strong ${q.id}: 3 варіанти`, q.options.length === 3)
})
PRACT_BANK.forEach((p) => {
  ids.add('p' + p.id)
  const best = p.options.filter((o) => o.quality === 'best').length
  const okQ = p.options.filter((o) => o.quality === 'ok').length
  const poor = p.options.filter((o) => o.quality === 'poor').length
  check(`pract ${p.id}: best/ok/poor по одному`, best === 1 && okQ === 1 && poor === 1)
  check(`pract ${p.id}: 3 варіанти`, p.options.length === 3)
})
check('усі id банку унікальні', ids.size === MCQ_BANK.length + STRONG_BANK.length + PRACT_BANK.length)

// ---------- ГЕНЕРАЦІЯ БІЛЕТІВ: ДЕТЕРМІНОВАНІСТЬ ----------

const seen = new Set<string>()
for (let n = 1; n <= TICKET_COUNT; n++) {
  const t1 = buildTicket(n)
  const t2 = buildTicket(n)
  check(
    `білет ${n} детермінований`,
    t1.mcq.map((q) => q.id).join(',') === t2.mcq.map((q) => q.id).join(',') &&
      t1.strong.id === t2.strong.id &&
      t1.pract.id === t2.pract.id,
  )
  check(`білет ${n}: 6 MCQ`, t1.mcq.length === 6)
  check(`білет ${n}: MCQ з різних лекцій`, new Set(t1.mcq.map((q) => q.lecture)).size === 6)
  check(`білет ${n}: номер нормалізований`, t1.no === n)
  seen.add(t1.mcq.map((q) => q.id).join(',') + t1.strong.id + t1.pract.id)
}
check('білети різні між собою (≥ 20 унікальних конфігурацій з 24)', seen.size >= 20)

const maxNo = buildTicket(TICKET_COUNT + 5)
check('номер білету > TICKET_COUNT нормалізується', maxNo.no === ((TICKET_COUNT + 5 - 1) % TICKET_COUNT) + 1)

// ---------- БАЛИ ----------

check('сума балів = 100', 6 * MCQ_POINTS + STRONG_POINTS + PRACT_POINTS === TICKET_MAX)

// ---------- ШКАЛИ ----------

check('ECTS: 95+ → A', ectsOf(95).grade === 'A')
check('ECTS: 90 → B', ectsOf(90).grade === 'B')
check('ECTS: 75 → C', ectsOf(75).grade === 'C')
check('ECTS: 65 → D', ectsOf(65).grade === 'D')
check('ECTS: 60 → E', ectsOf(60).grade === 'E')
check('ECTS: 40 → FX', ectsOf(40).grade === 'FX')
check('ECTS: 20 → F', ectsOf(20).grade === 'F')
check('внесок: 80% → 40 з 50', disciplineContribution(80) === 40)
check('внесок: 100% → 50', disciplineContribution(100) === 50)
check('внесок: 0% → 0', disciplineContribution(0) === 0)

// ---------- ПІДСУМОК ----------

console.log(`\nТест банку екзамену: ${ok} OK, ${fail} FAIL`)
if (fail > 0) process.exit(1)
