// Сторінка однієї лекції: /lektsii/[num], num = 1…16.
// Пререндер усіх 16 сторінок (generateStaticParams); вміст —
// клієнтський компонент LectureReader (позначка «прочитано»
// у ключі pm-office-lectures-v1, мова — через ?lang=).

import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { LECTURES, TOTAL_LECTURES, lectureByNum } from '@/lib/pm-lectures'
import { LectureReader } from '@/components/pm-office/lectures'

export function generateStaticParams(): { num: string }[] {
  return LECTURES.map((l) => ({ num: String(l.num) }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ num: string }>
}): Promise<Metadata> {
  const { num } = await params
  const lecture = lectureByNum(Number(num))
  return {
    title: lecture
      ? `${lecture.title} — Проєктний офіс громади`
      : 'Лекція — Проєктний офіс громади',
    description: lecture
      ? `${lecture.topic}. Лекційний курс «Проєктний офіс громади»: теорія, суперечність, розв'язання, контрольні питання.`
      : undefined,
  }
}

export default async function LecturePage({
  params,
}: {
  params: Promise<{ num: string }>
}) {
  const { num } = await params
  const n = Number(num)
  if (!Number.isInteger(n) || n < 1 || n > TOTAL_LECTURES || !lectureByNum(n)) {
    notFound()
  }
  return <LectureReader num={n} />
}
