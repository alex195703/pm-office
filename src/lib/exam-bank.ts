// ============================================================
// СИМУЛЯТОР ЕКЗАМЕНУ — БАНК ПИТАНЬ
// ------------------------------------------------------------
// Окремий модуль даних для сторінки /ekzamen (не залежить від
// карʼєрних кейсів). Банк тестових питань для «Швидкого
// прогону»: MCQ_BANK — закриті питання (по 3 на кожну з 16
// лекцій курсу). Структура білету за методичкою (2 теоретичні
// питання + 1 практичне завдання = 50 балів) і 30 друкованих
// білетів — в exam-tickets.ts (дані 1:1 з друкованого комплекту
// і ключа викладача).
// Усі поля двомовні (uk/en) — мова через useBi (pm-i18n).
// Питання сформульовані за темами лекцій курсу
// «Проєктний офіс громади» (pm-lectures-src) і не дублюють
// питання карʼєрних кейсів.
// ============================================================

export interface ExamQ {
  id: string
  /** номер лекції курсу (1…16) — для статистики тем */
  lecture: number
  text: { uk: string; en: string }
  options: { uk: string; en: string }[]
  /** індекс правильної відповіді */
  correct: number
  why: { uk: string; en: string }
}

export interface StrongQ {
  id: string
  lecture: number
  /** широке теоретичне питання білету */
  question: { uk: string; en: string }
  /** три варіанти відповіді різної якості */
  options: { uk: string; en: string }[]
  correct: number
  why: { uk: string; en: string }
}

export interface PracOption {
  text: { uk: string; en: string }
  quality: 'best' | 'ok' | 'poor'
  outcome: { uk: string; en: string }
}

export interface PracTask {
  id: string
  lecture: number
  title: { uk: string; en: string }
  intro: { uk: string; en: string }
  options: PracOption[]
}

// ---------------- ЧАСТИНА А · ТЕСТОВІ ПИТАННЯ ----------------

