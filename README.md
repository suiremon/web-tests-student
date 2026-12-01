# UI-тесты TestBoard

Практика по архитектуре UI-тестов на JavaScript и Playwright:

- пустая форма входа показывает ошибки email и пароля;
- после входа через API профиль показывает email учебного аккаунта.

## Подготовка

Нужны Node.js 22.15 или новее и Git.

```bash
git clone https://github.com/suiremon/web-tests-student.git
cd web-tests-student
npm ci
npx playwright install chromium
cp .env.example .env
```

В `.env` укажите почту и пароль существующего пользователя TestBoard:

```dotenv
BASE_URL=https://testboard.avito.com
E2E_USER_EMAIL=your_email
E2E_USER_PASSWORD=your_password
```

`.env` исключён из Git. Для теста пустой формы аккаунт не нужен.

## Структура

- `pages/` — BasePage, MainPage, LoginPopupPage и ProfilePage: локаторы и действия страниц.
- `helpers/auth.js` — вход через API и установка сессии в localStorage.
- `fixtures/auth.fixture.js` — авторизованная страница `authedPage` для теста профиля.
- `configs/environment.js` — чтение `.env`, адрес сайта и данные аккаунта.
- `tests/practice/login.spec.js` — два независимых теста; проверки остаются здесь.

Старый `tests/empty-login.spec.js` перенесён, чтобы сценарий не запускался дважды.

## Запуск

```bash
# Весь набор
npm test -- tests/practice

# Каждый тест отдельно
npm test -- tests/practice -g 'пустая форма'
npm test -- tests/practice -g 'вход через API'

# Три повтора всего набора
npm test -- tests/practice --repeat-each=3

# Видимый браузер и пошаговая отладка
npm test -- tests/practice --headed
npm test -- tests/practice --debug

# HTML-отчёт последнего запуска
npm run report
```

Каждый тест получает новый контекст браузера. Гостевой тест использует `page`,
тест профиля — `authedPage` с сессией, подготовленной через API.
Отчёты и trace сохраняются локально и исключены из Git.
