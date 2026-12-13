using System.Text.Json.Serialization;

var builder = WebApplication.CreateBuilder(args);

// Enable CORS for frontend development
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

var app = builder.Build();
app.UseCors();

// Load canonical study catalog (22 topics A1-C1, guides, cheat sheets, vocab packs & expression packs)
var catalogJsonOptions = new System.Text.Json.JsonSerializerOptions
{
    PropertyNameCaseInsensitive = true
};

var studyCatalogPath = Path.Combine(AppContext.BaseDirectory, "Data", "study-catalog.json");
if (!File.Exists(studyCatalogPath))
{
    studyCatalogPath = Path.Combine(builder.Environment.ContentRootPath, "Data", "study-catalog.json");
}

var studyCatalog = File.Exists(studyCatalogPath)
    ? System.Text.Json.JsonSerializer.Deserialize<StudyCatalog>(
        File.ReadAllText(studyCatalogPath),
        catalogJsonOptions
      ) ?? new StudyCatalog("1.2.0", [], new Dictionary<string, TopicStudy>(), [])
    : new StudyCatalog("1.2.0", [], new Dictionary<string, TopicStudy>(), []);

// Single source of truth for topics (22 topics: 16 grammar + 6 vocabulary)
var topics = studyCatalog.Topics;

var userStatsHistory = new List<SessionStats>
{
    new("init-1", "pres-perf", 68, 98.2, 2, 102, ["p", "r"], DateTime.UtcNow.AddDays(-1)),
    new("init-2", "pass-voice", 74, 99.0, 1, 88, ["t"], DateTime.UtcNow.AddHours(-4))
};

var vocabularyList = new List<VocabularyWord>
{
    new("v1", "thoroughly", "тщательно, основательно", "/ˈθʌr.ə.li/", "adverb", 2, "https://api.dictionaryapi.dev/media/pronunciations/en/thoroughly-uk.mp3"),
    new("v2", "occurrence", "явление, происшествие", "/əˈkʌr.əns/", "noun", 3, "https://api.dictionaryapi.dev/media/pronunciations/en/occurrence-uk.mp3"),
    new("v3", "simultaneously", "одновременно, синхронно", "/ˌsɪm.əlˈteɪ.ni.əs.li/", "adverb", 1, "https://api.dictionaryapi.dev/media/pronunciations/en/simultaneously-us.mp3"),
    new("v4", "confidential", "конфиденциальный, секретный", "/ˌkɒn.fɪˈden.ʃəl/", "adjective", 0, "https://api.dictionaryapi.dev/media/pronunciations/en/confidential-uk.mp3")
};

var leaderboard = new List<LeaderboardEntry>
{
    new("lb-1", "alex_speed", 104, 99.4, "present perfect vs past simple", "B1", DateTime.UtcNow.AddHours(-2)),
    new("lb-2", "elena_code", 96, 98.8, "second and third conditionals", "B2", DateTime.UtcNow.AddHours(-5)),
    new("lb-3", "cyber_typer", 88, 97.5, "passive voice in tech contexts", "B1", DateTime.UtcNow.AddDays(-1)),
    new("lb-4", "dev_master", 82, 99.0, "present simple and daily routines", "A1", DateTime.UtcNow.AddDays(-2)),
    new("lb-5", "ninja_keys", 78, 96.2, "defining and non defining relative clauses", "B2", DateTime.UtcNow.AddDays(-3)),
    new("lb-6", "swift_finger", 74, 98.1, "present perfect vs past simple", "B1", DateTime.UtcNow.AddDays(-4)),
    new("lb-7", "touch_pro", 70, 95.9, "present simple and daily routines", "A1", DateTime.UtcNow.AddDays(-5))
};

// Load full audio-aligned music lessons (14 songs, 995 lines, 8,436 word timings) from canonical JSON dataset
var musicLessonsPath = Path.Combine(AppContext.BaseDirectory, "Data", "music-lessons.json");
if (!File.Exists(musicLessonsPath))
{
    musicLessonsPath = Path.Combine(builder.Environment.ContentRootPath, "Data", "music-lessons.json");
}