export const MCQ_BANK: ExamQ[] = [
  // Лекція 1 · Проєктний підхід, ЗСВ
  {
    id: 'q1a',
    lecture: 1,
    text: { uk: 'ЗСВ у курсі означає…', en: 'ЗСВ in this course stands for…' },
    options: [
      { uk: 'зону стратегічної відповідальності', en: 'zone of strategic responsibility' },
      { uk: 'зведену смету видатків', en: 'consolidated expenditure estimate' },
      { uk: 'засоби соціального впливу', en: 'means of social influence' },
    ],
    correct: 0,
    why: {
      uk: 'ЗСВ — зона стратегічної відповідальності: сфера життя громади (ЖКГ, освіта, здоров’я, транспорт…), на яку спрямовано проєкт.',
      en: 'ЗСВ means zone of strategic responsibility: a sphere of community life (utilities, education, health, transport…) the project targets.',
    },
  },
  {
    id: 'q1b',
    lecture: 1,
    text: { uk: 'Проєктний підхід у публічній владі потрібен насамперед тому, що…', en: 'The project approach is needed in public authorities primarily because…' },
    options: [
      { uk: 'звичний поточний бюджет не відповідає на конкретну проблему громади адресно і в строк', en: 'routine budgeting does not address a specific community problem in a targeted, timely way' },
      { uk: 'проєкти завжди дешевші за поточні програми', en: 'projects are always cheaper than ongoing programmes' },
      { uk: 'міжнародні донори не дають грошей на поточну діяльність', en: 'international donors never fund ongoing activities' },
    ],
    correct: 0,
    why: {
      uk: 'Сенс проєктного підходу — адресна відповідь на проблему: визначений результат, строк і відповідальний, яких не дає «рутина».',
      en: 'The point of the project approach is a targeted answer to a problem: a defined result, deadline and owner, which routine activity does not provide.',
    },
  },
  {
    id: 'q1c',
    lecture: 1,
    text: { uk: 'Який стиль управління описують як «проблемний»?', en: 'Which management style is described as “problem-driven”?' },
    options: [
      { uk: 'рух від гострої проблеми громади до проєкту, який її розв’язує', en: 'moving from an acute community problem to a project that solves it' },
      { uk: 'рух від наявного бюджету до списку бажань', en: 'moving from the available budget to a wish list' },
      { uk: 'копіювання проєкту сусідньої громади без аналізу', en: 'copying a neighbouring community’s project without analysis' },
    ],
    correct: 0,
    why: {
      uk: 'Проблемний стиль стартує від ЗСВ і її гостроти; задачний — від поставленого завдання зверху. Курс спирається на проблемний.',
      en: 'The problem-driven style starts from the ЗСВ and its urgency; the task-driven style starts from a top-down assignment. The course builds on the former.',
    },
  },

  // Лекція 2 · Життєвий цикл і зрілість
  {
    id: 'q2a',
    lecture: 2,
    text: { uk: 'Правильна послідовність фаз життєвого циклу проєкту:', en: 'The correct order of project life-cycle phases:' },
    options: [
      { uk: 'передінвестиційна → інвестиційна → експлуатаційна', en: 'pre-investment → investment → operation' },
      { uk: 'інвестиційна → передінвестиційна → експлуатаційна', en: 'investment → pre-investment → operation' },
      { uk: 'експлуатаційна → передінвестиційна → інвестиційна', en: 'operation → pre-investment → investment' },
    ],
    correct: 0,
    why: {
      uk: 'Спершу обґрунтування і проєктування, потім будівництво/впровадження, потім експлуатація результату. Фази не перескакують — лише стискаються.',
      en: 'First justification and design, then construction/implementation, then operation of the result. Phases are not skipped — only compressed.',
    },
  },
  {
    id: 'q2b',
    lecture: 2,
    text: { uk: 'Що відбувається з вартістю змін у проєкті із просуванням фаз?', en: 'What happens to the cost of changes as the project moves through its phases?' },
    options: [
      { uk: 'зростає: виправити ідею на папері дешево, у бетоні — дорого', en: 'it grows: fixing an idea on paper is cheap, in concrete it is expensive' },
      { uk: 'не змінюється', en: 'it stays the same' },
      { uk: 'зменшується — команда вже «розігріта»', en: 'it decreases — the team is already “warmed up”' },
    ],
    correct: 0,
    why: {
      uk: 'Класична логіка ЖЦ: вартість зміни зростає, тому передінвестиційна фаза — найдешевше місце для запобігання помилкам.',
      en: 'Classic life-cycle logic: the cost of a change grows, so the pre-investment phase is the cheapest place to prevent errors.',
    },
  },
  {
    id: 'q2c',
    lecture: 2,
    text: { uk: 'Зрілість організації в управлінні проєктами означає…', en: 'Organisational maturity in project management means…' },
    options: [
      { uk: 'усталені процеси ініціації, планування і контролю проєктів, а не героїзм окремих керівників', en: 'established processes for initiating, planning and controlling projects, not the heroics of individual managers' },
      { uk: 'максимальну кількість одночасних проєктів', en: 'the maximum number of simultaneous projects' },
      { uk: 'найновіший програмний застосунок для планування', en: 'the newest planning software' },
    ],
    correct: 0,
    why: {
      uk: 'Зрілість — це повторювані, документовані процеси: організація робить проєкти «за правилами», а не кожного разу з нуля.',
      en: 'Maturity means repeatable, documented processes: the organisation runs projects “by the rules” instead of reinventing each time.',
    },
  },

  // Лекція 3 · Цінність і ефективність
  {
    id: 'q3a',
    lecture: 3,
    text: { uk: 'Цінність проєкту для громади — це…', en: 'The value of a project for a community is…' },
    options: [
      { uk: 'сукупний соціальний та економічний ефект для жителів, а не лише витрачений бюджет', en: 'the combined social and economic effect on residents, not just the budget spent' },
      { uk: 'сума освоєних коштів', en: 'the amount of money disbursed' },
      { uk: 'кількість публікацій у ЗМІ', en: 'the number of media mentions' },
    ],
    correct: 0,
    why: {
      uk: 'Цінність вимірюється ефектом для ЗСВ: що змінилося в житті громади, а не скільки коштів «проведено».',
      en: 'Value is measured by the effect on the ЗСВ: what changed in the community’s life, not how much money was “processed”.',
    },
  },
  {
    id: 'q3b',
    lecture: 3,
    text: { uk: 'МІП у курсі — це…', en: 'МІП in this course means…' },
    options: [
      { uk: 'малі ініціативні проєкти', en: 'small initiative projects' },
      { uk: 'міжнародні інвестиційні програми', en: 'international investment programmes' },
      { uk: 'методика інвентаризації майна', en: 'property inventory method' },
    ],
    correct: 0,
    why: {
      uk: 'МІП — малі ініціативні проєкти: швидкі, дешеві проєкти громади, що дають видимий результат і зміцнюють довіру.',
      en: 'МІП — small initiative projects: quick, low-cost community projects that deliver visible results and build trust.',
    },
  },
  {
    id: 'q3c',
    lecture: 3,
    text: { uk: 'Соціальна корисність проєкту може бути вищою за його фінансову віддачу, коли…', en: 'A project’s social utility may exceed its financial return when…' },
    options: [
      { uk: 'проєкт розв’язує гостру проблему ЗСВ, яку ринок сам не вирішує', en: 'the project solves an acute ЗСВ problem the market will not solve on its own' },
      { uk: 'проєкт приносить збитки', en: 'the project brings losses' },
      { uk: 'ціна проєкту перевищує бюджет громади', en: 'the project price exceeds the community budget' },
    ],
    correct: 0,
    why: {
      uk: 'Публічний проєкт виправданий соціальним ефектом там, де ринкова мотивація відсутня — саме тому існує державне фінансування.',
      en: 'A public project is justified by its social effect where market motivation is absent — that is exactly why public funding exists.',
    },
  },

  // Лекція 4 · Дисконтування
  {
    id: 'q4a',
    lecture: 4,
    text: { uk: 'Дисконтування — це приведення…', en: 'Discounting converts…' },
    options: [
      { uk: 'майбутніх грошей до їх теперішньої вартості', en: 'future money to its present value' },
      { uk: 'теперішніх грошей до майбутньої вартості', en: 'present money to its future value' },
      { uk: 'гривні до долара', en: 'hryvnia to dollars' },
    ],
    correct: 0,
    why: {
      uk: 'PV = FV/(1+r)ⁿ — рух назад часовою віссю: гривня сьогодні дорожча за гривню через рік.',
      en: 'PV = FV/(1+r)ⁿ — moving backward on the time axis: a hryvnia today is worth more than a hryvnia in a year.',
    },
  },
  {
    id: 'q4b',
    lecture: 4,
    text: { uk: 'Проєкт приймають, коли NPV…', en: 'A project is accepted when its NPV…' },
    options: [
      { uk: 'більший за нуль', en: 'is greater than zero' },
      { uk: 'дорівнює нулю за будь-якої ставки', en: 'equals zero at any rate' },
      { uk: 'менший за нуль, але IRR високий', en: 'is below zero, but the IRR is high' },
    ],
    correct: 0,
    why: {
      uk: 'NPV > 0 означає: проєкт додає цінності у сьогоднішніх грошах після всіх дисконтованих витрат.',
      en: 'NPV > 0 means the project adds value in today’s money after all discounted costs.',
    },
  },
  {
    id: 'q4c',
    lecture: 4,
    text: { uk: 'Якщо два проєкти мають однаковий NPV, але різні строки — що додатково перевірити?', en: 'If two projects have the same NPV but different durations, what else should be checked?' },
    options: [
      { uk: 'тривалість циклу, ризики і можливість реінвестування звільнених коштів', en: 'cycle length, risks and the option to reinvest freed funds' },
      { uk: 'нічого — NPV вирішує все', en: 'nothing — NPV decides everything' },
      { uk: 'лише кількість працівників', en: 'only the headcount' },
    ],
    correct: 0,
    why: {
      uk: 'NPV не бачить строку і ризику як окремі чинники: довший цикл заморожує кошти, тому порівняння доповнюють строком окупності та ризиками.',
      en: 'NPV does not see duration and risk as separate factors: a longer cycle freezes funds, so comparisons add payback and risk analysis.',
    },
  },

  // Лекція 5 · Критерії, конкурс, трифакторна модель
  {
    id: 'q5a',
    lecture: 5,
    text: { uk: 'Трифакторна модель соціальної корисності містить:', en: 'The three-factor model of social utility includes:' },
    options: [
      { uk: 'валідність, результативність і гостроту проблем ЗСВ', en: 'validity, effectiveness and the urgency of ЗСВ problems' },
      { uk: 'бюджет, строк і кількість виконавців', en: 'budget, deadline and headcount' },
      { uk: 'NPV, IRR і строк окупності', en: 'NPV, IRR and payback' },
    ],
    correct: 0,
    why: {
      uk: 'Гіпотеза моделі: найбільш корисний проєкт б’є у найпріоритетніші проблеми ЗСВ і розв’язує їх радикально — три «координати» експертизи.',
      en: 'The model’s hypothesis: the most useful project targets the most urgent ЗСВ problems and solves them radically — three “coordinates” of expertise.',
    },
  },
  {
    id: 'q5b',
    lecture: 5,
    text: { uk: 'Валідність проєкту в конкурсній експертизі — це…', en: 'A project’s validity in grant review is…' },
    options: [
      { uk: 'ступінь, з яким проєкт б’є в пріоритетні проблеми ЗСВ', en: 'the degree to which the project targets priority ЗСВ problems' },
      { uk: 'коректність кошторису', en: 'the correctness of the cost estimate' },
      { uk: 'наявність підрядника', en: 'the presence of a contractor' },
    ],
    correct: 0,
    why: {
      uk: 'Валідність — «чи влучаємо у центр ваги» пріоритетної проблеми; це перший фільтр конкурсної процедури.',
      en: 'Validity — whether the project hits the “centre of gravity” of a priority problem; the first filter of the review procedure.',
    },
  },
  {
    id: 'q5c',
    lecture: 5,
    text: { uk: 'Гострота проблем ЗСВ визначається за ознаками:', en: 'The urgency of ЗСВ problems is determined by:' },
    options: [
      { uk: 'рівень показника, соціальне напруження і резерв часу', en: 'the indicator level, social tension and the time reserve' },
      { uk: 'кількість скарг у соцмережах', en: 'the number of complaints on social media' },
      { uk: 'думка голови ради', en: 'the mayor’s opinion' },
    ],
    correct: 0,
    why: {
      uk: 'Три ознаки з лекції: показник (стійкий розвиток → кризова область), ступінь напруження і часові обмеження — разом дають рівень гостроти 1–4.',
      en: 'Three features from the lecture: the indicator (stable → crisis area), the degree of tension and time constraints — together they give urgency levels 1–4.',
    },
  },

  // Лекція 6 · Планування, дерево цілей
  {
    id: 'q6a',
    lecture: 6,
    text: { uk: 'Дерево цілей побудовано правильно, якщо…', en: 'A goal tree is correct when…' },
    options: [
      { uk: 'кожне завдання служить підцілі, а підцілі — головній цілі', en: 'every task serves a sub-goal and every sub-goal serves the main goal' },
      { uk: 'цілі перелічено в алфавітному порядку', en: 'the goals are listed alphabetically' },
      { uk: 'кількість цілей дорівнює кількості робіт', en: 'the number of goals equals the number of tasks' },
    ],
    correct: 0,
    why: {
      uk: 'Вертикальна логіка «заради чого» — головний тест дерева: знизу вгору жодна робота не «висить у повітрі».',
      en: 'The vertical “for the sake of what” logic is the tree’s main test: bottom-up, no work floats without a purpose.',
    },
  },
  {
    id: 'q6b',
    lecture: 6,
    text: { uk: 'Що ставлять на вершину дерева цілей громади?', en: 'What sits at the top of a community’s goal tree?' },
    options: [
      { uk: 'головну мету, що розв’язує проблему ЗСВ', en: 'the main goal that solves the ЗСВ problem' },
      { uk: 'перелік підрядників', en: 'the list of contractors' },
      { uk: 'календарний план', en: 'the schedule' },
    ],
    correct: 0,
    why: {
      uk: 'Дерево росте від головної мети вниз: підцілі, потім завдання-роботи. Вершина — бажаний стан ЗСВ.',
      en: 'The tree grows from the main goal down: sub-goals, then tasks. The top is the desired state of the ЗСВ.',
    },
  },
  {
    id: 'q6c',
    lecture: 6,
    text: { uk: 'Планування змісту проєкту починається з…', en: 'Scope planning starts with…' },
    options: [
      { uk: 'чіткого визначення результату і меж проєкту', en: 'a clear definition of the result and project boundaries' },
      { uk: 'найму команди', en: 'hiring the team' },
      { uk: 'закупівель', en: 'procurement' },
    ],
    correct: 0,
    why: {
      uk: 'Без окреслених меж («що входить / що не входить») будь-який план розповзається: зміст — основа всіх наступних планів.',
      en: 'Without boundaries (“what is in / what is out”) any plan falls apart: scope underlies all later plans.',
    },
  },

  // Лекція 7 · WBS і бюджет
  {
    id: 'q7a',
    lecture: 7,
    text: { uk: 'Правило 100 % у WBS означає, що…', en: 'The 100% rule in a WBS means…' },
    options: [
      { uk: 'сума дочірніх елементів повністю покриває батьківський обсяг', en: 'child elements fully cover the parent scope' },
      { uk: '100 % робіт виконано в строк', en: '100% of tasks are done on time' },
      { uk: 'бюджет використано повністю', en: 'the budget is fully spent' },
    ],
    correct: 0,
    why: {
      uk: 'Повнота декомпозиції: без дублювань і «позаструктурних» робіт — інакше частина обсягу залишиться без оцінки і відповідального.',
      en: 'Completeness of decomposition: no duplicates, no outside works — otherwise part of the scope has no estimate or owner.',
    },
  },
  {
    id: 'q7b',
    lecture: 7,
    text: { uk: 'Бюджет проєкту коректно оцінювати…', en: 'A project budget is correctly estimated…' },
    options: [
      { uk: 'знизу вгору — від робіт WBS', en: 'bottom-up — from the WBS tasks' },
      { uk: 'згори вниз — «з неба» від ліміту', en: 'top-down — “from the sky” from a limit' },
      { uk: 'за аналогією з чужим проєктом без поправок', en: 'by analogy with someone else’s project without adjustments' },
    ],
    correct: 0,
    why: {
      uk: 'Оцінка від робіт WBS дає обґрунтовану суму; ліміт зверху можна використати лише як перевірку реалістичності.',
      en: 'Estimating from WBS tasks gives a justified sum; a top-down limit can only be used as a reality check.',
    },
  },
  {
    id: 'q7c',
    lecture: 7,
    text: { uk: 'Непередбачені витрати (резерв) у бюджеті проєкту — це…', en: 'Contingency (reserve) in a project budget is…' },
    options: [
      { uk: 'свідомо закладений запас на відомі невизначеності', en: 'a deliberate reserve for known uncertainties' },
      { uk: 'приховані зайві гроші «про запас»', en: 'hidden spare money “just in case”' },
      { uk: 'штраф за прострочення', en: 'a late-completion penalty' },
    ],
    correct: 0,
    why: {
      uk: 'Резерв — не «зайві гроші», а інструмент управління невизначеністю: без нього будь-яка несподіванка ламає бюджет.',
      en: 'A reserve is not “extra money” but a tool for managing uncertainty: without it any surprise breaks the budget.',
    },
  },

  // Лекція 8 · Мережевий аналіз
  {
    id: 'q8a',
    lecture: 8,
    text: { uk: 'Критичний шлях мережевого графіка — це…', en: 'The critical path of a network diagram is…' },
    options: [
      { uk: 'найдовший ланцюг залежних робіт; його затримка зриває строк проєкту', en: 'the longest chain of dependent tasks; its delay breaks the project deadline' },
      { uk: 'найдорожча робота проєкту', en: 'the most expensive task of the project' },
      { uk: 'шлях з найбільшою кількістю виконавців', en: 'the path with the most performers' },
    ],
    correct: 0,
    why: {
      uk: 'Строк визначає довжина ланцюга залежностей, а не ціна: критичні роботи не мають резерву часу.',
      en: 'The deadline is set by the chain length, not the cost: critical tasks have no time reserve.',
    },
  },
  {
    id: 'q8b',
    lecture: 8,
    text: { uk: 'Резерв часу некритичної роботи — це…', en: 'The float of a non-critical task is…' },
    options: [
      { uk: 'наскільки можна затримати роботу без зриву строку проєкту', en: 'how much the task can slip without breaking the project deadline' },
      { uk: 'час на відпустку виконавця', en: 'time off for the performer' },
      { uk: 'завжди нуль', en: 'always zero' },
    ],
    correct: 0,
    why: {
      uk: 'Резерв = пізній строк − ранній; витратив його повністю — робота стала критичною.',
      en: 'Float = late date − early date; once fully spent, the task becomes critical.',
    },
  },
  {
    id: 'q8c',
    lecture: 8,
    text: { uk: 'Що робити, якщо критичний шлях довший за доступний строк?', en: 'What to do if the critical path is longer than the available time?' },
    options: [
      { uk: 'стискати критичні роботи (паралелити, додати ресурси) або переглядати межі', en: 'compress critical tasks (parallelise, add resources) or revise boundaries' },
      { uk: 'просто зменшити оцінки тривалості на папері', en: 'simply shrink duration estimates on paper' },
      { uk: 'ігнорувати — «як-небудь зробимо»', en: 'ignore it — “we’ll manage somehow”' },
    ],
    correct: 0,
    why: {
      uk: 'Стискати має сенс лише критичний шлях: прискорення некритичних робіт строк не рухає. Присадування цифр — не план.',
      en: 'Only the critical path is worth compressing: speeding up non-critical tasks does not move the deadline. Adjusting numbers is not a plan.',
    },
  },

  // Лекція 9 · Команди, комунікації
  {
    id: 'q9a',
    lecture: 9,
    text: { uk: 'Ключ до міжвідомчої узгодженості проєкту:', en: 'The key to inter-agency alignment of a project:' },
    options: [
      { uk: 'регламентний комунікаційний план: хто, що, кому і коли передає', en: 'a formal communication plan: who passes what, to whom and when' },
      { uk: 'усні домовленості при зустрічах', en: 'verbal agreements at meetings' },
      { uk: 'спільний чат без правил', en: 'a shared chat without rules' },
    ],
    correct: 0,
    why: {
      uk: 'Комунікаційний план фіксує канали, періодичність і відповідальних — усні домовленості при конфлікті не доводяться.',
      en: 'A communication plan fixes channels, frequency and owners; verbal agreements cannot be enforced in a conflict.',
    },
  },
  {
    id: 'q9b',
    lecture: 9,
    text: { uk: 'Матриця відповідальності (наприклад, RACI) потрібна, щоб…', en: 'A responsibility matrix (e.g. RACI) is needed to…' },
    options: [
      { uk: 'виключити «відповідальні всі» і «відповідальний ніхто»', en: 'eliminate “everyone is responsible” and “nobody is responsible”' },
      { uk: 'розподілити зарплати', en: 'distribute salaries' },
      { uk: 'оформити відпустки', en: 'arrange leave' },
    ],
    correct: 0,
    why: {
      uk: 'Одна робота — один відповідальний (A), виконавці, кого інформують: матриця знімає типовий конфлікт «я думав, це робить інший».',
      en: 'One task — one accountable owner (A), plus performers and those informed: the matrix removes the classic “I thought someone else does it”.',
    },
  },
  {
    id: 'q9c',
    lecture: 9,
    text: { uk: 'Команда проєкту громади зазвичай…', en: 'A community project team usually…' },
    options: [
      { uk: 'збирається з різних відомств і організацій «на час проєкту»', en: 'is assembled from different agencies and organisations “for the duration”' },
      { uk: 'є постійним штатом міськради', en: 'is a permanent staff unit of the city council' },
      { uk: 'складається лише з підрядників', en: 'consists only of contractors' },
    ],
    correct: 0,
    why: {
      uk: 'Проєктна команда «на час» — причина особливої уваги до комунікацій: учасники не звикли працювати разом.',
      en: 'A temporary team is why communications matter so much: the members are not used to working together.',
    },
  },

  // Лекція 10 · Контроль, якість, зміни
  {
    id: 'q10a',
    lecture: 10,
    text: { uk: 'Контроль проєкту — це не «пошук винних», а…', en: 'Project control is not “looking for the guilty”, but…' },
    options: [
      { uk: 'порівняння фактів з планом і своєчасне коригування', en: 'comparing facts with the plan and correcting in time' },
      { uk: 'звітність заради звітності', en: 'reporting for reporting’s sake' },
      { uk: 'перевірка документів архіву', en: 'checking archive documents' },
    ],
    correct: 0,
    why: {
      uk: 'Контроль має служити рішенням: відхилення → причина → коригуюча дія. Інакше він лише споживає час команди.',
      en: 'Control must serve decisions: deviation → cause → corrective action. Otherwise it only consumes the team’s time.',
    },
  },
  {
    id: 'q10b',
    lecture: 10,
    text: { uk: 'Запит на зміну в проєкті коректно…', en: 'A change request should be…' },
    options: [
      { uk: 'оцінено за впливом на строк, бюджет і зміст — і лише потім схвалено або відхилено', en: 'assessed for impact on schedule, budget and scope — and only then approved or rejected' },
      { uk: 'прийнято одразу — «доробимо по ходу»', en: 'accepted immediately — “we’ll finish it along the way”' },
      { uk: 'відхилено автоматично', en: 'rejected automatically' },
    ],
    correct: 0,
    why: {
      uk: 'Управління змінами — це процедура: оцінка впливу, рішення власника змісту, фіксация в плані. Хаотичні зміни = зрив строків.',
      en: 'Change management is a procedure: impact assessment, the scope owner’s decision, plan update. Chaotic changes = missed deadlines.',
    },
  },
  {
    id: 'q10c',
    lecture: 10,
    text: { uk: 'Якість результату проєкту перевіряють…', en: 'The quality of a project’s result is checked…' },
    options: [
      { uk: 'за критеріями, визначеними ще на плануванні', en: 'against criteria defined back at planning' },
      { uk: 'на око після завершення', en: 'by eye after completion' },
      { uk: 'за кількістю витрачених коштів', en: 'by the amount of money spent' },
    ],
    correct: 0,
    why: {
      uk: 'Критерії якості — частина змісту: що не виміряно на вході, те неможливо перевірити на виході.',
      en: 'Quality criteria are part of the scope: what is not measured at the start cannot be checked at the end.',
    },
  },

  // Лекція 11 · Досьє ч.1: маркетинг, фінанси, економіка
  {
    id: 'q11a',
    lecture: 11,
    text: { uk: 'Маркетинговий аналіз у досьє проєкту перевіряє…', en: 'The marketing analysis in a project dossier checks…' },
    options: [
      { uk: 'чи є реальний попит/потреба на результат проєкту', en: 'whether there is real demand/need for the project’s result' },
      { uk: 'розцінки підрядників', en: 'contractor rates' },
      { uk: 'формат звітності', en: 'the reporting format' },
    ],
    correct: 0,
    why: {
      uk: 'Перший питання досьє: «хто і навіщо користуватиметься результатом?» Без попиту решта аналізу безглузда.',
      en: 'The first dossier question: “who will use the result and why?” Without demand, the rest of the analysis is pointless.',
    },
  },
  {
    id: 'q11b',
    lecture: 11,
    text: { uk: 'Економічний аналіз проєкту відрізняється від фінансового тим, що…', en: 'Economic analysis differs from financial analysis in that…' },
    options: [
      { uk: 'враховує ефекти для всієї громади, а не лише для власника кошторису', en: 'it accounts for effects on the whole community, not only the estimate owner' },
      { uk: 'не використовує гроші взагалі', en: 'does not use money at all' },
      { uk: 'вимірює лише кількість робочих місць', en: 'measures only the number of jobs' },
    ],
    correct: 0,
    why: {
      uk: 'Фінансовий аналіз — «в межах кошторису і доходів»; економічний — зовнішні ефекти, соціальні вигоди і витрати для громади.',
      en: 'Financial analysis looks “within the estimate and revenues”; economic analysis adds external effects and social benefits/costs for the community.',
    },
  },
  {
    id: 'q11c',
    lecture: 11,
    text: { uk: 'Сенс техніко-економічного обґрунтування (ТЕО):', en: 'The point of a feasibility study (FS):' },
    options: [
      { uk: 'довести реалістичність проєкту ДО виділення коштів', en: 'to prove the project is realistic BEFORE funds are allocated' },
      { uk: 'виправдати вже витрачені гроші', en: 'to justify money already spent' },
      { uk: 'формальність для звіту', en: 'a formality for the report' },
    ],
    correct: 0,
    why: {
      uk: 'ТЕО — серце передінвестиційної фази: попит, техніка, економіка, ризики — до рішення про фінансування.',
      en: 'The FS is the heart of the pre-investment phase: demand, technology, economics, risks — before the funding decision.',
    },
  },

  // Лекція 12 · Досьє ч.2: технічний, екологічний, правовий, соціальний
  {
    id: 'q12a',
    lecture: 12,
    text: { uk: 'Правовий аналіз проєкту перевіряє…', en: 'The legal analysis of a project checks…' },
    options: [
      { uk: 'земельні, дозвільні та регуляторні умови реалізації', en: 'land, permit and regulatory conditions of implementation' },
      { uk: 'кольори брендбуку', en: 'brand-book colours' },
      { uk: 'статутні документи донора', en: 'the donor’s charter documents' },
    ],
    correct: 0,
    why: {
      uk: 'Правовий аналіз знаходить блокери заздалегідь: право власності, дозволи, узгодження — без них проєкт зупиниться на півдорозі.',
      en: 'The legal analysis finds blockers early: ownership, permits, approvals — without them the project stalls halfway.',
    },
  },
  {
    id: 'q12b',
    lecture: 12,
    text: { uk: 'Соціальний аналіз досьє встановлює…', en: 'The social analysis of a dossier establishes…' },
    options: [
      { uk: 'зацікавлені сторони, їх очікування і вплив на проєкт', en: 'stakeholders, their expectations and influence on the project' },
      { uk: 'список спонсорів', en: 'the list of sponsors' },
      { uk: 'дизайн афіші', en: 'the poster design' },
    ],
    correct: 0,
    why: {
      uk: 'Соціальний аналіз = основа управління стейкхолдерами: хто виграє/втрачає, хто підтримає чи опиратиметься.',
      en: 'Social analysis underlies stakeholder management: who gains/loses, who will support or resist.',
    },
  },
  {
    id: 'q12c',
    lecture: 12,
    text: { uk: 'Екологічний аналіз потрібен, бо…', en: 'The environmental analysis is needed because…' },
    options: [
      { uk: 'наслідки для довкілля можуть заблокувати проєкт або накопичувати ризик громади', en: 'environmental effects can block the project or accumulate community risk' },
      { uk: 'це вимога кожного донора без винятків', en: 'it is the requirement of every donor without exception' },
      { uk: 'екологія не стосується міських проєктів', en: 'environment does not concern urban projects' },
    ],
    correct: 0,
    why: {
      uk: 'Екологічні наслідки — і законодавча вимога, і реальний ризик: пропущений аспект б’є і по строках, і по репутації.',
      en: 'Environmental effects are both a legal requirement and a real risk: a missed aspect hits deadlines and reputation alike.',
    },
  },

  // Лекція 13 · Ризики: виявлення
  {
    id: 'q13a',
    lecture: 13,
    text: { uk: 'Реєстр ризиків проєкту — це…', en: 'A project risk register is…' },
    options: [
      { uk: 'живий список ризиків з оцінками ймовірності, впливу і власниками', en: 'a living list of risks with probability, impact and owners' },
      { uk: 'одноразовий документ для звіту', en: 'a one-off document for the report' },
      { uk: 'перелік штрафів', en: 'a list of fines' },
    ],
    correct: 0,
    why: {
      uk: 'Реєстр оновлюється протягом проєкту: нові ризики входять, відпрацьовані закриваються. Без власника ризик «нічий».',
      en: 'The register is updated during the project: new risks enter, handled ones close. Without an owner a risk is “nobody’s”.',
    },
  },
  {
    id: 'q13b',
    lecture: 13,
    text: { uk: 'Ризик якісно оцінюють двома мірами:', en: 'A risk is qualitatively assessed by two measures:' },
    options: [
      { uk: 'ймовірність настання і сила впливу', en: 'probability of occurrence and impact severity' },
      { uk: 'вік і досвід керівника', en: 'the manager’s age and experience' },
      { uk: 'бюджет і строк', en: 'budget and deadline' },
    ],
    correct: 0,
    why: {
      uk: 'Матриця «ймовірність × вплив» розставляє пріоритети: першими опрацьовують червоний кут матриці.',
      en: 'The “probability × impact” matrix sets priorities: the red corner is handled first.',
    },
  },
  {
    id: 'q13c',
    lecture: 13,
    text: { uk: 'Яка помилка найчастіше робить аналіз ризиків марним?', en: 'Which mistake most often makes risk analysis useless?' },
    options: [
      { uk: 'формальний список «діяльна погода, пандемія» без прив’язки до конкретних робіт', en: 'a formal list “weather, pandemic” with no link to specific tasks' },
      { uk: 'занадто короткий список ризиків', en: 'a too-short list of risks' },
      { uk: 'занадто детальні розрахунки', en: 'too detailed calculations' },
    ],
    correct: 0,
    why: {
      uk: 'Ризик без «власника», роботи і плану реагування — декорація: корисність дає прив’язка до конкретних робіт WBS.',
      en: 'A risk without an “owner”, a task and a response plan is decoration: usefulness comes from linking to concrete WBS tasks.',
    },
  },

  // Лекція 14 · Реагування на ризики
  {
    id: 'q14a',
    lecture: 14,
    text: { uk: 'Чотири класичні стратегії реагування на загрозу:', en: 'The four classic strategies for responding to a threat:' },
    options: [
      { uk: 'уникнути, знизити, передати, прийняти', en: 'avoid, reduce, transfer, accept' },
      { uk: 'проігнорувати, приховати, відкласти, скасувати', en: 'ignore, hide, postpone, cancel' },
      { uk: 'збільшити бюджет, подовжити строк, звільнити, найняти', en: 'increase budget, extend deadline, fire, hire' },
    ],
    correct: 0,
    why: {
      uk: 'Уникнення (прибрати джерело), зниження (ймовірності/впливу), передача (страхування, підрядник), прийняття (резерв).',
      en: 'Avoid (remove the source), reduce (probability/impact), transfer (insurance, contractor), accept (reserve).',
    },
  },
  {
    id: 'q14b',
    lecture: 14,
    text: { uk: 'Страхування виконання контракту — це стратегія…', en: 'Insuring contract performance is the strategy of…' },
    options: [
      { uk: 'передачі ризику', en: 'risk transfer' },
      { uk: 'уникнення ризику', en: 'risk avoidance' },
      { uk: 'прийняття ризику', en: 'risk acceptance' },
    ],
    correct: 0,
    why: {
      uk: 'Страхування і гарантії передають фінансовий наслідок третій стороні за премію — класична передача.',
      en: 'Insurance and guarantees pass the financial consequence to a third party for a premium — classic transfer.',
    },
  },
  {
    id: 'q14c',
    lecture: 14,
    text: { uk: 'Вибір стратегії реагування визначається…', en: 'The choice of response strategy is determined by…' },
    options: [
      { uk: 'економікою реагування: вартість заходу проти очікуваного збитку', en: 'the economics of response: the cost of the measure versus the expected loss' },
      { uk: 'думкою найстаршого в команді', en: 'the opinion of the most senior team member' },
      { uk: 'розміром резерву', en: 'the size of the reserve' },
    ],
    correct: 0,
    why: {
      uk: 'Реагування дорожче за очікуваний збиток — недоцільне; дорожче за прибуток проєкту — треба переглядати проєкт.',
      en: 'A response more expensive than the expected loss is pointless; more expensive than the project’s benefit — the project itself must be revisited.',
    },
  },

  // Лекція 15 · Моделювання ризиків
  {
    id: 'q15a',
    lecture: 15,
    text: { uk: 'Очікуване значення грошового результату (EMV) — це…', en: 'Expected monetary value (EMV) is…' },
    options: [
      { uk: 'сума добутків «наслідок × ймовірність» по всіх сценаріях', en: 'the sum of “outcome × probability” products across all scenarios' },
      { uk: 'найбільш оптимістичний сценарій', en: 'the most optimistic scenario' },
      { uk: 'середній арифметичний бюджет', en: 'the arithmetic mean of budgets' },
    ],
    correct: 0,
    why: {
      uk: 'Дерево рішень: кожна гілка — наслідок з ймовірністю; їх зважена сума й є EMV — основа порівняння рішень в умовах невизначеності.',
      en: 'Decision tree: each branch is an outcome with a probability; their weighted sum is the EMV — the basis for comparing decisions under uncertainty.',
    },
  },
  {
    id: 'q15b',
    lecture: 15,
    text: { uk: 'Дерево рішень допомагає, бо…', en: 'A decision tree helps because…' },
    options: [
      { uk: 'розкладає рішення на варіанти, шанси і наслідки — видимою стає ціна невизначеності', en: 'it breaks a decision into options, chances and outcomes — the price of uncertainty becomes visible' },
      { uk: 'гарантує виграш', en: 'it guarantees a win' },
      { uk: 'замінює бюджет', en: 'it replaces the budget' },
    ],
    correct: 0,
    why: {
      uk: 'Дерево не прибирає невизначеність — воно робить її вимірюваною: видно, де рішення залежать від шансів подій.',
      en: 'The tree does not remove uncertainty — it makes it measurable: you see where decisions depend on the chances of events.',
    },
  },
  {
    id: 'q15c',
    lecture: 15,
    text: { uk: 'Чутливість проєкту до фактора — це…', en: 'A project’s sensitivity to a factor is…' },
    options: [
      { uk: 'наскільки змінюється результат при зміні фактора на одиницю', en: 'how much the result changes when the factor changes by one unit' },
      { uk: 'наскільки фактор чутливий до критики', en: 'how sensitive the factor is to criticism' },
      { uk: 'швидкість розрахунку моделі', en: 'the speed of model calculation' },
    ],
    correct: 0,
    why: {
      uk: 'Аналіз чутливості показує, який фактор «крутить» результат сильніше за інших — саме його опрацьовують і контролюють.',
      en: 'Sensitivity analysis shows which factor moves the result the most — that factor gets attention and control.',
    },
  },

  // Лекція 16 · Підсумкова: гранти, заявка
  {
    id: 'q16a',
    lecture: 16,
    text: { uk: 'Заявка на відбудову (капстоун) готує…', en: 'The recovery application (capstone) prepares…' },
    options: [
      { uk: 'комплект: обґрунтування, цілі, WBS, бюджет, ризики і план моніторингу', en: 'a package: justification, goals, WBS, budget, risks and a monitoring plan' },
      { uk: 'лише кошторис', en: 'only the cost estimate' },
      { uk: 'презентацію для ЗМІ', en: 'a media presentation' },
    ],
    correct: 0,
    why: {
      uk: 'Заявка — фінальний продукт курсу: всі інструменти тем 1–15 зібрані в один документ-паспорт проєкту.',
      en: 'The application is the course’s final product: the tools of topics 1–15 assembled into one project-passport document.',
    },
  },
  {
    id: 'q16b',
    lecture: 16,
    text: { uk: 'Фандрайзинг громади — це…', en: 'Community fundraising is…' },
    options: [
      { uk: 'систематичний пошук і комбінування джерел фінансування', en: 'the systematic search and combination of funding sources' },
      { uk: 'разовий збір пожертв', en: 'a one-off donation drive' },
      { uk: 'залучення кредитів за будь-якою ціною', en: 'raising loans at any price' },
    ],
    correct: 0,
    why: {
      uk: 'Реальні проєкти громади живляться з кількох джерел (бюджет, донори, співфінансування) — уміння комбінувати і є компетенція.',
      en: 'Real community projects draw on several sources (budget, donors, co-funding) — combining them is the competence itself.',
    },
  },
  {
    id: 'q16c',
    lecture: 16,
    text: { uk: 'Що найчастіше стає причиною відмови грантової заявці громади?', en: 'What most often causes a community’s grant application to be rejected?' },
    options: [
      { uk: 'нескладність проблеми з пріоритетами донора і відсутність вимірюваних результатів', en: 'misalignment of the problem with the donor’s priorities and the absence of measurable results' },
      { uk: 'занадто акуратне оформлення', en: 'neat formatting' },
      { uk: 'занадто малий бюджет', en: 'a too-small budget' },
    ],
    correct: 0,
    why: {
      uk: 'Донор купує результат, вимірюваний і прив’язаний до своїх пріоритетів; «дай грошей на ремонт» без показників — типова відмова.',
      en: 'A donor buys a measurable result aligned with its priorities; “give money for repairs” without indicators is a typical rejection.',
    },
  },
]

