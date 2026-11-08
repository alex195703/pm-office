'use client'

// ============================================================
// ЛЕКЦІЙНИЙ КУРС — клієнтські компоненти
// ------------------------------------------------------------
// LecturesHome  — головна /lektsii: записка, мапа курсу,
//                 16 лекцій за трьома актами, додатки А–Г.
// LectureReader — сторінка /lektsii/[num]: повний текст
//                 лекції + «Поглибити в підручнику»,
//                 «Практичне завдання», контрольні питання,
//                 позначка «прочитано» (ключ pm-office-lectures-v1).
// Тексти лекцій — українською (EN-переклад — окремий етап);
// інтерфейсні підписи — двомовні через useL().
// ============================================================

import { useCallback, useEffect, useState } from 'react'
import { LangSwitch, useL, useLang } from '@/lib/pm-i18n'
import {
  APPENDICES,
  COURSE_META,
  LECTURES,
  TOTAL_LECTURES,
  actOf,
  deepenFor,
  emptyReadState,
  lectureByNum,
  loadReadState,
  saveReadState,
  type LecturesReadState,
} from '@/lib/pm-lectures'

// ---------- Спільні дрібниці ----------

function useLecturesRead() {
  const [state, setState] = useState<LecturesReadState>(emptyReadState)
  useEffect(() => {
    queueMicrotask(() => {
      setState(loadReadState())
    })
  }, [])
  const toggle = useCallback((num: number) => {
    setState((prev) => {
      const read = prev.read.includes(num)
        ? prev.read.filter((n) => n !== num)
        : [...prev.read, num].sort((a, b) => a - b)
      const next: LecturesReadState = { v: 1, read }
      saveReadState(next)
      return next
    })
  }, [])
  return { state, toggle }
}

/** «Лекція 3. Назва» → «Назва» (номер уже є в бейджі картки) */
function shortTitle(title: string): string {
  return title.replace(/^Лекція \d+\.\s*/, '')
}

function PageHeader({
  backHref,
  backLabel,
  title,
  subtitle,
}: {
  backHref: string
  backLabel: string
  title: string
  subtitle?: string
}) {
  return (
    <header className="bg-gradient-to-br from-[#0E6B62] via-[#15857A] to-[#15857A] text-white">
      <div className="mx-auto max-w-4xl px-4 pb-5 pt-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <a
            href={backHref}
            className="rounded-lg bg-white/10 px-3 py-1.5 text-xs font-bold text-white/90 transition hover:bg-white/20"
          >
            ← {backLabel}
          </a>
          <LangSwitch className="shrink-0 !border-white/30 !bg-white/10 [&_button]:!text-white/70 [&_button:hover]:!bg-white/20 [&_button]:[&[aria-pressed='true']]:!bg-white [&_button]:[&[aria-pressed='true']]:!text-[#0E6B62]" />
        </div>
        <h1 className="mt-3 text-lg font-bold leading-tight sm:text-xl">{title}</h1>
        {subtitle && <p className="mt-1 text-xs leading-relaxed text-white/75">{subtitle}</p>}
      </div>
    </header>
  )
}

function PageFooter({ note }: { note: string }) {
  return (
    <footer className="mt-auto bg-[#0E6B62] px-4 py-4 text-center text-[11px] leading-relaxed text-white/70 sm:px-6">
      <p>
        Лекційний курс «Проєктний офіс громади» · текстовий компаньйон ситуативного тренажера ·
        Листопад 2026
      </p>
      <p className="mt-1">{note}</p>
    </footer>
  )
}

function EnNotice({ t }: { t: (uk: string, en: string) => string }) {
  return (
    <div className="rounded-xl bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-800 ring-1 ring-amber-200">
      {t(
        'Тексти лекцій поки що доступні українською; англійський переклад — окремий етап роботи. Інтерфейс перемикається повністю.',
        'Lecture texts are currently available in Ukrainian only; the English translation is a separate milestone. The interface itself is fully bilingual.',
      )}
    </div>
  )
}

// ---------- Головна сторінка курсу (/lektsii) ----------

