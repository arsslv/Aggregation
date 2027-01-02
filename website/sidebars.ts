import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';

const sidebars: SidebarsConfig = {
  mainSidebar: [
      {
        type: 'category',
        label: 'Полезное',
        collapsed: true,
        link: {
          type: 'generated-index',
          slug: '/useful',
          title: 'Полезное'
        },
        items: [
          {
            type: 'category', 
            label: 'Лайфхаки',
            collapsed: true, 
            link: {
              type: 'generated-index', 
              slug: 'useful/lifehacks',
              title: 'Лайфхаки',
          }, 
          customProps: {
            icon: '💡',
            hideDescription: true, 
          }, 
          items: [
            {
              type: 'doc',
              id: 'useful/lifehacks/personal',
              label: 'Личность и мотивация',
              customProps: {
                icon: '🏃‍♂️', 
                hideDescription: true,
              },
            },
            {
              type: 'doc',
              id: 'useful/lifehacks/health',
              label: 'Здоровье',
              customProps: {
                icon: '🍎', 
                hideDescription: true,
              },
            },
            {
              type: 'doc',
              id: 'useful/lifehacks/other_lifehacks',
              label: 'Другие полезности',
              customProps: {
                icon: '⚡', 
                hideDescription: true,
              },
            },
          ],
        },
        {
        type: 'category',
        label: 'Ссылки',
        collapsed: true,
        link: {
          type: 'generated-index',
          slug: '/useful/general_links',
          title: 'Ссылки',
        },
        customProps: {icon: '🔗', hideDescription: true},
        items: [
          {
            type: 'category',
            label: 'IT',
            collapsed: true,
            link: {type: 'generated-index', slug: '/useful/general_links/IT', title: 'IT'},
            customProps: {icon: '💻', hideDescription: true},
            items: [
              {type: 'doc', id: 'useful/general_links/IT/materials', label: 'Материалы', customProps: {icon: '📄', hideDescription: true}},
              {type: 'doc', id: 'useful/general_links/IT/videos', label: 'Видео', customProps: {icon: '🎬', hideDescription: true}},
            ],
          },
          {
            type: 'category',
            label: 'Спорт',
            collapsed: true,
            link: {type: 'generated-index', slug: '/useful/general_links/sport', title: 'Спорт'},
            customProps: {icon: '🏅', hideDescription: true},
            items: [
              {type: 'doc', id: 'useful/general_links/sport/materials', label: 'Материалы', customProps: {icon: '📄', hideDescription: true}},
              {type: 'doc', id: 'useful/general_links/sport/videos', label: 'Видео', customProps: {icon: '🎬', hideDescription: true}},
            ],
          },
          {
            type: 'category',
            label: 'Полезные инструменты',
            collapsed: true,
            link: {type: 'generated-index', slug: '/useful/general_links/tools', title: 'Полезные инструменты'},
            customProps: {icon: '🛠️', hideDescription: true},
            items: [
              {type: 'doc', id: 'useful/general_links/tools/materials', label: 'Материалы', customProps: {icon: '📄', hideDescription: true}},
              {type: 'doc', id: 'useful/general_links/tools/videos', label: 'Видео', customProps: {icon: '🎬', hideDescription: true}},
            ],
          },
          {
            type: 'doc',
            id: 'useful/general_links/repo',
            label: 'Git-репозитории',
            customProps: {
              icon: '🗂️', 
              hideDescription: true,
            },
          },
          {
            type: 'category',
            label: 'Речь',
            collapsed: true,
            link: {type: 'generated-index', slug: '/useful/general_links/speech', title: 'Речь'},
            customProps: {icon: '🎤', hideDescription: true},
            items: [
              {type: 'doc', id: 'useful/general_links/speech/materials', label: 'Материалы', customProps: {icon: '📄', hideDescription: true}},
              {type: 'doc', id: 'useful/general_links/speech/videos', label: 'Видео', customProps: {icon: '🎬', hideDescription: true}},
            ],
          },
          {
            type: 'category',
            label: 'Поиск работы',
            collapsed: true,
            link: {type: 'generated-index', slug: '/useful/general_links/jobs', title: 'Поиск работы'},
            customProps: {icon: '💼', hideDescription: true},
            items: [
              {type: 'doc', id: 'useful/general_links/jobs/find_jobs', label: 'Резюме и вакансии', customProps: {icon: '📝', hideDescription: true}},
              {type: 'doc', id: 'useful/general_links/jobs/companies', label: 'Компании для отклика', customProps: {icon: '🏢', hideDescription: true}},
            ],
          },
          {
            type: 'doc',
            id: 'useful/general_links/articles',
            label: 'Статьи',
            customProps: {
              icon: '📰', 
              hideDescription: true,
            },
          },
          {
            type: 'doc',
            id: 'useful/general_links/lectures',
            label: 'Лекции и кругозор',
            customProps: {
              icon: '🎙️', 
              hideDescription: true,
            },
          },
          {
            type: 'doc',
            id: 'useful/general_links/motivation',
            label: 'Личность и мотивация',
            customProps: {
              icon: '🚀', 
              hideDescription: true,
            },
          },
          {
            type: 'doc',
            id: 'useful/general_links/meditations',
            label: 'Медитации',
            customProps: {
              icon: '🧘', 
              hideDescription: true,
            },
          },
        ],
      },
        {
          type: 'category',
          label: 'LLM',
          collapsed: true,
          link: {
            type: 'generated-index',
            slug: 'useful/LLM',
            title: 'LLM',
          },
          customProps: {
            icon: '🤖',
            hideDescription: true,
          },
          items: [
            {
              type: 'doc',
              id: 'useful/models',
              label: 'Модели ИИ',
              customProps: {
                icon: "",
                hideDescription: true,
              },
            },
            {
              type: 'doc',
              id: 'useful/skills',
              label: 'Скиллы',
              customProps: {
                icon: "",
                hideDescription: true,
              },
            },
          ],
        },
        {type: 'doc', id: 'useful/citations', label: 'Цитаты', customProps: {icon: '💭', hideDescription: true},},
        {type: 'doc', id: 'useful/other', label: 'Разное', customProps: {icon: '📌', hideDescription: true},},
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
          collapsed: true,
          link: {
            type: 'generated-index',
            slug: '/reading/book-list',
            title: 'Список книг',
          },
          customProps: {
            icon: '📚',
            hideDescription: true,
          },
          items: [
            {type: 'doc', id: 'reading/to_read', label: 'К прочтению', customProps: {icon: '📅', hideDescription: true},},
            {type: 'doc', id: 'reading/in_progress', label: 'В процессе', customProps: {icon: '⌛', hideDescription: true},},
            {type: 'doc', id: 'reading/done', label: 'Прочитано', customProps: {icon: '✅', hideDescription: true},},
          ],
        },
        {
          type: 'category',
          label: 'Конспект книг',
          collapsed: true,
          link: {
            type: 'generated-index',
            slug: '/reading/book-summary',
            title: 'Конспект книг',
          },
          customProps: {
            icon: '📑',
            hideDescription: true,
          },
          items: [
            {type: 'doc', id: 'reading/summaries/TheBookOnTheTaboo', label: 'The Book On The Taboo', customProps: {icon: '', hideDescription: true},},
            {type: 'doc', id: 'reading/summaries/Autism', label: 'Аутизм. Взгляд изнутри', customProps: {icon: '', hideDescription: true},},
            {
              type: 'category', 
              label: 'Introduction to Computing Systems',
              collapsed: true,
              link: {
                type: 'generated-index',
                slug: '/reading/book-summary/IntroToComputingSystems',
                title: 'Introduction to Computing Systems',
              },
              customProps: {
                hideDescription: true,
              },
              items: [
                {type: 'doc', id: 'reading/summaries/IntroToComp/IntroToComputingSystems', label: 'Introduction to Computing Systems: From Bits and Gates to C and Beyond', customProps: {icon: '', hideDescription: true},},
                {type: 'doc', id: 'reading/summaries/IntroToComp/questions', label: 'Вопросы для самопроверки', customProps: {icon: '', hideDescription: true},},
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
      link: {
        type: 'generated-index',
        slug: '/memory',
        title: 'Чертоги разума'
      },
      items: [
        {type: 'doc', id: 'memory/chemistry', label: 'Химия', customProps: {icon: '🧪', hideDescription: true},},
        {type: 'doc', id: 'memory/alcohol', label: 'Алкоголь', customProps: {icon: '🍺', hideDescription: true},},
        {type: 'doc', id: 'memory/history', label: 'История', customProps: {icon: '📜', hideDescription: true},},
        {type: 'doc', id: 'memory/directors', label: 'Режиссёры', customProps: {icon: '🎬', hideDescription: true},},
        {type: 'doc', id: 'memory/outlook', label: 'Кругозор', customProps: {icon: '🌏', hideDescription: true},},
        {type: 'doc', id: 'memory/deutsch', label: 'Немецкий', customProps: {icon: '🇩🇪', hideDescription: true},},
        {type: 'doc', id: 'memory/english', label: 'Английский', customProps: {icon: '🇬🇧', hideDescription: true},},
        {type: 'doc', id: 'memory/french', label: 'Французский', customProps: {icon: '🇫🇷', hideDescription: true},},
        {type: 'doc', id: 'memory/numbers', label: 'Для чисел', customProps: {icon: '🔢', hideDescription: true},},
        {type: 'doc', id: 'memory/myths', label: 'Мифы', customProps: {icon: '🏛️', hideDescription: true},},
        {type: 'doc', id: 'memory/network', label: 'Сети', customProps: {icon: '🌐', hideDescription: true},},
        {
          type: 'doc',
          id: 'memory/japanese/kanji/index',
          label: 'Кандзи',
          customProps: {
            icon: '字',
            hideDescription: true,
          },
        },
      ],
    },
    {
      type: 'category',
      label: 'Карьера',
      collapsed: true,
      link: {
        type: 'generated-index',
        slug: '/career',
        title: 'Карьера',
      },
      items: [
        {
          type: 'category',
          label: 'Профессии',
          collapsed: true,
          link: {
            type: 'generated-index',
            slug: '/career/professions',
            title: 'Профессии',
            },
            customProps: {
              icon: '📍',
              hideDescription: true,
          },
          items: [
            {
              type: 'category',
              label: 'Системный аналитик',
              collapsed: true,
              link: {
                type: 'generated-index',
                slug: '/career/professions/sys-anal',
              },
              customProps: {
                icon: "📋",
                hideDescription: true,
              },
              items: [
                {type: 'doc', id: 'career/plan', label: 'План', customProps: {icon: '', hideDescription: true},},
                {type: 'doc', id: 'career/work_in_progress', label: 'Рабочий лист по плану', customProps: {icon: '', hideDescription: true},},
                {type: 'doc', id: 'career/random_notes', label: 'Случайные заметки', customProps: {icon: '', hideDescription: true},},
              ],
            },
            {
              type: 'category',
              label: 'Системный администратор',
              collapsed: true,
              link: {
                type: 'generated-index',
                slug: '/career/professions/sys-adm',
              },
              customProps: {
                icon: "🖧",
                hideDescription: true,
              },
              items: [
                {
                  type: 'category',
                  label: 'Гайды',
                  collapsed: true,
                  link: {
                    type: 'generated-index',
                    slug: '/career/professions/sys-adm/guides',
                  },
                  customProps: {
                    icon: "🛠️",
                    hideDescription: true,
                  },
                  items: [
                    {type: 'doc', id: 'career/guides/installation-guide', label: 'Установка и проверка программ', customProps: {icon: '', hideDescription: true},},
                    {type: 'doc', id: 'career/guides/net-access', label: 'Отключение доступа в интернет', customProps: {icon: '', hideDescription: true},},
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
      link: {
        type: 'generated-index',
        slug: '/plans',
      },
      items: [
        {type: 'doc', id: 'plans/in_progress', label: 'В процессе', customProps: {icon: '⌛', hideDescription: true},},
        {type: 'doc', id: 'plans/to_do', label: 'Планируется', customProps: {icon: '📅', hideDescription: true},},
      ],
    },
    {
      type: 'category',
      label: 'Курсы',
      collapsed: true,
      link: {
        type: 'generated-index',
        slug: '/courses',
      },
      items: [
        {type: 'doc', id: 'courses/to_do', label: 'Планируемые курсы', customProps: {icon: '📅', hideDescription: true},},
        {type: 'doc', id: 'courses/in_progress', label: 'В процессе', customProps: {icon: '⌛', hideDescription: true},},
        {type: 'doc', id: 'courses/done', label: 'Пройденные курсы', customProps: {icon: '✅', hideDescription: true},},
      ],
    },
    {type: 'doc', id: 'poetry', label: 'Стихотворения'},
  ],
};

export default sidebars;