var musicJsonOptions = new System.Text.Json.JsonSerializerOptions
{
    PropertyNameCaseInsensitive = true
};

var musicLessons = File.Exists(musicLessonsPath)
    ? System.Text.Json.JsonSerializer.Deserialize<List<MusicLesson>>(
        File.ReadAllText(musicLessonsPath),
        musicJsonOptions
      ) ?? new List<MusicLesson>()
    : new List<MusicLesson>();

// ----------------- API ENDPOINTS -----------------

// 1. Get all topics or filter by CEFR level / category
app.MapGet("/api/topics", (string? level, string? category) =>
{
    IEnumerable<GrammarTopic> result = topics;
    if (!string.IsNullOrWhiteSpace(level))
    {
        result = result.Where(t => t.Level.Equals(level, StringComparison.OrdinalIgnoreCase));
    }
    if (!string.IsNullOrWhiteSpace(category))
    {
        result = result.Where(t => t.Category.Equals(category, StringComparison.OrdinalIgnoreCase));
    }

    return Results.Ok(result.Select(t => new
    {
        t.Id,
        t.Code,
        t.Category,
        t.Title,
        t.Level,
        t.Description,
        SentenceCount = t.Sentences.Count
    }));
});

// 2. Get lesson sentences for a topic
app.MapGet("/api/lessons/{topicId}", (string topicId) =>
{
    var topic = topics.FirstOrDefault(t => t.Id == topicId);
    if (topic == null)
    {
        return Results.NotFound(new { error = $"Topic '{topicId}' not found." });
    }

    return Results.Ok(new
    {
        topic.Id,
        topic.Code,
        topic.Category,
        topic.Title,
        topic.Level,
        topic.Description,
        Sentences = topic.Sentences
    });
});

// 2b. Study catalog (guides, cheat sheets, vocab packs, expression packs)
app.MapGet("/api/study-catalog", () => Results.Ok(studyCatalog));

app.MapGet("/api/topics/{id}/study", (string id) =>
{
    if (studyCatalog.TopicStudies.TryGetValue(id, out var study))
    {
        return Results.Ok(study);
    }
    return Results.NotFound(new { error = $"Study data for topic '{id}' not found." });
});

// 3. Adaptive lesson targeting user's weak keys
app.MapGet("/api/adaptive/weak-keys", (string? keys) =>
{
    var targetKeys = (keys ?? "r,t,p")
        .Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
        .Select(k => k.ToLowerInvariant())
        .ToHashSet();

    // Find sentences with the highest density of target keys
    var allSentences = topics.SelectMany(t => t.Sentences).ToList();
    var scored = allSentences
        .Select(s => new
        {
            Sentence = s,
            MatchCount = s.English.Count(c => targetKeys.Contains(char.ToLowerInvariant(c).ToString()))
        })
        .OrderByDescending(x => x.MatchCount)
        .Take(4)
        .Select(x => x.Sentence)
        .ToList();

    return Results.Ok(new
    {
        Id = "adaptive-weak-keys",
        Title = $"Адаптивная тренировка слабых букв: [{string.Join(", ", targetKeys.Select(k => k.ToLowerInvariant()))}]",
        Level = "Adaptive",
        Description = "Фразы с максимальной концентрацией ваших проблемных клавиш для тренировки мышечной памяти.",
        Sentences = scored
    });
});

// 4. Save session results
app.MapPost("/api/stats", (SessionStatsRequest request) =>
{
    if (request.Wpm < 0 || request.Accuracy < 0 || request.Accuracy > 100)
    {
        return Results.BadRequest(new { error = "Некорректные метрики скорости или точности." });
    }

    var record = new SessionStats(
        Guid.NewGuid().ToString("N")[..8],
        request.TopicId,
        request.Wpm,
        request.Accuracy,
        request.Errors,
        request.DurationSeconds,
        request.WeakKeys ?? [],
        DateTime.UtcNow
    );

    userStatsHistory.Add(record);

    return Results.Created($"/api/stats/{record.Id}", new
    {
        success = true,
        recordId = record.Id,
        message = "Статистика успешно сохранена в профиле."
    });
});

