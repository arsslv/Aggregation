// Данные исходной карты AI-академии. Снимок, а не актуальный рейтинг.
export const snapshot = 'август 2026';
export const sources = [
  {label: 'Artificial Analysis · все модели', url: 'https://artificialanalysis.ai/models'},
  {label: 'LM Arena · leaderboard', url: 'https://arena.ai/leaderboard'},
] as const;

export type Model = {
  name: string;
  vendor: string;
  one: string;
  strengths: readonly string[];
  notWhen: string;
  facts: readonly string[];
  specifics: string;
  metrics: {intel: number | null; version?: string; speed: string; context: string; cost: number; note: string};
};

export const models = {
  claude: {
    name: 'Claude', vendor: 'Anthropic',
    one: 'Длинный контекст и сложные рассуждения — «думающий напарник».',
    strengths: ['Аналитика и стратегия', 'Написание и разбор кода (SWE-Bench)', 'Большой документ целиком', 'Сложная логика, длинные цепочки', 'Работа в Projects (своя база знаний)'],
    notWhen: 'Нужна генерация картинок или в первую очередь свежий веб-поиск со ссылками.',
    facts: ['Контекст: до 1M токенов', 'Вход: текст, картинки, PDF', 'Выход: только текст', 'Веб-поиск: есть', 'Облако'],
    specifics: 'Projects (база знаний), артефакты, computer use.',
    metrics: {intel: 61, version: 'Opus 5', speed: 'низкая · «думает» дольше', context: '1M токенов', cost: 3, note: 'В исходном снимке — первое место по индексу интеллекта, SWE-Bench Pro ~79%.'},
  },
  chatgpt: {
    name: 'ChatGPT / GPT', vendor: 'OpenAI',
    one: 'Универсал «всё-в-одном»: текст, данные, картинки, голос.',
    strengths: ['Данные и таблицы (Code Interpreter)', 'Быстрый универсальный помощник', 'Нужны картинки тут же', 'Голосовой режим'],
    notWhen: 'Нужны строгие источники под каждым фактом (сравни с Perplexity) или важна позиция в независимом индексе интеллекта.',
    facts: ['Контекст: до 1M токенов', 'Вход: текст, картинки, PDF, голос', 'Выход: текст и картинки', 'Веб-поиск: есть', 'Облако'],
    specifics: 'Code Interpreter, Custom GPTs, голос, computer use.',
    metrics: {intel: 59, version: 'GPT-5.6 Sol', speed: 'средняя · Sol медленнее Terra/Luna', context: '1M токенов', cost: 3, note: 'В исходном снимке — второе место по индексу среди вендоров и лидерство в Coding Agent Index.'},
  },
  gemini: {
    name: 'Gemini', vendor: 'Google',
    one: 'Аудио и видео на вход, интеграция с инструментами Google.',
    strengths: ['Работа внутри Chrome / Sheets / Workspace (split-view)', 'Анализ аудио и видео', 'Очень длинные материалы'],
    notWhen: 'Не пользуешься экосистемой Google и под задачу есть более точечный инструмент.',
    facts: ['Контекст: до 1M токенов', 'Вход: текст, картинки, PDF, аудио, видео', 'Выход: текст и картинки', 'Веб-поиск: есть', 'Облако'],
    specifics: 'Split-view в браузере, интеграция с Google Sheets и Docs.',
    metrics: {intel: 48, version: '3.1 Pro', speed: 'высокая · Flash очень быстрый', context: '1M токенов', cost: 2, note: 'Flash — низкая задержка; Pro в исходном сравнении отстаёт по индексу, но стоит дешевле топ-моделей.'},
  },
  perplexity: {
    name: 'Perplexity', vendor: 'Perplexity',
    one: 'Поиск по вебу с кликабельными источниками.',
    strengths: ['Research и проверка фактов', 'Market intelligence', 'Обзоры со ссылками'],
    notWhen: 'Предстоит длинная творческая или аналитическая работа над одним большим документом.',
    facts: ['Контекст: зависит от движка', 'Вход: текст, скриншоты, PDF', 'Выход: текст со ссылками', 'Веб-поиск: в реальном времени', 'Облако'],
    specifics: 'Выбор движка (GPT / Claude / Gemini / Sonar), Spaces, Perplexity Computer (агент).',
    metrics: {intel: null, speed: 'средняя', context: 'зависит от движка', cost: 2, note: 'Качество рассуждений зависит от выбранного движка.'},
  },
  notebooklm: {
    name: 'NotebookLM', vendor: 'Google',
    one: 'Работа со своими источниками, ответы с цитатами.',
    strengths: ['Разобраться в пачке документов или регламентов', 'Выжимка с цитатами', 'Аудио- или видеообзор по материалам'],
    notWhen: 'Нужен ответ по «всему миру» или свежий веб-поиск.',
    facts: ['Вход: PDF, документы, слайды, таблицы, аудио, видео, ссылки, EPUB', 'Выход: текст и Audio/Video Overview', 'Ответы по загруженным источникам', 'Облако'],
    specifics: 'Audio Overview, Studio-форматы (mind map, инфографика, слайды).',
    metrics: {intel: null, speed: 'средняя', context: 'твои источники', cost: 2, note: 'Работает на Gemini; ответы стоит сверять с цитируемыми документами.'},
  },
  local: {
    name: 'Локальная модель', vendor: 'Ollama / LM Studio',
    one: 'Модель работает на твоём устройстве.',
    strengths: ['Чувствительные данные при полностью локальной настройке', 'Работа офлайн', 'Не хочется зависеть от облака'],
    notWhen: 'Нужно максимальное качество рассуждений или длинный контекст, а доступное железо ограничено.',
    facts: ['Модели: открытые (например, Llama)', 'Вход и выход: зависят от модели', 'Веб-поиск: не по умолчанию', 'Для приватности проверь, что обработка полностью локальная'],
    specifics: 'Ollama (CLI) · LM Studio (графический интерфейс).',
    metrics: {intel: null, speed: 'зависит от железа', context: 'зависит от модели', cost: 0, note: 'Открытые модели можно запускать на своём железе; качество зависит от модели и задачи.'},
  },
  media: {
    name: 'Midjourney / Veo', vendor: 'генерация медиа',
    one: 'Генерация изображений и видео.',
    strengths: ['Картинка, иллюстрация или концепт (Midjourney)', 'Короткое видео, в том числе со звуком (Veo)'],
    notWhen: 'Нужен текст, анализ или работа с данными.',
    facts: ['Midjourney: картинки и короткое видео', 'Veo: видео со звуком', 'Вход: промпт и, при необходимости, референс', 'Выход: картинки или видео', 'Облако'],
    specifics: 'Midjourney — стиль и фотореализм · Veo — синхронный звук в видео.',
    metrics: {intel: null, speed: '—', context: '—', cost: 2, note: 'В исходном снимке Veo 3.1 указан в топ-5 видеоарены.'},
  },
} satisfies Record<string, Model>;

