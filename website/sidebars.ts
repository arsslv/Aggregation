import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';

const sidebars: SidebarsConfig = {
  mainSidebar: [
    {
      type: 'category',
      label: 'Полезное',
      collapsed: true,
      items: [
        {type: 'doc', id: 'useful/general_links', label: 'Ссылки'},
        {type: 'doc', id: 'useful/videos', label: 'Видео'},
        {type: 'doc', id: 'useful/citations', label: 'Цитаты'},
        {type: 'doc', id: 'useful/useful', label: 'Полезное каждый день'},
        {type: 'doc', id: 'useful/other', label: 'Разное'},
        {type: 'doc', id: 'useful/linux_info', label: 'Инфа по Linux для сайта'},
      ],
    },
    {
      type: 'category',
      label: 'Чтение',
      collapsed: true,
      link: {
        type: 'generated-index',
        slug: '/reading',
        title: 'Чтение',
      },
      items: [
        {
          type: 'category',
          label: 'Список книг',
          link: {
            type: 'generated-index',
            slug: '/reading/book-list',
            title: 'Список книг',
          },
          items: [
            {type: 'doc', id: 'reading/to_read', label: 'К прочтению'},
            {type: 'doc', id: 'reading/in_progress', label: 'В процессе'},
            {type: 'doc', id: 'reading/done', label: 'Прочитано'},
          ],
        },
        {
          type: 'category',
          label: 'Анализ книг',
          items: [
            {
              type: 'category',
              label: 'The Book on the Taboo',
              items: [
                {type: 'doc', id: 'reading/TheBookOnTheTaboo/chapters', label: 'Анализ по главам'},
              ],
            },
          ],
        },
      ],
    },
    {
      type: 'category',
      label: 'Память',
      collapsed: true,
      items: [
        {type: 'doc', id: 'memory/chemistry', label: 'Химия'},
        {type: 'doc', id: 'memory/alcohol', label: 'Алкоголь'},
        {type: 'doc', id: 'memory/history', label: 'История'},
        {type: 'doc', id: 'memory/directors', label: 'Режиссёры'},
        {type: 'doc', id: 'memory/outlook', label: 'Кругозор'},
        {type: 'doc', id: 'memory/deutsch', label: 'Немецкий'},
        {type: 'doc', id: 'memory/english', label: 'Английский'},
        {type: 'doc', id: 'memory/french', label: 'Французский'},
        {type: 'doc', id: 'memory/numbers', label: 'Для чисел'},
        {type: 'doc', id: 'memory/myths', label: 'Мифы'},
      ],
    },
    {type: 'doc', id: 'poetry', label: 'Стихотворения'},
    {
      type: 'category',
      label: 'Карьера',
      collapsed: true,
      items: [
        {
          type: 'category',
          label: 'Профессии',
          items: [
            {
              type: 'category',
              label: 'Системный аналитик',
              items: [
                {type: 'doc', id: 'career/plan', label: 'План (30 дней)'},
                {type: 'doc', id: 'career/work_in_progress', label: 'Рабочий лист по плану'},
                {type: 'doc', id: 'career/random_notes', label: 'Случайные заметки'},
              ],
            },
            {
              type: 'category',
              label: 'Системный администратор',
              items: [
                {
                  type: 'category',
                  label: 'Гайды',
                  items: [
                    {type: 'doc', id: 'career/guides/installation-guide', label: 'Установка и проверка программ'},
                    {type: 'doc', id: 'career/guides/net-access', label: 'Отключение доступа в интернет'},
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
    {
      type: 'category',
      label: 'Планы',
      collapsed: true,
      items: [
        {type: 'doc', id: 'plans/in_progress', label: 'В процессе'},
        {type: 'doc', id: 'plans/to_do', label: 'Планируется'},
      ],
    },
    {
      type: 'category',
      label: 'Курсы',
      collapsed: true,
      items: [
        {type: 'doc', id: 'courses/to_do', label: 'Планируемые курсы'},
        {type: 'doc', id: 'courses/in_progress', label: 'В процессе'},
        {type: 'doc', id: 'courses/done', label: 'Пройденные курсы'},
      ],
    },
  ],
};

export default sidebars;