// 5. Get aggregate statistics
app.MapGet("/api/stats", () =>
{
    if (userStatsHistory.Count == 0)
    {
        return Results.Ok(new
        {
            totalSessions = 0,
            avgWpm = 0.0,
            avgAccuracy = 0.0,
            totalErrors = 0,
            weakKeysFrequency = new Dictionary<string, int>()
        });
    }

    var totalSessions = userStatsHistory.Count;
    var avgWpm = Math.Round(userStatsHistory.Average(s => s.Wpm), 1);
    var avgAccuracy = Math.Round(userStatsHistory.Average(s => s.Accuracy), 1);
    var totalErrors = userStatsHistory.Sum(s => s.Errors);

    var weakKeyFreq = userStatsHistory
        .SelectMany(s => s.WeakKeys)
        .GroupBy(k => k.ToLowerInvariant())
        .ToDictionary(g => g.Key, g => g.Count());

    return Results.Ok(new
    {
        totalSessions,
        avgWpm,
        avgAccuracy,
        totalErrors,
        weakKeysFrequency = weakKeyFreq,
        recentSessions = userStatsHistory.OrderByDescending(s => s.Timestamp).Take(5).ToList()
    });
});

// 6. Vocabulary of hard words
app.MapGet("/api/vocabulary", () => Results.Ok(vocabularyList));

app.MapPost("/api/vocabulary", (AddWordRequest request) =>
{
    if (string.IsNullOrWhiteSpace(request.Word) || string.IsNullOrWhiteSpace(request.Translation))
    {
        return Results.BadRequest(new { error = "Слово и перевод обязательны для заполнения." });
    }

    var existing = vocabularyList.FirstOrDefault(v => v.Word.Equals(request.Word.Trim(), StringComparison.OrdinalIgnoreCase));
    if (existing != null)
    {
        existing.MistakeCount++;
        return Results.Ok(existing);
    }

    var newWord = new VocabularyWord(
        Guid.NewGuid().ToString("N")[..8],
        request.Word.Trim().ToLowerInvariant(),
        request.Translation.Trim(),
        request.Phonetic ?? "/.../",
        request.PartOfSpeech ?? "word",
        1,
        request.AudioUrl
    );

    vocabularyList.Add(newWord);
    return Results.Created($"/api/vocabulary/{newWord.Id}", newWord);
});

app.MapDelete("/api/vocabulary/{id}", (string id) =>
{
    var word = vocabularyList.FirstOrDefault(w => w.Id == id);
    if (word == null) return Results.NotFound();
    vocabularyList.Remove(word);
    return Results.NoContent();
});

// 7. AI Grammar & Translation verification endpoint
app.MapPost("/api/check-translation", (CheckTranslationRequest request) =>
{
    if (string.IsNullOrWhiteSpace(request.UserText))
    {
        return Results.BadRequest(new { error = "Текст не может быть пустым." });
    }

    var expected = request.ExpectedText.Trim().ToLowerInvariant().TrimEnd('.', '!', '?');
    var actual = request.UserText.Trim().ToLowerInvariant().TrimEnd('.', '!', '?');

    bool isExact = expected == actual;
    int levenshtein = ComputeLevenshtein(expected, actual);
    double similarity = Math.Max(0, 1.0 - (double)levenshtein / Math.Max(expected.Length, actual.Length));

    string feedback;
    if (isExact)
    {
        feedback = "Идеально! Грамматическая конструкция использована абсолютно верно.";
    }
    else if (similarity > 0.85)
    {
        feedback = "Отлично! Небольшая опечатка в символах, но грамматика верна.";
    }
    else
    {
        feedback = $"Обратите внимание на конструкцию: эталонный вариант «{request.ExpectedText}». Попробуйте ещё раз.";
    }

    return Results.Ok(new
    {
        isCorrect = similarity >= 0.85,
        similarity = Math.Round(similarity * 100, 1),
        feedback,
        grammarTip = request.GrammarTip ?? "Следите за временами глаголов и порядком слов."
    });
});

