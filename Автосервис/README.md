# Автосервис

Учебное веб-приложение для автосервиса: клиенты записываются на ремонт, приёмщик оформляет заказ-наряды, мастер ведёт диагностику и ремонт, клиент подтверждает стоимость онлайн. Ключевая функция — статусы ремонта и расчёт стоимости работ и запчастей со списанием остатков со склада. Заказ-наряд можно распечатать с подписями; у каждого пользователя есть профиль со сменой пароля.

## Стек

| Часть | Технологии |
|---|---|
| Сервер | Node.js, TypeScript, NestJS 11, Sequelize + sequelize-typescript, PostgreSQL 16, JWT, bcrypt, class-validator, Swagger, multer, Jest |
| Клиент | React 19, TypeScript, Vite, React Router, Redux Toolkit, axios, CSS Modules |
| Инфраструктура | Docker Compose (только PostgreSQL), Postman + Newman |

## Требования

- Node.js 22 LTS (проверено на 22.19) и npm 10;
- Docker Desktop с Docker Compose;
- Git (нужен для команды `npm run pack`).

## Быстрый запуск

Все команды выполняются из папки `Автосервис`, где находится `docker-compose.yml`.

1. Создайте файл настроек из примера:

   ```bash
   cp .env.example .env
   ```

   В PowerShell: `Copy-Item .env.example .env`. Если порт 5432 уже занят локальным PostgreSQL, укажите в `.env` другой, например `DB_PORT=5433`.

2. Запустите PostgreSQL:

   ```bash
   docker compose up -d
   ```

3. Установите зависимости:

   ```bash
   npm install
   npm install --prefix server
   npm install --prefix client
   ```

4. Создайте таблицы и загрузите тестовые данные:

   ```bash
   npm run seed --prefix server
   ```

5. Запустите сервер (отдельный терминал):

   ```bash
   npm run start:dev --prefix server
   ```

6. Запустите клиент (ещё один терминал):

   ```bash
   npm run dev --prefix client
   ```

## Адреса

| Что | Адрес |
|---|---|
| Клиентское приложение | http://localhost:5173 |
| REST API | http://localhost:3000/api |
| Swagger | http://localhost:3000/api/docs |

## Тестовые аккаунты

Создаются командой `npm run seed --prefix server`.

| Роль | Логин | Пароль |
|---|---|---|
| Администратор | `admin` | `admin123` |
| Приёмщик | `receptionist` | `reception123` |
| Мастер | `master1` | `master123` |
| Мастер | `master2` | `master123` |
| Клиент | `client1` | `client123` |
| Клиент | `client2` | `client123` |
| Клиент | `client3` | `client123` |

В сиде есть заказ-наряды во всех семи статусах, заявки в трёх статусах и запчасти с нулевым остатком. Фото запчастей лежат в `server/seed-images/`: сид копирует их в `server/uploads/parts/` и записывает пути в базу. Источники и лицензии фото — в `server/seed-images/CREDITS.md`.

## Команды

| Команда | Что делает |
|---|---|
| `npm test --prefix server` | Jest: правила статусов, расчёт стоимости и сервисы заказов на базе `autoservice_test` (нужен запущенный PostgreSQL) |
| `npm run test:api` | Postman-коллекция через Newman (сервер должен быть запущен) |
| `npm run seed --prefix server` | пересоздаёт тестовые данные |
| `npm run db:dump` | сохраняет дамп БД в `db/autoservice_dump.sql` |
| `npm run pack` | собирает архив для сдачи `autoservice.zip` |
| `npm run build --prefix server` | сборка сервера |
| `npm run build --prefix client` | сборка клиента |
| `npm run lint --prefix client` | проверка клиента линтером |

Postman-коллекция лежит в `postman/` и импортируется в Postman вместе с окружением `autoservice.postman_environment.json`. Перед первым запуском выполните сид. Коллекцию можно запускать повторно: новые данные получают уникальный суффикс, временные заказы удаляются.

## Известные ограничения

- `npm audit` в `server/` сообщает об уязвимостях в `multer` (через `@nestjs/platform-express`) и `uuid` (через `sequelize`). Исправленные версии требуют перехода на NestJS 12, который несовместим со стеком проекта; для локального учебного запуска это допустимо. Не запускайте `npm audit fix --force`: он откатывает `sequelize-typescript` до старой версии.
- Вход, регистрация и смена пароля ограничены 20 попытками в минуту с одного адреса; при превышении сервер отвечает 429.
- Загруженные фото раздаются по прямой ссылке `/uploads/...` без входа: тег `<img>` не передаёт токен. Имена файлов случайные (UUID).
- Клиентское приложение запускается dev-сервером Vite (`npm run dev`); сервер NestJS собранный клиент не раздаёт.
- Сид пересоздаёт все таблицы (`sync({ force: true })`), поэтому все данные в базе заменяются тестовыми.

## Восстановление БД из дампа без Docker

Нужен установленный PostgreSQL 16 или новее.

```bash
createdb -U postgres autoservice
psql -U postgres -d autoservice -v ON_ERROR_STOP=1 -f db/autoservice_dump.sql
```

Затем укажите в `.env` параметры этой базы (`DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`) и запустите сервер. Сид в этом случае не нужен: данные уже в дампе.

## Структура проекта

```
.
├── docker-compose.yml        # PostgreSQL
├── db/
│   ├── schema.dbml           # схема БД для dbdiagram.io
│   └── autoservice_dump.sql  # дамп с тестовыми данными
├── docs/                     # материалы для текста курсовой
├── postman/                  # коллекция и окружение Postman
├── scripts/                  # дамп БД и сборка архива
├── server/src/
│   ├── common/               # guards, декораторы, пагинация, фильтры, файлы
│   ├── models/               # Sequelize-модели
│   ├── auth/  users/  cars/
│   ├── service-items/        # справочник услуг
│   ├── parts/  bookings/
│   ├── orders/               # заказ-наряды, правила статусов, расчёт стоимости
│   └── seed.ts
└── client/src/
    ├── api/  store/  routes/
    ├── components/  pages/
    └── constants/  hooks/  types/  utils/
```

## Сдача

**ZIP проекта** — команда `npm run pack` создаёт `autoservice.zip` из последнего коммита. В архив входят все файлы проекта, включая дамп `db/autoservice_dump.sql` и схему `db/schema.dbml`, и не входят `node_modules`, `dist`, `.env` и загруженные фото. Перед сборкой закоммитьте изменения, иначе скрипт предупредит, что они не попадут в архив.

**ZIP схемы БД** — отдельный архив: экспорт схемы из dbdiagram.io (изображение или PDF) вместе с файлом `db/schema.dbml`.

**Презентация** — сдаётся отдельным ZIP.