export type ModelId = keyof typeof models;
export const modelIds = Object.keys(models) as ModelId[];
export type Task = {id: string; label: string; desc: string; examples: string; model: ModelId; why: string; alt: string};

export const tasks: readonly Task[] = [
  {id: 'analytics', label: 'Аналитика и стратегия', desc: 'Разобрать сложное, сделать выводы, проанализировать большой документ целиком.', examples: 'Разбор договора · стратегическая записка · анализ длинного отчёта.', model: 'claude', why: 'Длинный контекст и качество рассуждений.', alt: 'ChatGPT или Gemini, если ты уже работаешь в их экосистеме.'},
  {id: 'research', label: 'Research с актуальными данными', desc: 'Найти свежее, проверить факт, собрать обзор со ссылками.', examples: 'Исследование конкурента · обзор регуляторных новостей.', model: 'perplexity', why: 'Веб-поиск и кликабельные источники.', alt: 'ChatGPT или Gemini с включённым веб-поиском.'},
  {id: 'data', label: 'Данные и таблицы', desc: 'Посчитать, построить график, обработать выгрузку.', examples: 'Анализ CSV · сводная по числам · быстрый график.', model: 'chatgpt', why: 'Code Interpreter пишет и запускает код для анализа данных.', alt: 'Gemini в Google Sheets, если данные уже там.'},
  {id: 'creative', label: 'Креатив и визуал', desc: 'Сгенерировать изображение, видео или визуальную идею.', examples: 'Концепт баннера · иллюстрация к посту · короткое видео.', model: 'media', why: 'Midjourney — изображения, Veo — видео со звуком.', alt: 'Генерация картинок в ChatGPT или Gemini, если важна простота.'},
  {id: 'private', label: 'Чувствительные данные', desc: 'Работа с тем, что нельзя отправлять в облако.', examples: 'Персональные данные · документы под NDA · внутренние черновики.', model: 'local', why: 'При полностью локальной настройке обработка не требует отправки данных в облако.', alt: 'Корпоративный контур с подтверждённой политикой обработки данных.'},
  {id: 'docs', label: 'Документы и регламенты', desc: 'Разобраться в наборе документов и получить ответ со ссылкой на источник.', examples: 'Вопрос по регламенту · выжимка из PDF · аудиообзор.', model: 'notebooklm', why: 'Ответы по материалам пользователя с цитатами.', alt: 'Claude Projects: своя база знаний и длинный контекст.'},
];

