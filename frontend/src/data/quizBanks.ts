export interface QuizQuestion {
  id: string
  sentence: string
  translation: string
  options: string[]
  correctIndex: number
  ruleExplanation: string
}

export const QUIZ_BANKS: Record<string, QuizQuestion[]> = {
  'pres-perf': [
    {
      id: 'pp-1',
      sentence: 'She _____ the quarterly database report already, so the deploy can begin.',
      translation: 'Она уже завершила квартальный отчет по базе данных, так что деплой может начаться.',
      options: ['has completed', 'completed', 'is completing', 'will complete'],
      correctIndex: 0,
      ruleExplanation: 'Маркер «already» указывает на действие с результатом в настоящем: have/has + V3 (Present Perfect).'
    },
    {
      id: 'pp-2',
      sentence: 'The engineers _____ the automated pipeline last Tuesday afternoon.',
      translation: 'Инженеры развернули автоматический пайплайн в прошлый вторник днем.',
      options: ['have launched', 'launched', 'were launched', 'had launched'],
      correctIndex: 1,
      ruleExplanation: 'Точное указание времени в прошлом («last Tuesday») строго требует Past Simple (launched).'
    },
    {
      id: 'pp-3',
      sentence: '_____ you ever refactored a legacy distributed system under high workload?',
      translation: 'Вы когда-нибудь рефакторили распределенную систему под высокой нагрузкой?',
      options: ['Did', 'Were', 'Have', 'Do'],
      correctIndex: 2,
      ruleExplanation: 'Вопрос о жизненном опыте со словом «ever» строится в Present Perfect: Have you ever + V3.'
    },
    {
      id: 'pp-4',
      sentence: 'We _____ never observed such low latency in any enterprise architecture before.',
      translation: 'Мы никогда раньше не наблюдали столь низкой задержки в корпоративной архитектуре.',
      options: ['did', 'have', 'had', 'were'],
      correctIndex: 1,
      ruleExplanation: 'Наречие «never ... before» для опыта до настоящего момента требует Present Perfect (have never observed).'
    }
  ],
  'cond-2': [
    {
      id: 'c2-1',
      sentence: 'If I _____ more free time, I would learn three new programming languages.',
      translation: 'Если бы у меня было больше времени, я бы учил три новых языка.',
      options: ['have', 'had', 'would have', 'had had'],
      correctIndex: 1,
      ruleExplanation: 'Second Conditional (нереальное настоящее): в придаточном с If используется Past Simple (had).'
    },
    {
      id: 'c2-2',
      sentence: 'If we had tested the edge cases yesterday, the outage _____ not have happened.',
      translation: 'Если бы мы протестировали граничные случаи вчера, сбоя бы не произошло.',
      options: ['will', 'would', 'did', 'had'],
      correctIndex: 1,
      ruleExplanation: 'Third Conditional (нереальное прошлое): главная часть строится через would + have + V3.'
    },
    {
      id: 'c2-3',
      sentence: 'She would travel around the world if she _____ remotely as a senior engineer.',
      translation: 'Она бы путешествовала по миру, если бы работала удаленно сеньор-инженером.',
      options: ['works', 'worked', 'would work', 'has worked'],
      correctIndex: 1,
      ruleExplanation: 'После if во втором типе условных предложений используется Past Simple (worked), без would.'
    },
    {
      id: 'c2-4',
      sentence: 'If they _____ the database migration earlier, the release would have succeeded.',
      translation: 'Если бы они развернули миграцию базы данных раньше, релиз прошел бы успешно.',
      options: ['deployed', 'have deployed', 'had deployed', 'would deploy'],
      correctIndex: 2,
      ruleExplanation: 'Third Conditional требует Past Perfect (had + V3) в части с условием If.'
    }
  ],
  'pass-voice': [
    {
      id: 'pv-1',
      sentence: 'All critical microservices _____ continuously by our automated observability stack.',
      translation: 'Все критические микросервисы непрерывно мониторятся нашим стеком наблюдаемости.',
      options: ['monitor', 'are monitored', 'are monitoring', 'have monitored'],
      correctIndex: 1,
      ruleExplanation: 'Present Simple Passive для регулярного действия над объектом: are + V3 (are monitored).'
    },
    {
      id: 'pv-2',
      sentence: 'The integration tests _____ before the pull request was merged yesterday.',
      translation: 'Интеграционные тесты были выполнены до того, как пулл-реквест был слит вчера.',
      options: ['executed', 'are executed', 'were executed', 'have executed'],
      correctIndex: 2,
      ruleExplanation: 'Past Simple Passive для завершенного действия в прошлом: were + V3 (were executed).'
    },
    {
      id: 'pv-3',
      sentence: 'All authentication tokens must _____ confidential by every team member.',
      translation: 'Все токены аутентификации должны храниться в тайне каждым членом команды.',
      options: ['keep', 'be kept', 'been kept', 'keeping'],
      correctIndex: 1,
      ruleExplanation: 'Пассивный залог после модального глагола must: must + be + V3 (must be kept).'
    },
    {
      id: 'pv-4',
      sentence: 'Unauthorized access to private user records _____ completely by the firewall.',
      translation: 'Несанкционированный доступ к приватным записям полностью предотвращается фаерволом.',
      options: ['is prevented', 'prevents', 'preventing', 'has prevent'],
      correctIndex: 0,
      ruleExplanation: 'Подлежащее «access» не выполняет действие, а подвергается ему: is prevented.'
    }
  ],
  'rel-clauses': [
    {
      id: 'rc-1',
      sentence: 'The software architect _____ designed our distributed system received an award.',
      translation: 'Архитектор ПО, который спроектировал нашу распределенную систему, получил премию.',
      options: ['which', 'who', 'what', 'whose'],
      correctIndex: 1,
      ruleExplanation: 'Для людей в определительных придаточных предложениях используется местоимение who.'
    },
    {
      id: 'rc-2',
      sentence: 'Docker containers, _____ isolate operating system processes, enhance reproducibility.',
      translation: 'Контейнеры Docker, которые изолируют процессы ОС, повышают воспроизводимость.',
      options: ['that', 'who', 'which', 'where'],
      correctIndex: 2,
      ruleExplanation: 'В non-defining relative clauses (выделенных запятыми) для неодушевленных объектов используется только which (не that).'
    },
    {
      id: 'rc-3',
      sentence: 'That is the developer _____ algorithm reduced server latency by forty percent.',
      translation: 'Это разработчик, чей алгоритм сократил задержку сервера на сорок процентов.',
      options: ['who', 'which', 'whose', 'whom'],
      correctIndex: 2,
      ruleExplanation: 'Принадлежность («чей алгоритм») выражается относительным местоимением whose.'
    },
    {
      id: 'rc-4',
      sentence: 'We visited the data center _____ all our cloud backups are stored securely.',
      translation: 'Мы посетили дата-центр, где безопасно хранятся все наши облачные бэкапы.',
      options: ['which', 'where', 'when', 'who'],
      correctIndex: 1,
      ruleExplanation: 'Для указания места в придаточном предложении используется союзное слово where.'
    }
  ],
  'a1-basics': [
    {
      id: 'a1-1',
      sentence: 'She _____ clean and readable code every single morning.',
      translation: 'Она пишет чистый и читаемый код каждое утро.',
      options: ['write', 'writes', 'writing', 'is write'],
      correctIndex: 1,
      ruleExplanation: 'В Present Simple для 3-го лица единственного числа (she) к глаголу добавляется окончание -s (writes).'
    },
    {
      id: 'a1-2',
      sentence: 'Our development team _____ not ignore software accessibility guidelines.',
      translation: 'Наша команда разработки не игнорирует руководства по доступности ПО.',
      options: ['do', 'does', 'is', 'are'],
      correctIndex: 1,
      ruleExplanation: '«Our team» выступает как единственное число, поэтому в отрицании Present Simple нужен вспомогательный глагол does.'
    },
    {
      id: 'a1-3',
      sentence: 'We always _____ fresh coffee before our daily engineering standup.',
      translation: 'Мы всегда пьем свежий кофе перед нашим ежедневным инженерным стендапом.',
      options: ['drinks', 'drinking', 'drink', 'drank'],
      correctIndex: 2,
      ruleExplanation: 'Регулярная привычка с местоимением we требует базовой формы глагола в Present Simple (drink).'
    },
    {
      id: 'a1-4',
      sentence: '_____ your team use automated tests for every new feature?',
      translation: 'Использует ли ваша команда автоматические тесты для каждой новой фичи?',
      options: ['Do', 'Does', 'Is', 'Has'],
      correctIndex: 1,
      ruleExplanation: 'Вопрос в Present Simple к подлежащему «your team» (it) начинается с Does.'
    }
  ],
  'a1-articles': [
    {
      id: 'art-1',
      sentence: 'An experienced developer always writes _____ clear commit message.',
      translation: 'Опытный разработчик всегда пишет понятное сообщение коммита.',
      options: ['a', 'an', 'the', '—'],
      correctIndex: 0,
      ruleExplanation: 'Исчисляемое существительное в единственном числе («commit message») упоминается впервые; перед согласным звуком [k] ставим «a».'
    },
    {
      id: 'art-2',
      sentence: 'The laptop on the desk has _____ aluminum body and runs Linux.',
      translation: 'Ноутбук на столе имеет алюминиевый корпус и работает на Linux.',
      options: ['a', 'an', 'the', '—'],
      correctIndex: 1,
      ruleExplanation: 'Перед гласным звуком в слове «aluminum» используется неопределенный артикль «an».'
    },
    {
      id: 'art-3',
      sentence: 'Clean code is essential for _____ software engineering.',
      translation: 'Чистый код необходим для программной инженерии.',
      options: ['a', 'an', 'the', '— (без артикля)'],
      correctIndex: 3,
      ruleExplanation: 'Перед абстрактными и неисчисляемыми понятиями в общем смысле артикль не ставится (Zero Article).'
    },
    {
      id: 'art-4',
      sentence: 'Please push the changes to _____ remote repository we created yesterday.',
      translation: 'Пожалуйста, отправьте изменения в тот удаленный репозиторий, который мы создали вчера.',
      options: ['a', 'an', 'the', '—'],
      correctIndex: 2,
      ruleExplanation: 'Речь идет о конкретном репозитории («который мы создали вчера»), поэтому необходим определенный артикль «the».'
    }
  ],
  'past-continuous': [
    {
      id: 'pc-1',
      sentence: 'While the engineer _____ the microservice, the pipeline detected a memory leak.',
      translation: 'Пока инженер разворачивал микросервис, пайплайн обнаружил утечку памяти.',
      options: ['deployed', 'was deploying', 'is deploying', 'has deployed'],
      correctIndex: 1,
      ruleExplanation: 'Фоновое длительное действие в прошлом («while») выражается через Past Continuous (was deploying).'
    },
    {
      id: 'pc-2',
      sentence: 'They were discussing the database schema when the architect _____ an urgent alert.',
      translation: 'Они обсуждали схему базы данных, когда архитектор получил срочное уведомление.',
      options: ['was receiving', 'received', 'receives', 'had received'],
      correctIndex: 1,
      ruleExplanation: 'Краткое действие, прерывающее длительный процесс (после when), ставится в Past Simple (received).'
    },
    {
      id: 'pc-3',
      sentence: 'We _____ the latency drop all evening yesterday while users saw slow responses.',
      translation: 'Мы расследовали падение задержки весь вчерашний вечер.',
      options: ['investigated', 'were investigating', 'have investigated', 'are investigating'],
      correctIndex: 1,
      ruleExplanation: 'Длительный процесс в указанный период прошлого («all evening yesterday») требует Past Continuous.'
    },
    {
      id: 'pc-4',
      sentence: 'What _____ you doing when the production server went offline?',
      translation: 'Что ты делал, когда продакшн-сервер ушел в оффлайн?',
      options: ['did', 'was', 'were', 'had'],
      correctIndex: 2,
      ruleExplanation: 'В Past Continuous с местоимением you используется вспомогательный глагол were.'
    }
  ],
  'a2-prepositions': [
    {
      id: 'pr-1',
      sentence: 'Our sprint planning meeting starts _____ nine oclock on Monday morning.',
      translation: 'Наше планирование спринта начинается в девять часов в понедельник утром.',
      options: ['in', 'on', 'at', 'by'],
      correctIndex: 2,
      ruleExplanation: 'С точным временем на часах всегда используется предлог «at» (at nine oclock).'
    },
    {
      id: 'pr-2',
      sentence: 'The security patch was released _____ November without any downtime.',
      translation: 'Патч безопасности был выпущен в ноябре без какого-либо простоя.',
      options: ['at', 'on', 'in', 'to'],
      correctIndex: 2,
      ruleExplanation: 'С месяцами, годами и сезонами используется предлог «in» (in November).'
    },
    {
      id: 'pr-3',
      sentence: 'The big release is scheduled _____ the fifteenth of March.',
      translation: 'Крупный релиз запланирован на пятнадцатое марта.',
      options: ['in', 'at', 'on', 'for'],
      correctIndex: 2,
      ruleExplanation: 'С конкретными датами и днями недели используется предлог «on» (on the fifteenth).'
    },
    {
      id: 'pr-4',
      sentence: 'She usually reviews architecture diagrams _____ the train ride home.',
      translation: 'Она обычно просматривает схемы архитектуры в поезде по дороге домой.',
      options: ['in', 'on', 'at', 'by'],
      correctIndex: 1,
      ruleExplanation: 'С общественным транспортом (train, bus, plane) используется предлог «on» (on the train).'
    }
  ],
  'future-forms': [
    {
      id: 'ff-1',
      sentence: 'Our team _____ rewrite the legacy authentication module during the next sprint.',
      translation: 'Наша команда собирается переписать устаревший модуль аутентификации в следующем спринте.',
      options: ['will', 'is going to', 'rewrites', 'has'],
      correctIndex: 1,
      ruleExplanation: 'Заранее обдуманное намерение и план выражается конструкцией «be going to» (is going to rewrite).'
    },
    {
      id: 'ff-2',
      sentence: 'The server is running out of RAM, so the orchestrator _____ spin up extra workers.',
      translation: 'На сервере заканчивается память, поэтому оркестратор запустит дополнительные воркеры.',
      options: ['will', 'is', 'was going to', 'has'],
      correctIndex: 0,
      ruleExplanation: 'Спонтанная реакция или логический прогноз на основе текущей ситуации выражается через «will».'
    },
    {
      id: 'ff-3',
      sentence: 'We _____ with the product stakeholders tomorrow morning at ten oclock.',
      translation: 'Мы встречаемся со стейкхолдерами продукта завтра утром в десять часов.',
      options: ['meet', 'are meeting', 'met', 'have met'],
      correctIndex: 1,
      ruleExplanation: 'Точная личная договоренность с указанием времени и места выражается через Present Continuous (are meeting).'
    },
    {
      id: 'ff-4',
      sentence: 'Do not worry about the broken build, I _____ fix it right now.',
      translation: 'Не переживай из-за сломанной сборки, я починю ее прямо сейчас.',
      options: ['am going to', 'will', 'am fixing', 'fixed'],
      correctIndex: 1,
      ruleExplanation: 'Мгновенное решение или обещание в момент речи всегда использует «will».'
    }
  ],
  'b1-gerund-inf': [
    {
      id: 'gi-1',
      sentence: 'The team wanted to avoid _____ subtle race conditions into the codebase.',
      translation: 'Команда хотела избежать внесения тонких состояний гонки в кодовую базу.',
      options: ['to introduce', 'introducing', 'introduce', 'introduced'],
      correctIndex: 1,
      ruleExplanation: 'После глагола «avoid» в английском языке всегда используется герундий (V-ing): avoid introducing.'
    },
    {
      id: 'gi-2',
      sentence: 'The senior engineer suggested _____ the authentication middleware first.',
      translation: 'Сеньор-инженер предложил сначала отрефакторить прослойку аутентификации.',
      options: ['to refactor', 'refactor', 'refactoring', 'refactored'],
      correctIndex: 2,
      ruleExplanation: 'Глагол «suggest» требует после себя герундий (suggest + V-ing), а не инфинитив с to.'
    },
    {
      id: 'gi-3',
      sentence: 'She managed _____ the SQL query by indexing the primary columns.',
      translation: 'Она сумела оптимизировать SQL-запрос, проиндексировав основные столбцы.',
      options: ['optimizing', 'to optimize', 'optimize', 'optimized'],
      correctIndex: 1,
      ruleExplanation: 'После глагола «manage» всегда используется инфинитив с частицей to (manage to optimize).'
    },
    {
      id: 'gi-4',
      sentence: 'We decided to postpone _____ the experimental feature until Monday.',
      translation: 'Мы решили отложить деплой экспериментальной фичи до понедельника.',
      options: ['to deploy', 'deploy', 'deploying', 'deployed'],
      correctIndex: 2,
      ruleExplanation: 'После глагола «postpone» (откладывать) ставится герундий (postpone deploying).'
    }
  ],
  'reported-speech': [
    {
      id: 'rs-1',
      sentence: 'The architect explained that the distributed system _____ scale horizontally.',
      translation: 'Архитектор объяснил, что распределенная система будет масштабироваться горизонтально.',
      options: ['will', 'would', 'shall', 'is'],
      correctIndex: 1,
      ruleExplanation: 'При согласовании времен в косвенной речи (после explained) «will» переходит в «would».'
    },
    {
      id: 'rs-2',
      sentence: 'She said that the developers _____ already verified all accessibility rules.',
      translation: 'Она сказала, что разработчики уже проверили все правила доступности.',
      options: ['have', 'had', 'were', 'did'],
      correctIndex: 1,
      ruleExplanation: 'Present Perfect в прямой речи смещается в Past Perfect (had verified) в косвенной речи.'
    },
    {
      id: 'rs-3',
      sentence: 'Our scrum master asked _____ the team could finish the migration on time.',
      translation: 'Наш скрам-мастер спросил, сможет ли команда завершить миграцию вовремя.',
      options: ['that', 'whether', 'what', 'which'],
      correctIndex: 1,
      ruleExplanation: 'Для косвенных общих вопросов («ли») используются союзы whether или if.'
    },
    {
      id: 'rs-4',
      sentence: 'He told us that he _____ investigating the cache invalidation bug then.',
      translation: 'Он сказал нам, что тогда расследовал баг сброса кэша.',
      options: ['is', 'was', 'has been', 'will be'],
      correctIndex: 1,
      ruleExplanation: 'Present Continuous (is investigating) в косвенной речи сдвигается в Past Continuous (was investigating).'
    }
  ],
  'modal-deduction': [
    {
      id: 'md-1',
      sentence: 'The database cluster _____ be offline because the health endpoint returns 200 OK.',
      translation: 'Кластер базы данных не может быть оффлайн, так как эндпоинт проверки возвращает 200 OK.',
      options: ['must not', 'cannot', 'might not', 'should not'],
      correctIndex: 1,
      ruleExplanation: 'Логическая уверенность в невозможности («не может быть») выражается через «cannot» (can’t), а не must not.'
    },
    {
      id: 'md-2',
      sentence: 'The sudden CPU spike _____ be caused by an infinite loop in the worker thread.',
      translation: 'Внезапный скачок нагрузки на процессор, должно быть, вызван бесконечным циклом.',
      options: ['must', 'can', 'need', 'ought'],
      correctIndex: 0,
      ruleExplanation: 'Высокая степень логической уверенности («должно быть») выражается модальным глаголом «must».'
    },
    {
      id: 'md-3',
      sentence: 'The audit team _____ have detected unauthorized attempts in the logs earlier.',
      translation: 'Команда аудита, возможно, обнаружила несанкционированные попытки в логах ранее.',
      options: ['might', 'can', 'shall', 'would'],
      correctIndex: 0,
      ruleExplanation: 'Вероятностное предположение о прошлом строится через might/may/could + have + V3.'
    },
    {
      id: 'md-4',
      sentence: 'The deployment failed instantly; someone _____ have forgotten the environment variable.',
      translation: 'Деплой упал мгновенно; кто-то, должно быть, забыл переменную окружения.',
      options: ['must', 'should', 'can', 'will'],
      correctIndex: 0,
      ruleExplanation: 'Уверенный вывод о причине события в прошлом: must + have + V3 (must have forgotten).'
    }
  ],
  'phrasal-tech': [
    {
      id: 'pt-1',
      sentence: 'The DevOps engineer decided to _____ the broken container image immediately.',
      translation: 'DevOps-инженер решил немедленно откатить поврежденный образ контейнера.',
      options: ['roll back', 'roll up', 'back in', 'turn over'],
      correctIndex: 0,
      ruleExplanation: 'Фразовый глагол «roll back» в IT означает откатить изменения или версию к предыдущей стабильной.'
    },
    {
      id: 'pt-2',
      sentence: 'Our squad will _____ why the message queue is backing up this morning.',
      translation: 'Наша команда выяснит, почему очередь сообщений переполняется этим утром.',
      options: ['figure out', 'carry on', 'break in', 'put off'],
      correctIndex: 0,
      ruleExplanation: '«Figure out» означает разобраться, понять причину или найти решение проблемы.'
    },
    {
      id: 'pt-3',
      sentence: 'We need to _____ comprehensive load testing before the public launch.',
      translation: 'Нам нужно провести комплексное нагрузочное тестирование перед публичным запуском.',
      options: ['carry out', 'spin down', 'look after', 'give up'],
      correctIndex: 0,
      ruleExplanation: '«Carry out» означает провести или выполнить (испытания, аудит, исследование).'
    },
    {
      id: 'pt-4',
      sentence: 'The orchestrator can _____ ten new microservice instances in under five seconds.',
      translation: 'Оркестратор может поднять десять новых инстансов микросервиса менее чем за пять секунд.',
      options: ['spin up', 'shut off', 'cut down', 'fall back'],
      correctIndex: 0,
      ruleExplanation: '«Spin up» в облачной инженерии означает быстро запустить/поднять сервер или контейнер.'
    }
  ],
  'c1-inversion': [
    {
      id: 'inv-1',
      sentence: 'Seldom _____ we witnessed such an elegant architecture handle millions of sessions.',
      translation: 'Редко когда мы наблюдали, чтобы столь элегантная архитектура выдерживала миллионы сессий.',
      options: ['did', 'have', 'had', 'were'],
      correctIndex: 1,
      ruleExplanation: 'После отрицательного наречия «Seldom» в начале предложения требуется инверсия (have + we + V3).'
    },
    {
      id: 'inv-2',
      sentence: 'Hardly _____ the engineers merged the branch when the CI pipeline started.',
      translation: 'Едва инженеры слили ветку, как запустился CI-пайплайн.',
      options: ['did', 'have', 'had', 'were'],
      correctIndex: 2,
      ruleExplanation: 'Устойчивая конструкция инверсии: Hardly + had + подлежащее + V3 ... when.'
    },
    {
      id: 'inv-3',
      sentence: 'Not only _____ the team refactor the code, but they also cut latency in half.',
      translation: 'Команда не только отрефакторила код, но и сократила задержку вдвое.',
      options: ['did', 'does', 'has', 'was'],
      correctIndex: 0,
      ruleExplanation: 'Инверсия в Past Simple после «Not only»: Not only + did + подлежащее + V1.'
    },
    {
      id: 'inv-4',
      sentence: 'Never before _____ the monitoring system reported zero downtime for an entire year.',
      translation: 'Никогда прежде система мониторинга не отчитывалась о нулевом простое целый год.',
      options: ['has', 'did', 'was', 'is'],
      correctIndex: 0,
      ruleExplanation: 'После «Never before» с причастием V3 (reported) требуется инверсия Present Perfect: has + subject + V3.'
    }
  ],
  'c1-mixed-cond': [
    {
      id: 'mc-1',
      sentence: 'If we had adopted strict types two years ago, our codebase _____ far cleaner now.',
      translation: 'Если бы мы внедрили строгие типы два года назад, наш код был бы намного чище сейчас.',
      options: ['would be', 'would have been', 'will be', 'was'],
      correctIndex: 0,
      ruleExplanation: 'Mixed Conditional: прошлое условие (had adopted) -> результат в настоящем («now»): would + V1 (would be).'
    },
    {
      id: 'mc-2',
      sentence: 'I wish we _____ the legacy encryption algorithm before the architect left.',
      translation: 'Жаль, что мы не задокументировали устаревший алгоритм шифрования до ухода архитектора.',
      options: ['documented', 'had documented', 'would document', 'have documented'],
      correctIndex: 1,
      ruleExplanation: 'Сожаление о прошлом после «I wish» всегда выражается через Past Perfect (had documented).'
    },
    {
      id: 'mc-3',
      sentence: 'If the server _____ under heavy load right now, the benchmark would have finished already.',
      translation: 'Если бы сервер не был под высокой нагрузкой сейчас, бенчмарк бы уже завершился.',
      options: ['is not', 'were not', 'had not been', 'would not be'],
      correctIndex: 1,
      ruleExplanation: 'Смешанный тип: нереальное настоящее условие («right now») использует Past Subjunctive (were not).'
    },
    {
      id: 'mc-4',
      sentence: 'If she had not taken that systems design course, she _____ leading the team today.',
      translation: 'Если бы она не прошла тот курс системного дизайна, она бы не возглавляла команду сегодня.',
      options: ['would not be', 'would not have been', 'is not', 'will not be'],
      correctIndex: 0,
      ruleExplanation: 'Прошлое условие + текущий длительный результат («today»): would not be + V-ing.'
    }
  ],
  'c1-cleft-sentences': [
    {
      id: 'cs-1',
      sentence: 'It was the memory allocation bottleneck _____ caused the drop in throughput.',
      translation: 'Именно узкое место выделения памяти вызвало падение пропускной способности.',
      options: ['what', 'that', 'where', 'whom'],
      correctIndex: 1,
      ruleExplanation: 'Классическое It-cleft предложение строится по формуле: It + be + выделяемый элемент + that/who.'
    },
    {
      id: 'cs-2',
      sentence: '_____ distinguishes a great systems engineer is the ability to anticipate failure modes.',
      translation: 'Что отличает выдающегося системного инженера, так это умение предвидеть сбои.',
      options: ['That', 'Which', 'What', 'It'],
      correctIndex: 2,
      ruleExplanation: 'Wh-cleft предложение начинается с «What» (= «то, что...»): What distinguishes ... is ...'
    },
    {
      id: 'cs-3',
      sentence: 'All _____ the migration script needs is a valid connection string.',
      translation: 'Все, что нужно скрипту миграции, — это валидная строка подключения.',
      options: ['what', 'that', 'which', 'who'],
      correctIndex: 1,
      ruleExplanation: 'В эмфатической конструкции «All that ... is ...» после all используется союз that (или опускается), но не what.'
    },
    {
      id: 'cs-4',
      sentence: 'It was only after running the profiler _____ we spotted the hidden deadlock.',
      translation: 'Лишь после запуска профайлера мы заметили скрытый дедлок.',
      options: ['when', 'that', 'which', 'what'],
      correctIndex: 1,
      ruleExplanation: 'В расщепленных конструкциях с «It was only after...» в качестве связки всегда используется «that».'
    }
  ],
  'vocab-daily-home': [
    {
      id: 'vdh-q1',
      sentence: 'Every weekday morning I wake up early and _____ the bed before breakfast.',
      translation: 'Каждое буднее утро я просыпаюсь рано и заправляю кровать перед завтраком.',
      options: ['do', 'make', 'take', 'get'],
      correctIndex: 1,
      ruleExplanation: 'Устойчивое сочетание «заправлять кровать» — make the bed (не do).'
    },
    {
      id: 'vdh-q2',
      sentence: 'On Saturday morning we buy fresh _____ at the neighborhood market.',
      translation: 'В субботу утром мы покупаем свежие продукты на местном рынке.',
      options: ['products', 'groceries', 'laundries', 'commutes'],
      correctIndex: 1,
      ruleExplanation: 'Повседневные продукты питания из магазина/рынка называются groceries.'
    },
    {
      id: 'vdh-q3',
      sentence: 'She usually _____ the laundry on Sunday afternoon while listening to music.',
      translation: 'Она обычно стирает белье в воскресенье днем под музыку.',
      options: ['makes', 'does', 'takes', 'gives'],
      correctIndex: 1,
      ruleExplanation: 'Бытовые обязанности по дому (стирка, посуда, уборка) идут с глаголом do: do the laundry.'
    },
    {
      id: 'vdh-q4',
      sentence: 'He _____ downtown by subway every morning because traffic is heavy.',
      translation: 'Он ездит на работу в центр на метро каждое утро из-за пробок.',
      options: ['commutes', 'tidies', 'waters', 'packs'],
      correctIndex: 0,
      ruleExplanation: 'Глагол commute означает регулярную дорогу между домом и работой.'
    }
  ],
  'vocab-food-health': [
    {
      id: 'vfh-q1',
      sentence: 'Cover the pot and _____ the homemade soup on low heat for twenty minutes.',
      translation: 'Накройте кастрюлю и томите домашний суп на слабом огне двадцать минут.',
      options: ['chop', 'simmer', 'slice', 'peel'],
      correctIndex: 1,
      ruleExplanation: 'Simmer означает медленно томить на слабом огне (в отличие от chop — нарезать).'
    },
    {
      id: 'vfh-q2',
      sentence: 'Oats, lentils, and leafy greens are rich _____ fiber and plant protein.',
      translation: 'Овсянка, чечевица и зелень богаты клетчаткой и растительным белком.',
      options: ['of', 'with', 'in', 'by'],
      correctIndex: 2,
      ruleExplanation: 'Устойчивая коллокация «богатый чем-либо» требует предлога in: rich in fiber.'
    },
    {
      id: 'vfh-q3',
      sentence: 'She checks nutrition labels closely to cut down _____ added sugar.',
      translation: 'Она внимательно проверяет этикетки, чтобы сократить добавленный сахар.',
      options: ['in', 'on', 'at', 'for'],
      correctIndex: 1,
      ruleExplanation: 'Фразовый глагол «сократить потребление» — cut down on.'
    },
    {
      id: 'vfh-q4',
      sentence: 'Drinking enough water helps you stay _____ and avoid afternoon fatigue.',
      translation: 'Достаточное количество воды помогает сохранять водный баланс и избежать дневной усталости.',
      options: ['hydrated', 'processed', 'simmered', 'seasoned'],
      correctIndex: 0,
      ruleExplanation: 'Stay hydrated — естественное английское выражение «поддерживать водный баланс».'
    }
  ],
  'vocab-travel-airport': [
    {
      id: 'vta-q1',
      sentence: 'Please have your digital _____ ready at the security checkpoint.',
      translation: 'Пожалуйста, подготовьте цифровой посадочный талон на пункте досмотра.',
      options: ['boarding pass', 'transit route', 'room key', 'luggage tag'],
      correctIndex: 0,
      ruleExplanation: 'Посадочный талон для прохода на контроль и к гейту — boarding pass.'
    },
    {
      id: 'vta-q2',
      sentence: 'Our direct flight was delayed _____ forty minutes due to heavy fog.',
      translation: 'Наш прямой рейс задержали на сорок минут из-за густого тумана.',
      options: ['on', 'at', 'by', 'in'],
      correctIndex: 2,
      ruleExplanation: 'Для указания длительности задержки используется предлог by: delayed by 40 minutes.'
    },
    {
      id: 'vta-q3',
      sentence: 'Passengers can drop off their checked _____ at counter five.',
      translation: 'Пассажиры могут сдать багаж на стойке номер пять.',
      options: ['luggages', 'luggage', 'baggages', 'flights'],
      correctIndex: 1,
      ruleExplanation: 'Слово luggage — неисчисляемое существительное и никогда не имеет окончания -s.'
    },
    {
      id: 'vta-q4',
      sentence: 'After arriving downtown, we checked _____ a quiet boutique hotel.',
      translation: 'Приехав в центр города, мы заселились в тихий бутик-отель.',
      options: ['into', 'onto', 'over', 'from'],
      correctIndex: 0,
      ruleExplanation: 'Заселиться в отель — check into a hotel (а выехать — check out of).'
    }
  ],
  'vocab-sports-fitness': [
    {
      id: 'vsf-q1',
      sentence: 'In summer we _____ cycling along the river path every weekend.',
      translation: 'Летом мы катаемся на велосипеде вдоль реки каждые выходные.',
      options: ['play', 'do', 'go', 'make'],
      correctIndex: 2,
      ruleExplanation: 'Со спортивными активностями на -ing (cycling, running, swimming) используется глагол go.'
    },
    {
      id: 'vsf-q2',
      sentence: 'She _____ yoga at home twice a week for active recovery.',
      translation: 'Она занимается йогой дома дважды в неделю для активного восстановления.',
      options: ['plays', 'goes', 'does', 'makes'],
      correctIndex: 2,
      ruleExplanation: 'Йога, растяжка и упражнения без мяча всегда употребляются с глаголом do.'
    },
    {
      id: 'vsf-q3',
      sentence: 'We usually _____ tennis with colleagues on Friday evenings.',
      translation: 'Мы обычно играем в теннис с коллегами по пятницам вечером.',
      options: ['play', 'go', 'do', 'run'],
      correctIndex: 0,
      ruleExplanation: 'Соревновательные игры с мячом и счётом всегда идут с глаголом play.'
    },
    {
      id: 'vsf-q4',
      sentence: 'Always _____ your joints for ten minutes to prevent painful muscle strain.',
      translation: 'Всегда разминай суставы десять минут, чтобы избежать растяжения мышц.',
      options: ['warm up', 'turn down', 'put off', 'roll back'],
      correctIndex: 0,
      ruleExplanation: 'Warm up означает «разминаться перед тренировкой».'
    }
  ],
  'vocab-work-meetings': [
    {
      id: 'vwm-q1',
      sentence: 'Before the weekly sync starts, please share a clear _____ with the team.',
      translation: 'Перед началом еженедельного созвона поделись чёткой повесткой с командой.',
      options: ['agenda', 'luggage', 'strain', 'recipe'],
      correctIndex: 0,
      ruleExplanation: 'Agenda — повестка дня или план обсуждения на рабочей встрече.'
    },
    {
      id: 'vwm-q2',
      sentence: 'Despite the unexpected scope change, the squad managed to _____ the tight deadline.',
      translation: 'Несмотря на неожиданное изменение объёма, команда сумела уложиться в жёсткий дедлайн.',
      options: ['close', 'meet', 'do', 'play'],
      correctIndex: 1,
      ruleExplanation: 'Уложиться в срок — устойчивая коллокация meet a deadline.'
    },
    {
      id: 'vwm-q3',
      sentence: 'Our tech lead gave me very constructive _____ during the performance review.',
      translation: 'Наш техлид дал мне очень конструктивную обратную связь на ревью.',
      options: ['feedbacks', 'a feedback', 'feedback', 'an agenda'],
      correctIndex: 2,
      ruleExplanation: 'Feedback — неисчисляемое существительное: без артикля a и без окончания -s.'
    },
    {
      id: 'vwm-q4',
      sentence: 'Remember to _____ with the stakeholders right after Friday demo.',
      translation: 'Не забудь вернуться с апдейтом к стейкхолдерам сразу после пятничного демо.',
      options: ['follow up', 'warm up', 'check into', 'simmer down'],
      correctIndex: 0,
      ruleExplanation: 'Follow up — повторно связаться, отправить итоги или уточнить статус задачи.'
    }
  ],
  'vocab-emotions-mindset': [
    {
      id: 'vem-q1',
      sentence: 'Whenever I feel _____ by too many tasks, a five-minute walk helps me reset.',
      translation: 'Когда я чувствую себя перегруженным задачами, пятиминутная прогулка помогает перезагрузиться.',
      options: ['overwhelming', 'overwhelmed', 'overthink', 'suppressing'],
      correctIndex: 1,
      ruleExplanation: 'Для описания чувства человека используется причастие на -ed (overwhelmed), а -ing — для самой задачи.'
    },
    {
      id: 'vem-q2',
      sentence: 'Stepping back for a moment helps you regain perspective and _____ a rational decision.',
      translation: 'Шаг назад на минуту помогает вернуть взгляд со стороны и принять взвешенное решение.',
      options: ['do', 'make', 'go', 'play'],
      correctIndex: 1,
      ruleExplanation: 'Принимать решение — строго устойчивое сочетание make a decision.'
    },
    {
      id: 'vem-q3',
      sentence: 'Emotional _____ helps people turn difficult setbacks into practical lessons.',
      translation: 'Эмоциональная стойкость помогает превращать сложные неудачи в практические уроки.',
      options: ['resilience', 'fatigue', 'latency', 'agenda'],
      correctIndex: 0,
      ruleExplanation: 'Resilience — психологическая устойчивость и способность восстанавливаться после трудностей.'
    },
    {
      id: 'vem-q4',
      sentence: 'Constant _____ over minor choices quickly drains your mental energy.',
      translation: 'Постоянное накручивание из-за мелких решений быстро истощает ментальную энергию.',
      options: ['overthinking', 'commuting', 'simmering', 'stretching'],
      correctIndex: 0,
      ruleExplanation: 'Overthinking — чрезмерное обдумывание и прокручивание тревожных мыслей.'
    }
  ],
  'ef-1a-present-state': [
    {
      id: 'ef1a-q1',
      sentence: 'This homemade soup _____ wonderful right now — let us serve dinner!',
      translation: 'Этот домашний суп чудесно пахнет прямо сейчас — давай подавать ужин!',
      options: ['is smelling', 'smells', 'smelling', 'has smelling'],
      correctIndex: 1,
      ruleExplanation: 'Smell в значении «пахнуть» — глагол состояния (non-action), поэтому даже с right now ставится Present Simple.'
    },
    {
      id: 'ef1a-q2',
      sentence: 'I usually cook simple meals, but tonight we _____ a spicy Thai recipe.',
      translation: 'Обычно я готовлю простые блюда, но сегодня вечером мы пробуем острый тайский рецепт.',
      options: ['try', 'are trying', 'tries', 'have try'],
      correctIndex: 1,
      ruleExplanation: 'Временное действие сегодня вечером («tonight») требует Present Continuous (are trying).'
    },
    {
      id: 'ef1a-q3',
      sentence: 'She has two sisters in Madrid, and right now she _____ lunch with them.',
      translation: 'У неё две сестры в Мадриде, и прямо сейчас она обедает с ними.',
      options: ['has', 'is having', 'having', 'does have'],
      correctIndex: 1,
      ruleExplanation: 'Have lunch — это действие (action verb), поэтому в момент речи используется Present Continuous (is having).'
    },
    {
      id: 'ef1a-q4',
      sentence: 'I _____ a strong cup of coffee right now because I slept only five hours.',
      translation: 'Мне сейчас нужна чашка крепкого кофе, потому что я спал всего пять часов.',
      options: ['am needing', 'need', 'needs', 'am need'],
      correctIndex: 1,
      ruleExplanation: 'Need — глагол состояния (non-action verb) и не употребляется в форме Continuous.'
    }
  ],
  'ef-2b-pres-perf-cont': [
    {
      id: 'ef2b-q1',
      sentence: 'How long _____ you been saving money for your summer trip?',
      translation: 'Как давно ты копишь деньги на летнюю поездку?',
      options: ['are', 'do', 'have', 'did'],
      correctIndex: 2,
      ruleExplanation: 'Вопрос о длительности действия с прошлого до настоящего строится в Present Perfect Continuous: How long have you been + V-ing?'
    },
    {
      id: 'ef2b-q2',
      sentence: 'We _____ each other for six years and still live in the same district.',
      translation: 'Мы знаем друг друга уже шесть лет и до сих пор живём в одном районе.',
      options: ['have been knowing', 'are knowing', 'have known', 'know'],
      correctIndex: 2,
      ruleExplanation: 'Know — глагол состояния (non-action), поэтому с for/since используется Present Perfect Simple (have known).'
    },
    {
      id: 'ef2b-q3',
      sentence: 'She looks exhausted because she _____ in the pouring rain for forty minutes.',
      translation: 'Она выглядит измотанной, потому что бегала под проливным дождём сорок минут.',
      options: ['has been running', 'is running', 'ran', 'runs'],
      correctIndex: 0,
      ruleExplanation: 'Недавний длительный процесс, объясняющий видимый результат сейчас («looks exhausted»), требует Present Perfect Continuous.'
    },
    {
      id: 'ef2b-q4',
      sentence: 'They have been living in that bright apartment _____ last autumn.',
      translation: 'Они живут в той светлой квартире с прошлой осени.',
      options: ['for', 'since', 'during', 'from'],
      correctIndex: 1,
      ruleExplanation: 'С точкой начала в прошлом («last autumn») всегда используется предлог since.'
    }
  ],
  'ef-3a-comparatives': [
    {
      id: 'ef3a-q1',
      sentence: 'Taking the high-speed train is _____ faster than driving during rush hour.',
      translation: 'Ехать на скоростном поезде намного быстрее, чем на машине в час пик.',
      options: ['more', 'much', 'very', 'most'],
      correctIndex: 1,
      ruleExplanation: 'Перед сравнительной степенью (-er) для усиления используется much / far / a lot, а не more или very.'
    },
    {
      id: 'ef3a-q2',
      sentence: 'Cycling to the city center is not _____ expensive as taking a taxi.',
      translation: 'Езда на велосипеде в центр не такая дорогая, как поездка на такси.',
      options: ['so much', 'more', 'as', 'than'],
      correctIndex: 2,
      ruleExplanation: 'Конструкция сравнения равенства/неравенства: not as + прилагательное + as.'
    },
    {
      id: 'ef3a-q3',
      sentence: 'This is the most reliable electric scooter I _____ ever ridden.',
      translation: 'Это самый надёжный электросамокат, на котором я когда-либо ездил.',
      options: ['did', 'have', 'am', 'was'],
      correctIndex: 1,
      ruleExplanation: 'Превосходная степень часто сочетается с Present Perfect + ever (I have ever ridden).'
    },
    {
      id: 'ef3a-q4',
      sentence: 'The metro is often the quickest way to travel _____ the city.',
      translation: 'Метро часто является самым быстрым способом передвижения в городе.',
      options: ['of', 'from', 'in', 'by'],
      correctIndex: 2,
      ruleExplanation: 'После превосходной степени с местами и группами (city, world, class) используется предлог in.'
    }
  ],
  'ef-4a-obligation-modals': [
    {
      id: 'ef4a-q1',
      sentence: 'You _____ use your phone during the final exam — it is strictly forbidden.',
      translation: 'Вам запрещено пользоваться телефоном во время экзамена — это строго запрещено.',
      options: ['do not have to', 'must not', 'need not', 'did not have to'],
      correctIndex: 1,
      ruleExplanation: 'Строгий запрет («нельзя!») выражается через must not (mustn’t).'
    },
    {
      id: 'ef4a-q2',
      sentence: 'You _____ bring a dictionary to the test because one is already provided.',
      translation: 'Вам не обязательно приносить словарь на тест, потому что его уже выдают.',
      options: ['must not', 'do not have to', 'should not', 'cannot'],
      correctIndex: 1,
      ruleExplanation: 'Отсутствие необходимости («не обязательно») выражается через do not have to.'
    },
    {
      id: 'ef4a-q3',
      sentence: 'Yesterday evening I _____ stay late at the office to finish the report.',
      translation: 'Вчера вечером мне пришлось задержаться в офисе, чтобы закончить отчёт.',
      options: ['must', 'had to', 'should', 'have to'],
      correctIndex: 1,
      ruleExplanation: 'У модального must нет прошедшего времени — для обязанности в прошлом всегда используется had to.'
    },
    {
      id: 'ef4a-q4',
      sentence: 'You really _____ apologize for interrupting her phone call.',
      translation: 'Тебе действительно следует извиниться за то, что прервал её звонок.',
      options: ['should to', 'ought to', 'must to', 'have'],
      correctIndex: 1,
      ruleExplanation: 'Для совета используется ought to + V1 или should + V1 (без to).'
    }
  ],
  'ef-4b-ability-modals': [
    {
      id: 'ef4b-q1',
      sentence: 'After regular practice, you _____ speak smoothly for two full minutes.',
      translation: 'После регулярной практики ты сможешь говорить плавно целых две минуты.',
      options: ['will can', 'will be able to', 'can to', 'are could'],
      correctIndex: 1,
      ruleExplanation: 'В будущем времени вместо can всегда используется will be able to (никогда will can!).'
    },
    {
      id: 'ef4b-q2',
      sentence: 'I have never _____ play the violin well, even after years of lessons.',
      translation: 'Я никогда не умел хорошо играть на скрипке, даже после лет занятий.',
      options: ['could', 'can', 'been able to', 'able to'],
      correctIndex: 2,
      ruleExplanation: 'В Present Perfect для способности используется форма have/has been able to.'
    },
    {
      id: 'ef4b-q3',
      sentence: 'Although the waves were high yesterday, she _____ finish the open water race.',
      translation: 'Хотя вчера были высокие волны, она сумела завершить заплыв на открытой воде.',
      options: ['could', 'was able to', 'can', 'has could'],
      correctIndex: 1,
      ruleExplanation: 'Для конкретного разового успеха в прошлом в утверждении используется was/were able to (или managed to), а не could.'
    },
    {
      id: 'ef4b-q4',
      sentence: 'I would love _____ play acoustic guitar chords around a campfire.',
      translation: 'Мне бы очень хотелось уметь играть аккорды на акустической гитаре у костра.',
      options: ['to can', 'to be able to', 'being able to', 'could'],
      correctIndex: 1,
      ruleExplanation: 'После would love требуется инфинитив с to → to be able to.'
    }
  ],
  'ef-5a-narrative-tenses': [
    {
      id: 'ef5a-q1',
      sentence: 'While we were walking to the stadium, I suddenly realized I _____ the tickets at home.',
      translation: 'Пока мы шли к стадиону, я внезапно понял, что оставил билеты дома.',
      options: ['left', 'was leaving', 'had left', 'have left'],
      correctIndex: 2,
      ruleExplanation: 'Действие произошло РАНЬШЕ другого момента в прошлом (realized) → Past Perfect (had left).'
    },
    {
      id: 'ef5a-q2',
      sentence: 'It _____ heavily when we stepped outside the train station.',
      translation: 'Шёл сильный дождь, когда мы вышли из здания вокзала.',
      options: ['rained', 'was raining', 'had rained', 'rains'],
      correctIndex: 1,
      ruleExplanation: 'Для фонового длительного процесса в истории используется Past Continuous (was raining).'
    },
    {
      id: 'ef5a-q3',
      sentence: 'By the time the rescue train arrived, passengers _____ already waited for two hours.',
      translation: 'К тому моменту как прибыл резервный поезд, пассажиры уже прождали два часа.',
      options: ['have', 'had', 'were', 'did'],
      correctIndex: 1,
      ruleExplanation: 'С маркером «By the time + Past Simple» для предшествующего действия нужен Past Perfect (had waited).'
    },
    {
      id: 'ef5a-q4',
      sentence: 'The players were celebrating because their captain _____ the winning goal.',
      translation: 'Игроки праздновали, потому что их капитан забил победный гол.',
      options: ['had scored', 'was scoring', 'scores', 'has scored'],
      correctIndex: 0,
      ruleExplanation: 'Гол был забит до начала празднования в прошлом → Past Perfect (had scored).'
    }
  ],
  'ef-5b-used-to-habits': [
    {
      id: 'ef5b-q1',
      sentence: 'I _____ live in a tiny dormitory, but now I rent a quiet flat.',
      translation: 'Раньше я жил в крошечном общежитии, но теперь снимаю тихую квартиру.',
      options: ['usually', 'used to', 'use to', 'am used'],
      correctIndex: 1,
      ruleExplanation: 'Прошлое состояние или привычка, которых больше нет, выражаются через used to + V1.'
    },
    {
      id: 'ef5b-q2',
      sentence: 'She did not _____ enjoy running outdoors in winter.',
      translation: 'Раньше ей не нравилось бегать на улице зимой.',
      options: ['used to', 'use to', 'usually', 'using to'],
      correctIndex: 1,
      ruleExplanation: 'В отрицании с did not окончание -d убирается: did not use to.'
    },
    {
      id: 'ef5b-q3',
      sentence: 'Nowadays I _____ walk twenty minutes to the university every morning.',
      translation: 'Теперь я обычно иду пешком двадцать минут до университета каждое утро.',
      options: ['use to', 'used to', 'usually', 'was using to'],
      correctIndex: 2,
      ruleExplanation: 'Для привычек в НАСТОЯЩЕМ времени используется Present Simple + usually (used to — только для прошлого!).'
    },
    {
      id: 'ef5b-q4',
      sentence: '_____ you use to play board games with your cousins every winter?',
      translation: 'Ты раньше играл в настольные игры с двоюродными братьями каждую зиму?',
      options: ['Do', 'Were', 'Did', 'Have'],
      correctIndex: 2,
      ruleExplanation: 'Вопрос о прошлых привычках строится через Did + subject + use to + V1?'
    }
  ],
  'ef-1b-family-personality': [
    {
      id: 'ef1b-q1',
      sentence: 'Try not to get _____ when the queue moves slowly — stay calm.',
      translation: 'Старайся не становиться нетерпеливым, когда очередь движется медленно.',
      options: ['unpatient', 'impatient', 'dispatient', 'inpatient'],
      correctIndex: 1,
      ruleExplanation: 'Перед прилагательными на p/m используется отрицательная приставка im- (impatient, immature).'
    },
    {
      id: 'ef1b-q2',
      sentence: 'My sister is very _____ with money and never buys things she cannot afford.',
      translation: 'Моя сестра очень рассудительна в деньгах и никогда не покупает то, что не по карману.',
      options: ['sensitive', 'sensible', 'spoilt', 'moody'],
      correctIndex: 1,
      ruleExplanation: 'Рассудительный и здравомыслящий — sensible (а sensitive значит чуткий/ранимый).'
    },
    {
      id: 'ef1b-q3',
      sentence: 'Being _____ or dishonest makes working in a team really difficult.',
      translation: 'Неорганизованность или нечестность сильно затрудняют работу в команде.',
      options: ['unorganized', 'disorganized', 'imorganized', 'irorganized'],
      correctIndex: 1,
      ruleExplanation: 'Стандартная отрицательная приставка для organized и honest — dis- (disorganized, dishonest).'
    },
    {
      id: 'ef1b-q4',
      sentence: 'He is genuinely _____ — if he promises to help, you can always count on him.',
      translation: 'Он по-настоящему надёжный — если пообещает помочь, на него всегда можно положиться.',
      options: ['stubborn', 'selfish', 'reliable', 'jealous'],
      correctIndex: 2,
      ruleExplanation: 'Reliable означает «надёжный, тот, на кого можно положиться».'
    }
  ],
  'ef-2a-money': [
    {
      id: 'ef2a-q1',
      sentence: 'Could you _____ me twenty pounds until Friday? I left my card at home.',
      translation: 'Не мог бы ты одолжить мне двадцать фунтов до пятницы? Я забыл карту дома.',
      options: ['borrow', 'lend', 'owe', 'afford'],
      correctIndex: 1,
      ruleExplanation: 'Давать в долг кому-то — lend (lend me £20); брать в долг у кого-то — borrow (borrow £20 from you).'
    },
    {
      id: 'ef2a-q2',
      sentence: 'I cannot afford _____ money on expensive gadgets right now.',
      translation: 'Я не могу позволить себе тратить деньги впустую на дорогие гаджеты сейчас.',
      options: ['wasting', 'to waste', 'waste', 'wasted'],
      correctIndex: 1,
      ruleExplanation: 'После глагола afford всегда используется инфинитив с to (afford to buy / afford to waste).'
    },
    {
      id: 'ef2a-q3',
      sentence: 'Try not to waste too much money _____ takeaways every week.',
      translation: 'Старайся не тратить слишком много денег впустую на еду навынос каждую неделю.',
      options: ['for', 'at', 'on', 'in'],
      correctIndex: 2,
      ruleExplanation: 'Глаголы spend и waste всегда сочетаются с предлогом on (spend/waste money on).'
    },
    {
      id: 'ef2a-q4',
      sentence: 'After getting a raise, they decided to _____ on a relaxing seaside weekend.',
      translation: 'После повышения они решили раскошелиться на спокойные выходные у моря.',
      options: ['splash out', 'pay back', 'live off', 'owe'],
      correctIndex: 0,
      ruleExplanation: 'Splash out on — живое выражение Band 7+, означающее «раскошелиться на что-то приятное».'
    }
  ],
  'ef-2b-strong-adjectives': [
    {
      id: 'ef2b-v-q1',
      sentence: 'After hiking for nine hours in the wind, we felt _____ exhausted.',
      translation: 'После девятичасового похода на ветру мы чувствовали себя совершенно измотанными.',
      options: ['very', 'completely', 'a bit', 'slightly'],
      correctIndex: 1,
      ruleExplanation: 'С сильными прилагательными (exhausted, furious, packed) НЕ ставится very — используйте completely / absolutely / really.'
    },
    {
      id: 'ef2b-v-q2',
      sentence: 'The central subway platform was totally _____ during morning rush hour.',
      translation: 'Центральная платформа метро была битком забита в утренний час пик.',
      options: ['tiny', 'packed', 'starving', 'hilarious'],
      correctIndex: 1,
      ruleExplanation: 'Packed — сильное прилагательное со значением «битком набитый» (вместо very crowded).'
    },
    {
      id: 'ef2b-v-q3',
      sentence: 'The driver was absolutely _____ when a van blocked the narrow lane.',
      translation: 'Водитель был в полной ярости, когда фургон перекрыл узкую полосу.',
      options: ['furious', 'angry', 'freezing', 'tiny'],
      correctIndex: 0,
      ruleExplanation: 'После absolutely требуется сильное прилагательное: furious (= very angry), а не обычное angry.'
    },
    {
      id: 'ef2b-v-q4',
      sentence: 'We skipped lunch completely and by six oclock we were absolutely _____.',
      translation: 'Мы полностью пропустили обед и к шести часам умирали с голоду.',
      options: ['hungry', 'starving', 'boiling', 'filthy'],
      correctIndex: 1,
      ruleExplanation: 'Starving — сильный эквивалент «very hungry».'
    }
  ],
  'ef-3a-transport': [
    {
      id: 'ef3a-v-q1',
      sentence: 'We _____ before sunrise to avoid the heavy traffic jam on the motorway.',
      translation: 'Мы выехали до рассвета, чтобы избежать плотной пробки на автомагистрали.',
      options: ['set off', 'dropped off', 'ended up', 'picked up'],
      correctIndex: 0,
      ruleExplanation: 'Set off означает «выехать, отправиться в путь».'
    },
    {
      id: 'ef3a-v-q2',
      sentence: 'My friend offered to _____ from the train station before the rain started.',
      translation: 'Мой друг предложил забрать меня с вокзала до того, как начался дождь.',
      options: ['pick up me', 'pick me up', 'set me off', 'watch me out'],
      correctIndex: 1,
      ruleExplanation: 'В разделяемом фразовом глаголе pick up местоимение me всегда стоит внутри: pick me up.'
    },
    {
      id: 'ef3a-v-q3',
      sentence: '_____ cyclists in the cycle lane before opening your car door!',
      translation: 'Остерегайся велосипедистов на велодорожке, прежде чем открывать дверь машины!',
      options: ['Watch out for', 'Drop off', 'Run out of', 'Set off for'],
      correctIndex: 0,
      ruleExplanation: 'Watch out for + существительное означает «остерегаться / следить за опасностью».'
    },
    {
      id: 'ef3a-v-q4',
      sentence: 'To save money on fuel, she commutes to the airport _____ coach.',
      translation: 'Чтобы экономить на бензине, она ездит в аэропорт на междугороднем автобусе.',
      options: ['by a', 'by', 'in a', 'with'],
      correctIndex: 1,
      ruleExplanation: 'После предлога by с видами транспорта артикль не ставится: by coach, by train, by car.'
    }
  ],
  'ef-3b-dependent-prepositions': [
    {
      id: 'ef3b-v-q1',
      sentence: 'Our final test score depends _____ steady daily practice.',
      translation: 'Наш результат итогового теста зависит от регулярной ежедневной практики.',
      options: ['from', 'of', 'on', 'in'],
      correctIndex: 2,
      ruleExplanation: 'Устойчивый предлог после depend — всегда on (depend on, не from!).'
    },
    {
      id: 'ef3b-v-q2',
      sentence: 'Students who read widely are usually very good _____ writing articles.',
      translation: 'Студенты, которые много читают, обычно очень хорошо пишут статьи.',
      options: ['in', 'at', 'on', 'for'],
      correctIndex: 1,
      ruleExplanation: 'Способность к навыку всегда строится с предлогом at + V-ing: good at writing.'
    },
    {
      id: 'ef3b-v-q3',
      sentence: 'She apologized _____ arriving ten minutes late to the speaking test.',
      translation: 'Она извинилась за опоздание на десять минут на устный тест.',
      options: ['about', 'for', 'of', 'to'],
      correctIndex: 1,
      ruleExplanation: 'Извиняться за что-то — apologize for + V-ing.'
    },
    {
      id: 'ef3b-v-q4',
      sentence: 'He is really proud _____ his younger sister for winning the scholarship.',
      translation: 'Он по-настоящему гордится младшей сестрой за получение стипендии.',
      options: ['with', 'for', 'of', 'about'],
      correctIndex: 2,
      ruleExplanation: 'Гордиться кем-то или чем-то — proud of.'
    }
  ],
  'ef-4a-phone-language': [
    {
      id: 'ef4a-v-q1',
      sentence: 'I tried to call him twice, but the line was _____ so I left a voicemail.',
      translation: 'Я пытался позвонить ему дважды, но линия была занята, поэтому оставил голосовое.',
      options: ['engaged', 'hung up', 'dialed', 'silent'],
      correctIndex: 0,
      ruleExplanation: 'The line is engaged (или busy) означает «телефонная линия занята».'
    },
    {
      id: 'ef4a-v-q2',
      sentence: 'The signal disappeared inside the tunnel and we suddenly got _____.',
      translation: 'Сигнал пропал внутри тоннеля, и нас внезапно разъединило.',
      options: ['hung up', 'cut off', 'called back', 'dialed in'],
      correctIndex: 1,
      ruleExplanation: 'Get cut off означает обрыв телефонной связи (а hang up — самому повесить трубку).'
    },
    {
      id: 'ef4a-v-q3',
      sentence: 'I am in a seminar right now — could I _____ in twenty minutes?',
      translation: 'Я сейчас на семинаре — можно я перезвоню тебе через двадцать минут?',
      options: ['call back you', 'call you back', 'hang you up', 'cut you off'],
      correctIndex: 1,
      ruleExplanation: 'Местоимение you ставится между call и back: call you back.'
    },
    {
      id: 'ef4a-v-q4',
      sentence: 'It is really rude to _____ abruptly without saying goodbye first.',
      translation: 'Очень грубо резко бросать трубку, не попрощавшись сначала.',
      options: ['hang up', 'dial up', 'leave voicemail', 'put on hold'],
      correctIndex: 0,
      ruleExplanation: 'Hang up означает «повесить / бросить трубку».'
    }
  ],
  'ef-4b-ed-ing-adjectives': [
    {
      id: 'ef4b-v-q1',
      sentence: 'Students often feel _____ when an explanation seems too confusing.',
      translation: 'Студенты часто чувствуют досаду, когда объяснение кажется слишком запутанным.',
      options: ['frustrating', 'frustrated', 'confuse', 'boring'],
      correctIndex: 1,
      ruleExplanation: 'Эмоция, которую испытывает человек, передаётся прилагательным на -ed (frustrated).'
    },
    {
      id: 'ef4b-v-q2',
      sentence: 'That slow, one-sided football match felt deeply _____ for the fans.',
      translation: 'Тот медленный односторонний футбольный матч показался фанатам очень разочаровывающим.',
      options: ['disappointed', 'disappointing', 'bored', 'embarrassed'],
      correctIndex: 1,
      ruleExplanation: 'Матч является причиной эмоции, поэтому нужно прилагательное на -ing (disappointing).'
    },
    {
      id: 'ef4b-v-q3',
      sentence: 'I was really _____ after forgetting his name in front of the whole group.',
      translation: 'Мне было очень неловко после того, как я забыл его имя перед всей группой.',
      options: ['embarrassing', 'embarrassed', 'tiring', 'exciting'],
      correctIndex: 1,
      ruleExplanation: 'Чувство смущения у человека выражается через -ed: I was embarrassed.'
    },
    {
      id: 'ef4b-v-q4',
      sentence: 'After a ten-hour flight without sleep, the journey felt truly _____.',
      translation: 'После десятичасового перелёта без сна поездка показалась по-настоящему утомительной.',
      options: ['tired', 'tiring', 'bored', 'amazed'],
      correctIndex: 1,
      ruleExplanation: 'Поездка вызывает усталость → прилагательное на -ing (tiring).'
    }
  ],
  'ef-5b-relationships': [
    {
      id: 'ef5b-v-q1',
      sentence: 'My flatmate and I _____ really well because we share the same humor.',
      translation: 'Мы с соседом отлично ладим, потому что у нас одинаковое чувство юмора.',
      options: ['get on', 'fall out', 'break up', 'lose touch'],
      correctIndex: 0,
      ruleExplanation: 'Get on well (with someone) означает «отлично ладить».'
    },
    {
      id: 'ef5b-v-q2',
      sentence: 'We met at university and quickly realized we had a lot _____.',
      translation: 'Мы познакомились в университете и быстро поняли, что у нас много общего.',
      options: ['on touch', 'in common', 'out well', 'for sure'],
      correctIndex: 1,
      ruleExplanation: 'Устойчивое выражение «иметь много общего» — have a lot in common.'
    },
    {
      id: 'ef5b-v-q3',
      sentence: 'Even after moving abroad, close friends try hard not to _____ touch.',
      translation: 'Даже после переезда за границу близкие друзья стараются не потерять связь.',
      options: ['miss', 'drop', 'lose', 'fall'],
      correctIndex: 2,
      ruleExplanation: 'Потерять связь — lose touch (антоним — keep in touch).'
    },
    {
      id: 'ef5b-v-q4',
      sentence: 'They _____ over a silly misunderstanding, but made up the next day.',
      translation: 'Они поссорились из-за глупого недоразумения, но помирились на следующий день.',
      options: ['got to know', 'fell out', 'kept in touch', 'got on'],
      correctIndex: 1,
      ruleExplanation: 'Fall out (over something) означает «поссориться», а make up — «помириться».'
    }
  ]
}

