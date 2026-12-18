# TypeBlind — что осталось сделать перед релизом

Здесь только незакрытые задачи. Всё, что уже сделано и проверено по коду, из этого
файла убрано (полная исходная версия — в истории git).

Связанный документ: [oauth_and_email_setup.md](oauth_and_email_setup.md) — пошаговая
настройка Google OAuth и почты.

---

## 0. Исправить в первую очередь — ошибки в прежней редакции этого файла

Эти пункты были описаны неверно и, если делать по ним, настройка не заработает.

| Что | Было написано | На самом деле |
|---|---|---|
| **Redirect URI для Google OAuth** | `https://typeblind.com/auth/google/callback` | `https://typeblind.com/auth/oauth-callback/google` — маршрут `packages/server/lib/app/auth/controller.ts:102`. Верная запись есть в [oauth_and_email_setup.md](oauth_and_email_setup.md). |
| **`SESSION_SECRET`** | значился обязательной переменной | в коде **не используется**: сессии хранятся серверным `FileStore`, id генерируется `crypto.randomBytes`. Заводить не нужно. |
| **Пустой `MAIL_DOMAIN`** | «печатает ссылку в лог вместо письма» | так теперь **только на localhost**. На публичном адресе без `MAIL_KEY` вход по почте отказывает с ошибкой в логе — ссылка входа это credential, и в лог она больше не попадает. |
| **`COOKIE_DOMAIN`** | пример `typeblind.com` | значение по умолчанию в коде — `.www.typeblind.com`. Задай явно и согласуй с тем, на каком хосте реально отвечает сайт, иначе сессия не приклеится. |

---

## 1. Зарегистрировать сервисы

| # | Сервис | Зачем | На старте |
|---|--------|-------|-----------|
| 1 | Домен + DNS | адрес, почта, HTTPS | обязательно |
| 2 | Google Cloud → OAuth | вход через Google | обязательно (или отключить) |
| 3 | Mailgun (или SMTP) | письма со ссылкой входа | **обязательно** — см. §0 |
| 4 | Paddle | оплата Premium $14.99 | если продаёшь Premium |
| 5 | Google Tag Manager + GA4 | аналитика | желательно |
| 6 | Google AdSense | реклама | если монетизируешь |
| 7 | Google Search Console | индексация | желательно |
| 8 | VPS + SSL | хостинг | обязательно |

Незаполненное безопасно отключается: пустой `AUTH_GOOGLE_CLIENT_ID` убирает кнопку
Google, `PADDLE_TOKEN=0` — оплату, `GOOGLE_TAG_MANAGER_ID=0` — аналитику. Исключение
теперь — почта, см. §0.

---

## 2. Настройка по сервисам