// ---------------- ЧАСТИНА Б · СИЛЬНА ВІДПОВІДЬ ----------------

export const STRONG_BANK: StrongQ[] = [
  {
    id: 's1',
    lecture: 1,
    question: { uk: 'Білет: «Поняття проєкту та його відмінність від поточної діяльності». Яка відповідь отримає вищий бал?', en: 'Ticket: “The concept of a project and its difference from ongoing activity”. Which answer scores higher?' },
    options: [
      { uk: 'Ознаки проєкту (унікальність, строк, результат) → пари «проєкт/рутина» на прикладах громади → чому розмежування критичне для бюджету', en: 'Project features (uniqueness, deadline, result) → “project/routine” pairs with community examples → why the distinction is critical for the budget' },
      { uk: 'Довге есе про важливість розвитку громади без визначень', en: 'A long essay on community development without definitions' },
      { uk: 'Одне визначення, скопійоване з підручника', en: 'One definition copied from the textbook' },
    ],
    correct: 0,
    why: {
      uk: 'Формула сильної відповіді: визначення через ознаки → класифікація з прикладами → зв’язок з практикою. Есе без визначень — мінімум балів.',
      en: 'The strong-answer formula: definition through features → classification with examples → link to practice. An essay without definitions earns minimal marks.',
    },
  },
  {
    id: 's2',
    lecture: 4,
    question: { uk: 'Білет: «Критерії ефективності інвестиційних проєктів». Що обов’язково містить повна відповідь?', en: 'Ticket: “Criteria of investment project efficiency”. What must a complete answer contain?' },
    options: [
      { uk: 'NPV, IRR, строк окупності + ієрархія (NPV головний) + коли критерії конфліктують', en: 'NPV, IRR, payback + the hierarchy (NPV first) + when the criteria conflict' },
      { uk: 'Лише формулу NPV', en: 'Only the NPV formula' },
      { uk: 'Перелік назв методів без пояснень', en: 'A list of method names without explanations' },
    ],
    correct: 0,
    why: {
      uk: 'Перелік без ієрархії і конфліктів — довідник, а не відповідь: екзаменатор шукає розуміння ВИБОРУ, а не переліку.',
      en: 'A list without hierarchy and conflicts is a reference book, not an answer: the examiner looks for understanding of CHOICE, not a list.',
    },
  },
  {
    id: 's3',
    lecture: 5,
    question: { uk: 'Білет: «Трифакторна модель соціальної корисності». Як показати розуміння, а не запам’ятовування?', en: 'Ticket: “The three-factor model of social utility”. How to show understanding, not memorisation?' },
    options: [
      { uk: 'Три фактори + гіпотеза моделі + приклад експертизи заявки з курсу (валідність → результативність → гострота)', en: 'Three factors + the model’s hypothesis + a worked example from the course (validity → effectiveness → urgency)' },
      { uk: 'Три терміни з назвою підручника', en: 'Three terms plus the textbook name' },
      { uk: 'Визначення «соціальної корисності» словником', en: 'A dictionary definition of “social utility”' },
    ],
    correct: 0,
    why: {
      uk: 'Модель оживає на прикладі: заявка, що б’є у центр ваги гострої ЗСВ і розв’язує проблему радикально — це і є максимальна корисність.',
      en: 'The model comes alive on an example: an application hitting the centre of gravity of an acute ЗСВ and solving it radically — that is maximum utility.',
    },
  },
  {
    id: 's4',
    lecture: 8,
    question: { uk: 'Білет: «Мережеве планування і критичний шлях». Найсильніша відповідь:', en: 'Ticket: “Network planning and the critical path”. The strongest answer:' },
    options: [
      { uk: 'Визначення критичного шляху → резерв часу → приклад стискання строку (паралелізація робіт) і ціна прискорення', en: 'Definition of the critical path → float → an example of schedule compression (parallel tasks) and the cost of speeding up' },
      { uk: 'Малюнок стрілок без пояснення резервів', en: 'An arrow diagram without explaining floats' },
      { uk: 'Теза «зробимо все якнайшвидше»', en: 'The thesis “we will do everything as fast as possible”' },
    ],
    correct: 0,
    why: {
      uk: 'Поняття → механізм → приклад з ціною рішення: стискання критичного шляху коштує ресурсів, і екзаменатор чекає саме цей зв’язок.',
      en: 'Concept → mechanism → a priced example: compressing the critical path costs resources, and the examiner expects exactly that link.',
    },
  },
  {
    id: 's5',
    lecture: 13,
    question: { uk: 'Білет: «Ідентифікація та якісна оцінка ризиків». Що робить відповідь повною?', en: 'Ticket: “Risk identification and qualitative assessment”. What makes the answer complete?' },
    options: [
      { uk: 'Реєстр ризиків → матриця ймовірність × вплив → приклад: ризик банкрутства підрядника з власником і тригером', en: 'The risk register → the probability × impact matrix → an example: contractor bankruptcy risk with an owner and a trigger' },
      { uk: 'Список з десяти ризиків без оцінок', en: 'A list of ten risks without assessments' },
      { uk: 'Визначення «ризику» з двома прикладами стихій', en: 'A definition of “risk” with two weather examples' },
    ],
    correct: 0,
    why: {
      uk: 'Реєстр + матриця + живий приклад з власником: ризик без відповідального і тригера не управлінський.',
      en: 'Register + matrix + a live example with an owner: a risk without an owner and trigger is not managerial.',
    },
  },
  {
    id: 's6',
    lecture: 14,
    question: { uk: 'Білет: «Стратегії реагування на ризики». Найсильніша відповідь:', en: 'Ticket: “Risk response strategies”. The strongest answer:' },
    options: [
      { uk: 'Чотири стратегії + правило вибору (економіка реагування) + приклад: гарантія авансу після кейсу банкрутства підрядника', en: 'Four strategies + the choice rule (response economics) + an example: an advance guarantee after the contractor bankruptcy case' },
      { uk: 'Перелік чотирьох слів без пояснень', en: 'A list of four words without explanations' },
      { uk: 'Оповідання про складнощі будівництва', en: 'A story about construction hardships' },
    ],
    correct: 0,
    why: {
      uk: 'Стратегії + критерій + живий приклад із курсу: ви показуєте, що стратегію можна ВИБРАТИ, а не лише назвати.',
      en: 'Strategies + a criterion + a live example from the course: you show the strategy can be CHOSEN, not only named.',
    },
  },
  {
    id: 's7',
    lecture: 7,
    question: { uk: 'Білет: «WBS і оцінка вартості». Що продемонструє найкраще розуміння теми?', en: 'Ticket: “WBS and cost estimation”. What demonstrates the best understanding?' },
    options: [
      { uk: 'Правило 100 % → декомпозиція робіт → оцінка знизу вгору → резерв на невизначеність, з прикладом бюджету громади', en: 'The 100% rule → task decomposition → bottom-up estimation → a contingency reserve, with a community budget example' },
      { uk: 'Формула суми витрат без WBS', en: 'A cost-sum formula without a WBS' },
      { uk: 'Твердження «бюджет складає бухгалтерія»', en: 'The claim “accounting prepares the budget”' },
    ],
    correct: 0,
    why: {
      uk: 'Бюджет без WBS — «стеля від стелі»: сильна відповідь завжди показує ланцюжок «роботи → оцінка → резерв».',
      en: 'A budget without a WBS is “a ceiling off a ceiling”: a strong answer always shows the chain “tasks → estimate → reserve”.',
    },
  },
  {
    id: 's8',
    lecture: 16,
    question: { uk: 'Білет: «Структура заявки на фінансування відбудови». Яка відповідь на максимальний бал?', en: 'Ticket: “The structure of a recovery funding application”. Which answer earns full marks?' },
    options: [
      { uk: 'Проблема ЗСВ з даними → мета і результати (вимірювані) → WBS і бюджет → ризики → план моніторингу → стійкість після завершення', en: 'A ЗСВ problem with data → goal and measurable results → WBS and budget → risks → a monitoring plan → sustainability after completion' },
      { uk: 'Лист-просьба «допоможіть відремонтувати»', en: 'A letter “please help us repair”' },
      { uk: 'Кошторис без обґрунтування проблеми', en: 'A cost estimate without problem justification' },
    ],
    correct: 0,
    why: {
      uk: 'Заявка — паспорт проєкту: донор читає проблему → результат → бюджет → ризики → стійкість. Кожен блок вимірюваний.',
      en: 'An application is a project passport: the donor reads problem → result → budget → risks → sustainability. Every block is measurable.',
    },
  },
]

