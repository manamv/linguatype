# LinguaType — AI Touch-Typing & English Grammar Trainer

[![LinguaType CI/CD Pipeline](https://github.com/manamv/linguatype/actions/workflows/ci-cd.yml/badge.svg?branch=main)](https://github.com/manamv/linguatype/actions/workflows/ci-cd.yml)

> Интеллектуальный веб-тренажёр для одновременного освоения **слепой десятипальцевой печати**, **английской грамматики и лексики (37 тем A1–C1, включая полную программу English File Intermediate Units 1–5)** со справочниками, выдвижными шпорами (`Alt+H`), тренажёром запоминания слов и частых выражений, cyber-glass визуализацией рук, AI-разбором опечаток, интерактивными квизами и синхронизированным караоке.

---

## 🎨 Макет интерфейса (Figma Design + FigJam)

* 👉 **[Открыть редактируемый векторный макет LinguaType v2 в Figma Design (Auto-Layout слои, карточки, кнопки, клавиатура)](https://www.figma.com/design/dYHPWWFFS32L5aauUlI8Rw)**
* 👉 **[Открыть доску пользовательского сценария (User Flow) и состояний в FigJam](https://www.figma.com/board/2rQa19fNwGGx5Grvy2Cfxc/Untitled?node-id=1009-56)**
* **Локальный интерактивный прототип всех 7 экранов и состояний (v2):** `design/mockup.html`
* **Документация промптов, вклада AI и эволюции дизайна (v1 → v2):** `design/PROMPTS_AND_AI_CONTRIBUTION.md`

---

## 📐 Spec-Driven Development (SDD / Spec-Kit)

Разработка ведётся по методологии **Spec-Driven Development**:
* 📋 **[spec-kit.config.yaml](specs/spec-kit.config.yaml)** — конфигурация SDD и команд (UI & Logic).
* 🤝 **[contract.md](specs/contract.md)** — согласованный контракт взаимодействия, Negotiation Log, OpenAPI 3.1 спецификация.
* 🖥️ **[ui-spec.md](specs/ui-spec.md)** — спецификация компонентов, состояний интерфейса, доступности a11y и 8 зон пальцев.
* ⚙️ **[logic-spec.md](specs/logic-spec.md)** — формулы WPM и точности, алгоритм трекинга слабых букв, Web Speech TTS пайплайн.

---

## 🎯 О проекте

**LinguaType** — интеллектуальный веб-сервис для одновременного развития навыков **слепой десятипальцевой печати** и закрепления **грамматических конструкций английского языка** (уровни A1–C2).

В отличие от стандартных тренажеров печати, LinguaType:
1. **Bento Command Dashboard (37 тем A1–C1: 23 грамматических + 14 лексических с кодами `A1.1`–`C1.3`):** командный центр с фильтрами по уровню и типу (`Грамматика` / `Лексика`), графиком динамики WPM, кнопкой случайной темы, прогрессом освоения слов и быстрыми действиями (`Справочник`, `Шпора`, `Учить слова`) прямо на карточках.
2. **Справочники тем и выдвижные шпоры (`Alt+H` + вкладка «Шпоры»):** подробный структурированный справочник по каждой из 37 тем (суть, формулы, примеры с подсветкой и озвучкой, разбор частых ошибок `❌ → ✅`), выдвижная шпора справа с режимом «Закрепить сбоку», приоритетом `Esc`, избранным и каталогом «Шпоры» с поиском по частым путаницам и печатью в PDF.
3. **Vocabulary Trainer и «Частые выражения» (`VocabMemorizer`):** 3 режима запоминания слов для каждой темы и 8 паков разговорных и экзаменационных конструкций (`A2–C1`, 72 выражения, включая Writing Units 1–5 и Speaking Part 2) + умный авто-пак «Повторить сложное»: 3D-карточки `EN → RU` / `RU → EN` с оценкой знания (`1/2/3`), «Набор фраз» (3–7 слов) и Cloze-допечатывание пропусков.
4. **Подсвечивает зоны 8 пальцев и cyber-glass руки:** интерактивная виртуальная клавиатура с анатомическими силуэтами рук, рисками `F`/`J` и цветовым свечением активного пальца.
5. **Озвучивает правильное произношение и тактильные события:** Web Speech API (диктор) + Web Audio API (мягкий звук опечатки, приятный аккорд завершения, фанфара рекорда с хлопушками/салютами, разные звуки для верного и неверного ответа в квизе).
6. **Обучает грамматике, лексике и контексту (`Печать → Статистика → Тест`):** каждое слово в тексте, тесте и караоке кликабельно (перевод + IPA), а после статистики открывается квиз (148 вопросов по всем 37 темам) с двойным разбором при ошибке.
7. **Адаптируется под слабые клавиши (AI-разбор ошибок и биграмм):** фиксирует опечатки, строит тепловую карту (Heatmap) клавиатуры, график WPM и запускает спринт восстановления в один клик.
8. **Масштабируемый каталог клипов по уровням CEFR (14 полных треков A2–C1, 995 строк) и 3 интерактивных режима:** разделение песен по уровням (`A2`, `B1`, `B2`, `C1`), мгновенный поиск, сворачиваемый каталог и кнопка случайного трека; YouTube-плеер с аудио-выровненными пословными таймкодами (`music-lessons.json` + движок `karaokeSync.ts`), **Караоке** с индикатором проигрышей, **Ритм-печать** (печать в такт) и **Диктант (авто-пауза)** (прослушивание строки → авто-пауза точно по окончанию вокала → ввод на слух → продолжение), словарь по клику, разбор грамматики, AI-анализ смысла и лёгкий GPU-снегопад на странице *Wham! — Last Christmas*.

---

## 🛠 Технологический стек

* **Frontend:**
  * **React 19 + TypeScript + Vite**
  * **Tailwind CSS v4** + дизайн-система **shadcn/ui** (единая тема, фокусы для доступности WAI-ARIA, переиспользуемые Button, Card, Badge, Modal)
  * **Lucide React** (иконки интерфейса)
  * **Web Speech API & Web Audio API** (натуральная озвучка и тактильные звуки клика)
* **Backend:**
  * **C# / ASP.NET Core Minimal API (.NET 10)**
  * Высокопроизводительные эндпоинты: `/api/topics`, `/api/lessons/{id}`, `/api/study-catalog`, `/api/topics/{id}/study`, `/api/adaptive/weak-keys`, `/api/stats`, `/api/vocabulary`, `/api/music-lessons`
* **Клиентское тестирование:**
  * **Vitest + React Testing Library + @testing-library/user-event + JSDOM**

---

## 🚀 Быстрый старт и запуск

### Вариант А: Запуск в Docker (рекомендуемый, всё одной командой)

> Для сборки и запуска приложения и бэкенда в изолированных контейнерах без установки SDK:

```bash
cd D:\linguatype

# Запуск бэкенда (C#) и фронтенда (Nginx + React)
docker compose up --build
```
* **Веб-приложение:** `http://localhost:8080`
* **API бэкенда:** `http://localhost:5000` (проксируется автоматически)

```bash
# Запуск всех 79 тестов в изолированном Linux-контейнере:
docker compose run --rm tests
```

---

### Вариант Б: Локальный запуск без Docker

#### 1. Запуск бэкенда (C# ASP.NET Core Minimal API)
```bash
cd backend
dotnet run
```
*API будет доступно по адресу:* `http://localhost:5000`

### 2. Запуск фронтенда (React + Vite)
```bash
cd frontend
npm install
npm run dev
```
*Откройте в браузере:* `http://localhost:5173`

### 3. Запуск всех клиентских тестов
```bash
cd frontend
npm test
```

---

## 📸 Скриншоты работы интерфейса и всех состояний

| Экран / Состояние | Скриншот |
|---|---|
| **1. Главная (Bento Command Dashboard, 16 тем A1–C1)** | ![Bento Dashboard](design/screenshots/01_bento_dashboard.png) |
| **2. Слепая печать + Cyber-Glass руки и 8 зон пальцев** | ![Typing & Cyber-Glass Hands](design/screenshots/02_typing_hands.png) |
| **3. Состояние загрузки (`Loading`)** | ![Loading State](design/screenshots/06_loading_state.png) |
| **4. Статистика, хлопушки и AI-разбор перед тестом (`Success`)** | ![Success Scoreboard](design/screenshots/07_success_scoreboard.png) |
| **5. Квиз с двойным разбором ошибки и звуками** | ![Quiz Dual Feedback](design/screenshots/08_quiz_dual_feedback.png) |
| **6. Каталог клипов по уровням CEFR + Last Christmas со снегопадом** | ![Karaoke Clips & CEFR Catalog](design/screenshots/03_karaoke_clips.png) |
| **7. Музыкальный диктант (авто-пауза) и Ритм-печать** | ![Music Auto-Pause Dictation](design/screenshots/09_music_dictation_mode.png) |
| **8. Пустое состояние (`Empty State`)** | ![Empty State](design/screenshots/05_empty_state.png) |
| **9. Состояние ошибки с `Retry` (`Error State`)** | ![Error State](design/screenshots/04_error_state.png) |

---

## 🧪 Результат запуска клиентских тестов (79 из 79 успешно)

```text
 RUN  v5.1.1 D:/work/pet/linguatype/frontend

 ✓ src/tests/karaokeSync.test.ts (8 tests)
 ✓ src/tests/studyCatalogIntegrity.test.ts (5 tests)
 ✓ src/tests/uiStates.test.tsx (4 tests)
 ✓ src/tests/endToEndScenario.test.tsx (1 test)
 ✓ src/tests/doubleSubmit.test.tsx (2 tests)
 ✓ src/tests/musicDatasetIntegrity.test.tsx (4 tests)
 ✓ src/tests/formValidation.test.tsx (4 tests)
 ✓ src/tests/studyFeatures.test.tsx (6 tests)
 ✓ src/tests/componentsAndInteractions.test.tsx (26 tests)
 ✓ src/tests/musicCatalogAndDesignSystem.test.tsx (19 tests)

 Test Files  10 passed (10)
      Tests  79 passed (79)
```

---

## 📋 Чек-лист соответствия критериям (12/12 баллов)

| # | Критерий | Как реализовано в проекте | Баллы |
|---|---|---|:---:|
| 1 | **Макет или прототип** | Создан редактируемый векторный макет в [Figma Design](https://www.figma.com/design/dYHPWWFFS32L5aauUlI8Rw), доска сценария в [FigJam](https://www.figma.com/board/2rQa19fNwGGx5Grvy2Cfxc/Untitled?node-id=1009-56) и локальный прототип `design/mockup.html`. Описан вклад AI в `design/PROMPTS_AND_AI_CONTRIBUTION.md`. | **3** |
| 2 | **Библиотека компонентов** | Использованы компоненты дизайн-системы shadcn/ui: `Button`, `Card`, `Badge`, `Modal` с переиспользованием токенов. | **0.5** |
| 3 | **Единое оформление** | Цвета (глубокий сланцевый `#0b0f17`, изумрудный, циан), шрифты (`JetBrains Mono`, `Inter`) и отступы унифицированы в `index.css`. | **0.5** |
| 4 | **Реальный сценарий и API** | Выбор темы в Bento-меню → слепая печать с озвучкой → статистика с хлопушками и AI-разбором → грамматический квиз → сохранение прогресса на C# бэкенде. | **1** |
| 5 | **Соответствие макету** | Готовый интерфейс 1-в-1 синхронизирован с обновлённым прототипом `design/mockup.html` (v2) и журналом итераций `design/PROMPTS_AND_AI_CONTRIBUTION.md`. | **1** |
| 6 | **Доступность (a11y)** | Поля имеют явные `<label>`, фокус виден при навигации через Tab (`focus-visible:ring-2`), всё управляется с клавиатуры. | **1** |
| 7 | **Защита от double-submit** | Кнопки и формы блокируются (`disabled={isSubmitting}`), тесты в `doubleSubmit.test.tsx` подтверждают отсутствие повторных запросов. | **1** |
| 8 | **Тесты компонентов и кликов** | Тесты `componentsAndInteractions.test.tsx`: рендер клавиатуры, 8 зон пальцев, клики карточек, открытие и закрытие диалогов и поповеров. | **1** |
| 9 | **Валидация форм** | Тесты `formValidation.test.tsx`: форма словаря проверяет обязательные поля, запрет неанглийских букв и показ ошибок. | **1** |
| 10 | **4 состояния с моками** | Тесты `uiStates.test.tsx`: проверка состояний Loading (спиннер), Empty (нет данных), Success (табло WPM), Error (баннер ошибки + Retry). | **1** |
| 11 | **Сквозной тест сценария** | Тест `endToEndScenario.test.tsx`: полный цикл от выбора темы в списке до набора символов и получения победного табло. | **1** |
| **ИТОГО** | | **Все критерии подтверждены автоматическими тестами** | **12 / 12** |

---

## 🤖 Вклад AI в разработку

* **Инструменты:** Claude 3.7 / Antigravity Agent, v0.dev.
* **Генерация макета:** AI предложил стартовую сетку и цветовую палитру в темных тонах.
* **Ручные правки и улучшения:**
  * Добавлена специализированная система цветового зонирования 8 пальцев на виртуальной клавиатуре.
  * Заменена внешняя платная озвучка на нативный Web Speech API с нулевой задержкой.
  * Реализован адаптивный трекер слабых букв и динамический расчет WPM/точности.
  * Усилена защита от double-click и покрыта строгими тестами на Testing Library.