### 2.1 Домен и DNS
1. Купить домен, A-записи `@` и `www` → IP VPS.
2. TXT/CNAME/MX для Mailgun (см. 2.3).
3. HTTPS: Caddy (авто-Let's Encrypt) либо certbot для nginx.

### 2.2 Google OAuth → `AUTH_GOOGLE_CLIENT_ID`, `AUTH_GOOGLE_CLIENT_SECRET`
Подробно — в [oauth_and_email_setup.md](oauth_and_email_setup.md). Кратко:
1. console.cloud.google.com → новый проект.
2. **OAuth consent screen**: External, «TypeBlind», support email, домен, ссылки на
   Privacy/Terms.
3. **Credentials → Create OAuth client ID → Web application**.
4. **Authorized redirect URI** — ровно такой:
   `https://typeblind.com/auth/oauth-callback/google`
   (локально ещё `http://localhost:8080/auth/oauth-callback/google`).
5. Ключи в `.env`.
6. Нажать **Publish app** — пока consent screen в «Testing», вход работает только у
   тест-аккаунтов. Для скоупов email/profile проверка Google не требуется.

> Важно: приложение принимает Google-аккаунт **только с подтверждённым адресом**
> (`email_verified`). Аккаунт с неподтверждённой почтой получит отказ с объяснением.

### 2.3 Почта (Mailgun) → `MAIL_DOMAIN`, `MAIL_KEY`, `MAIL_FROM_ADDRESS`, `MAIL_FROM_NAME`
Вход и регистрация беспарольные: пользователь получает ссылку на почту.
1. Добавить sending-домен `mg.typeblind.com`.
2. Прописать SPF/DKIM, дождаться verified.
3. **Sending → API keys** → Sending API key.
4. В `.env`: `MAIL_DOMAIN=mg.typeblind.com`, `MAIL_KEY=…`,
   `MAIL_FROM_ADDRESS=hello@typeblind.com`, `MAIL_FROM_NAME=TypeBlind`.
5. **Проверить письмо до релиза.** Без рабочего Mailgun вход по почте на боевом
   домене не работает вовсе (см. §0) — молчаливого отката в лог больше нет.

Свойства ссылки входа, о которых стоит знать при поддержке пользователей: она
**одноразовая** и живёт **1 час**; запрос новой ссылки отзывает предыдущую.

### 2.4 Оплата Premium (Paddle) → 4 ключа

> **Состояние: включено на sandbox-ключах, проверено частично.**
>
> В `packages/thirdparties/lib/config-env` стоит `PREMIUM_ENABLED=1` и **тестовые**
> ключи Paddle (токен с префиксом `test_`). Окружение приложение определяет само:
> клиент по префиксу `test_`, сервер по подстроке `sdbx` в `PADDLE_API_KEY` —
> отдельной переменной для этого нет и заводить не нужно.
>
> Что проверено на живом sandbox: цена подтягивается (`$14.99`, налог считается
> по стране), оверлей открывается, оплата тестовой картой проходит.
>
> **Что НЕ проверено: вебхук.** `transaction.completed` идёт на публичный URL и до
> localhost не доходит, поэтому premium после оплаты не выдавался — заказ в базе
> не появился. Это единственное место, где оплата превращается в доступ, и оно
> впервые отработает уже на проде. Проверить сразу после первого деплоя.

**Перед запуском обязательно:**
1. Заменить в `config-env` sandbox-ключи на боевые и **пересобрать**. Токен с
   `test_` в проде не сломает оплату «в минус» — приложение просто продолжит
   ходить в песочницу, и покупатели не смогут заплатить по-настоящему.
2. Прописать в корневом `.env` серверные `PADDLE_API_KEY` и `PADDLE_SECRET_KEY` —
   без них обработчик вебхука падает с `Missing env property 'PADDLE_API_KEY'`.
3. Зарегистрировать destination `https://typeblind.com/_/checkout` на событие
   `transaction.completed`.
4. **Default payment link** в Paddle → Checkout → Checkout settings. Без него
   checkout открывается и сразу показывает «Something went wrong» — цена при
   этом отдаётся нормально, так что по прайсингу проблему не заметить.
5. Website approval для боевого домена (для sandbox не требуется — там кнопка
   неактивна, и это нормально).

Клиентские (**впекаются в бандл при сборке**):
- `PREMIUM_ENABLED` — показывать ли предложение Premium вообще.
- `PADDLE_TOKEN` — client-side token.
- `PADDLE_PRICE_ID` — id цены Premium.

Серверные (рантайм):
- `PADDLE_API_KEY`, `PADDLE_SECRET_KEY` (проверка подписи вебхука).

1. Зарегистрировать и верифицировать аккаунт Paddle — проверка бизнеса занимает
   время, начинай заранее.
2. **Catalog → Products** → «TypeBlind Premium», Price `$14.99` → `price_id`.
3. **Developer Tools → Authentication** → client-side token и API key.
4. **Developer Tools → Notifications** → endpoint `https://typeblind.com/_/checkout`,
   событие **transaction.completed**, секрет → `PADDLE_SECRET_KEY`.
5. Протестировать в Sandbox, затем переключить окружение на production.

> `PADDLE_TOKEN` и `PADDLE_PRICE_ID` читаются в `packages/thirdparties/lib/config.ts`
> и зашиваются в JS при `npm run build`. Поменял → пересобирай, рестарта мало.

### 2.5 Аналитика (GTM) → `GOOGLE_TAG_MANAGER_ID`
1. tagmanager.google.com → контейнер Web → id вида `GTM-XXXXXXX`.
2. Внутри GTM завести тег GA4 со своим Measurement ID.
3. Вписать в `packages/thirdparties/lib/config-env` (**не** в корневой `.env`)
   **до сборки** — см. §3.2. Контейнер грузится consent-gated загрузчиком, вставлять
   сниппет в HTML вручную не нужно.
4. Опционально `CLOUDFLARE_ANALYTICS_ID`.

> Тег не рендерится при `NODE_ENV=development` — проверять только на production-сборке.

### 2.6 Реклама (AdSense)
В коде есть слоты-плейсхолдеры (`packages/thirdparties-ads`); **сама выдача рекламы
не подключена**:
1. Зарегистрировать AdSense, дождаться одобрения (нужен живой контент — пригодится блог).
2. Подключить тег через GTM либо вставить скрипт в
   `packages/typeblind-pages-server/lib/Shell.tsx`.
3. Положить `ads.txt` с `pub-XXXX` в корень домена.

### 2.7 Search Console
Подтвердить домен в Google Search Console (DNS-запись).

*(`robots.txt` уже ссылается на оба sitemap — проверено, делать ничего не нужно.)*

### 2.8 Юридические страницы
Страницы `/terms-of-service` и `/privacy-policy` существуют — **вписать реальные
реквизиты** (юрлицо/ФОП, контакты, адрес). Они нужны для OAuth-consent, Paddle и AdSense.

---

## 3. Переменные окружения

### 3.1 Рантайм (читается сервером при запуске)
| Переменная | Назначение | Пример (prod) |
|---|---|---|
| `APP_URL` | публичный URL, без слэша в конце | `https://typeblind.com` |
| `DATABASE_CLIENT` | БД в проде | `mysql` |
| `DATABASE_HOST` / `DATABASE_PORT` | адрес MySQL | `127.0.0.1` / `3306` |
| `DATABASE_DATABASE` / `DATABASE_USERNAME` / `DATABASE_PASSWORD` | доступ | `typeblind` / … |
| `DATA_DIR` | папка сессий/данных | `/var/lib/typeblind` |
| `AUTH_GOOGLE_CLIENT_ID` / `AUTH_GOOGLE_CLIENT_SECRET` | Google OAuth | из Google Cloud |
| `MAIL_DOMAIN` / `MAIL_KEY` | Mailgun | `mg.typeblind.com` / `key-…` |
| `MAIL_FROM_ADDRESS` / `MAIL_FROM_NAME` | отправитель | `hello@typeblind.com` / `TypeBlind` |
| `COOKIE_DOMAIN` | домен cookie, см. §0 | `.typeblind.com` |
| `COOKIE_SECURE` | только HTTPS | `true` |
| `PADDLE_API_KEY` / `PADDLE_SECRET_KEY` | сервер Paddle + вебхук | из Paddle |

**Новые переменные защиты от злоупотреблений** — задать при деплое:

| Переменная | Назначение | Что ставить |
|---|---|---|
| `TRUSTED_CLIENT_IP_HEADER` | по какому заголовку определять IP клиента для лимитов | **за Cloudflare обязательно `cf-connecting-ip`**. По умолчанию `x-forwarded-for`, что верно только при одном доверенном прокси. Ошибёшься — все посетители попадут в один счётчик. |
| `API_RATE_LIMIT` | потолок запросов к `/_/` в минуту на аккаунт | по умолчанию `100`; `0` отключает |
| `SIGN_UP_LIMIT` | сколько аккаунтов в час можно создать с одного IP | по умолчанию `3`. Поднять, если пользователи приходят из школ/офисов за одним адресом |

### 3.2 Build-time (впекается в бандл при `npm run build`)
Берутся **не** из корневого `.env`, а из `packages/thirdparties/lib/config-env` (git-ignored):
```bash
cp packages/thirdparties/lib/config-env.example packages/thirdparties/lib/config-env
# затем отредактировать (0 = выключено)
```
| Переменная | Назначение |
|---|---|
| `GOOGLE_TAG_MANAGER_ID` | аналитика GTM |
| `CLOUDFLARE_ANALYTICS_ID` | CF Web Analytics (опц.) |
| `PREMIUM_ENABLED` | `1` — показывать предложение Premium. Сейчас `0` |
| `PADDLE_TOKEN` | client-side токен Paddle |
| `PADDLE_PRICE_ID` | id цены Premium |

> **Главный готча деплоя:** эти переменные нельзя подставить на лету. Порядок:
> заполнить `config-env` → **потом** `npm run build`.

### 3.3 Blog (Stateinik) — свой `.env`
| Переменная | Назначение | Пример (prod) |
|---|---|---|
| `DATABASE_URL` | PostgreSQL | `postgresql://stateinik:…@127.0.0.1:5432/stateinik` |
| `NEXT_PUBLIC_APP_URL` | публичный URL **с** `/blog` | `https://typeblind.com/blog` |
| `NEXT_PUBLIC_BASE_PATH` | подпуть | `/blog` |
| `AUTH_SECRET` | подпись админ-сессии (≥32) | `openssl rand -hex 32` |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | вход в `/blog/admin` | `admin@typeblind.com` / … |
| `SITE_NAME` / `SITE_TAGLINE` | брендинг | `TypeBlind Blog` |
| `CONTENT_TYPES` | включённые типы | `guides,concepts` |
| `FTS_LANGUAGE` | язык полнотекстового поиска | `english` |
| `TRUST_PROXY` | за реверс-прокси | `true` |
| `REDIS_URL` | кэш/лимиты (опц.) | `redis://127.0.0.1:6379` |

---

## 4. Порядок первого деплоя

1. Собрать `.env` (app и blog) с боевыми ключами.
2. Поднять MySQL (app) и PostgreSQL (blog), создать пользователей и базы.
3. **App:** `npm ci && npm run build` (переменные из §3.2 уже на месте) → запустить
   под pm2/systemd/docker.
4. **Blog:** `npm ci && npx prisma migrate deploy && npm run build && npm start -p 3002`,
   создать статьи в `/blog/admin`. *(Топики уже засеяны.)*
5. Настроить reverse proxy (§5), выпустить SSL.
6. Прогнать дымовой тест — см. §6.

---

## 5. VPS и reverse proxy

### 5.1 Каким брать сервер
Ориентируйся на потолок по памяти, а не на название тарифа.

| Процесс | RAM |
|---|---|
| TypeBlind Node (SSR + WS) | 300–500 МБ |
| MySQL | 300–500 МБ |
| Stateinik-блог (Next) | 250–400 МБ |
| PostgreSQL (общий на все статейники) | 300–500 МБ |
| Каждый доп. статейник | +200–350 МБ |
| Reverse proxy | 30–50 МБ |
| ОС | 300–500 МБ |

- App + блог + 1 статейник → от **4 ГБ RAM / 2 vCPU** (2 ГБ + swap — впритык).
- App + блог + 3–5 статейников → **8 ГБ / 4 vCPU**.
- Диск 50 ГБ SSD с запасом.
- Сборка Next даёт пик 1–2 ГБ: либо собирать в CI и заливать готовое, либо swap 2–4 ГБ,
  либо `NODE_OPTIONS=--max-old-space-size=1024`.

### 5.2 Схема размещения
Один reverse proxy спереди, каждый сайт — свой процесс на своём порту, маршрутизация
по домену. Рекомендую **Caddy** (авто-HTTPS).

```
Интернет ─► Caddy (443) ─┬─ :3000  TypeBlind        typeblind.com
                         ├─ :3002  Stateinik        typeblind.com/blog
                         ├─ :4001  Лендинг A        siteA.com
                         └─ :4002  Статейник A      siteA.com/blog
             MySQL (app) · Postgres (по базе на статейник) · Redis (опц.)
```

Пример `Caddyfile`:
```
typeblind.com, www.typeblind.com {
    handle_path /blog* { reverse_proxy 127.0.0.1:3002 }
    reverse_proxy 127.0.0.1:3000
}
```
> Если используешь `handle_path` (срезает префикс) — у Stateinik `NEXT_PUBLIC_BASE_PATH`
> оставь пустым и дай поддомен. Иначе `handle` без среза. Выбери одну схему и держись её.

**Один Postgres — много баз:** не поднимай отдельный сервер БД на каждый статейник,
заведи базу на проект (`stateinik_typeblind`, `stateinik_siteA`…) со своим `DATABASE_URL`.

**Процессы — под супервизором:** pm2 или Docker Compose (сервисы `app`, `blog`,
`mysql`, `postgres`, `caddy`); обновление одного сайта не трогает остальные.

---

## 6. Финальный чек-лист

- [ ] Домен куплен, A-записи на VPS, HTTPS выпущен
- [ ] `AUTH_GOOGLE_CLIENT_ID/SECRET`, redirect URI **`/auth/oauth-callback/google`**, consent screen опубликован
- [ ] Mailgun verified, `MAIL_DOMAIN/MAIL_KEY` вписаны, **тестовое письмо дошло** (без этого входа по почте не будет)
- [ ] Paddle: **боевые** ключи вместо sandbox в `config-env` + пересборка; `PADDLE_API_KEY`/`PADDLE_SECRET_KEY` в `.env`; Default payment link; вебхук `→ /_/checkout`
- [ ] **После первого деплоя — сквозной тест оплаты.** Оплатить и убедиться, что в логе появилось `Transaction [txn_...] was completed`, а на `/account` — «Thank you for purchasing». Это звено ни разу не проверялось
- [ ] `GOOGLE_TAG_MANAGER_ID` вписан **до сборки**, GA4-тег заведён
- [ ] AdSense одобрен, тег подключён, `ads.txt` в корне, Premium убирает рекламу
- [ ] Search Console: домен подтверждён
- [ ] Terms/Privacy с реальными реквизитами
- [ ] `AUTH_SECRET` блога — новый случайный, не из примера
- [ ] `COOKIE_SECURE=true`, `COOKIE_DOMAIN` согласован с реальным хостом, `DATABASE_CLIENT=mysql`
- [ ] `TRUSTED_CLIENT_IP_HEADER` задан под свой прокси (за Cloudflare — `cf-connecting-ip`)
- [ ] Reverse proxy настроен, дымовой тест пройден:
      регистрация по email · вход Google · оплата в Sandbox · реклама скрыта у Premium ·
      `/blog` открывается · sitemap отдаётся · аналитика ловит визит

---

## 7. Известные незакрытые вопросы по коду

- **Обработчик вебхука Paddle ни разу не выполнялся.** Код `/_/checkout` есть,
  подпись проверяется, замена заказа обёрнута в транзакцию — но живого вызова не
  было. Первый прогон случится на проде, см. §2.4.
- **У `racer.one@typeblind.test` premium выдан вручную** командой
  `premium grant` (провайдер `manual`), чтобы посмотреть интерфейс после покупки.
  Снять: `bash node_modules/@typeblind/tsl/tsnode packages/server-cli/lib/main.ts
  premium revoke racer.one@typeblind.test`.

- **Публичные ID профилей перебираемы.** `/profile/{id}` и `/_/sync/data/{id}` доступны
  по публичному ID, а он — обратимое преобразование номера строки в БД (алгоритм лежит
  в браузерном бандле). Перебором выгружается профиль и полная история печати любого
  аккаунта. Решено оставить как есть; чтобы закрыть — нужна случайная колонка
  `public_id` и миграция, которая затронет существующие ссылки на профили.
- **`npm audit` — 7 уязвимостей** (6 high). Все в сборочном инструментарии либо
  неприменимы (`react-router` — advisory про RSC-режим, который здесь не используется).
  **`npm audit fix` применять нельзя** — проверено, делает хуже: 7 → 9. Требуется ручной
  разбор при обновлении зависимостей.
- **Логаут по GET** (`/auth/logout`) — чужая страница может разлогинить пользователя.
  Ущерб — раздражение; чинится переводом на POST, сломает ссылку в меню.
- **Пятый цвет болида** для мультиплеера: комната рассчитана на 5 гонщиков, сейчас
  пятому достаётся повтор красного.
- **Три падающих теста** в `@typeblind/server`: `patch account` и два теста темы из
  cookie. Существовали до правок; тесты темы ждут старые id тем (`dark`) и отстали от
  ребрендинга.