// ---------------- ЧАСТИНА В · ПРАКТИЧНІ ЗАВДАННЯ ----------------

export const PRACT_BANK: PracTask[] = [
  {
    id: 'p1',
    lecture: 5,
    title: { uk: 'Практичне завдання: конкурс заявок', en: 'Practical task: the application review' },
    intro: {
      uk: 'Конкурс громади: дві заявки однакового бюджету. Заявка А б’є у найгострішу ЗСВ (водопостачання, кризова область), розв’язує проблему частково. Заявка Б — менш пріоритетна ЗСВ (культура, стійкий розвиток), але розв’язує проблему радикально. Який висновок за трифакторною моделлю?',
      en: 'A community grant review: two applications of equal budget. Application A targets the most acute ЗСВ (water supply, crisis area) but solves the problem partially. Application B targets a less urgent ЗСВ (culture, stable area) but solves its problem radically. What is the conclusion under the three-factor model?',
    },
    options: [
      {
        text: { uk: 'Розв’язання за моделлю: порівняти фактори парно; тут вони конфліктують → підключити третій фактор (гострота) і профіль громади; аргументована перевага А з запитом доопрацювати масштаб у Б', en: 'Model-based: compare the factors pairwise; they conflict here → bring in the third factor (urgency) and the community profile; a justified preference for A with a request to scale up B' },
        quality: 'best',
        outcome: {
          uk: 'Модель застосована як інструмент вибору, а не лозунг: конфлікт факторів показано і розв’язано. Повний бал.',
          en: 'The model is used as a decision tool, not a slogan: the conflict of factors is shown and resolved. Full marks.',
        },
      },
      {
        text: { uk: 'А — бо «вода важливіша за культуру», без розбору факторів', en: 'A — because “water is more important than culture”, without factor analysis' },
        quality: 'ok',
        outcome: {
          uk: 'Інтуїція правильна, але модель не застосована: така відповідь не переноситься на інші конкурси. Частка балів.',
          en: 'The intuition is right, but the model is not applied: such an answer does not transfer to other reviews. Partial marks.',
        },
      },
      {
        text: { uk: 'Б — бо «радикальність завжди перемагає»', en: 'B — because “radicality always wins”' },
        quality: 'poor',
        outcome: {
          uk: 'Жоден фактор не «завжди»: ігнорування гострої кризової ЗСВ суперечить гіпотезі моделі. Мінімум балів.',
          en: 'No factor “always wins”: ignoring an acute crisis ЗСВ contradicts the model’s hypothesis. Minimal marks.',
        },
      },
    ],
  },
  {
    id: 'p2',
    lecture: 8,
    title: { uk: 'Практичне завдання: зрив строку', en: 'Practical task: a deadline slip' },
    intro: {
      uk: 'Проєкт відновлення парку: строк 4 місяці. Затримка поставки плитки (некритична робота з резервом 3 тижні) — 2 тижні; затримка розведення мереж (критична робота) — 3 тижні. Директор пропонує «просто перенести кінцевий строк». Ваше рішення?',
      en: 'A park restoration project: deadline in 4 months. Tile delivery (a non-critical task with a 3-week float) is late by 2 weeks; utility relocation (a critical task) is late by 3 weeks. The director suggests “just moving the deadline”. Your decision?',
    },
    options: [
      {
        text: { uk: 'Перерахувати графік: некритична затримка поглинається резервом; критична — стиснути (паралельні бригади, додаткова зміна) з оцінкою вартості і ризику якості; строк тримаємо', en: 'Recalculate the schedule: the non-critical delay is absorbed by float; the critical one is compressed (parallel crews, an extra shift) with cost and quality-risk assessment; the deadline holds' },
        quality: 'best',
        outcome: {
          uk: 'Розрізнено резерв і критичний шлях, запропоновано виміряний вихід. Це і є управління строком. Повний бал.',
          en: 'Float and the critical path are distinguished, a measured way out is proposed. That is deadline management. Full marks.',
        },
      },
      {
        text: { uk: 'Прийняти перенесення строку без аналізу — «три тижні і три тижні»', en: 'Accept the deadline change without analysis — “three weeks plus three weeks”' },
        quality: 'ok',
        outcome: {
          uk: 'Втрачено 3 тижні резерву некритичної роботи: рішення дорожче, ніж необхідно. Частка балів.',
          en: 'Three weeks of the non-critical task’s float are wasted: the decision is costlier than necessary. Partial marks.',
        },
      },
      {
        text: { uk: 'Наказати всім «працювати швидше» без зміни графіка', en: 'Order everyone to “work faster” without changing the schedule' },
        quality: 'poor',
        outcome: {
          uk: 'Лозунг не є планом: без перерахунку залежностей невідомо, чи взагалі можливо прискорити. Мінімум балів.',
          en: 'A slogan is not a plan: without recalculating dependencies, whether speeding up is even possible remains unknown. Minimal marks.',
        },
      },
    ],
  },
  {
    id: 'p3',
    lecture: 14,
    title: { uk: 'Практичне завдання: ризик підрядника', en: 'Practical task: the contractor risk' },
    intro: {
      uk: 'Громада платить аванс 30 % новому підряднику. Ринкова розвідка: фірма молода, без виконаних об’єктів, ціна на 15 % нижча за ринок. Ймовірність банкрутства помітна, вплив — зупинка проєкту і втрата авансу. Оберіть реагування.',
      en: 'The community pays a 30% advance to a new contractor. Market intelligence: a young firm, no completed objects, price 15% below market. Bankruptcy probability is noticeable, impact — project stoppage and loss of the advance. Choose the response.',
    },
    options: [
      {
        text: { uk: 'Комбінація: гарантія авансу/банківська гарантія (передача) + помірний аванс з поетапною оплатою за фактом приймання (зниження) + план-Б підрядника', en: 'A combination: an advance/bank guarantee (transfer) + a moderate advance with stage payments on acceptance (reduction) + a backup contractor plan-B' },
        quality: 'best',
        outcome: {
          uk: 'Реагування за економікою: захист коштує менше за очікуваний збиток, стратегії комбіновано. Повний бал.',
          en: 'Response by economics: protection costs less than the expected loss, strategies combined. Full marks.',
        },
      },
      {
        text: { uk: 'Прийняти ризик: «ринок такий, головне дешево»', en: 'Accept the risk: “the market is like this, cheap is what matters”' },
        quality: 'ok',
        outcome: {
          uk: 'Прийняття без розрахунку резерву і плану-Б — свідомий ризик втрати 30 % кошторису. Частка балів.',
          en: 'Acceptance without a reserve calculation and plan-B is a conscious risk of losing 30% of the estimate. Partial marks.',
        },
      },
      {
        text: { uk: 'Нічого не робити до банкрутства, потім судитися', en: 'Do nothing until bankruptcy, then litigate' },
        quality: 'poor',
        outcome: {
          uk: 'Суд після банкрутства зазвичай повертає малу частину грошей і роки часу: реагування після події — не управління ризиком. Мінімум балів.',
          en: 'Litigation after bankruptcy usually recovers a small share of the money and takes years: reacting after the event is not risk management. Minimal marks.',
        },
      },
    ],
  },
  {
    id: 'p4',
    lecture: 4,
    title: { uk: 'Практичне завдання: два проєкти водопостачання', en: 'Practical task: two water-supply projects' },
    intro: {
      uk: 'Проєкт А: інвестиції 10 млн, потоки 3 млн на рік протягом 5 років. Проєкт Б: інвестиції 8 млн, потоки 2,2 млн на рік протягом 6 років. Ставка дисконтування однакова. Обґрунтуйте вибір.',
      en: 'Project A: investment of 10m, flows of 3m a year for 5 years. Project B: investment of 8m, flows of 2.2m a year for 6 years. The discount rate is the same. Justify the choice.',
    },
    options: [
      {
        text: { uk: 'Порахувати NPV обох за однаковою ставкою; якщо близькі — порівняти строк окупності і ризики довшого циклу Б; рішення з розрахунком, а не «на око»', en: 'Compute both projects’ NPV at the same rate; if close — compare payback and the risks of B’s longer cycle; decide with a calculation, not “by eye”' },
        quality: 'best',
        outcome: {
          uk: 'Критерій + розрахунок + доповнення строком і ризиком: повна відповідь рівня «20 з 20».',
          en: 'Criterion + calculation + payback and risk supplements: a complete, “20 of 20” answer.',
        },
      },
      {
        text: { uk: 'Б — бо «дешевше інвестувати», без дисконтування', en: 'B — because “it is cheaper to invest”, without discounting' },
        quality: 'ok',
        outcome: {
          uk: '«Дешевше» без потоків і ставки — не критерій: можливі втрати цінності громади. Частка балів.',
          en: '“Cheaper” without flows and a rate is not a criterion: community value may be lost. Partial marks.',
        },
      },
      {
        text: { uk: 'А — бо «більші потоки», без розрахунку NPV', en: 'A — because “the flows are bigger”, without NPV' },
        quality: 'poor',
        outcome: {
          uk: 'Потоки без дисконтування і інвестицій не порівнювані: рішення без розрахунку. Мінімум балів.',
          en: 'Flows without discounting and investment are not comparable: a decision without calculation. Minimal marks.',
        },
      },
    ],
  },
  {
    id: 'p5',
    lecture: 7,
    title: { uk: 'Практичне завдання: бюджет стадіону', en: 'Practical task: the stadium budget' },
    intro: {
      uk: 'Заявка громади: «Благоустрій стадіону — 5 млн». Робіт у заявці немає, є лише загальна сума і три фото. Ваші дії як експерта конкурсної комісії.',
      en: 'A community application: “Stadium improvement — 5m”. The application lists no tasks, only a total and three photos. You are the review board expert. What do you do?',
    },
    options: [
      {
        text: { uk: 'Повернути на доопрацювання: вимагати декомпозицію робіт (WBS), оцінку кожної роботи, джерела цін і резерв — бо сума без робіт не перевіряється', en: 'Return for revision: require a task decomposition (WBS), an estimate per task, price sources and a reserve — a sum without tasks cannot be verified' },
        quality: 'best',
        outcome: {
          uk: 'Правило 100 % застосоване до експертизи: неперевірюваний бюджет = невалідна заявка. Повний бал.',
          en: 'The 100% rule applied to review: an unverifiable budget = an invalid application. Full marks.',
        },
      },
      {
        text: { uk: 'Пропустити: сума виглядає «нормальною для таких об’єктів»', en: 'Pass it: the amount “looks normal for such objects”' },
        quality: 'ok',
        outcome: {
          uk: 'Експерт став біржею для розбазарювання: без WBS неможливо ні контролювати, ні приймати роботи. Частка балів.',
          en: 'The expert has opened the door to arbitrariness: without a WBS neither control nor acceptance is possible. Partial marks.',
        },
      },
      {
        text: { uk: 'Відхилити без пояснень — «некомплект»', en: 'Reject without explanations — “incomplete”' },
        quality: 'poor',
        outcome: {
          uk: 'Відмова без вимог знецінює конкурс: заявники не знають, що виправити. Мінімум балів.',
          en: 'A rejection without requirements devalues the review: applicants do not know what to fix. Minimal marks.',
        },
      },
    ],
  },
  {
    id: 'p6',
    lecture: 15,
    title: { uk: 'Практичне завдання: дерево рішень', en: 'Practical task: the decision tree' },
    intro: {
      uk: 'Громада обирає: (а) відбудувати залу самостійно — успіх 0,7, ефект +8 млн; невдача (перерозхід) −4 млн; (б) передати партнеру-фонду — гарантоване +3 млн. Яке рішення і чому?',
      en: 'A community chooses: (a) rebuild the hall on its own — success 0.7, effect +8m; failure (overrun) −4m; (b) hand over to a partner foundation — a guaranteed +3m. Which decision and why?',
    },
    options: [
      {
        text: { uk: 'Порахувати EMV: (а) 0,7×8 + 0,3×(−4) = +4,4 млн проти (б) +3 млн → обрати (а) з планом реагування на ризик перерозходу', en: 'Compute the EMV: (a) 0.7×8 + 0.3×(−4) = +4.4m versus (b) +3m → choose (a) with a cost-overrun response plan' },
        quality: 'best',
        outcome: {
          uk: 'EMV + управління ризиком рішення: невизначеність стала вимірюваною. Повний бал.',
          en: 'EMV + managing the decision’s risk: uncertainty has become measurable. Full marks.',
        },
      },
      {
        text: { uk: '(б) — бо «гарантоване надійніше», без розрахунку', en: '(b) — because “guaranteed is safer”, without calculation' },
        quality: 'ok',
        outcome: {
          uk: 'Консервативне рішення без порівняння цінності: громада втрачає 1,4 млн очікуваного ефекту. Частка балів.',
          en: 'A conservative choice without comparing value: the community loses 1.4m of expected effect. Partial marks.',
        },
      },
      {
        text: { uk: '(а) — бо «більше ефект», не рахуючи ймовірність невдачі', en: '(a) — because “the effect is bigger”, ignoring the failure probability' },
        quality: 'poor',
        outcome: {
          uk: 'Ігнорування ймовірності — найтиповіша помилка дерева рішень: 8 млн не гарантовані. Мінімум балів.',
          en: 'Ignoring probability is the most common tree mistake: 8m are not guaranteed. Minimal marks.',
        },
      },
    ],
  },
]