export function LecturesHome() {
  const t = useL()
  const lang = useLang()
  const { state } = useLecturesRead()
  const href = (p: string) => `${p}?lang=${lang}`
  const readCount = state.read.length
  const meta = COURSE_META

  // лекції, згруповані за актами (0,1,2)
  const byAct = [0, 1, 2].map((a) => LECTURES.filter((l) => actOf(l.num) === a))

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F1E9] text-stone-800">
      <PageHeader
        backHref={href('/')}
        backLabel={t('До тренажера', 'Back to the simulator')}
        title={t('Лекційний курс «Проєктний офіс громади»', 'Lecture course “Community Recovery Project Office”')}
        subtitle={t(
          '16 лекцій — текстовий компаньйон 19 кейсів: кожна лекція готує до свого ситуативного тренажера і посилається на розділ базового підручника (НАДУ, 2017).',
          '16 lectures — a text companion to 19 cases: each lecture prepares you for its situational simulator and references the base textbook chapter (NADU, 2017).',
        )}
      />

      <main className="mx-auto w-full max-w-4xl flex-1 space-y-6 px-4 py-6 sm:px-6">
        {lang === 'en' && <EnNotice t={t} />}

        {/* прогрес прочитання */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white p-4 ring-1 ring-stone-200">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-stone-400">
              {t('Ваш прогрес читання', 'Your reading progress')}
            </div>
            <div className="mt-0.5 text-sm font-semibold text-stone-800">
              {t(`Прочитано ${readCount} з ${TOTAL_LECTURES} лекцій`, `${readCount} of ${TOTAL_LECTURES} lectures read`)}
            </div>
          </div>
          <div className="h-2 w-full max-w-xs overflow-hidden rounded-full bg-stone-200">
            <div
              className="h-full rounded-full bg-[#15857A] transition-all duration-500"
              style={{ width: `${Math.round((readCount / TOTAL_LECTURES) * 100)}%` }}
            />
          </div>
        </div>

        {/* пояснювальна записка */}
        <details className="group rounded-2xl bg-white p-4 ring-1 ring-stone-200 sm:p-5">
          <summary className="cursor-pointer list-none">
            <span className="text-base font-bold text-stone-800">
              {meta.explanatoryNote.title}
            </span>
            <span className="ml-2 text-[11px] font-semibold text-[#15857A] group-open:hidden">
              {t('розгорнути', 'expand')}
            </span>
          </summary>
          <div className="mt-3 space-y-3">
            {meta.explanatoryNote.paras.map((p, i) => (
              <p key={i} className="text-[13px] leading-relaxed text-stone-600">
                {p}
              </p>
            ))}
          </div>
        </details>

        {/* мапа курсу */}
        <section className="rounded-2xl bg-white p-4 ring-1 ring-stone-200 sm:p-5">
          <h2 className="text-base font-bold text-stone-800">{meta.mapSection.title}</h2>
          {meta.mapSection.intro.map((p, i) => (
            <p key={i} className="mt-1.5 text-xs leading-relaxed text-stone-500">
              {p}
            </p>
          ))}
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[640px] border-collapse text-left text-[11px] leading-snug">
              <thead>
                <tr>
                  {meta.mapSection.header.map((h, i) => (
                    <th
                      key={i}
                      className="border-b border-stone-200 px-2 py-1.5 font-bold uppercase tracking-wide text-stone-400"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {meta.mapSection.rows.map((row, ri) => (
                  <tr key={ri} className="align-top">
                    {row.map((cell, ci) => (
                      <td
                        key={ci}
                        className={`border-b border-stone-100 px-2 py-1.5 ${
                          ci === 0 ? 'font-bold text-[#15857A]' : ci === 1 ? 'font-semibold text-stone-700' : 'text-stone-600'
                        }`}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* лекції за актами */}
        {meta.acts.map((act, ai) => (
          <section key={ai} aria-labelledby={`act-${ai}-h`}>
            <h2 id={`act-${ai}-h`} className="text-sm font-bold text-stone-800">
              {act.title}
            </h2>
            {act.intro.map((p, i) => (
              <p key={i} className="mt-1 text-xs leading-relaxed text-stone-500">
                {p}
              </p>
            ))}
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {byAct[ai].map((l) => {
                const isRead = state.read.includes(l.num)
                return (
                  <div
                    key={l.num}
                    className={`flex flex-col rounded-2xl p-4 ring-1 ${
                      isRead ? 'bg-[#15857A]/5 ring-[#15857A]/40' : 'bg-white ring-stone-200'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#15857A] text-xs font-bold text-white">
                        {l.num}
                      </span>
                      {isRead ? (
                        <span className="rounded-md bg-[#15857A]/10 px-1.5 py-0.5 text-[10px] font-bold text-[#15857A]">
                          ✓ {t('прочитано', 'read')}
                        </span>
                      ) : (
                        <span className="text-[10px] font-semibold uppercase tracking-wide text-stone-300">
                          {t(`питань: ${l.questions.length}`, `questions: ${l.questions.length}`)}
                        </span>
                      )}
                    </div>
                    <a
                      href={href(`/lektsii/${l.num}`)}
                      className="mt-2 block text-sm font-bold leading-snug text-stone-800 transition hover:text-[#15857A]"
                    >
                      {shortTitle(l.title)}
                    </a>
                    <div className="mt-1 text-[11px] leading-snug text-stone-500">
                      ▶ {t('готує до кейса', 'prepares you for the case')}: {l.trainer}
                    </div>
                    <a
                      href={href(`/lektsii/${l.num}`)}
                      className="mt-3 inline-block rounded-lg bg-[#15857A] px-3 py-1.5 text-center text-xs font-bold text-white transition hover:bg-[#0E6B62] sm:w-max"
                    >
                      {t('Читати', 'Read')} →
                    </a>
                  </div>
                )
              })}
            </div>
          </section>
        ))}

        {/* додатки А–Г */}
        <section aria-labelledby="appx-h">
          <h2 id="appx-h" className="mb-2 text-xs font-bold uppercase tracking-wider text-stone-400">
            {t('Додатки', 'Appendices')}
          </h2>
          <div className="space-y-2">
            {APPENDICES.map((a, i) => (
              <details key={i} className="group rounded-2xl bg-white p-4 ring-1 ring-stone-200">
                <summary className="cursor-pointer list-none text-sm font-bold text-stone-800">
                  {a.h1}
                  <span className="ml-2 text-[11px] font-semibold text-[#15857A] group-open:hidden">
                    {t('розгорнути', 'expand')}
                  </span>
                </summary>
                <div className="mt-2 space-y-3">
                  {a.paras.map((p, j) => (
                    <p key={j} className="text-[13px] leading-relaxed text-stone-600">
                      {p}
                    </p>
                  ))}
                </div>
              </details>
            ))}
          </div>
        </section>
      </main>

      <PageFooter
        note={t(
          'Прогрес читання зберігається локально у вашому браузері. Англійський переклад лекцій — окремий етап.',
          'Reading progress is stored locally in your browser. The English translation of the lectures is a separate milestone.',
        )}
      />
    </div>
  )
}

// ---------- Сторінка лекції (/lektsii/[num]) ----------

export function LectureReader({ num }: { num: number }) {
  const t = useL()
  const lang = useLang()
  const { state, toggle } = useLecturesRead()
  const href = (p: string) => `${p}?lang=${lang}`

  const lecture = lectureByNum(num)
  if (!lecture) return null
  const deep = deepenFor(num)
  const prev = lectureByNum(num - 1)
  const next = lectureByNum(num + 1)
  const isRead = state.read.includes(num)
  const act = COURSE_META.acts[actOf(num)]

  // Ключові поняття: рядок через кому, але коми всередині дужок
  // не розділяють терміни — ріжемо з урахуванням глибини дужок.
  const conceptChips: string[] = []
  {
    let buf = ''
    let depth = 0
    for (const ch of lecture.concepts) {
      if (ch === '(' || ch === '«') depth++
      if (ch === ')' || ch === '»') depth = Math.max(0, depth - 1)
      if (ch === ',' && depth === 0) {
        conceptChips.push(buf.trim())
        buf = ''
      } else {
        buf += ch
      }
    }
    if (buf.trim()) conceptChips.push(buf.trim())
  }

  const sectionTitle = 'text-xs font-bold uppercase tracking-wider text-[#15857A]'
  const para = 'text-[15px] leading-relaxed text-stone-700'

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F1E9] text-stone-800">
      <PageHeader
        backHref={href('/lektsii')}
        backLabel={t('Усі лекції', 'All lectures')}
        title={lecture.title}
        subtitle={`${act?.title ?? ''} · ${t('лекція', 'lecture')} ${num} ${t('з', 'of')} ${TOTAL_LECTURES}`}
      />

      <main className="mx-auto w-full max-w-3xl flex-1 space-y-5 px-4 py-6 sm:px-6">
        {lang === 'en' && <EnNotice t={t} />}

        {/* паспорт лекції */}
        <div className="space-y-2 rounded-2xl bg-white p-4 ring-1 ring-stone-200 sm:p-5">
          <div className="rounded-xl bg-stone-50 px-3 py-2 text-xs leading-relaxed text-stone-600 ring-1 ring-stone-100">
            <span className="font-bold text-stone-500">{t('Тема програми і розділ підручника', 'Syllabus topic and textbook chapter')}: </span>
            {lecture.topic}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-lg bg-[#15857A]/10 px-2.5 py-1 text-[11px] font-bold text-[#15857A] ring-1 ring-[#15857A]/30">
              ▶ {t('готує до кейса', 'prepares you for the case')}: {lecture.trainer}
            </span>
            <a
              href={href('/')}
              className="rounded-lg bg-white px-2.5 py-1 text-[11px] font-semibold text-stone-500 ring-1 ring-stone-200 transition hover:bg-stone-50"
            >
              {t('відкрити хаб кейсів', 'open the case hub')}
            </a>
          </div>
        </div>

        {/* вступ */}
        <section className="rounded-2xl bg-white p-4 ring-1 ring-stone-200 sm:p-6">
          <h2 className={sectionTitle}>{t('Вступ', 'Introduction')}</h2>
          <div className="mt-2 space-y-3">
            {lecture.intro.map((p, i) => (
              <p key={i} className={para}>
                {p}
              </p>
            ))}
          </div>
        </section>

        {/* основна проблема */}
        <section className="rounded-2xl bg-white p-4 ring-1 ring-stone-200 sm:p-6">
          <h2 className={sectionTitle}>{t('Основна проблема', 'The core problem')}</h2>
          <div className="mt-2 space-y-3">
            {lecture.problem.map((p, i) => (
              <p key={i} className={para}>
                {p}
              </p>
            ))}
          </div>
        </section>

        {/* суперечність */}
        <section className="rounded-2xl bg-white p-4 ring-1 ring-stone-200 sm:p-6">
          <h2 className={sectionTitle}>{t('Суперечність', 'The contradiction')}</h2>
          <blockquote className="mt-2 border-l-4 border-[#FF6A3B] bg-[#F4F1E9] px-4 py-3 text-sm font-semibold italic leading-relaxed text-stone-800">
            {lecture.contradictionThesis}
          </blockquote>
          <div className="mt-3 space-y-3">
            {lecture.contradiction.map((p, i) => (
              <p key={i} className={para}>
                {p}
              </p>
            ))}
          </div>
        </section>

        {/* розв'язання */}
        <section className="rounded-2xl bg-white p-4 ring-1 ring-stone-200 sm:p-6">
          <h2 className={sectionTitle}>
            {t('Розв’язання: теорія і тренажер разом', 'Resolution: theory and simulator together')}
          </h2>
          <div className="mt-2 space-y-3">
            {lecture.resolution.map((p, i) => (
              <p key={i} className={para}>
                {p}
              </p>
            ))}
          </div>
        </section>

        {/* поглиблення і практика */}
        {deep && (
          <section className="rounded-2xl bg-white p-4 ring-1 ring-stone-200 sm:p-6">
            <h2 className={sectionTitle}>{t('Поглибити в підручнику', 'Go deeper in the textbook')}</h2>
            <ul className="mt-2 space-y-2">
              {deep.deepen.map((p, i) => (
                <li key={i} className="text-sm leading-relaxed text-stone-700">
                  <span className="mr-1.5 font-bold text-[#15857A]">📚</span>
                  {p}
                </li>
              ))}
            </ul>
            {deep.practice.length > 0 && (
              <>
                <h3 className={`mt-4 ${sectionTitle}`}>{t('Практичне завдання', 'Practice task')}</h3>
                <ul className="mt-2 space-y-2">
                  {deep.practice.map((p, i) => (
                    <li key={i} className="text-sm leading-relaxed text-stone-700">
                      <span className="mr-1.5 font-bold text-[#FF6A3B]">✎</span>
                      {p}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>
        )}

        {/* ключові поняття */}
        <section className="rounded-2xl bg-white p-4 ring-1 ring-stone-200 sm:p-6">
          <h2 className={sectionTitle}>{t('Ключові поняття', 'Key concepts')}</h2>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {conceptChips.map((c, i) => (
              <span
                key={i}
                className="rounded-lg bg-[#15857A]/10 px-2 py-1 text-[11px] font-semibold text-[#0E6B62]"
              >
                {c}
              </span>
            ))}
          </div>
        </section>

        {/* місток до тренажера */}
        <section className="rounded-2xl bg-[#15857A]/5 p-4 ring-1 ring-[#15857A]/40 sm:p-6">
          <h2 className={sectionTitle}>{t('Місток до тренажера', 'Bridge to the simulator')}</h2>
          <p className={`mt-2 ${para}`}>{lecture.bridge}</p>
          <a
            href={href('/')}
            className="mt-3 inline-block rounded-xl bg-[#15857A] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#0E6B62]"
          >
            ▶ {t('Перейти до кейсів', 'Go to the cases')}
          </a>
        </section>

        {/* контрольні питання */}
        <section className="rounded-2xl bg-white p-4 ring-1 ring-stone-200 sm:p-6">
          <h2 className={sectionTitle}>{t('Контрольні питання', 'Comprehension questions')}</h2>
          <ol className="mt-2 list-decimal space-y-2 pl-5">
            {lecture.questions.map((q, i) => (
              <li key={i} className="text-sm leading-relaxed text-stone-700">
                {q}
              </li>
            ))}
          </ol>
        </section>

        {/* позначка «прочитано» */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-4 ring-1 ring-stone-200">
          <div className="text-xs leading-relaxed text-stone-500">
            <div className="font-bold uppercase tracking-wider text-stone-400">
              {t('Самоперевірка', 'Self-check')}
            </div>
            {t(
              'Позначте лекцію прочитаною після опрацювання тексту і відповідей на контрольні питання.',
              'Mark the lecture as read after working through the text and the comprehension questions.',
            )}
          </div>
          <button
            type="button"
            onClick={() => toggle(num)}
            className={`rounded-xl px-4 py-2.5 text-sm font-bold transition ${
              isRead
                ? 'bg-[#15857A]/10 text-[#15857A] ring-1 ring-[#15857A]/40 hover:bg-[#15857A]/20'
                : 'bg-[#15857A] text-white hover:bg-[#0E6B62]'
            }`}
          >
            {isRead ? t('✓ Прочитано', '✓ Read') : t('Позначити як прочитану', 'Mark as read')}
          </button>
        </div>

        {/* навігація попередня/наступна */}
        <nav className="grid gap-3 sm:grid-cols-2">
          {prev ? (
            <a
              href={href(`/lektsii/${prev.num}`)}
              className="rounded-2xl bg-white p-4 ring-1 ring-stone-200 transition hover:ring-[#15857A]/40"
            >
              <div className="text-[11px] font-bold uppercase tracking-wide text-stone-400">
                ← {t('Попередня лекція', 'Previous lecture')}
              </div>
              <div className="mt-1 text-sm font-bold text-stone-800">{shortTitle(prev.title)}</div>
            </a>
          ) : (
            <span />
          )}
          {next && (
            <a
              href={href(`/lektsii/${next.num}`)}
              className="rounded-2xl bg-white p-4 text-right ring-1 ring-stone-200 transition hover:ring-[#15857A]/40"
            >
              <div className="text-[11px] font-bold uppercase tracking-wide text-stone-400">
                {t('Наступна лекція', 'Next lecture')} →
              </div>
              <div className="mt-1 text-sm font-bold text-stone-800">{shortTitle(next.title)}</div>
            </a>
          )}
        </nav>
      </main>

      <PageFooter
        note={t(
          'Текст лекції базується на підручнику «Проектний менеджмент у публічному управлінні» (НАДУ, 2017). Прогрес читання — локально у браузері.',
          'The lecture text is based on the textbook “Project Management in Public Administration” (NADU, 2017). Reading progress is stored locally in your browser.',
        )}
      />
    </div>
  )
}
