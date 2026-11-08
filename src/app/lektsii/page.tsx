// Головна сторінка лекційного курсу «Проєктний офіс громади».
// Вміст — клієнтський компонент LecturesHome (дані з
// src/lib/pm-lectures.ts, прогрес читання — pm-office-lectures-v1).

import type { Metadata } from 'next'
import { LecturesHome } from '@/components/pm-office/lectures'

export const metadata: Metadata = {
  title: 'Лекційний курс «Проєктний офіс громади»',
  description:
    '16 лекцій — текстовий компаньйон ситуативного тренажера «Проєктний офіс громади»: від проєктного підходу до капстоун-заявки на відбудову. Кожна лекція готує до свого кейса і спирається на підручник НАДУ (2017).',
}

export default function LektsiiIndexPage() {
  return <LecturesHome />
}