// ---------------- ГЕНЕРАЦІЯ БІЛЕТІВ ----------------

/** Детермінований PRNG на базі FNV-1a (як shuffledFor у scenario.ts):
 *  білет №N однаковий для всіх студентів і при кожному відкритті. */
function seededRandom(seed: number): () => number {
  let h = 0x811c9dc5 ^ seed
  for (let i = 0; i < 8; i++) {
    h ^= seed >>> (i * 4)
    h = Math.imul(h, 0x01000193) >>> 0
  }
  return () => {
    h ^= h << 13
    h >>>= 0
    h ^= h >>> 17
    h ^= h << 5
    h >>>= 0
    return h / 0x100000000
  }
}

export const TICKET_COUNT = 24

export interface ExamTicket {
  no: number
  /** частина А: 6 тестових питань з різних лекцій */
  mcq: ExamQ[]
  /** частина Б: питання сильної відповіді */
  strong: StrongQ
  /** частина В: практичне завдання */
  pract: PracTask
}

/** Бали білету: частина А 6×10 = 60, Б = 20, В = 20 → разом 100 */
export const MCQ_POINTS = 10
export const STRONG_POINTS = 20
export const PRACT_POINTS = 20
export const TICKET_MAX = 100

/** Зібрати білет №no (1…TICKET_COUNT): детерміновано, без повторів тем. */
export function buildTicket(no: number): ExamTicket {
  const n = ((no - 1) % TICKET_COUNT) + 1
  const rnd = seededRandom(n * 7919 + 104729)
  const pick = <T,>(arr: T[], used: Set<number>): T => {
    for (let k = 0; k < 40; k++) {
      const i = Math.floor(rnd() * arr.length)
      if (!used.has(i)) {
        used.add(i)
        return arr[i]
      }
    }
    const i = Math.floor(rnd() * arr.length)
    used.add(i)
    return arr[i]
  }
  // частина А: 6 питань з 6 РІЗНИХ лекцій (покриття курсу)
  const lectures: number[] = []
  const mcq: ExamQ[] = []
  const usedQ = new Set<number>()
  const lecturesShuffled = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16].sort(() => rnd() - 0.5)
  for (const lec of lecturesShuffled) {
    if (mcq.length >= 6) break
    const pool = MCQ_BANK.filter((q) => q.lecture === lec)
    if (pool.length === 0) continue
    const q = pick(pool, usedQ)
    mcq.push(q)
    lectures.push(lec)
  }
  // якщо менше 6 (не повинно статись) — добираємо з усього банку
  if (mcq.length < 6) {
    for (const q of MCQ_BANK) {
      if (mcq.length >= 6) break
      if (!mcq.includes(q)) mcq.push(q)
    }
  }
  const strong = STRONG_BANK[Math.floor(rnd() * STRONG_BANK.length)]
  const pract = PRACT_BANK[Math.floor(rnd() * PRACT_BANK.length)]
  return { no: n, mcq, strong, pract }
}

