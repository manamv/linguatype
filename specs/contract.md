# Согласованный контракт (API & Data Contract)

* **Статус:** `APPROVED`
* **Фреймворк:** Spec-Kit (SDD)
* **Проект:** LinguaType (Практика 8)
* **Версия контракта:** 1.2.0

---

## 1. Negotiation Log (Согласование Команды UI и Команды Логики)

В процессе проектирования взаимодействия клиентской части (React 19) и серверной части (C# ASP.NET Core Minimal API) согласованы следующие архитектурные решения:

1. **Соглашение об именовании полей (`camelCase`):**
   * *Логика:* В C# традиционно используется `PascalCase` для свойств C#-классов (`TopicId`, `Wpm`, `Accuracy`).
   * *UI:* В JavaScript / TypeScript и JSON стандартом является `camelCase` (`topicId`, `wpm`, `accuracy`).
   * *Решение:* На уровне сериализации ASP.NET Core включен camelCase naming policy, обеспечивая типобезопасный DTO-контракт на клиенте.

2. **Защита от повторной отправки (Double-Submit & Idempotency):**
   * *Проблема:* Случайный double-click по кнопке «Следующий урок» или повторное нажатие `Enter` во время сохранения сессии может создать дубликаты записей в статистике.
   * *Решение:*
     - Клиент блокирует UI (`disabled={isSubmitting}`) и включает внутренний флаг `submitLockRef`.
     - Сервер при повторном запросе гарантирует идемпотентность и возвращает `201 Created` / `200 OK` с уникальным `recordId`.
     - На клиенте реализован обязательный тест (`doubleSubmit.test.tsx`), проверяющий отсутствие второго HTTP-вызова.

3. **Формат ошибок сервера (RFC 7807 compatible):**
   * Все ошибки возвращают JSON вида `{ "error": "Описание проблемы для пользователя" }` со статусами 400 (Bad Request), 404 (Not Found) или 500 (Internal Server Error).

4. **Единый источник правды для каталога песен и пословная синхронизация караоке (v1.1.0):**
   * *Проблема:* Дублирование усечённых фрагментов текста в `Program.cs` и `api.ts` приводило к рассинхронизации с YouTube-аудио и потере большей части текстов песен.
   * *Решение:*
     - Полные тексты всех 14 песен (995 строк, 8 436 пословных таймкодов), выровненные по фактической аудиодорожке YouTube-клипов, хранятся в каноническом JSON (`backend/Data/music-lessons.json`, синхронизированная резервная копия `frontend/src/data/music-lessons.json` загружается лениво).
     - Контракт `MusicSubtitleLine` гарантирует строгие временные инварианты: `0 <= startSeconds < endSeconds`, отсутствие пересечений между соседними строками, `words.length === textEn.split(' ').length` и совпадение границ `words[0].start === startSeconds`, `words[last].end === endSeconds`.
     - В сводку `GET /api/music-lessons` добавлено поле `subtitleCount` (обратно совместимо).

5. **Единый источник правды для 22 учебных тем, справочников, шпор, словарей тем и частых выражений (v1.2.0):**
   * *Проблема:* Дублирование тем в `Program.cs` и `FALLBACK_TOPICS` приводило к рассинхронизации (например, `rel-clauses` отсутствовала в оффлайн-фолбэке), а также отсутствовали структурированные справочники, быстрые шпоры и тематические тренажёры запоминания слов.
   * *Решение:*
     - Канонический датасет `backend/Data/study-catalog.json` (и синхронная побайтовая копия `frontend/src/data/study-catalog.json`) объединяет все **37 тем A1–C1** (23 грамматических + 14 лексических с кодами `A1.1`–`C1.3`, включая полную программу English File Intermediate Units 1–5), справочники (`TopicGuide`), шпоры (`TopicCheatSheet`), наборы слов и коротких фраз (`TopicVocabPack`) и 8 паков частых и экзаменационных выражений (`ExpressionPack`, 72 выражения).
     - Модель `GrammarTopic` обратно совместимо расширена полями `code` (`"A1.1"`..`"C1.3"`) и `category` (`"grammar" | "vocabulary"`).
     - Добавлены эндпоинты `GET /api/study-catalog` и `GET /api/topics/{id}/study`.
     - Все 16 существующих грамматических `id` и предложений сохранены без изменений для 100% обратной совместимости с историей и E2E-тестами.

---

## 2. Спецификация REST API (OpenAPI 3.1)

### 2.1. Получение тем грамматики и лексики (22 темы A1–C1)
* **Метод:** `GET /api/topics`
* **Query параметры:**
  * `level` (optional, string): Фильтр по CEFR уровню (`A1`, `A2`, `B1`, `B2`, `C1`).
  * `category` (optional, string): Фильтр по типу темы (`grammar` | `vocabulary`).
* **Ответ `200 OK`:**
```json
[
  {
    "id": "pres-perf",
    "code": "B1.1",
    "category": "grammar",
    "title": "present perfect vs past simple",
    "level": "B1",
    "description": "разница между результатом в настоящем и завершенным действием в прошлом",
    "sentenceCount": 5
  }
]
```

### 2.2. Получение предложений урока
* **Метод:** `GET /api/lessons/{topicId}`
* **Ответ `200 OK`:**
```json
{
  "id": "pres-perf",
  "code": "B1.1",
  "category": "grammar",
  "title": "present perfect vs past simple",
  "level": "B1",
  "description": "разница между результатом в настоящем и завершенным действием в прошлом",
  "sentences": [
    {
      "id": "s1",
      "english": "she has already completed this difficult engineering report on time and the lead architect has verified all database schema changes with the entire team",
      "russian": "она уже завершила этот сложный инженерный отчёт вовремя и главный архитектор проверил все изменения схемы базы данных со всей командой",
      "grammarTip": "already указывает на результат в настоящем have или has плюс v3"
    }
  ]
}
```
* **Ответ `404 Not Found`:**
```json
{ "error": "Topic 'unknown' not found." }
```

### 2.3. Адаптивная генерация урока по слабым клавишам
* **Метод:** `GET /api/adaptive/weak-keys`
* **Query параметры:**
  * `keys` (required, string): Список проблемных букв через запятую, например `keys=r,t,p`.
* **Ответ `200 OK`:**
```json
{
  "id": "adaptive-weak-keys",
  "title": "Адаптивная тренировка слабых букв: [R, T, P]",
  "level": "Adaptive",
  "description": "Фразы с максимальной плотностью проблемных букв.",
  "sentences": [ ... ]
}
```

### 2.4. Сохранение статистики сессии
* **Метод:** `POST /api/stats`
* **Тело запроса:**
```json
{
  "topicId": "pres-perf",
  "wpm": 72.0,
  "accuracy": 98.2,
  "errors": 1,
  "durationSeconds": 102,
  "weakKeys": ["p", "r"]
}
```
* **Ответ `201 Created`:**
```json
{
  "success": true,
  "recordId": "rec-a81f3b",
  "message": "Статистика успешно сохранена в профиле."
}
```

### 2.5. Личный словарь трудных слов
* **`GET /api/vocabulary`** $\rightarrow$ список сохраненных слов с транскрипцией и аудио.
* **`POST /api/vocabulary`** $\rightarrow$ добавление слова (валидация: слово и перевод обязательны).
* **`DELETE /api/vocabulary/{id}`** $\rightarrow$ удаление слова из словаря (`204 No Content`).

### 2.6. Лидерборд скоропечатания
* **`GET /api/leaderboard?level={level}`** $\rightarrow$ получение топа результатов, отсортированных по WPM и точности.
* **`POST /api/leaderboard`** $\rightarrow$ публикация рекорда:
  * Тело: `{ "userName": "string", "wpm": number, "accuracy": number, "topicTitle": "string", "level": "string" }`
  * Валидация: `userName` $\ge 2$ символов, $WPM > 0, 0 \le Accuracy \le 100$.
  * Ответ `201 Created` с объектом `LeaderboardEntry`.

### 2.7. Музыкальные видео-уроки и печать по тексту песен
* **`GET /api/music-lessons`** $\rightarrow$ список всех 14 треков (уровни `A2–C1`) с грамматическим фокусом, ссылкой `videoUrl`, обложкой `thumbnailUrl`, числом упражнений `sentenceCount` и числом строк полного текста `subtitleCount`.
* **`GET /api/music-lessons/{id}`** $\rightarrow$ детальная модель урока (загружается из `backend/Data/music-lessons.json`):
  * `videoUrl` и `thumbnailUrl` для встроенного YouTube IFrame плеера;
  * `subtitles`: полный массив строк субтитров от начала до конца песни:
    * `id` (`number`, `1..N`), `startSeconds` (`number`), `endSeconds` (`number` — точный момент окончания вокала строки, не заходящий на инструментальную паузу), `textEn` (нормализованный строчный английский без пунктуации), `textRu` (контекстный русский перевод);
    * `words`: массив пословных таймкодов `{ "word": "string", "start": number, "end": number }`, выровненных по аудиодорожке клипа;
  * `grammarBreakdown`: разбор языковых конструкций песни с цитатами и правилами;
  * `typingSentences`: массив строк текста песни без заглавных букв и знаков препинания для тренажера слепой печати.
* **Ответ `404 Not Found`:**
```json
{ "error": "Music lesson 'unknown' not found." }
```

### 2.8. Учебный каталог: справочники, шпоры, словари тем и частые выражения (v1.2.0)
* **`GET /api/study-catalog`** $\rightarrow$ полный канонический учебный каталог из `backend/Data/study-catalog.json`:
  * `version`: `"1.2.0"`
  * `topics`: массив всех 37 тем (`A1.1`–`C1.3`: 23 `grammar` + 14 `vocabulary`) с полным набором предложений `sentences`.
  * `topicStudies`: словарь `Record<topicId, TopicStudy>`, где для каждой из 37 тем хранятся:
    * `guide` (`TopicGuide`): `summary`, `whenToUse`, `structure`, `examples` (`en`, `ru`, `highlight`, `note`), `commonMistakes` (`wrong`, `right`, `why`), `proTip`;
    * `cheatSheet` (`TopicCheatSheet`): `oneLiner`, `formulas` (`tag`, `pattern`), `signalWords`, `miniExamples` (`en`, `ru`), `watchOut`, `confusionTags`;
    * `vocabPack` (`TopicVocabPack`): `words` (8–10 слов/коллокаций с `id`, `word`, `translation`, `phonetic`, `partOfSpeech`, `contextEn`, `contextRu`) и `phrases` (6–8 коротких смысловых фраз 3–7 слов с `id`, `phraseEn`, `phraseRu`, `targetWord`).
  * `expressionPacks`: 8 тематических паков частых и экзаменационных выражений (`A2–C1`, 72 выражения) с транскрипцией, буквальным и живым значением, фразами для спринта печати и Cloze-отработкой.
* **`GET /api/topics/{id}/study`** $\rightarrow$ учебный пакет (`TopicStudy`) для конкретной темы по `topicId`.
* **Ответ `404 Not Found`:**
```json
{ "error": "Study data for topic 'unknown' not found." }
```