// 10. Get leaderboard
app.MapGet("/api/leaderboard", (string? level) =>
{
    var query = string.IsNullOrWhiteSpace(level) || level.Equals("all", StringComparison.OrdinalIgnoreCase)
        ? leaderboard
        : leaderboard.Where(e => e.Level.Equals(level, StringComparison.OrdinalIgnoreCase)).ToList();

    var sorted = query.OrderByDescending(e => e.Wpm).ThenByDescending(e => e.Accuracy).ToList();
    return Results.Ok(sorted);
});

// 11. Submit entry to leaderboard
app.MapPost("/api/leaderboard", (LeaderboardRequest request) =>
{
    if (string.IsNullOrWhiteSpace(request.UserName) || request.UserName.Trim().Length < 2)
    {
        return Results.BadRequest(new { error = "Имя пользователя должно содержать не менее 2 символов." });
    }

    if (request.Wpm <= 0 || request.Accuracy < 0 || request.Accuracy > 100)
    {
        return Results.BadRequest(new { error = "Некорректные параметры скорости или точности." });
    }

    var entry = new LeaderboardEntry(
        Guid.NewGuid().ToString("N")[..8],
        request.UserName.Trim(),
        request.Wpm,
        request.Accuracy,
        string.IsNullOrWhiteSpace(request.TopicTitle) ? "тренировка" : request.TopicTitle,
        string.IsNullOrWhiteSpace(request.Level) ? "B1" : request.Level,
        DateTime.UtcNow
    );

    leaderboard.Add(entry);
    return Results.Created($"/api/leaderboard/{entry.Id}", entry);
});

// 12. Music & Video Lessons with Subtitles, Grammar Breakdown and Lyrics Typing
app.MapGet("/api/music-lessons", () => Results.Ok(musicLessons.Select(m => new
{
    m.Id,
    m.Title,
    m.Artist,
    m.Level,
    m.VideoUrl,
    m.ThumbnailUrl,
    m.GrammarFocus,
    SentenceCount = m.TypingSentences.Count,
    SubtitleCount = m.Subtitles.Count
})));

app.MapGet("/api/music-lessons/{id}", (string id) =>
{
    var lesson = musicLessons.FirstOrDefault(m => m.Id.Equals(id, StringComparison.OrdinalIgnoreCase));
    return lesson != null ? Results.Ok(lesson) : Results.NotFound(new { error = $"Music lesson '{id}' not found." });
});

app.Run();

// Helper Levenshtein distance
static int ComputeLevenshtein(string a, string b)
{
    if (string.IsNullOrEmpty(a)) return b?.Length ?? 0;
    if (string.IsNullOrEmpty(b)) return a.Length;

    int[,] d = new int[a.Length + 1, b.Length + 1];
    for (int i = 0; i <= a.Length; i++) d[i, 0] = i;
    for (int j = 0; j <= b.Length; j++) d[0, j] = j;

    for (int i = 1; i <= a.Length; i++)
    {
        for (int j = 1; j <= b.Length; j++)
        {
            int cost = a[i - 1] == b[j - 1] ? 0 : 1;
            d[i, j] = Math.Min(
                Math.Min(d[i - 1, j] + 1, d[i, j - 1] + 1),
                d[i - 1, j - 1] + cost
            );
        }
    }
    return d[a.Length, b.Length];
}

// ----------------- DATA RECORDS -----------------

public record GrammarTopic(
    string Id,
    string Title,
    string Level,
    string Description,
    List<SentenceItem> Sentences,
    string Category = "grammar",
    string Code = ""
);

public record GuideStructureItem(
    string Label,
    string Formula,
    string Note
);

public record GuideExampleItem(
    string En,
    string Ru,
    string Highlight,
    string Note
);

