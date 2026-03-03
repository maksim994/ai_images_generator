# Nano Banana Image Generator

Веб-приложение для генерации изображений с помощью GRSAI nano-banana API. История генераций хранится в S3 (Beget). Авторизация и учёт кредитов по пользователям.

## Запуск

1. Скопируйте `.env.local.example` в `.env.local` и заполните переменные.
2. Создайте `.env` с `DATABASE_URL="file:./dev.db"` для Prisma.
3. Установите зависимости, примените миграции и создайте админа:

```bash
npm install
npx prisma migrate dev
npx prisma db seed
npm run dev
```

Откройте [http://localhost:3000](http://localhost:3000). Войдите с учётными данными из `ADMIN_EMAIL` / `ADMIN_PASSWORD` (.env.local).

## Переменные окружения

| Переменная | Описание |
|------------|----------|
| `GRSAI_API_KEY` | API key для GRSAI (обязательно) |
| `GRSAI_BASE_URL` | `https://grsaiapi.com` |
| `S3_*` | Настройки S3 (Beget) |
| `DATABASE_URL` | SQLite: `file:./dev.db` |
| `NEXTAUTH_SECRET` | Секрет для сессий |
| `NEXTAUTH_URL` | URL приложения |
| `ADMIN_EMAIL` | Email первого админа (для seed) |
| `ADMIN_PASSWORD` | Пароль первого админа (для seed) |

## Структура хранения в S3

- `grsai/users/{userId}/images/{id}.png` — изображения
- `grsai/users/{userId}/manifest.json` — метаданные истории

## Админ-панель

- `/admin` — создание пользователей, просмотр потраченных кредитов, вход под пользователем.