export const DEFAULT_QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'def-1',
    sentence: 'The system _____ smoothly since the latest optimization patch was applied.',
    translation: 'Система работает плавно с тех пор, как был применен последний патч оптимизации.',
    options: ['has been running', 'ran', 'is running', 'runs'],
    correctIndex: 0,
    ruleExplanation: 'Предлог «since» указывает на действие, начавшееся в прошлом и длящееся до сих пор (Present Perfect Continuous).'
  },
  {
    id: 'def-2',
    sentence: 'By the time the users noticed, the team _____ already executed the rollback.',
    translation: 'К тому моменту как пользователи заметили, команда уже выполнила откат.',
    options: ['had', 'has', 'was', 'did'],
    correctIndex: 0,
    ruleExplanation: 'Действие, предшествующее другому моменту в прошлом («By the time ... noticed»), требует Past Perfect (had executed).'
  },
  {
    id: 'def-3',
    sentence: 'Every pull request must _____ by at least two senior engineers before merging.',
    translation: 'Каждый пулл-реквест должен быть проверен минимум двумя сеньор-инженерами перед слиянием.',
    options: ['review', 'be reviewed', 'reviewing', 'been reviewed'],
    correctIndex: 1,
    ruleExplanation: 'Пассивный залог после модального глагола must: must + be + V3 (be reviewed).'
  }
]