public record GuideMistakeItem(
    string Wrong,
    string Right,
    string Why
);

public record TopicGuide(
    string Summary,
    List<string> WhenToUse,
    List<GuideStructureItem> Structure,
    List<GuideExampleItem> Examples,
    List<GuideMistakeItem> CommonMistakes,
    string ProTip
);

public record CheatFormulaItem(
    string Tag,
    string Pattern
);

public record CheatMiniExample(
    string En,
    string Ru
);

public record TopicCheatSheet(
    string OneLiner,
    List<CheatFormulaItem> Formulas,
    List<string> SignalWords,
    List<CheatMiniExample> MiniExamples,
    string WatchOut,
    List<string> ConfusionTags
);

public record TopicVocabWord(
    string Id,
    string Word,
    string Translation,
    string Phonetic,
    string PartOfSpeech,
    string ContextEn,
    string ContextRu
);

public record TopicVocabPhrase(
    string Id,
    string PhraseEn,
    string PhraseRu,
    string TargetWord
);

public record TopicVocabPack(
    List<TopicVocabWord> Words,
    List<TopicVocabPhrase> Phrases
);

public record TopicStudy(
    string TopicId,
    TopicGuide Guide,
    TopicCheatSheet CheatSheet,
    TopicVocabPack VocabPack
);

public record ExpressionItem(
    string Id,
    string Expression,
    string Translation,
    string LiteralMeaning,
    string Phonetic,
    string UsageNote,
    string PhraseEn,
    string PhraseRu,
    string TargetWord
);

public record ExpressionPack(
    string Id,
    string Title,
    string Subtitle,
    string Level,
    string Icon,
    string CheatSummary,
    List<ExpressionItem> Expressions
);

public record StudyCatalog(
    string Version,
    List<GrammarTopic> Topics,
    Dictionary<string, TopicStudy> TopicStudies,
    List<ExpressionPack> ExpressionPacks
);

public record SentenceItem(
    string Id, 
    string English, 
    string Russian, 
    string GrammarTip
);

public record SessionStats(
    string Id, 
    string TopicId, 
    double Wpm, 
    double Accuracy, 
    int Errors, 
    int DurationSeconds, 
    List<string> WeakKeys, 
    DateTime Timestamp
);

public record SessionStatsRequest(
    string TopicId, 
    double Wpm, 
    double Accuracy, 
    int Errors, 
    int DurationSeconds, 
    List<string>? WeakKeys
);

public record VocabularyWord(
    string Id, 
    string Word, 
    string Translation, 
    string Phonetic, 
    string PartOfSpeech, 
    int MistakeCount, 
    string? AudioUrl
) {
    public int MistakeCount { get; set; } = MistakeCount;
}

public record AddWordRequest(
    string Word, 
    string Translation, 
    string? Phonetic, 
    string? PartOfSpeech, 
    string? AudioUrl
);

public record CheckTranslationRequest(
    string ExpectedText, 
    string UserText, 
    string? GrammarTip
);

public record LeaderboardEntry(
    string Id,
    string UserName,
    double Wpm,
    double Accuracy,
    string TopicTitle,
    string Level,
    DateTime Timestamp
);

public record LeaderboardRequest(
    string UserName,
    double Wpm,
    double Accuracy,
    string TopicTitle,
    string Level
);

public record SubtitleWord(
    string Word,
    double Start,
    double End
);

public record MusicSubtitleLine(
    int Id,
    double StartSeconds,
    double EndSeconds,
    string TextEn,
    string TextRu,
    List<SubtitleWord>? Words = null
);

public record GrammarBreakdownItem(
    string RuleTitle,
    string LyricQuote,
    string Explanation,
    string GrammarTag
);

public record MusicLesson(
    string Id,
    string Title,
    string Artist,
    string Level,
    string VideoUrl,
    string ThumbnailUrl,
    string GrammarFocus,
    List<MusicSubtitleLine> Subtitles,
    List<GrammarBreakdownItem> GrammarBreakdown,
    List<SentenceItem> TypingSentences
);