// ---------------- ШКАЛИ ОЦІНЮВАННЯ ----------------

/** ECTS підсумкової оцінки — за таблицею 5 робочої програми
 *  (методичка викладача, розд. 4.4): підсумкова оцінка складається
 *  з попередніх балів поточного контролю (до 50) та оцінки за
 *  екзамен (до 50). Допуск до екзамену — від 21 бала. */
export function ectsOf(pct: number): { grade: string; labelUk: string; labelEn: string } {
  if (pct >= 90) return { grade: 'A', labelUk: 'відмінно', labelEn: 'excellent' }
  if (pct >= 80) return { grade: 'B', labelUk: 'добре', labelEn: 'good' }
  if (pct >= 70) return { grade: 'C', labelUk: 'добре', labelEn: 'good' }
  if (pct >= 66) return { grade: 'D', labelUk: 'задовільно', labelEn: 'satisfactory' }
  if (pct >= 60) return { grade: 'E', labelUk: 'задовільно', labelEn: 'satisfactory' }
  if (pct >= 21) return { grade: 'FX', labelUk: 'незадовільно, з можливістю перескладання', labelEn: 'fail, retake possible' }
  return { grade: 'F', labelUk: 'незадовільно, з обов\'язковим повторним вивченням дисципліни', labelEn: 'fail, course must be repeated' }
}

/** Внесок білету в екзаменаційні бали дисципліни:
 *  бальна шкала дисципліни = 30 семінари + 10 КР + 10 індивідуальні
 *  + 50 екзамен. Білет старого зразка (100 балів) давав половину
 *  суми; друкований білет (exam-tickets.ts, 50 балів) зараховується
 *  в екзамен прямо. */
export function disciplineContribution(pct: number): number {
  return Math.round(pct / 2)
}
