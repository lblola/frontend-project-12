# Чат (Slack)

[![hexlet-check](https://github.com/lblola/frontend-project-12/actions/workflows/hexlet-check.yml/badge.svg)](https://github.com/lblola/frontend-project-12/actions)

Напишите real-time приложение на React, используя AJAX, REST, websockets, React (с хуками) + Zustand + TanStack Query + @mantine/form

Учебный проект Хекслета: https://ru.hexlet.io/programs/frontend
Как это должно работать: https://files.hexlet.app/a/ose685

Приложение: https://frontend-project-12-gpyr.onrender.com


## Стек

- JavaScript

## Установка

Для работы нужны Node.js версии 22.12 или новее и npm.

Склонируйте репозиторий и установите зависимости:

```bash
git clone https://github.com/lblola/frontend-project-12.git
cd frontend-project-12
npm ci
```

Для сбора ошибок укажите DSN проекта Sentry или Bugsink в `VITE_SENTRY_DSN` перед сборкой. Локально переменную можно записать в файл `.env.local` по примеру `.env.example`. На Render её нужно добавить в настройки Environment и заново собрать приложение. Значение DSN попадёт в клиентский код, поэтому не указывайте здесь секретные ключи.

## Использование

Для локального запуска сначала соберите приложение и запустите сервер чата:

```bash
npm run build
npx start-server -s ./dist
```

Сервер будет доступен по адресу http://localhost:5001. Для разработки откройте второй терминал в папке проекта и запустите Vite:

```bash
npm run dev
```

Откройте адрес, который покажет Vite. Для входа можно использовать имя пользователя `admin` и пароль `admin` или зарегистрировать нового пользователя. Данные чата хранятся в памяти сервера и сбрасываются при его перезапуске.

---

<details>
<summary>Автоматические тесты Хекслета</summary>

Тесты запускаются на каждый коммит. За запуск отвечает файл `.github/workflows/hexlet-check.yml` — не удаляйте и не переименовывайте ни его, ни репозиторий.

</details>

## О Хекслете

[Хекслет](https://ru.hexlet.io/) — школа программирования: авторские программы обучения с практикой, поддержкой наставников и реальными проектами, которые остаются в резюме. Этот репозиторий — один из таких проектов.
