# Pomodoro Sync Worker (Cloudflare Workers + D1)

Минимальный бэкенд для синхронизации статистики Pomodoro между устройствами и origin'ами (`localhost`, GitHub Pages и др.) на базе **Cloudflare Workers + D1 (SQLite)**.

## Первый запуск и деплой (~3 минуты)

Из папки `worker/`:

```bash
cd worker
npm install
npx wrangler login
```

### 1. Создать базу D1

```bash
npx wrangler d1 create pomodoro-db
```

В выводе появится блок с `database_id`. Скопируй его в `worker/wrangler.toml` вместо `REPLACE_WITH_YOUR_D1_DATABASE_ID`.

### 2. Создать таблицы в D1

```bash
npm run db:init:remote
```

*(Для локального тестирования через `npm run dev` можно также выполнить `npm run db:init:local`.)*

### 3. Задать секретный токен доступа

Придумай длинный случайный токен (например, 32+ символа) и сохрани его как секрет Worker'а:

```bash
npx wrangler secret put SYNC_TOKEN
```

Этот токен **не хранится в коде репозитория** — его нужно будет один раз ввести в блоке «Облачная синхронизация» на странице `/pomodoro/stats/` на каждом устройстве.

### 4. Задеплоить Worker

```bash
npm run deploy
```

Wrangler выведет URL воркера вида:
`https://aggregation-pomodoro-sync.<твой-субдомен>.workers.dev`

### 5. Подключить на сайте

Открой страницу статистики Pomodoro (`/pomodoro/stats/`) → блок **«Облачная синхронизация (Cloudflare D1)»**:
1. Вставь URL воркера и свой `SYNC_TOKEN`.
2. Нажми **«Подключить и синхронизировать»**.

Локальные данные сразу объединятся с базой D1, и дальше все новые отрезки, переименования, удаления и настройки будут синхронизироваться автоматически.

## Локальная разработка (опционально)

Чтобы гонять Worker локально на `http://127.0.0.1:8787`:

1. Создай файл `worker/.dev.vars` (он в `.gitignore`):
   ```env
   SYNC_TOKEN=my-local-dev-token
   ```
2. Инициализируй локальную D1 и запусти dev-сервер:
   ```bash
   npm run db:init:local
   npm run dev
   ```