export const criteria = [
  ['Мультимодальность на вход', 'Что модель понимает, кроме текста?', 'Картинки и PDF — почти все из облачного списка; аудио и видео — Gemini.'],
  ['Генерация на выход', 'Только текст или ещё картинки и видео?', 'Текст — Claude; картинки — ChatGPT и Gemini; отдельные генераторы — Midjourney и Veo.'],
  ['Скорость или глубина', 'Нужен мгновенный ответ или глубокое рассуждение?', 'Быстрые — Gemini Flash / Flash-Lite, GPT Luna, Claude Haiku; универсальные — GPT Terra, Claude Sonnet; для глубоких рассуждений — Gemini Pro, GPT Sol, Claude Opus / Fable.'],
  ['Приватность', 'Можно ли отправлять данные в облако?', 'Проверяй политику сервиса и настройки доступа. Если отправка запрещена, рассматривай полностью локальный запуск.'],
  ['Качество рассуждений', 'Тянет ли модель длинную логику, анализ и стратегию?', 'Сверяйся со свежими сравнениями и тестируй на собственных задачах.'],
  ['Встроенные функции', 'Что умеет из коробки?', 'Code Interpreter и голос (ChatGPT), Audio/Video Overview (NotebookLM), split-view (Gemini), Projects (Claude).'],
] as const;

export const directions = [
  ['Документы и поиск', 'Gemini · Perplexity', 'Gemini — длинные документы, аудио и видео; Perplexity — веб-поиск со ссылками.'],
  ['Код, тексты и агенты', 'Claude', 'Написание и разбор кода, длинные агентные цепочки, сложная работа с текстом.'],
  ['Отчёты и ресерч', 'GPT', 'Ресерч, работа с данными и таблицами, сводки и отчёты.'],
] as const;

export const multimodal = [
  ['Картинка или скриншот', 'Попросить разобрать, что на изображении.'],
  ['PDF', 'Загрузить документ и задать вопрос по нему.'],
  ['Аудио', 'Расшифровать встречу или голосовое сообщение и сделать выжимку.'],
  ['Видео', 'Разобрать содержание видео в Gemini.'],
  ['На выходе: картинка', 'Сгенерировать в ChatGPT, Gemini или Midjourney.'],
  ['На выходе: видео', 'Сгенерировать видео со звуком в Veo.'],
] as const;

export const cores = {
  reason: {t: ['Рассуждения', 'и контекст'], x: 667, y: 171, about: 'Длинная логика, большой документ целиком и качество выводов.'},
  search: {t: ['Поиск', 'и источники'], x: 905, y: 304, about: 'Свежие данные из веба и ссылки на источники.'},
  data: {t: ['Данные', 'и код'], x: 905, y: 568, about: 'Обработка выгрузок, расчёты и код по данным.'},
  media: {t: ['Генерация', 'медиа'], x: 667, y: 702, about: 'Картинки и видео на выходе.'},
  docs: {t: ['Свои', 'документы'], x: 429, y: 568, about: 'Ответы по своим источникам, с цитатами.'},
  privacy: {t: ['Приватность', 'локально'], x: 429, y: 304, about: 'Обработка на своём устройстве.'},
};
export type CoreId = keyof typeof cores;
export const coreIds = Object.keys(cores) as CoreId[];
export const nodes: Record<ModelId, {x: number; y: number; label: string}> = {
  claude: {x: 667, y: 67, label: 'Claude'},
  gemini: {x: 542, y: 386, label: 'Gemini'},
  chatgpt: {x: 795, y: 478, label: 'ChatGPT'},
  perplexity: {x: 1102, y: 218, label: 'Perplexity'},
  notebooklm: {x: 255, y: 655, label: 'NotebookLM'},
  local: {x: 264, y: 218, label: 'Локальная'},
  media: {x: 667, y: 806, label: 'Midjourney / Veo'},
};
// Первый элемент — главная сильная сторона; остальные — дополнительные.
export const links: Record<ModelId, readonly CoreId[]> = {
  claude: ['reason', 'data', 'docs'],
  gemini: ['reason', 'search', 'data', 'media'],
  chatgpt: ['data', 'reason', 'search', 'media'],
  perplexity: ['search'],
  notebooklm: ['docs'],
  local: ['privacy'],
  media: ['media'],
};
