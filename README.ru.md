# <p align="center">Riff</p>

<p align="center">
  <strong>JavaScript-песочница в одном HTML-файле.</strong>
</p>

<p align="center">
  <img src="assets/preview.png" alt="Превью Riff">
</p>

<p align="center">
  <strong><img src="https://flagcdn.com/w20/ru.png" width="20"> Русский</strong> | <a href="README.md"><img src="https://flagcdn.com/w20/us.png" width="20"> English</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Version-1.3.0-blue?style=for-the-badge" alt="Версия">
  <img src="https://img.shields.io/badge/License-MIT-green?style=for-the-badge" alt="Лицензия">
  <img src="https://img.shields.io/badge/Runtime-Browser-6da55f?style=for-the-badge" alt="Среда">
</p>

Riff — небольшая JavaScript-песочница в браузере. Напиши сниппет, нажми `Run` или `Ctrl+Enter` и посмотри результат в консоли ниже. Без DevTools, сборки, backend и аккаунта.

Живая версия: [riff-nine-beta.vercel.app](https://riff-nine-beta.vercel.app/).

## Возможности

- **Редактор и консоль** — код сверху, вывод снизу.
- **Безопасный запуск** — новый Web Worker на каждый запуск, лимит в 3 секунды и кнопка `Stop`.
- **Читаемый вывод** — раскрывающиеся объекты, таблицы, время запуска и ошибки с привязкой к строке.
- **Локальное рабочее пространство** — буфер, последние 20 запусков и сниппеты сохраняются между перезагрузками.
- **Ссылки и экспорт** — сжатые ссылки `#code=`, скачивание `.js` и копирование консоли.
- **Установка и офлайн** — приложение открывается без сети.
- **Один файл без зависимостей** — весь проект это `index.html`.

## Использование

1. Открой [живую версию](https://riff-nine-beta.vercel.app/).
2. Напиши JavaScript в редакторе.
3. Нажми `Run` или `Ctrl+Enter` (`Cmd+Enter` на macOS).
4. Смотри вывод ниже.

Меню `⋯` в верхней панели содержит `Copy link`, `History`, `Snippets` и `Export`. Перед каждым запуском консоль очищается; `Clear` очищает её, не трогая код.

## Горячие клавиши

| Комбинация | Действие |
|---|---|
| `Ctrl`/`Cmd` + `Enter` | Запуск |
| `Ctrl`/`Cmd` + `/` | Поставить или снять `//` |
| `Esc` | Остановить запуск или выйти из редактора |
| `Tab` / `Shift` + `Tab` | Отступ / убрать отступ |
| `Enter` | Автоотступ и открытие блока |

## Запуск локально

Открой `index.html` напрямую или подними статический сервер:

```bash
git clone https://github.com/nightrunner91/riff.git
cd riff
python3 -m http.server 8000
```

Затем открой `http://localhost:8000`.

Тесты необязательны и требуют Node.js 18+:

```bash
npm ci
npx playwright install chromium
npm test
```

## Деплой

Сайт статический: `index.html`, `manifest.webmanifest`, `sw.js` и `assets/`. Пуш в `main` публикует его на Vercel; команда сборки и переменные окружения не нужны.

Чтобы выпустить GitHub Release, поставь тег:

```bash
git tag v1.3.0
git push origin v1.3.0
```

## Лицензия

[MIT](LICENSE).
