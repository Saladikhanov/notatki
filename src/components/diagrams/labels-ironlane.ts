// Labels for the charts of the post "choosing-an-ai-model-eight-models" (author: Oleksandr Korniev).
// Titles and captions follow the author's original charts and figure captions. The descriptions are written
// for screen readers and use only the numbers that the charts print. Ukrainian text: needs native review.

import type { DiagramRegistry } from '../../lib/diagrams.ts';

export const ironlaneDiagrams = {
  'ironlane-long-scene': {
    en: {
      title: 'Long scene: score, price, time and length',
      caption:
        'Fig. 1. Long scene: score (points out of 10), actual price of the request (USD), time until the request finished (seconds) and text length. Two requests returned 503: there is no text, so there is no score. It is not 0/10.',
      description: [
        'Eight models ran the long scene. Six returned text, and two returned HTTP 503 with no text.',
        'GPT-6.3 Astra scored 9.5, Claude Fable 5.2 scored 8.5 and Qwen4-Max scored 8.0. GPT-6 Luna and Claude Sonnet 5 scored 6.5, and DeepSeek V4.1 Flash scored 5.5.',
        'Prices run from $0.00228 for DeepSeek V4.1 Flash to $0.33 for Claude Fable 5.2. Times run from 9.4 to 96.4 seconds.',
        'Claude Fable 5.2 (597 words) and GPT-6 Luna (489 words) are outside the limit of 600–800 words.',
        'Gemini 3.8 Flash and Gemini 4 Argon failed after 115.1 seconds each and cost $0.',
      ],
      labels: {
        scoreAxis: 'score, points out of 10',
        usd: 'USD',
        seconds: 'seconds',
        words: 'words',
        failed: 'HTTP 503, no text',
        limitNote: 'Bold shows a length outside the 600–800 word limit.',
      },
    },
    uk: {
      title: 'Довга сцена: оцінка, ціна, час і обсяг',
      caption:
        'Рис. 1. Довга сцена: оцінка (бали з 10), фактична ціна запиту (USD), час до завершення запиту (секунди) і обсяг тексту. Два запити повернули 503: тексту немає, тому й оцінки немає. Це не 0/10.',
      description: [
        'Вісім моделей виконали довгу сцену. Шість повернули текст, а дві повернули HTTP 503 без тексту.',
        'GPT-6.3 Astra отримала 9,5, Claude Fable 5.2 — 8,5, Qwen4-Max — 8,0. GPT-6 Luna і Claude Sonnet 5 отримали по 6,5, а DeepSeek V4.1 Flash — 5,5.',
        'Ціна від $0,00228 у DeepSeek V4.1 Flash до $0,33 у Claude Fable 5.2. Час від 9,4 до 96,4 секунди.',
        'Claude Fable 5.2 (597 слів) і GPT-6 Luna (489 слів) вийшли за межу 600–800 слів.',
        'Gemini 3.8 Flash і Gemini 4 Argon завершилися помилкою через 115,1 секунди кожна й коштували $0.',
      ],
      labels: {
        scoreAxis: 'оцінка, бали з 10',
        usd: 'USD',
        seconds: 'секунди',
        words: 'слів',
        failed: 'HTTP 503, тексту немає',
        limitNote: 'Жирним виділено обсяг поза межею 600–800 слів.',
      },
    },
  },
  'ironlane-qa-summary': {
    en: {
      title: 'QA summary: score, price, time and length',
      caption:
        'Fig. 2. QA summary: score (points out of 10), actual price of the request (USD), time until the request finished (seconds) and text length. The task required 110–135 words.',
      description: [
        'Eight models returned a QA summary. The task needed 110–135 words.',
        'GPT-6.3 Astra scored 9.5. Claude Fable 5.2 and Qwen4-Max scored 9.0. GPT-6 Luna, Gemini 3.8 Flash and Gemini 4 Argon scored 8.5. Claude Sonnet 5 scored 7.5 and DeepSeek V4.1 Flash scored 6.0.',
        'DeepSeek V4.1 Flash was the fastest (1.1 seconds) and the cheapest ($0.000573), but its text has 96 words, below the minimum.',
        'Qwen4-Max (138 words), GPT-6 Luna (138 words) and Claude Sonnet 5 (152 words) went over the maximum. Gemini 4 Argon was the most expensive ($0.25) and the slowest (93.3 seconds).',
      ],
      labels: {
        scoreAxis: 'score, points out of 10',
        usd: 'USD',
        seconds: 'seconds',
        words: 'words',
        failed: 'HTTP 503, no text',
        limitNote: 'Bold shows a length outside the 110–135 word limit.',
      },
    },
    uk: {
      title: 'QA-підсумок: оцінка, ціна, час і обсяг',
      caption:
        'Рис. 2. QA-підсумок: оцінка (бали з 10), фактична ціна запиту (USD), час до завершення запиту (секунди) і обсяг тексту. Завдання вимагало 110–135 слів.',
      description: [
        'Вісім моделей повернули QA-підсумок. Завдання вимагало 110–135 слів.',
        'GPT-6.3 Astra отримала 9,5. Claude Fable 5.2 і Qwen4-Max отримали по 9,0. GPT-6 Luna, Gemini 3.8 Flash і Gemini 4 Argon отримали по 8,5. Claude Sonnet 5 отримала 7,5, а DeepSeek V4.1 Flash — 6,0.',
        'DeepSeek V4.1 Flash була найшвидшою (1,1 секунди) і найдешевшою ($0,000573), але її текст має 96 слів, менше за мінімум.',
        'Qwen4-Max (138 слів), GPT-6 Luna (138 слів) і Claude Sonnet 5 (152 слова) вийшли за максимум. Gemini 4 Argon була найдорожчою ($0,25) і найповільнішою (93,3 секунди).',
      ],
      labels: {
        scoreAxis: 'оцінка, бали з 10',
        usd: 'USD',
        seconds: 'секунди',
        words: 'слів',
        failed: 'HTTP 503, тексту немає',
        limitNote: 'Жирним виділено обсяг поза межею 110–135 слів.',
      },
    },
  },
  'ironlane-edit-task': {
    en: {
      title: 'Edit task: score, price, time and length',
      caption:
        'Fig. 3. Editing: score (points out of 10), actual price of the request (USD), time until the request finished (seconds) and text length. The task required 95–120 words.',
      description: [
        'Eight models edited the passage. The task needed 95–120 words, and every text is inside this limit.',
        'GPT-6.3 Astra scored 9.5, GPT-6 Luna scored 8.5 and Claude Fable 5.2 scored 8.0. Qwen4-Max, DeepSeek V4.1 Flash, Gemini 3.8 Flash and Gemini 4 Argon scored 7.5, and Claude Sonnet 5 scored 7.0.',
        'GPT-6 Luna cost $0.000461 and DeepSeek V4.1 Flash cost $0.000438. Gemini 4 Argon cost $0.20 and took 88.4 seconds.',
      ],
      labels: {
        scoreAxis: 'score, points out of 10',
        usd: 'USD',
        seconds: 'seconds',
        words: 'words',
        failed: 'HTTP 503, no text',
        limitNote: 'Bold shows a length outside the 95–120 word limit.',
      },
    },
    uk: {
      title: 'Редагування: оцінка, ціна, час і обсяг',
      caption:
        'Рис. 3. Редагування: оцінка (бали з 10), фактична ціна запиту (USD), час до завершення запиту (секунди) і обсяг тексту. Завдання вимагало 95–120 слів.',
      description: [
        'Вісім моделей відредагували уривок. Завдання вимагало 95–120 слів, і кожен текст вкладається в цю межу.',
        'GPT-6.3 Astra отримала 9,5, GPT-6 Luna — 8,5, Claude Fable 5.2 — 8,0. Qwen4-Max, DeepSeek V4.1 Flash, Gemini 3.8 Flash і Gemini 4 Argon отримали по 7,5, а Claude Sonnet 5 — 7,0.',
        'GPT-6 Luna коштувала $0,000461, а DeepSeek V4.1 Flash — $0,000438. Gemini 4 Argon коштувала $0,20 і працювала 88,4 секунди.',
      ],
      labels: {
        scoreAxis: 'оцінка, бали з 10',
        usd: 'USD',
        seconds: 'секунди',
        words: 'слів',
        failed: 'HTTP 503, тексту немає',
        limitNote: 'Жирним виділено обсяг поза межею 95–120 слів.',
      },
    },
  },
  'ironlane-short-tasks': {
    en: {
      title: 'Two short tasks together: time and price',
      caption:
        'Fig. 4. Two short tasks together (editing plus QA summary): time in seconds and actual price in USD. This is the full time of the requests until completion, not token speed and not time to first token. The scores for editing and summary are in the last column.',
      description: [
        'The chart adds the time and the price of the edit task and the QA summary for eight models. The last column gives the two scores, editing first.',
        'DeepSeek V4.1 Flash is the fastest with 2.1 seconds and $0.0010. GPT-6.3 Astra takes 11.2 seconds and costs $0.04, with 9.5 for both tasks.',
        'Gemini 3.8 Flash takes 49.2 seconds and costs $0.03. Gemini 4 Argon takes 181.6 seconds and costs $0.45, and its scores are the same: 7.5 for editing and 8.5 for the summary.',
      ],
      labels: {
        secondsAxis: 'seconds to request completion',
        usd: 'USD',
        scores: 'edit / summary',
        unit: 's',
      },
    },
    uk: {
      title: 'Дві короткі задачі разом: час і ціна',
      caption:
        'Рис. 4. Дві короткі задачі разом (редагування плюс QA-підсумок): час у секундах і фактична ціна в USD. Це повний час запитів до завершення, а не швидкість токенів і не час до першого токена. Оцінки за редагування і підсумок стоять в останній колонці.',
      description: [
        'Діаграма складає час і ціну редагування та QA-підсумку для восьми моделей. В останній колонці дві оцінки, спершу за редагування.',
        'DeepSeek V4.1 Flash найшвидша: 2,1 секунди і $0,0010. GPT-6.3 Astra працює 11,2 секунди, коштує $0,04 і має 9,5 за обидві задачі.',
        'Gemini 3.8 Flash працює 49,2 секунди й коштує $0,03. Gemini 4 Argon працює 181,6 секунди й коштує $0,45, а оцінки в неї ті самі: 7,5 за редагування і 8,5 за підсумок.',
      ],
      labels: {
        secondsAxis: 'секунди до завершення запиту',
        usd: 'USD',
        scores: 'редагування / підсумок',
        unit: 'с',
      },
    },
  },
  'ironlane-scene-duration': {
    en: {
      title: 'Long scene: duration of each request',
      caption:
        'Fig. 5. Long scene: time of each request until completion, seconds. Two requests ended with a 503 error with no text. The cause of the failures is unknown.',
      description: [
        'Each bar is the time that one long scene request took until it finished, in seconds.',
        'Six requests returned text. They took from 9.4 seconds (DeepSeek V4.1 Flash) to 96.4 seconds (Claude Fable 5.2).',
        'Two requests, Gemini 3.8 Flash and Gemini 4 Argon, returned HTTP 503 with no text after 115.1 seconds each. This is longer than every request that returned text.',
      ],
      labels: {
        secondsAxis: 'seconds',
        status: 'result',
        ok: 'text received',
        failed: 'HTTP 503, no text',
        unit: 's',
      },
    },
    uk: {
      title: 'Довга сцена: скільки тривав кожен запит',
      caption:
        'Рис. 5. Довга сцена: час кожного запиту до завершення, секунди. Два запити закінчилися помилкою 503 без тексту. Причина збоїв невідома.',
      description: [
        'Кожен стовпець — це час, який тривав один запит на довгу сцену до завершення, у секундах.',
        'Шість запитів повернули текст. Вони тривали від 9,4 секунди (DeepSeek V4.1 Flash) до 96,4 секунди (Claude Fable 5.2).',
        'Два запити, Gemini 3.8 Flash і Gemini 4 Argon, повернули HTTP 503 без тексту через 115,1 секунди кожен. Це довше за кожен запит, що повернув текст.',
      ],
      labels: {
        secondsAxis: 'секунди',
        status: 'результат',
        ok: 'текст отримано',
        failed: 'HTTP 503, тексту немає',
        unit: 'с',
      },
    },
  },
  'ironlane-price-score': {
    en: {
      title: 'Price against mean score for three shared tasks',
      caption:
        'Fig. 6. Price against mean score on three identical tasks. Six models that returned text in all three are shown. The price is the sum of actual charges from the logs of one run, USD, logarithmic scale. It is not a price list and not a forecast. Gemini 3.8 Flash and Gemini 4 Argon are not shown: on the long scene they returned 503.',
      description: [
        'Six models are placed by the price of the three shared tasks (horizontal axis, logarithmic, from $0.003 to $1.00) and by the mean score (vertical axis, from 6 to 10).',
        'GPT-6.3 Astra is the highest, with 9.5 at $0.13. Claude Fable 5.2 has 8.5 and the highest price, $0.50. Qwen4-Max has 8.2 at $0.06.',
        'GPT-6 Luna has 7.8 at $0.0041. Claude Sonnet 5 has 7.0 at $0.033. DeepSeek V4.1 Flash has 6.3 at $0.0033, the lowest on both axes.',
      ],
      labels: {
        xAxis: 'USD for three tasks, logarithmic scale',
        yAxis: 'mean score, points out of 10',
      },
    },
    uk: {
      title: 'Ціна проти середньої оцінки на трьох однакових задачах',
      caption:
        'Рис. 6. Ціна проти середньої оцінки на трьох однакових задачах. Показано шість моделей, які повернули текст у всіх трьох. Ціна — це сума фактичних списань із логів одного прогону, USD, логарифмічна шкала. Це не прайс і не прогноз. Gemini 3.8 Flash і Gemini 4 Argon не показано: на довгій сцені вони повернули 503.',
      description: [
        'Шість моделей розміщено за ціною трьох спільних задач (горизонтальна вісь, логарифмічна, від $0,003 до $1,00) і за середньою оцінкою (вертикальна вісь, від 6 до 10).',
        'GPT-6.3 Astra найвища: 9,5 за $0,13. Claude Fable 5.2 має 8,5 і найвищу ціну, $0,50. Qwen4-Max має 8,2 за $0,06.',
        'GPT-6 Luna має 7,8 за $0,0041. Claude Sonnet 5 має 7,0 за $0,033. DeepSeek V4.1 Flash має 6,3 за $0,0033, найнижче на обох осях.',
      ],
      labels: {
        xAxis: 'USD за три задачі, логарифмічна шкала',
        yAxis: 'середня оцінка, бали з 10',
      },
    },
  },
} satisfies DiagramRegistry;
