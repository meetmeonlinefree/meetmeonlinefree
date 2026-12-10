/* ==========================================================================
   King Rescue: English Lesson #13 — Pure HTML5 Canvas + Web Audio + Web Speech
   ========================================================================== */

(() => {
  'use strict';

  // =========================================================================
  // 1. LESSON #13 DATA (10.12.2026) — VOCABULARY, GRAMMAR & 45 QUESTIONS
  // =========================================================================

  const LESSON_VOCAB = [
    { en: 'success', ru: 'успех' },
    { en: 'attract', ru: 'привлекать' },
    { en: 'miss', ru: 'скучать / пропускать' },
    { en: 'profit', ru: 'прибыль' },
    { en: 'support', ru: 'поддерживать / поддержка' },
    { en: 'motivate', ru: 'мотивировать' },
    { en: 'rule', ru: 'правило' },
    { en: 'advice', ru: 'совет' },
    { en: 'regularly', ru: 'регулярно' },
    { en: 'question', ru: 'вопрос' },
    { en: 'memory', ru: 'память' },
    { en: 'happen', ru: 'случаться / происходить' },
    { en: 'explain', ru: 'объяснять' },
    { en: 'abroad', ru: 'за границей / за границу' },
    { en: 'parents', ru: 'родители' },
    { en: 'discuss', ru: 'обсуждать' },
    { en: 'another', ru: 'другой' },
    { en: 'again', ru: 'снова / опять' },
    { en: 'One more time', ru: 'Ещё один раз' },
    { en: 'Learn English fast', ru: 'Учить английский быстро' },
    { en: 'Speak English fluently', ru: 'Говорить по-английски бегло' }
  ];

  const LESSON_GRAMMAR = [
    {
      title: '1. Предлог to vs слово home',
      desc: 'Перед большинством мест направления ставим предлог to (go to the cinema, go to work). Перед словом home предлог to НЕ ставится!',
      examples: [
        { en: 'We often go to the cinema.', ru: 'Мы часто ходим в кино.' },
        { en: 'I go to work.', ru: 'Я хожу на работу.' },
        { en: 'I need to go home.', ru: 'Мне нужно идти домой. (без to!)' },
        { en: 'She usually comes home early.', ru: 'Она обычно приходит домой рано.' }
      ]
    },
    {
      title: '2. Окончание -s после he / she / it / this / that',
      desc: 'В Present Simple у глаголов после he, she, it, а также единственного числа (this method, that rule) обязательно добавляется окончание -s.',
      examples: [
        { en: 'He wants to live in another place.', ru: 'Он хочет жить в другом месте.' },
        { en: 'This method really works.', ru: 'Этот метод действительно работает.' }
      ]
    },
    {
      title: '3. Артикли a / an и их отсутствие',
      desc: 'Перед исчисляемым существительным в ед. ч. (или прилагательное + сущ.) ставим a / an. Но после another, this, that, my, your, his, her артикль НЕ ставится!',
      examples: [
        { en: 'He has a new car.', ru: 'У него есть новая машина.' },
        { en: 'She has a beautiful house.', ru: 'У неё есть красивый дом.' },
        { en: 'He wants to live in another place.', ru: 'Он хочет жить в другом месте. (без a!)' }
      ]
    },
    {
      title: '4. Указательные местоимения: this / that / these / those',
      desc: 'this (этот — близко, ед. ч.), that (тот — далеко, ед. ч.), these (эти — близко, мн. ч.), those (те — далеко, мн. ч.).',
      examples: [
        { en: 'This question is easy.', ru: 'Этот вопрос лёгкий.' },
        { en: 'These rules are very useful.', ru: 'Эти правила очень полезные.' },
        { en: 'Those parents live abroad.', ru: 'Те родители живут за границей.' }
      ]
    },
    {
      title: '5. Слова all / everything / at all',
      desc: 'everything = «всё» (само по себе). all + сущ. = «все / весь» (all the documents, all people). В конце отрицания «совсем / вовсе» = at all.',
      examples: [
        { en: 'I know everything.', ru: 'Я знаю всё.' },
        { en: 'He reads all the documents.', ru: 'Он читает все документы.' },
        { en: 'All people know it.', ru: 'Все люди знают это.' },
        { en: "I don't understand it at all.", ru: 'Я совсем этого не понимаю.' }
      ]
    },
    {
      title: '6. Порядок слов (Word Order)',
      desc: 'Сначала подлежащее + глагол + дополнение, и только в конце наречия образа действия (very well, very hard). Нельзя разрывать глагол и дополнение!',
      examples: [
        { en: 'You speak English very well.', ru: 'Ты говоришь по-английски очень хорошо.' },
        { en: 'He works very hard.', ru: 'Он работает очень усердно.' },
        { en: 'Its profit seems big.', ru: 'Его прибыль кажется большой.' }
      ]
    }
  ];

  // 45 questions covering ALL 21 vocabulary items + ALL Lesson #13 grammar rules
  const QUESTIONS = [
    // --- CATEGORY A: VOCABULARY & DICTATION (21 items) ---
    {
      category: 'vocab',
      prompt: 'Как переводится слово «успех» на английский?',
      options: ['success', 'support', 'profit', 'advice'],
      correct: 'success',
      explanation: '«Success» — успех (запомни двойную c и двойную s!).',
      speech: 'success'
    },
    {
      category: 'vocab',
      prompt: 'Что означает английский глагол «attract»?',
      options: ['привлекать', 'объяснять', 'обсуждать', 'пропускать'],
      correct: 'привлекать',
      explanation: '«Attract» переводится как «привлекать» (например, attract clients).',
      speech: 'attract'
    },
    {
      category: 'vocab',
      prompt: 'Выбери перевод слова «miss»:',
      options: ['скучать / пропускать', 'мотивировать', 'случаться', 'поддерживать'],
      correct: 'скучать / пропускать',
      explanation: 'Глагол «miss» имеет два частых значения: скучать (I miss you) и пропускать (miss a bus).',
      speech: 'miss'
    },
    {
      category: 'vocab',
      prompt: 'Как будет «прибыль» по-английски?',
      options: ['profit', 'memory', 'rule', 'success'],
      correct: 'profit',
      explanation: '«Profit» — прибыль (например: Its profit seems big).',
      speech: 'profit'
    },
    {
      category: 'vocab',
      prompt: 'Что означает слово «support»?',
      options: ['поддерживать / поддержка', 'совет / советовать', 'вопрос / спрашивать', 'правило'],
      correct: 'поддерживать / поддержка',
      explanation: '«Support» может быть и глаголом «поддерживать», и существительным «поддержка».',
      speech: 'support'
    },
    {
      category: 'vocab',
      prompt: 'Переведи на английский: «мотивировать»',
      options: ['motivate', 'discuss', 'explain', 'attract'],
      correct: 'motivate',
      explanation: '«Motivate» — мотивировать (например: This success motivates me).',
      speech: 'motivate'
    },
    {
      category: 'vocab',
      prompt: 'Как переводится слово «rule»?',
      options: ['правило', 'совет', 'вопрос', 'память'],
      correct: 'правило',
      explanation: '«Rule» — правило (an important rule — важное правило).',
      speech: 'rule'
    },
    {
      category: 'vocab',
      prompt: 'Как будет «совет» по-английски?',
      options: ['advice', 'question', 'rule', 'memory'],
      correct: 'advice',
      explanation: '«Advice» — совет. В английском это неисчисляемое слово (не говорят «an advice»).',
      speech: 'advice'
    },
    {
      category: 'vocab',
      prompt: 'Выбери перевод наречия «regularly»:',
      options: ['регулярно', 'снова / опять', 'за границей', 'бегло'],
      correct: 'регулярно',
      explanation: '«Regularly» — регулярно (I learn English regularly).',
      speech: 'regularly'
    },
    {
      category: 'vocab',
      prompt: 'Переведи на английский: «вопрос»',
      options: ['question', 'advice', 'memory', 'profit'],
      correct: 'question',
      explanation: '«Question» — вопрос (ask a question — задать вопрос).',
      speech: 'question'
    },
    {
      category: 'vocab',
      prompt: 'Что означает слово «memory»?',
      options: ['память', 'прибыль', 'родители', 'успех'],
      correct: 'память',
      explanation: '«Memory» — память (good memory — хорошая память).',
      speech: 'memory'
    },
    {
      category: 'vocab',
      prompt: 'Как переводится глагол «happen»?',
      options: ['случаться / происходить', 'объяснять', 'привлекать', 'скучать'],
      correct: 'случаться / происходить',
      explanation: '«Happen» — случаться, происходить (It happens regularly).',
      speech: 'happen'
    },
    {
      category: 'vocab',
      prompt: 'Переведи на английский: «объяснять»',
      options: ['explain', 'discuss', 'support', 'motivate'],
      correct: 'explain',
      explanation: '«Explain» — объяснять (explain this rule — объяснить это правило).',
      speech: 'explain'
    },
    {
      category: 'vocab',
      prompt: 'Что означает слово «abroad»?',
      options: ['за границей / за границу', 'домой / дома', 'снова / опять', 'другой'],
      correct: 'за границей / за границу',
      explanation: '«Abroad» — за границей / за границу. Как и перед home, предлог to не нужен: go abroad.',
      speech: 'abroad'
    },
    {
      category: 'vocab',
      prompt: 'Как будет «родители» по-английски?',
      options: ['parents', 'people', 'friends', 'partners'],
      correct: 'parents',
      explanation: '«Parents» — родители (my parents live abroad).',
      speech: 'parents'
    },
    {
      category: 'vocab',
      prompt: 'Переведи глагол «discuss»:',
      options: ['обсуждать', 'объяснять', 'поддерживать', 'привлекать'],
      correct: 'обсуждать',
      explanation: '«Discuss» — обсуждать. После него не нужен предлог about: discuss this question.',
      speech: 'discuss'
    },
    {
      category: 'vocab',
      prompt: 'Как будет «другой» (ещё один) по-английски?',
      options: ['another', 'again', 'abroad', 'all'],
      correct: 'another',
      explanation: '«Another» — другой (в значении «ещё один / иной», употребляется в ед. ч. без артикля).',
      speech: 'another'
    },
    {
      category: 'vocab',
      prompt: 'Что означает слово «again»?',
      options: ['снова / опять', 'регулярно', 'другой', 'всегда'],
      correct: 'again',
      explanation: '«Again» — снова, опять (Try again — попробуй снова).',
      speech: 'again'
    },
    {
      category: 'vocab',
      prompt: 'Как сказать по-английски: «Ещё один раз»?',
      options: ['One more time', 'Again one time', 'Another fast time', 'All more time'],
      correct: 'One more time',
      explanation: 'Устойчивое выражение «One more time» означает «Ещё один раз».',
      speech: 'One more time'
    },
    {
      category: 'vocab',
      prompt: 'Собери фразу: «Учить английский быстро»',
      options: ['Learn English fast', 'Fast English learn', 'Learn fast the English', 'Explain English fast'],
      correct: 'Learn English fast',
      explanation: '«Learn English fast» — правильный порядок слов: глагол + дополнение + наречие.',
      speech: 'Learn English fast'
    },
    {
      category: 'vocab',
      prompt: 'Собери фразу: «Говорить по-английски бегло»',
      options: ['Speak English fluently', 'Speak fluently English', 'Fluently speak English', 'Talk English regular'],
      correct: 'Speak English fluently',
      explanation: '«Speak English fluently» — говорить по-английски бегло (наречие fluently ставится в конце).',
      speech: 'Speak English fluently'
    },

    // --- CATEGORY B: GRAMMAR OF LESSON #13 (24 questions) ---
    // 1) Preposition "to" vs "home"
    {
      category: 'grammar',
      prompt: 'We often go ___ the cinema.',
      options: ['to', 'at', 'in', '— (ничего)'],
      correct: 'to',
      explanation: 'Направление движения куда-либо выражается предлогом «to»: go to the cinema.',
      speech: 'We often go to the cinema.'
    },
    {
      category: 'grammar',
      prompt: 'I go ___ work every morning.',
      options: ['to', 'in', 'for', '— (ничего)'],
      correct: 'to',
      explanation: 'Устойчивое выражение «ходить на работу» — go to work (с предлогом to, без артикля).',
      speech: 'I go to work every morning.'
    },
    {
      category: 'grammar',
      prompt: 'I need to go ___.',
      options: ['home', 'to home', 'at home', 'in home'],
      correct: 'home',
      explanation: 'Перед словом «home» при глаголах движения (go, come) предлог «to» НЕ ставится: go home!',
      speech: 'I need to go home.'
    },
    {
      category: 'grammar',
      prompt: 'She usually comes ___ early.',
      options: ['home', 'to home', 'the home', 'at home'],
      correct: 'home',
      explanation: 'С глаголом come слово «home» также используется БЕЗ предлога: come home.',
      speech: 'She usually comes home early.'
    },

    // 2) -s ending after he/she/it and this/that
    {
      category: 'grammar',
      prompt: 'He ___ to live in another place.',
      options: ['wants', 'want', 'wanting', 'is want'],
      correct: 'wants',
      explanation: 'После местоимений he / she / it в Present Simple к глаголу добавляется окончание -s: He wants.',
      speech: 'He wants to live in another place.'
    },
    {
      category: 'grammar',
      prompt: 'This method really ___.',
      options: ['works', 'work', 'working', 'are work'],
      correct: 'works',
      explanation: '«This method» — единственное число (it), поэтому глагол получает окончание -s: really works.',
      speech: 'This method really works.'
    },
    {
      category: 'grammar',
      prompt: 'That rule ___ very important.',
      options: ['seems', 'seem', 'seeming', 'are'],
      correct: 'seems',
      explanation: '«That rule» можно заменить на «it», поэтому к глаголу seem добавляем -s: That rule seems.',
      speech: 'That rule seems very important.'
    },
    {
      category: 'grammar',
      prompt: 'She ___ English regularly.',
      options: ['learns', 'learn', 'learning', 'is learn'],
      correct: 'learns',
      explanation: 'После «She» в Present Simple обязательно окончание -s: She learns English regularly.',
      speech: 'She learns English regularly.'
    },
    {
      category: 'grammar',
      prompt: 'This success ___ my parents.',
      options: ['motivates', 'motivate', 'motivating', 'are motivate'],
      correct: 'motivates',
      explanation: 'Подлежащее «This success» (it, ед. ч.), значит нужен глагол с -s: motivates.',
      speech: 'This success motivates my parents.'
    },

    // 3) Articles (a/an) & NO article after another, this, that, my, your, his, her
    {
      category: 'grammar',
      prompt: 'He has ___ new car.',
      options: ['a', 'an', '— (ничего)', 'these'],
      correct: 'a',
      explanation: 'Перед конструкцией «прилагательное + исчисляемое сущ. в ед. ч.» нужен артикль a: a new car.',
      speech: 'He has a new car.'
    },
    {
      category: 'grammar',
      prompt: 'She has ___ beautiful house.',
      options: ['a', 'an', '— (ничего)', 'those'],
      correct: 'a',
      explanation: '«beautiful» начинается с согласного звука [b], а «house» в ед. ч. — ставим артикль «a».',
      speech: 'She has a beautiful house.'
    },
    {
      category: 'grammar',
      prompt: 'He wants to live in ___ place.',
      options: ['another', 'a another', 'an another', 'the another'],
      correct: 'another',
      explanation: 'После слова «another» артикль НИКОГДА не ставится (another уже включает в себя an + other).',
      speech: 'He wants to live in another place.'
    },
    {
      category: 'grammar',
      prompt: 'This is ___ interesting question.',
      options: ['an', 'a', '— (ничего)', 'these'],
      correct: 'an',
      explanation: 'Слово «interesting» начинается с гласного звука [ɪ], поэтому используется артикль «an».',
      speech: 'This is an interesting question.'
    },
    {
      category: 'grammar',
      prompt: 'Выбери грамматически ПРАВИЛЬНОЕ предложение:',
      options: [
        'I like this rule.',
        'I like a this rule.',
        'I like this a rule.',
        'I like the this rule.'
      ],
      correct: 'I like this rule.',
      explanation: 'После указательных и притяжательных слов (this, that, my, his, her, another) артикль НЕ ставится!',
      speech: 'I like this rule.'
    },
    {
      category: 'grammar',
      prompt: 'Выбери ПРАВИЛЬНЫЙ вариант без ошибки с артиклем:',
      options: [
        'Her advice helps me.',
        'A her advice helps me.',
        'Her a advice helps me.',
        'The her advice helps me.'
      ],
      correct: 'Her advice helps me.',
      explanation: 'После притяжательного местоимения «her» артикль не ставится (и «advice» — неисчисляемое).',
      speech: 'Her advice helps me.'
    },

    // 4) Demonstrative pronouns: this / that / these / those
    {
      category: 'grammar',
      prompt: '___ rules (эти правила, рядом) are simple.',
      options: ['These', 'This', 'That', 'Another'],
      correct: 'These',
      explanation: 'Для множественного числа предметов рядом используется «these» (эти).',
      speech: 'These rules are simple.'
    },
    {
      category: 'grammar',
      prompt: '___ parents (те родители, вдалеке) live abroad.',
      options: ['Those', 'That', 'This', 'These'],
      correct: 'Those',
      explanation: 'Для множественного числа вдалеке используется «those» (те).',
      speech: 'Those parents live abroad.'
    },
    {
      category: 'grammar',
      prompt: '___ question (этот вопрос) is very important.',
      options: ['This', 'These', 'Those', 'All'],
      correct: 'This',
      explanation: '«question» стоит в единственном числе рядом — используем «This».',
      speech: 'This question is very important.'
    },

    // 5) all / everything / at all
    {
      category: 'grammar',
      prompt: 'I know ___.',
      options: ['everything', 'all', 'at all', 'every'],
      correct: 'everything',
      explanation: 'Когда слово «всё» стоит само по себе без существительного, используем «everything».',
      speech: 'I know everything.'
    },
    {
      category: 'grammar',
      prompt: 'He reads ___ the documents.',
      options: ['all', 'everything', 'at all', 'another'],
      correct: 'all',
      explanation: 'Перед «the + существительное» используется «all»: all the documents (все документы).',
      speech: 'He reads all the documents.'
    },
    {
      category: 'grammar',
      prompt: '___ people know it.',
      options: ['All', 'Everything', 'At all', 'Another'],
      correct: 'All',
      explanation: 'Перед существительным во множественном числе («все люди») ставится «All»: All people.',
      speech: 'All people know it.'
    },
    {
      category: 'grammar',
      prompt: "I don't understand it ___.",
      options: ['at all', 'everything', 'all', 'again'],
      correct: 'at all',
      explanation: 'В конце отрицательного предложения «совсем / вовсе» переводится выражением «at all».',
      speech: "I don't understand it at all."
    },

    // 6) Word Order
    {
      category: 'grammar',
      prompt: 'Выбери правильный порядок слов: «You ___»',
      options: [
        'speak English very well',
        'speak very well English',
        'very well speak English',
        'English speak very well'
      ],
      correct: 'speak English very well',
      explanation: 'Правильный порядок: глагол (speak) + дополнение (English) + наречие в конце (very well).',
      speech: 'You speak English very well.'
    },
    {
      category: 'grammar',
      prompt: 'Выбери правильный порядок слов: «He ___»',
      options: [
        'works very hard',
        'very hard works',
        'hard very works',
        'work very hard'
      ],
      correct: 'works very hard',
      explanation: 'После He нужен глагол с -s (works), а наречие «very hard» ставится после глагола.',
      speech: 'He works very hard.'
    },
    {
      category: 'grammar',
      prompt: 'Выбери правильный порядок слов: «Its profit ___»',
      options: [
        'seems big',
        'big seems',
        'seem big',
        'is seem big'
      ],
      correct: 'seems big',
      explanation: 'Подлежащее «Its profit» (it) + глагол с -s «seems» + прилагательное «big»: Its profit seems big.',
      speech: 'Its profit seems big.'
    }
  ];

  // =========================================================================
  // 2. AUDIO ENGINE (Web Audio API) & SPEECH ENGINE (Web Speech API)
  // =========================================================================

  class SoundFX {
    constructor() {
      this.ctx = null;
      this.enabled = true;
    }

    ensureContext() {
      if (!this.enabled) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    tone(freq, duration, type = 'sine', volume = 0.16, delay = 0, endFreq = null) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (endFreq !== null) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    noiseBurst(duration, volume = 0.14, filterFreq = 1200, delay = 0) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const sampleRate = ctx.sampleRate;
      const length = Math.floor(sampleRate * duration);
      const buffer = ctx.createBuffer(1, length, sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / length);
      }
      const src = ctx.createBufferSource();
      src.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = filterFreq;
      filter.Q.value = 1.1;

      const gain = ctx.createGain();
      const now = ctx.currentTime + delay;
      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start(now);
    }

    playSelect() {
      this.tone(540, 0.065, 'triangle', 0.12, 0, 720);
    }

    playSwap() {
      this.tone(360, 0.09, 'sine', 0.11, 0, 520);
    }

    playInvalid() {
      this.tone(210, 0.09, 'triangle', 0.12, 0, 160);
      this.tone(170, 0.11, 'triangle', 0.11, 0.08, 130);
    }

    playCorrect() {
      this.tone(523.25, 0.14, 'triangle', 0.15, 0.00); // C5
      this.tone(659.25, 0.14, 'triangle', 0.15, 0.07); // E5
      this.tone(783.99, 0.18, 'triangle', 0.16, 0.14); // G5
      this.tone(1046.5, 0.26, 'sine', 0.17, 0.21);     // C6
    }

    playExplode() {
      this.noiseBurst(0.24, 0.2, 900, 0);
      this.tone(180, 0.18, 'sawtooth', 0.12, 0, 55);
      this.tone(880, 0.12, 'sine', 0.09, 0.05, 1320);
      this.tone(1174, 0.14, 'sine', 0.08, 0.11, 1568);
    }

    playWrong() {
      this.tone(220, 0.18, 'sawtooth', 0.12, 0, 175);
      this.tone(165, 0.26, 'sawtooth', 0.13, 0.14, 115);
    }

    playSnakeBoost() {
      this.noiseBurst(0.32, 0.14, 2800, 0);
      this.tone(150, 0.22, 'sawtooth', 0.09, 0.02, 240);
    }

    playWin() {
      const notes = [
        [523.25, 0.14, 0.00],
        [659.25, 0.14, 0.11],
        [783.99, 0.14, 0.22],
        [1046.5, 0.36, 0.34],
        [783.99, 0.14, 0.54],
        [1046.5, 0.50, 0.66]
      ];
      for (const [f, dur, d] of notes) {
        this.tone(f, dur, 'triangle', 0.17, d);
        this.tone(f * 0.5, dur, 'sine', 0.08, d);
      }
    }

    playLose() {
      const notes = [
        [392.0, 0.22, 0.00],
        [369.99, 0.22, 0.20],
        [349.23, 0.24, 0.40],
        [293.66, 0.45, 0.62]
      ];
      for (const [f, dur, d] of notes) {
        this.tone(f, dur, 'sawtooth', 0.11, d, f * 0.94);
      }
    }
  }

  class SpeechManager {
    constructor() {
      this.enabled = true;
      this.voice = null;
      this.supported = typeof window !== 'undefined' && 'speechSynthesis' in window;
      if (this.supported) {
        this.loadVoices();
        if (typeof window.speechSynthesis.onvoiceschanged !== 'undefined') {
          window.speechSynthesis.onvoiceschanged = () => this.loadVoices();
        }
      }
    }

    loadVoices() {
      if (!this.supported) return;
      const voices = window.speechSynthesis.getVoices();
      if (!voices || !voices.length) return;
      this.voice =
        voices.find(v => /^en[-_]US$/i.test(v.lang) && /Google|Samantha|Microsoft|Zira|David|Aria/i.test(v.name)) ||
        voices.find(v => /^en[-_]US$/i.test(v.lang)) ||
        voices.find(v => /^en[-_]GB$/i.test(v.lang)) ||
        voices.find(v => /^en/i.test(v.lang)) ||
        null;
    }

    speak(text) {
      if (!this.enabled || !this.supported || !text) return;
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = this.voice ? this.voice.lang : 'en-US';
        if (this.voice) utter.voice = this.voice;
        utter.rate = 0.94;
        utter.pitch = 1.02;
        window.speechSynthesis.speak(utter);
      } catch (_err) {
        // Ignore speech synthesis errors in restricted environments
      }
    }
  }

  // =========================================================================
  // 3. CONSTANTS & CANVAS GEOMETRY
  // =========================================================================

  const COLS = 7;
  const ROWS = 12;
  const TILE_ROW_START = 2; // Row 3 (1-based)
  const TILE_ROW_END = 10;  // Row 11 (1-based)
  const EXIT_ROW = 11;      // Row 12 (1-based)
  const EXIT_COL = 3;

  const CELL = 64;
  const WALL_W = 46;
  const TOP_PAD = 18;
  const BOT_PAD = 18;
  const LOGICAL_W = WALL_W * 2 + COLS * CELL; // 540
  const LOGICAL_H = TOP_PAD + ROWS * CELL + BOT_PAD; // 804

  const TILE_TYPES = [
    { name: 'sword',  top: '#60a5fa', mid: '#2563eb', bot: '#1e3a8a', rim: '#93c5fd', particle: '#60a5fa' },
    { name: 'shield', top: '#4ade80', mid: '#16a34a', bot: '#14532d', rim: '#86efac', particle: '#4ade80' },
    { name: 'crown',  top: '#fef08a', mid: '#f59e0b', bot: '#92400e', rim: '#fde047', particle: '#facc15' },
    { name: 'ruby',   top: '#fb7185', mid: '#e11d48', bot: '#881337', rim: '#fda4af', particle: '#fb7185' },
    { name: 'potion', top: '#c084fc', mid: '#9333ea', bot: '#4c1d95', rim: '#e9d5ff', particle: '#c084fc' }
  ];

  const TORCH_ROWS = [1, 4, 7, 10];

  function cellCenterX(c) {
    return WALL_W + c * CELL + CELL / 2;
  }

  function cellCenterY(r) {
    return TOP_PAD + r * CELL + CELL / 2;
  }

  function cellLeft(c) {
    return WALL_W + c * CELL;
  }

  function cellTop(r) {
    return TOP_PAD + r * CELL;
  }

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  // =========================================================================
  // 4. DOM REFERENCES
  // =========================================================================

  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');

  const hudLevelText = document.getElementById('hud-level-text');
  const hudScoreText = document.getElementById('hud-score-text');
  const hudDistanceText = document.getElementById('hud-distance-text');
  const hudSnakeBar = document.getElementById('hud-snake-bar');
  const btnSound = document.getElementById('btn-sound');
  const btnCheatsheet = document.getElementById('btn-cheatsheet');

  const toastBanner = document.getElementById('toast-banner');
  const startOverlay = document.getElementById('start-overlay');
  const btnStart = document.getElementById('btn-start');
  const btnStartCheatsheet = document.getElementById('btn-start-cheatsheet');

  const questionModal = document.getElementById('question-modal');
  const qCategory = document.getElementById('q-category');
  const qStreak = document.getElementById('q-streak');
  const qPrompt = document.getElementById('q-prompt');
  const qOptions = document.getElementById('q-options');
  const qFeedback = document.getElementById('q-feedback');
  const qFeedbackTitle = document.getElementById('q-feedback-title');
  const qExplanation = document.getElementById('q-explanation');
  const btnQSpeak = document.getElementById('btn-q-speak');
  const btnQContinue = document.getElementById('btn-q-continue');

  const cheatsheetModal = document.getElementById('cheatsheet-modal');
  const btnCsClose = document.getElementById('btn-cs-close');
  const btnCsBack = document.getElementById('btn-cs-back');
  const csTabs = document.querySelectorAll('.cs-tab');
  const csBodyVocab = document.getElementById('cs-body-vocab');
  const csBodyGrammar = document.getElementById('cs-body-grammar');
  const csVocabList = document.getElementById('cs-vocab-list');
  const csGrammarList = document.getElementById('cs-grammar-list');

  const resultModal = document.getElementById('result-modal');
  const resIcon = document.getElementById('res-icon');
  const resTitle = document.getElementById('res-title');
  const resSubtitle = document.getElementById('res-subtitle');
  const resScore = document.getElementById('res-score');
  const resCorrect = document.getElementById('res-correct');
  const resAccuracy = document.getElementById('res-accuracy');
  const btnResPrimary = document.getElementById('btn-res-primary');
  const btnResCheatsheet = document.getElementById('btn-res-cheatsheet');

  // =========================================================================
  // 5. GAME STATE & CORE ENGINE
  // =========================================================================

  const sfx = new SoundFX();
  const speech = new SpeechManager();

  const game = {
    // 'ready' | 'playing' | 'animating_swap' | 'question' | 'cheatsheet' | 'win' | 'lose'
    state: 'ready',
    stateBeforeCheat: 'ready',
    level: 1,
    score: 0,
    streak: 0,
    totalAnswered: 0,
    correctAnswered: 0,
    time: 0,
    activePlayTime: 0,
    idleHintTimer: 0,
    hintPair: null,

    grid: [],
    selected: null,       // { r, c }
    dragStart: null,      // { r, c, x, y, pointerId }
    swapAnim: null,       // { a, b, t, duration, reverse, onComplete }
    pendingMatch: null,   // { a, b, matched: [{r,c}], question }

    king: {
      r: 0,
      c: EXIT_COL,
      x: cellCenterX(EXIT_COL),
      y: cellCenterY(0),
      path: [],
      speed: 190,
      runPhase: 0,
      moving: false,
      facing: 0 // -1 left, 1 right, 0 center
    },

    // Exact polyline path King has walked (starts above ceiling for smooth snake entrance)
    trail: [],

    snake: {
      active: false,
      dist: 0,
      baseSpeed: 22,
      extraSpeed: 0,
      boostTimer: 0,
      segments: 18,
      segSpacing: 16
    },

    particles: [],
    popups: [],
    screenShake: 0,
    questionDeck: [],
    currentQuestion: null,
    questionAnswered: false,
    toastTimer: null
  };

  // =========================================================================
  // 6. TOAST & HUD HELPERS
  // =========================================================================

  function showToast(text, variant = '', duration = 2200) {
    toastBanner.textContent = text;
    toastBanner.className = 'toast-banner' + (variant ? ' ' + variant : '');
    if (game.toastTimer) clearTimeout(game.toastTimer);
    game.toastTimer = setTimeout(() => {
      toastBanner.classList.add('hidden');
    }, duration);
  }

  function updateHUD() {
    hudLevelText.textContent = `Уровень ${game.level}`;
    hudScoreText.textContent = String(game.score);

    const totalLen = getTrailLength();
    if (!game.snake.active) {
      hudDistanceText.textContent = 'Старт...';
      hudSnakeBar.style.width = '100%';
      hudSnakeBar.className = 'snake-bar-fill';
      return;
    }

    const remainPx = Math.max(0, totalLen - game.snake.dist);
    const remainCells = remainPx / CELL;
    hudDistanceText.textContent = `${remainCells.toFixed(1)} м`;

    // Normalize danger bar: >= 5 cells is full green, <= 1.5 cells is flashing red
    const pct = Math.max(4, Math.min(100, (remainCells / 5.5) * 100));
    hudSnakeBar.style.width = `${pct}%`;
    if (remainCells <= 1.7) {
      hudSnakeBar.className = 'snake-bar-fill danger';
    } else if (remainCells <= 3.2) {
      hudSnakeBar.className = 'snake-bar-fill warn';
    } else {
      hudSnakeBar.className = 'snake-bar-fill';
    }
  }

  // =========================================================================
  // 7. BOARD GENERATION, MATCH-3 DETECTION & AUTO-SHUFFLE
  // =========================================================================

  function createEmptyGrid() {
    const g = [];
    for (let r = 0; r < ROWS; r++) {
      g.push(new Array(COLS).fill(null));
    }
    return g;
  }

  function generateBoard() {
    let attempts = 0;
    while (attempts < 40) {
      attempts++;
      const g = createEmptyGrid();
      for (let r = TILE_ROW_START; r <= TILE_ROW_END; r++) {
        for (let c = 0; c < COLS; c++) {
          const forbidden = new Set();
          if (c >= 2 && g[r][c - 1] !== null && g[r][c - 1] === g[r][c - 2]) {
            forbidden.add(g[r][c - 1]);
          }
          if (r >= TILE_ROW_START + 2 && g[r - 1][c] !== null && g[r - 1][c] === g[r - 2][c]) {
            forbidden.add(g[r - 1][c]);
          }
          const choices = [];
          for (let t = 0; t < TILE_TYPES.length; t++) {
            if (!forbidden.has(t)) choices.push(t);
          }
          g[r][c] = choices[Math.floor(Math.random() * choices.length)];
        }
      }

      const moves = findAllValidMoves(g);
      const hasTopMove = moves.some(m => m.a.r <= TILE_ROW_START + 1 || m.b.r <= TILE_ROW_START + 1);
      if (moves.length >= 6 && hasTopMove) {
        game.grid = g;
        return;
      }
    }
    // Fallback (practically unreachable)
    game.grid = createEmptyGrid();
    for (let r = TILE_ROW_START; r <= TILE_ROW_END; r++) {
      for (let c = 0; c < COLS; c++) {
        game.grid[r][c] = (r * 2 + c) % TILE_TYPES.length;
      }
    }
  }

  function findMatchesOnGrid(g) {
    const matched = new Set();

    // Horizontal runs
    for (let r = TILE_ROW_START; r <= TILE_ROW_END; r++) {
      let c = 0;
      while (c < COLS) {
        const val = g[r][c];
        if (val === null) {
          c++;
          continue;
        }
        let end = c + 1;
        while (end < COLS && g[r][end] === val) end++;
        if (end - c >= 3) {
          for (let k = c; k < end; k++) matched.add(`${r},${k}`);
        }
        c = end;
      }
    }

    // Vertical runs
    for (let c = 0; c < COLS; c++) {
      let r = TILE_ROW_START;
      while (r <= TILE_ROW_END) {
        const val = g[r][c];
        if (val === null) {
          r++;
          continue;
        }
        let end = r + 1;
        while (end <= TILE_ROW_END && g[end][c] === val) end++;
        if (end - r >= 3) {
          for (let k = r; k < end; k++) matched.add(`${k},${c}`);
        }
        r = end;
      }
    }

    return Array.from(matched).map(key => {
      const [r, c] = key.split(',').map(Number);
      return { r, c };
    });
  }

  function findAllValidMoves(g) {
    const moves = [];
    const dirs = [[0, 1], [1, 0]];
    for (let r = TILE_ROW_START; r <= TILE_ROW_END; r++) {
      for (let c = 0; c < COLS; c++) {
        if (g[r][c] === null) continue;
        for (const [dr, dc] of dirs) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr > TILE_ROW_END || nc >= COLS || g[nr][nc] === null) continue;
          if (g[r][c] === g[nr][nc]) continue;

          // Temporarily swap
          const tmp = g[r][c];
          g[r][c] = g[nr][nc];
          g[nr][nc] = tmp;

          const m = findMatchesOnGrid(g);
          if (m.length >= 3) {
            moves.push({ a: { r, c }, b: { r: nr, c: nc }, matchCount: m.length });
          }

          // Revert
          g[nr][nc] = g[r][c];
          g[r][c] = tmp;
        }
      }
    }
    return moves;
  }

  function ensureMovesAvailable() {
    // If King can already reach Exit, no need to shuffle
    if (canKingReachExit()) return;

    const moves = findAllValidMoves(game.grid);
    if (moves.length > 0) return;

    // Collect occupied positions and their colors
    const positions = [];
    const values = [];
    for (let r = TILE_ROW_START; r <= TILE_ROW_END; r++) {
      for (let c = 0; c < COLS; c++) {
        if (game.grid[r][c] !== null) {
          positions.push({ r, c });
          values.push(game.grid[r][c]);
        }
      }
    }
    if (positions.length < 3) return;

    // Try shuffling remaining colors in place (leaving empty tunnel cells untouched!)
    let shuffledOk = false;
    for (let attempt = 0; attempt < 30; attempt++) {
      const perm = shuffleArray(values);
      for (let i = 0; i < positions.length; i++) {
        game.grid[positions[i].r][positions[i].c] = perm[i];
      }
      if (findMatchesOnGrid(game.grid).length === 0 && findAllValidMoves(game.grid).length > 0) {
        shuffledOk = true;
        break;
      }
    }

    // If remaining color distribution can't form any 3-of-a-kind at all, repaint 3 adjacent occupied tiles to match
    if (!shuffledOk) {
      for (let r = TILE_ROW_START; r <= TILE_ROW_END && !shuffledOk; r++) {
        for (let c = 0; c < COLS - 2 && !shuffledOk; c++) {
          if (game.grid[r][c] !== null && game.grid[r][c + 1] !== null && game.grid[r][c + 2] !== null) {
            // Try creating a 1-swap setup near here
            const color = game.grid[r][c];
            game.grid[r][c + 1] = color;
            if (r + 1 <= TILE_ROW_END && game.grid[r + 1][c + 2] !== null) {
              game.grid[r + 1][c + 2] = color;
              if (game.grid[r][c + 2] === color) {
                game.grid[r][c + 2] = (color + 1) % TILE_TYPES.length;
              }
              shuffledOk = true;
            }
          }
        }
      }
    }

    if (shuffledOk) {
      showToast('🔄 Нет ходов — плитки перемешаны!', '', 2400);
    }
  }

  // =========================================================================
  // 8. KING BFS PATHFINDING (DOWN, SIDEWAYS & DIAGONALLY DOWN)
  // =========================================================================

  function isWalkable(r, c) {
    return r >= 0 && r < ROWS && c >= 0 && c < COLS && game.grid[r][c] === null;
  }

  function computeKingBFS(startR, startC) {
    const visited = Array.from({ length: ROWS }, () => new Array(COLS).fill(false));
    const parent = Array.from({ length: ROWS }, () => new Array(COLS).fill(null));
    const dist = Array.from({ length: ROWS }, () => new Array(COLS).fill(Infinity));

    const queue = [{ r: startR, c: startC }];
    visited[startR][startC] = true;
    dist[startR][startC] = 0;

    // Order prioritizes moving downward, diagonally downward, then sideways
    const dirs = [
      [1, 0],   // down
      [1, -1],  // diag down-left
      [1, 1],   // diag down-right
      [0, -1],  // left
      [0, 1]    // right
    ];

    let best = { r: startR, c: startC, d: 0 };
    let exitFound = false;

    while (queue.length > 0) {
      const cur = queue.shift();
      const curD = dist[cur.r][cur.c];

      if (cur.r === EXIT_ROW && cur.c === EXIT_COL) {
        best = { r: cur.r, c: cur.c, d: curD };
        exitFound = true;
        break;
      }

      if (
        cur.r > best.r ||
        (cur.r === best.r && cur.r > startR && (
          curD < best.d ||
          (curD === best.d && Math.abs(cur.c - EXIT_COL) < Math.abs(best.c - EXIT_COL))
        ))
      ) {
        best = { r: cur.r, c: cur.c, d: curD };
      }

      for (const [dr, dc] of dirs) {
        const nr = cur.r + dr;
        const nc = cur.c + dc;
        if (!isWalkable(nr, nc) || visited[nr][nc]) continue;
        visited[nr][nc] = true;
        dist[nr][nc] = curD + 1;
        parent[nr][nc] = cur;
        queue.push({ r: nr, c: nc });
      }
    }

    // Reconstruct path from start to best (excluding start)
    const path = [];
    if (exitFound || best.r > startR) {
      let node = { r: best.r, c: best.c };
      while (node && !(node.r === startR && node.c === startC)) {
        path.push({ r: node.r, c: node.c });
        node = parent[node.r][node.c];
      }
      path.reverse();
    }

    return { path, exitFound, target: best };
  }

  function canKingReachExit() {
    const res = computeKingBFS(game.king.r, game.king.c);
    return res.exitFound;
  }

  function updateKingPath() {
    // Use King's current nearest walkable cell as BFS origin
    const originR = Math.max(0, Math.min(ROWS - 1, Math.round((game.king.y - TOP_PAD - CELL / 2) / CELL)));
    const originC = Math.max(0, Math.min(COLS - 1, Math.round((game.king.x - WALL_W - CELL / 2) / CELL)));
    const startR = isWalkable(originR, originC) ? originR : game.king.r;
    const startC = isWalkable(originR, originC) ? originC : game.king.c;

    const { path } = computeKingBFS(startR, startC);
    if (path.length > 0) {
      game.king.path = path;
    }
  }

  // =========================================================================
  // 9. TRAIL & SNAKE TRACKING
  // =========================================================================

  function initTrail() {
    const startX = cellCenterX(EXIT_COL);
    const startY = cellCenterY(0);
    game.trail = [
      { x: startX, y: TOP_PAD - 210 },
      { x: startX, y: startY }
    ];
  }

  function appendTrailPoint(x, y) {
    const last = game.trail[game.trail.length - 1];
    const dx = x - last.x;
    const dy = y - last.y;
    if (dx * dx + dy * dy >= 9) { // >= 3px spacing
      game.trail.push({ x, y });
    }
  }

  function getTrailLength() {
    let total = 0;
    for (let i = 1; i < game.trail.length; i++) {
      total += Math.hypot(game.trail[i].x - game.trail[i - 1].x, game.trail[i].y - game.trail[i - 1].y);
    }
    return total;
  }

  function sampleTrail(dist) {
    if (game.trail.length < 2) {
      return { x: cellCenterX(EXIT_COL), y: TOP_PAD - 100, angle: Math.PI / 2 };
    }

    // If distance is negative, extrapolate straight upward from the top entrance
    if (dist <= 0) {
      return {
        x: game.trail[0].x,
        y: game.trail[0].y + dist,
        angle: Math.PI / 2
      };
    }

    let accum = 0;
    for (let i = 1; i < game.trail.length; i++) {
      const p0 = game.trail[i - 1];
      const p1 = game.trail[i];
      const segLen = Math.hypot(p1.x - p0.x, p1.y - p0.y);
      if (accum + segLen >= dist && segLen > 0.0001) {
        const t = (dist - accum) / segLen;
        return {
          x: p0.x + (p1.x - p0.x) * t,
          y: p0.y + (p1.y - p0.y) * t,
          angle: Math.atan2(p1.y - p0.y, p1.x - p0.x)
        };
      }
      accum += segLen;
    }

    const prev = game.trail[game.trail.length - 2];
    const last = game.trail[game.trail.length - 1];
    return {
      x: last.x,
      y: last.y,
      angle: Math.atan2(last.y - prev.y, last.x - prev.x)
    };
  }

  function activateSnakeIfNeeded() {
    if (!game.snake.active) {
      game.snake.active = true;
      // Place snake head right at the top cavern arch so it visibly slithers in
      game.snake.dist = 165;
      showToast('🐍 Змея начала погоню!', 'danger-toast', 1800);
      sfx.playSnakeBoost();
    }
  }

  // =========================================================================
  // 10. LEVEL SETUP & FLOW
  // =========================================================================

  function setupLevel(levelNum, resetScore = false) {
    game.level = levelNum;
    if (resetScore) {
      game.score = 0;
    }
    game.streak = 0;
    game.totalAnswered = 0;
    game.correctAnswered = 0;
    game.activePlayTime = 0;
    game.idleHintTimer = 0;
    game.hintPair = null;
    game.selected = null;
    game.dragStart = null;
    game.swapAnim = null;
    game.pendingMatch = null;
    game.particles = [];
    game.popups = [];
    game.screenShake = 0;

    generateBoard();

    // Place King at Row 1 (index 0), center column
    game.king.r = 0;
    game.king.c = EXIT_COL;
    game.king.x = cellCenterX(EXIT_COL);
    game.king.y = cellCenterY(0);
    game.king.path = [];
    game.king.runPhase = 0;
    game.king.moving = false;
    game.king.facing = 0;

    initTrail();

    // Configure Snake speed scaling per level
    game.snake.active = false;
    game.snake.dist = 0;
    game.snake.baseSpeed = 18 + (levelNum - 1) * 4.5;
    game.snake.extraSpeed = 0;
    game.snake.boostTimer = 0;

    // Immediately compute King's path into row 2 (index 1) once gameplay starts
    updateKingPath();
    updateHUD();
  }

  function startGameFromOverlay() {
    sfx.ensureContext();
    startOverlay.classList.add('hidden');
    game.state = 'playing';
    updateKingPath();
    updateHUD();
  }

  function triggerVictory() {
    game.state = 'win';
    const levelBonus = 250 + game.level * 100;
    game.score += levelBonus;
    updateHUD();
    sfx.playWin();

    // Confetti burst at exit
    for (let i = 0; i < 55; i++) {
      const colors = ['#facc15', '#4ade80', '#60a5fa', '#fb7185', '#c084fc'];
      spawnParticle(
        cellCenterX(EXIT_COL),
        cellCenterY(EXIT_ROW),
        colors[i % colors.length],
        1.5
      );
    }

    const acc = game.totalAnswered > 0
      ? Math.round((game.correctAnswered / game.totalAnswered) * 100)
      : 100;

    resIcon.textContent = '🏆';
    resTitle.textContent = `Уровень ${game.level} пройден!`;
    resTitle.className = 'res-title win';
    resSubtitle.textContent = `Король спасён! Бонус за уровень: +${levelBonus} очков.`;
    resScore.textContent = String(game.score);
    resCorrect.textContent = `${game.correctAnswered} / ${game.totalAnswered}`;
    resAccuracy.textContent = `${acc}%`;
    btnResPrimary.textContent = `Следующий уровень (${game.level + 1}) ➡`;
    btnResPrimary.className = 'btn-primary btn-gold';
    resultModal.classList.remove('hidden');
  }

  function triggerDefeat() {
    game.state = 'lose';
    game.screenShake = 0.4;
    updateHUD();
    sfx.playLose();

    const acc = game.totalAnswered > 0
      ? Math.round((game.correctAnswered / game.totalAnswered) * 100)
      : 0;

    resIcon.textContent = '🐍';
    resTitle.textContent = 'Змея догнала Короля!';
    resTitle.className = 'res-title lose';
    resSubtitle.textContent = 'Не сдавайся! Повтори шпаргалку и попробуй снова.';
    resScore.textContent = String(game.score);
    resCorrect.textContent = `${game.correctAnswered} / ${game.totalAnswered}`;
    resAccuracy.textContent = `${acc}%`;
    btnResPrimary.textContent = '🔄 Попробовать снова';
    btnResPrimary.className = 'btn-primary btn-red';
    resultModal.classList.remove('hidden');
  }

  // =========================================================================
  // 11. QUESTION DECK & MODAL LOGIC
  // =========================================================================

  function nextQuestion() {
    if (game.questionDeck.length === 0) {
      game.questionDeck = shuffleArray(QUESTIONS);
    }
    return game.questionDeck.pop();
  }

  function formatPromptHTML(text) {
    const escaped = text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
    return escaped.replace(/___/g, '<span class="blank-gap">___</span>');
  }

  function openQuestionModal(pendingMatch) {
    game.state = 'question';
    game.pendingMatch = pendingMatch;
    const q = nextQuestion();
    game.currentQuestion = q;
    game.questionAnswered = false;

    qCategory.textContent = q.category === 'vocab' ? '📚 Словарь (Урок № 13)' : '🧩 Грамматика (Урок № 13)';
    qCategory.className = 'q-badge' + (q.category === 'grammar' ? ' grammar' : '');

    if (game.streak >= 2) {
      qStreak.textContent = `🔥 Серия ×${game.streak}`;
      qStreak.classList.remove('hidden');
    } else {
      qStreak.classList.add('hidden');
    }

    qPrompt.innerHTML = formatPromptHTML(q.prompt);
    qFeedback.classList.add('hidden');
    qFeedback.classList.remove('is-correct');

    // Shuffle 4 options
    const opts = shuffleArray(q.options);
    const letters = ['A', 'B', 'C', 'D'];
    qOptions.innerHTML = '';

    opts.forEach((optText, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'q-opt-btn';
      btn.dataset.value = optText;
      btn.innerHTML = `<span class="q-opt-letter">${letters[idx]}</span><span class="q-opt-text"></span>`;
      btn.querySelector('.q-opt-text').textContent = optText;
      btn.addEventListener('click', () => handleAnswerChoice(optText, btn));
      qOptions.appendChild(btn);
    });

    questionModal.classList.remove('hidden');
  }

  function handleAnswerChoice(chosen, clickedBtn) {
    if (game.questionAnswered || !game.currentQuestion) return;
    game.questionAnswered = true;
    game.totalAnswered++;

    const q = game.currentQuestion;
    const isCorrect = chosen === q.correct;

    // Disable all option buttons & highlight states
    const buttons = qOptions.querySelectorAll('.q-opt-btn');
    buttons.forEach(b => {
      b.disabled = true;
      if (b.dataset.value === q.correct) {
        b.classList.add('correct');
      }
    });

    if (isCorrect) {
      game.correctAnswered++;
      game.streak++;
      sfx.playCorrect();
      speech.speak(q.speech);

      qFeedbackTitle.textContent = `✅ Верно! «${q.speech}»`;
      qExplanation.textContent = q.explanation;
      qFeedback.classList.add('is-correct');
      qFeedback.classList.remove('hidden');
      btnQContinue.classList.add('hidden');

      // Short celebratory beat then close modal and explode tiles!
      setTimeout(() => {
        if (game.state === 'question') {
          resolveCorrectMatch();
        }
      }, 520);
    } else {
      game.streak = 0;
      clickedBtn.classList.add('wrong');
      sfx.playWrong();

      qFeedbackTitle.textContent = `❌ Неверно! Правильно: ${q.correct}`;
      qExplanation.textContent = q.explanation;
      qFeedback.classList.remove('is-correct');
      qFeedback.classList.remove('hidden');
      btnQContinue.classList.remove('hidden');
      btnQContinue.focus();
    }
  }

  function resolveCorrectMatch() {
    questionModal.classList.add('hidden');
    const pm = game.pendingMatch;
    const q = game.currentQuestion;
    game.pendingMatch = null;
    game.currentQuestion = null;

    if (!pm) {
      game.state = 'playing';
      return;
    }

    // Explode matched tiles (leave empty — NO gravity!)
    let sumX = 0;
    let sumY = 0;
    for (const { r, c } of pm.matched) {
      const tileType = game.grid[r][c];
      const color = tileType !== null ? TILE_TYPES[tileType].particle : '#facc15';
      const cx = cellCenterX(c);
      const cy = cellCenterY(r);
      sumX += cx;
      sumY += cy;
      for (let i = 0; i < 14; i++) {
        spawnParticle(cx, cy, color, 1.0);
      }
      game.grid[r][c] = null;
    }

    const basePts = pm.matched.length * 40;
    const comboBonus = pm.matched.length > 3 ? (pm.matched.length - 3) * 35 : 0;
    const streakBonus = game.streak >= 2 ? (game.streak - 1) * 15 : 0;
    const gained = basePts + comboBonus + streakBonus;
    game.score += gained;

    const avgX = sumX / pm.matched.length;
    const avgY = sumY / pm.matched.length;
    spawnPopup(avgX, avgY, `+${gained}`, '#fde047');

    game.screenShake = 0.22;
    sfx.playExplode();
    if (q && q.speech) {
      showToast(`🔊 ${q.speech}`, 'success-toast', 2100);
    }

    game.state = 'playing';
    game.idleHintTimer = 0;
    game.hintPair = null;

    // First successful move immediately starts snake if not active yet
    activateSnakeIfNeeded();

    // Immediately recompute King BFS path!
    updateKingPath();
    ensureMovesAvailable();
    updateHUD();
  }

  function resolveWrongMatch() {
    questionModal.classList.add('hidden');
    const pm = game.pendingMatch;
    game.pendingMatch = null;
    game.currentQuestion = null;

    // Boost snake speed
    game.snake.extraSpeed = Math.min(28, game.snake.extraSpeed + 4.5);
    game.snake.boostTimer = 2.4;
    sfx.playSnakeBoost();
    showToast('🐍 Ошибка! Змея ускорилась!', 'danger-toast', 2200);

    if (!pm) {
      game.state = 'playing';
      activateSnakeIfNeeded();
      return;
    }

    // Animate tiles swapping back to their original positions
    game.state = 'animating_swap';
    game.swapAnim = {
      a: pm.a,
      b: pm.b,
      t: 0,
      duration: 0.22,
      reverse: true,
      onComplete: () => {
        const tmp = game.grid[pm.a.r][pm.a.c];
        game.grid[pm.a.r][pm.a.c] = game.grid[pm.b.r][pm.b.c];
        game.grid[pm.b.r][pm.b.c] = tmp;
        game.swapAnim = null;
        game.state = 'playing';
        activateSnakeIfNeeded();
      }
    };
  }

  // =========================================================================
  // 12. INPUT HANDLING (CLICK / TAP / SWIPE)
  // =========================================================================

  function canvasPointFromEvent(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) * (LOGICAL_W / rect.width),
      y: (e.clientY - rect.top) * (LOGICAL_H / rect.height)
    };
  }

  function gridCellFromPoint(pt) {
    const c = Math.floor((pt.x - WALL_W) / CELL);
    const r = Math.floor((pt.y - TOP_PAD) / CELL);
    if (r >= TILE_ROW_START && r <= TILE_ROW_END && c >= 0 && c < COLS && game.grid[r][c] !== null) {
      return { r, c };
    }
    return null;
  }

  function attemptSwap(a, b) {
    if (game.state !== 'playing') return;
    if (
      a.r < TILE_ROW_START || a.r > TILE_ROW_END ||
      b.r < TILE_ROW_START || b.r > TILE_ROW_END ||
      a.c < 0 || a.c >= COLS || b.c < 0 || b.c >= COLS
    ) return;
    if (game.grid[a.r][a.c] === null || game.grid[b.r][b.c] === null) return;
    if (Math.abs(a.r - b.r) + Math.abs(a.c - b.c) !== 1) return;

    game.selected = null;
    game.idleHintTimer = 0;
    game.hintPair = null;
    game.state = 'animating_swap';
    sfx.playSwap();

    game.swapAnim = {
      a,
      b,
      t: 0,
      duration: 0.16,
      reverse: false,
      onComplete: () => {
        // Commit temporary swap on grid
        const tmp = game.grid[a.r][a.c];
        game.grid[a.r][a.c] = game.grid[b.r][b.c];
        game.grid[b.r][b.c] = tmp;

        const matched = findMatchesOnGrid(game.grid);
        if (matched.length >= 3) {
          game.swapAnim = null;
          openQuestionModal({ a, b, matched });
        } else {
          // Invalid move -> swap back smoothly
          sfx.playInvalid();
          game.swapAnim = {
            a,
            b,
            t: 0,
            duration: 0.16,
            reverse: true,
            onComplete: () => {
              const rev = game.grid[a.r][a.c];
              game.grid[a.r][a.c] = game.grid[b.r][b.c];
              game.grid[b.r][b.c] = rev;
              game.swapAnim = null;
              game.state = 'playing';
            }
          };
        }
      }
    };
  }

  canvas.addEventListener('pointerdown', e => {
    if (game.state !== 'playing') return;
    sfx.ensureContext();
    const pt = canvasPointFromEvent(e);
    const cell = gridCellFromPoint(pt);

    if (!cell) {
      game.selected = null;
      game.dragStart = null;
      return;
    }

    game.dragStart = { r: cell.r, c: cell.c, x: pt.x, y: pt.y, pointerId: e.pointerId };

    if (!game.selected) {
      game.selected = cell;
      sfx.playSelect();
    } else if (game.selected.r === cell.r && game.selected.c === cell.c) {
      game.selected = null;
    } else if (Math.abs(game.selected.r - cell.r) + Math.abs(game.selected.c - cell.c) === 1) {
      const first = game.selected;
      game.dragStart = null;
      attemptSwap(first, cell);
    } else {
      game.selected = cell;
      sfx.playSelect();
    }
  });

  canvas.addEventListener('pointermove', e => {
    if (game.state !== 'playing' || !game.dragStart) return;
    if (e.pointerId !== game.dragStart.pointerId) return;

    const pt = canvasPointFromEvent(e);
    const dx = pt.x - game.dragStart.x;
    const dy = pt.y - game.dragStart.y;
    const threshold = 20;

    if (Math.hypot(dx, dy) >= threshold) {
      const a = { r: game.dragStart.r, c: game.dragStart.c };
      let b;
      if (Math.abs(dx) > Math.abs(dy)) {
        b = { r: a.r, c: a.c + (dx > 0 ? 1 : -1) };
      } else {
        b = { r: a.r + (dy > 0 ? 1 : -1), c: a.c };
      }
      game.dragStart = null;
      if (
        b.r >= TILE_ROW_START && b.r <= TILE_ROW_END &&
        b.c >= 0 && b.c < COLS &&
        game.grid[b.r][b.c] !== null
      ) {
        attemptSwap(a, b);
      }
    }
  });

  window.addEventListener('pointerup', () => {
    game.dragStart = null;
  });

  // =========================================================================
  // 13. PARTICLES & FLOATING POPUPS
  // =========================================================================

  function spawnParticle(x, y, color, speedScale = 1) {
    const angle = Math.random() * Math.PI * 2;
    const speed = (65 + Math.random() * 190) * speedScale;
    game.particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 45,
      size: 4 + Math.random() * 6,
      color,
      life: 0.45 + Math.random() * 0.4,
      maxLife: 0.85,
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 12
    });
  }

  function spawnPopup(x, y, text, color = '#fde047') {
    game.popups.push({
      x,
      y,
      text,
      color,
      life: 1.0,
      maxLife: 1.0
    });
  }

  // =========================================================================
  // 14. UPDATE LOOP
  // =========================================================================

  function update(dt) {
    game.time += dt;

    if (game.screenShake > 0) {
      game.screenShake = Math.max(0, game.screenShake - dt);
    }

    // Update particles & popups even during modals/win for smooth polish
    for (let i = game.particles.length - 1; i >= 0; i--) {
      const p = game.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 380 * dt;
      p.rot += p.vrot * dt;
      p.life -= dt;
      if (p.life <= 0) game.particles.splice(i, 1);
    }

    for (let i = game.popups.length - 1; i >= 0; i--) {
      const pop = game.popups[i];
      pop.y -= 42 * dt;
      pop.life -= dt;
      if (pop.life <= 0) game.popups.splice(i, 1);
    }

    // Swap animation
    if (game.state === 'animating_swap' && game.swapAnim) {
      game.swapAnim.t += dt / game.swapAnim.duration;
      if (game.swapAnim.t >= 1) {
        game.swapAnim.t = 1;
        const cb = game.swapAnim.onComplete;
        if (cb) cb();
      }
      return;
    }

    if (game.state !== 'playing') return;

    game.activePlayTime += dt;

    // Idle hint after 6.5s without swapping
    game.idleHintTimer += dt;
    if (game.idleHintTimer >= 6.5 && !game.hintPair) {
      const moves = findAllValidMoves(game.grid);
      if (moves.length > 0) {
        // Prefer a move close to King's current row
        moves.sort((m1, m2) => Math.abs(m1.a.r - game.king.r) - Math.abs(m2.a.r - game.king.r));
        game.hintPair = moves[0];
      }
    }

    // Spawn Snake after 2.0 seconds of active play
    if (!game.snake.active && game.activePlayTime >= 2.0) {
      activateSnakeIfNeeded();
    }

    // Move King along BFS path
    if (game.king.path.length > 0) {
      const targetCell = game.king.path[0];
      const tx = cellCenterX(targetCell.c);
      const ty = cellCenterY(targetCell.r);
      const dx = tx - game.king.x;
      const dy = ty - game.king.y;
      const d = Math.hypot(dx, dy);
      const step = game.king.speed * dt;

      game.king.moving = true;
      game.king.runPhase += dt * 15;
      if (Math.abs(dx) > 1) game.king.facing = dx > 0 ? 1 : -1;

      if (d <= step) {
        game.king.x = tx;
        game.king.y = ty;
        game.king.r = targetCell.r;
        game.king.c = targetCell.c;
        game.king.path.shift();
        appendTrailPoint(game.king.x, game.king.y);

        if (game.king.r === EXIT_ROW && game.king.c === EXIT_COL) {
          triggerVictory();
          return;
        }
      } else {
        game.king.x += (dx / d) * step;
        game.king.y += (dy / d) * step;
        appendTrailPoint(game.king.x, game.king.y);
      }
    } else {
      game.king.moving = false;
      game.king.facing = 0;
    }

    // Advance Snake along King's exact trail
    if (game.snake.active) {
      if (game.snake.boostTimer > 0) {
        game.snake.boostTimer = Math.max(0, game.snake.boostTimer - dt);
      }
      const timeRamp = Math.min(24, game.activePlayTime * 0.28);
      const burst = game.snake.boostTimer > 0 ? 17 : 0;
      const speed = game.snake.baseSpeed + timeRamp + game.snake.extraSpeed + burst;

      game.snake.dist += speed * dt;

      const totalLen = getTrailLength();
      const remaining = totalLen - game.snake.dist;
      if (remaining <= 26) {
        triggerDefeat();
        return;
      }
    }

    updateHUD();
  }

  // =========================================================================
  // 15. RENDERING (CARTOONY 2D DUNGEON, TILES, KING, SNAKE, EXIT, VFX)
  // =========================================================================

  function roundRectPath(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.lineTo(x + w - r, y);
    c.quadraticCurveTo(x + w, y, x + w, y + r);
    c.lineTo(x + w, y + h - r);
    c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    c.lineTo(x + r, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - r);
    c.lineTo(x, y + r);
    c.quadraticCurveTo(x, y, x + r, y);
    c.closePath();
  }

  function drawDungeonBackground() {
    // Tunnel stone floor
    const floorGrad = ctx.createLinearGradient(0, 0, 0, LOGICAL_H);
    floorGrad.addColorStop(0, '#1e2138');
    floorGrad.addColorStop(0.5, '#252741');
    floorGrad.addColorStop(1, '#1c2437');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(WALL_W, 0, COLS * CELL, LOGICAL_H);

    // Subtle stone grid tiles on floor
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const x = cellLeft(c);
        const y = cellTop(r);
        ctx.fillStyle = (r + c) % 2 === 0 ? 'rgba(255,255,255,0.032)' : 'rgba(0,0,0,0.09)';
        ctx.fillRect(x + 1, y + 1, CELL - 2, CELL - 2);
        ctx.strokeStyle = 'rgba(0,0,0,0.22)';
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 0.5, y + 0.5, CELL - 1, CELL - 1);
      }
    }

    // Subtle recessed darker border around the Match-3 zone (rows 3-11)
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.14)';
    ctx.lineWidth = 2;
    ctx.strokeRect(
      WALL_W + 2,
      cellTop(TILE_ROW_START) + 1,
      COLS * CELL - 4,
      (TILE_ROW_END - TILE_ROW_START + 1) * CELL - 2
    );

    // Dark tunnel top entrance arch (where Snake enters)
    const archX = cellCenterX(EXIT_COL);
    const archGrad = ctx.createRadialGradient(archX, TOP_PAD + 4, 4, archX, TOP_PAD + 4, 42);
    archGrad.addColorStop(0, '#05060b');
    archGrad.addColorStop(0.65, '#0d0f1a');
    archGrad.addColorStop(1, 'rgba(13, 15, 26, 0)');
    ctx.fillStyle = archGrad;
    ctx.beginPath();
    ctx.arc(archX, TOP_PAD + 2, 42, 0, Math.PI);
    ctx.fill();

    // Left & Right Stone Brick Walls
    drawStoneWall(0, WALL_W, true);
    drawStoneWall(LOGICAL_W - WALL_W, WALL_W, false);

    // Top & Bottom stone ledges
    ctx.fillStyle = '#2d324d';
    ctx.fillRect(0, 0, LOGICAL_W, TOP_PAD);
    ctx.fillRect(0, LOGICAL_H - BOT_PAD, LOGICAL_W, BOT_PAD);
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(WALL_W, TOP_PAD - 3, COLS * CELL, 3);
    ctx.fillRect(WALL_W, LOGICAL_H - BOT_PAD, COLS * CELL, 3);

    // Dark cavern mouth cutout in top ledge above col 3
    ctx.fillStyle = '#070810';
    roundRectPath(ctx, archX - 30, 0, 60, TOP_PAD + 4, 10);
    ctx.fill();

    // Wall Torches with animated firelight
    for (const row of TORCH_ROWS) {
      const ty = cellCenterY(row);
      drawTorch(WALL_W - 8, ty, 1);
      drawTorch(LOGICAL_W - WALL_W + 8, ty, -1);
    }
  }

  function drawStoneWall(x, w, isLeft) {
    const grad = ctx.createLinearGradient(x, 0, x + w, 0);
    if (isLeft) {
      grad.addColorStop(0, '#2a2e45');
      grad.addColorStop(0.75, '#3d4261');
      grad.addColorStop(1, '#1e2133');
    } else {
      grad.addColorStop(0, '#1e2133');
      grad.addColorStop(0.25, '#3d4261');
      grad.addColorStop(1, '#2a2e45');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(x, 0, w, LOGICAL_H);

    // Brick courses
    const brickH = 26;
    ctx.strokeStyle = 'rgba(10, 12, 22, 0.55)';
    ctx.lineWidth = 2;
    for (let y = 0; y < LOGICAL_H; y += brickH) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + w, y);
      ctx.stroke();

      const offset = ((Math.floor(y / brickH) % 2) === 0) ? w * 0.55 : w * 0.3;
      ctx.beginPath();
      ctx.moveTo(x + offset, y);
      ctx.lineTo(x + offset, y + brickH);
      ctx.stroke();

      // Top highlight on bricks
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.fillRect(x + 2, y + 2, w - 4, 4);
    }

    // Inner bevel shadow
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.fillRect(isLeft ? x + w - 4 : x, 0, 4, LOGICAL_H);
  }

  function drawTorch(x, y, dir) {
    const flicker = Math.sin(game.time * 13 + y) * 2.2 + Math.cos(game.time * 23 + x) * 1.4;
    const fx = x + dir * 10;
    const fy = y - 10;

    // Warm radial ambient glow
    const glowR = 54 + flicker * 2;
    const glow = ctx.createRadialGradient(fx, fy, 4, fx, fy, glowR);
    glow.addColorStop(0, 'rgba(251, 191, 36, 0.32)');
    glow.addColorStop(0.45, 'rgba(249, 115, 22, 0.14)');
    glow.addColorStop(1, 'rgba(249, 115, 22, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(fx, fy, glowR, 0, Math.PI * 2);
    ctx.fill();

    // Wall iron bracket & wooden handle
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x - dir * 6, y + 6);
    ctx.lineTo(fx, y - 2);
    ctx.stroke();

    ctx.fillStyle = '#78350f';
    ctx.beginPath();
    ctx.arc(fx, y - 3, 5, 0, Math.PI * 2);
    ctx.fill();

    // Outer orange flame
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.moveTo(fx - 6, y - 5);
    ctx.quadraticCurveTo(fx - 7, fy - 7, fx + flicker * 0.4, fy - 14 - Math.abs(flicker) * 0.4);
    ctx.quadraticCurveTo(fx + 7, fy - 7, fx + 6, y - 5);
    ctx.closePath();
    ctx.fill();

    // Inner yellow flame
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.moveTo(fx - 3.2, y - 5);
    ctx.quadraticCurveTo(fx - 3, fy - 4, fx + flicker * 0.25, fy - 8);
    ctx.quadraticCurveTo(fx + 3, fy - 4, fx + 3.2, y - 5);
    ctx.closePath();
    ctx.fill();
  }

  function drawExitDoor() {
    const cx = cellCenterX(EXIT_COL);
    const cy = cellCenterY(EXIT_ROW);
    const pulse = 0.8 + Math.sin(game.time * 4) * 0.2;

    // Emerald golden sanctuary glow on row 12
    const glow = ctx.createRadialGradient(cx, cy, 8, cx, cy, 85);
    glow.addColorStop(0, `rgba(74, 222, 128, ${0.38 * pulse})`);
    glow.addColorStop(0.5, `rgba(250, 204, 21, ${0.18 * pulse})`);
    glow.addColorStop(1, 'rgba(74, 222, 128, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, 85, 0, Math.PI * 2);
    ctx.fill();

    // Subtle directional chevrons on row 12 pointing toward Exit Door
    ctx.fillStyle = `rgba(253, 224, 71, ${0.32 * pulse})`;
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('▶', cellCenterX(1), cy);
    ctx.fillText('▶', cellCenterX(2), cy);
    ctx.fillText('◀', cellCenterX(4), cy);
    ctx.fillText('◀', cellCenterX(5), cy);

    // Ornate arched wooden/gold Exit Door
    const dw = 50;
    const dh = 54;
    const dx = cx - dw / 2;
    const dy = cy - dh / 2 + 2;

    // Gold frame
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(cx, dy + 22, dw / 2 + 3, Math.PI, 0);
    ctx.lineTo(dx + dw + 3, dy + dh);
    ctx.lineTo(dx - 3, dy + dh);
    ctx.closePath();
    ctx.fill();

    // Glowing doorway interior
    const doorGrad = ctx.createLinearGradient(cx, dy, cx, dy + dh);
    doorGrad.addColorStop(0, '#86efac');
    doorGrad.addColorStop(0.55, '#16a34a');
    doorGrad.addColorStop(1, '#14532d');
    ctx.fillStyle = doorGrad;
    ctx.beginPath();
    ctx.arc(cx, dy + 22, dw / 2 - 2, Math.PI, 0);
    ctx.lineTo(dx + dw - 2, dy + dh - 2);
    ctx.lineTo(dx + 2, dy + dh - 2);
    ctx.closePath();
    ctx.fill();

    // Door iron bands & golden handle
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, dy + 2);
    ctx.lineTo(cx, dy + dh - 2);
    ctx.stroke();

    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(cx + 8, cy + 4, 3.8, 0, Math.PI * 2);
    ctx.fill();

    // "ВЫХОД" sign banner
    roundRectPath(ctx, cx - 28, dy - 10, 56, 17, 6);
    ctx.fillStyle = '#1e1b4b';
    ctx.fill();
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.fillStyle = '#fef08a';
    ctx.font = '900 10px Nunito, Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ВЫХОД', cx, dy - 1);
  }

  function drawTiles() {
    const pendingSet = new Set();
    if (game.pendingMatch) {
      for (const m of game.pendingMatch.matched) {
        pendingSet.add(`${m.r},${m.c}`);
      }
    }

    const hintSet = new Set();
    if (game.hintPair && game.state === 'playing') {
      hintSet.add(`${game.hintPair.a.r},${game.hintPair.a.c}`);
      hintSet.add(`${game.hintPair.b.r},${game.hintPair.b.c}`);
    }

    // Draw all non-animating tiles first
    for (let r = TILE_ROW_START; r <= TILE_ROW_END; r++) {
      for (let c = 0; c < COLS; c++) {
        const type = game.grid[r][c];
        if (type === null) continue;

        if (game.swapAnim) {
          const { a, b } = game.swapAnim;
          if ((r === a.r && c === a.c) || (r === b.r && c === b.c)) continue;
        }

        const isSel = game.selected && game.selected.r === r && game.selected.c === c;
        const isPending = pendingSet.has(`${r},${c}`);
        const isHint = hintSet.has(`${r},${c}`);
        drawSingleTile(cellCenterX(c), cellCenterY(r), type, isSel, isPending, isHint);
      }
    }

    // Draw animating swap pair on top
    if (game.swapAnim) {
      const { a, b, t } = game.swapAnim;
      const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const ax = cellCenterX(a.c);
      const ay = cellCenterY(a.r);
      const bx = cellCenterX(b.c);
      const by = cellCenterY(b.r);

      const typeA = game.grid[a.r][a.c];
      const typeB = game.grid[b.r][b.c];

      if (typeB !== null) {
        drawSingleTile(bx + (ax - bx) * ease, by + (ay - by) * ease, typeB, false, false, false);
      }
      if (typeA !== null) {
        drawSingleTile(ax + (bx - ax) * ease, ay + (by - ay) * ease, typeA, true, false, false);
      }
    }
  }

  function drawSingleTile(cx, cy, typeIdx, isSelected, isPending, isHint) {
    const style = TILE_TYPES[typeIdx];
    const baseSize = CELL - 8;
    let scale = 1;
    if (isSelected) scale = 1.07 + Math.sin(game.time * 10) * 0.025;
    else if (isPending) scale = 1.06 + Math.sin(game.time * 14) * 0.04;
    else if (isHint) scale = 1.0 + Math.sin(game.time * 7) * 0.045;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    const half = baseSize / 2;

    // Drop shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
    roundRectPath(ctx, -half + 1, -half + 4, baseSize, baseSize, 13);
    ctx.fill();

    // Main glossy body gradient
    const grad = ctx.createLinearGradient(0, -half, 0, half);
    grad.addColorStop(0, style.top);
    grad.addColorStop(0.55, style.mid);
    grad.addColorStop(1, style.bot);
    ctx.fillStyle = grad;
    roundRectPath(ctx, -half, -half, baseSize, baseSize, 13);
    ctx.fill();

    // Top specular glass highlight
    const shineGrad = ctx.createLinearGradient(0, -half, 0, 0);
    shineGrad.addColorStop(0, 'rgba(255, 255, 255, 0.52)');
    shineGrad.addColorStop(1, 'rgba(255, 255, 255, 0.02)');
    ctx.fillStyle = shineGrad;
    roundRectPath(ctx, -half + 3, -half + 2.5, baseSize - 6, baseSize * 0.44, 10);
    ctx.fill();

    // Bevel border
    ctx.strokeStyle = isPending ? '#ffffff' : (isSelected ? '#fef08a' : style.rim);
    ctx.lineWidth = isPending ? 3.5 : (isSelected ? 3.2 : 1.6);
    roundRectPath(ctx, -half, -half, baseSize, baseSize, 13);
    ctx.stroke();

    // Hint or pending pulse halo
    if (isPending || isHint) {
      ctx.strokeStyle = isPending
        ? `rgba(254, 240, 138, ${0.65 + Math.sin(game.time * 14) * 0.35})`
        : `rgba(255, 255, 255, ${0.4 + Math.sin(game.time * 7) * 0.35})`;
      ctx.lineWidth = 3;
      roundRectPath(ctx, -half - 3, -half - 3, baseSize + 6, baseSize + 6, 15);
      ctx.stroke();
    }

    // Crisp custom icon inside tile
    drawTileIcon(typeIdx);

    ctx.restore();
  }

  function drawTileIcon(typeIdx) {
    ctx.save();
    // Slight shadow behind icon
    ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
    ctx.shadowBlur = 4;
    ctx.shadowOffsetY = 2;

    if (typeIdx === 0) {
      // SWORD (Blue)
      ctx.rotate(-Math.PI / 4);
      // Blade
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.moveTo(0, -18);
      ctx.lineTo(5, -10);
      ctx.lineTo(4, 7);
      ctx.lineTo(-4, 7);
      ctx.lineTo(-5, -10);
      ctx.closePath();
      ctx.fill();
      // Blade center ridge
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(0, -14, 3.5, 20);
      // Crossguard
      ctx.fillStyle = '#facc15';
      roundRectPath(ctx, -11, 5, 22, 4.5, 2);
      ctx.fill();
      // Grip & pommel
      ctx.fillStyle = '#78350f';
      ctx.fillRect(-2.5, 9.5, 5, 7);
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(0, 17, 3.3, 0, Math.PI * 2);
      ctx.fill();
    } else if (typeIdx === 1) {
      // SHIELD (Green)
      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.moveTo(0, -16);
      ctx.lineTo(14, -11);
      ctx.lineTo(12, 3);
      ctx.quadraticCurveTo(8, 13, 0, 17);
      ctx.quadraticCurveTo(-8, 13, -12, 3);
      ctx.lineTo(-14, -11);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#15803d';
      ctx.beginPath();
      ctx.moveTo(0, -12);
      ctx.lineTo(10, -8);
      ctx.lineTo(8.5, 2);
      ctx.quadraticCurveTo(5.5, 9.5, 0, 12.8);
      ctx.quadraticCurveTo(-5.5, 9.5, -8.5, 2);
      ctx.lineTo(-10, -8);
      ctx.closePath();
      ctx.fill();

      // Center golden cross/emblem
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(-2.2, -7, 4.4, 15);
      ctx.fillRect(-6.5, -2.2, 13, 4.2);
    } else if (typeIdx === 2) {
      // CROWN (Gold)
      ctx.fillStyle = '#fffbeb';
      ctx.beginPath();
      ctx.moveTo(-15, 11);
      ctx.lineTo(-17, -7);
      ctx.lineTo(-7, 1);
      ctx.lineTo(0, -13);
      ctx.lineTo(7, 1);
      ctx.lineTo(17, -7);
      ctx.lineTo(15, 11);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 1.8;
      ctx.stroke();

      // Jewels on band
      ctx.fillStyle = '#e11d48';
      ctx.beginPath();
      ctx.arc(0, 5.5, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2563eb';
      ctx.beginPath();
      ctx.arc(-8.5, 5.5, 2.3, 0, Math.PI * 2);
      ctx.arc(8.5, 5.5, 2.3, 0, Math.PI * 2);
      ctx.fill();
    } else if (typeIdx === 3) {
      // RUBY (Red)
      ctx.fillStyle = '#ffe4e6';
      ctx.beginPath();
      ctx.moveTo(-9, -14);
      ctx.lineTo(9, -14);
      ctx.lineTo(16, -4);
      ctx.lineTo(0, 16);
      ctx.lineTo(-16, -4);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#f43f5e';
      ctx.beginPath();
      ctx.moveTo(-7, -11);
      ctx.lineTo(7, -11);
      ctx.lineTo(12, -3.5);
      ctx.lineTo(0, 12);
      ctx.lineTo(-12, -3.5);
      ctx.closePath();
      ctx.fill();

      // Top facet shine
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.beginPath();
      ctx.moveTo(-5, -10);
      ctx.lineTo(5, -10);
      ctx.lineTo(7, -4);
      ctx.lineTo(-7, -4);
      ctx.closePath();
      ctx.fill();
    } else if (typeIdx === 4) {
      // POTION (Purple)
      // Cork
      ctx.fillStyle = '#d97706';
      roundRectPath(ctx, -4, -17, 8, 5, 2);
      ctx.fill();
      // Neck
      ctx.fillStyle = '#f3e8ff';
      ctx.fillRect(-5, -12, 10, 5);
      // Round flask
      ctx.fillStyle = '#e9d5ff';
      ctx.beginPath();
      ctx.arc(0, 4, 13, 0, Math.PI * 2);
      ctx.fill();
      // Glowing purple elixir inside
      ctx.fillStyle = '#a855f7';
      ctx.beginPath();
      ctx.arc(0, 4, 10, 0.15, Math.PI - 0.15);
      ctx.closePath();
      ctx.fill();
      // Bubbles & shine
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(-4.5, 0, 2.5, 0, Math.PI * 2);
      ctx.arc(3.5, 6, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawKing() {
    const k = game.king;
    const bounce = k.moving ? Math.abs(Math.sin(k.runPhase)) * 5 : Math.sin(game.time * 3.5) * 1.4;
    const tilt = k.moving ? Math.sin(k.runPhase) * 0.11 : 0;

    // Check if snake is dangerously close
    const remainCells = game.snake.active ? (getTrailLength() - game.snake.dist) / CELL : 99;
    const panicked = remainCells < 2.6;

    ctx.save();
    ctx.translate(k.x, k.y - bounce);
    ctx.rotate(tilt);

    // Shadow on dungeon floor
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.beginPath();
    ctx.ellipse(0, 21 + bounce * 0.6, 17, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Fluttering red royal cape
    const capeWave = k.moving ? Math.sin(k.runPhase * 1.2) * 3.5 : Math.sin(game.time * 4) * 1.2;
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.moveTo(-13, -2);
    ctx.lineTo(-19 + capeWave, 16);
    ctx.quadraticCurveTo(0, 21, 19 + capeWave, 16);
    ctx.lineTo(13, -2);
    ctx.closePath();
    ctx.fill();

    // Animated little boots when running
    const legSwing = k.moving ? Math.sin(k.runPhase) * 5 : 0;
    ctx.fillStyle = '#451a03';
    ctx.beginPath();
    ctx.ellipse(-6, 17 + legSwing * 0.5, 5, 3.8, 0, 0, Math.PI * 2);
    ctx.ellipse(6, 17 - legSwing * 0.5, 5, 3.8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Royal blue tunic body
    ctx.fillStyle = '#2563eb';
    roundRectPath(ctx, -12, 0, 24, 16, 8);
    ctx.fill();
    // White ermine collar & gold belt
    ctx.fillStyle = '#f8fafc';
    roundRectPath(ctx, -13, -2, 26, 5.5, 3);
    ctx.fill();
    ctx.fillStyle = '#facc15';
    ctx.fillRect(-11, 8, 22, 3.5);

    // Head
    ctx.fillStyle = '#fed7aa';
    ctx.beginPath();
    ctx.arc(0, -8, 12.5, 0, Math.PI * 2);
    ctx.fill();

    // Rosy cheeks
    ctx.fillStyle = 'rgba(244, 63, 94, 0.35)';
    ctx.beginPath();
    ctx.arc(-6.5, -5.5, 2.8, 0, Math.PI * 2);
    ctx.arc(6.5, -5.5, 2.8, 0, Math.PI * 2);
    ctx.fill();

    // Fluffy white beard & mustache
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(0, -1.5, 9.5, 0.12 * Math.PI, 0.88 * Math.PI);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(-4.5, -3.2, 5, 2.8, -0.18, 0, Math.PI * 2);
    ctx.ellipse(4.5, -3.2, 5, 2.8, 0.18, 0, Math.PI * 2);
    ctx.fill();

    // Eyes (wide when panicked!)
    const eyeR = panicked ? 3.1 : 2.3;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(-4.5, -9.5, eyeR + 1, 0, Math.PI * 2);
    ctx.arc(4.5, -9.5, eyeR + 1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    const lookX = k.facing * 0.9;
    ctx.beginPath();
    ctx.arc(-4.5 + lookX, -9.5, eyeR * 0.72, 0, Math.PI * 2);
    ctx.arc(4.5 + lookX, -9.5, eyeR * 0.72, 0, Math.PI * 2);
    ctx.fill();

    // Worried eyebrows when snake is close
    if (panicked) {
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-8, -13);
      ctx.lineTo(-2.5, -14.5);
      ctx.moveTo(8, -13);
      ctx.lineTo(2.5, -14.5);
      ctx.stroke();

      // Animated blue sweat drop
      const dropY = -16 + ((game.time * 18) % 8);
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(13, dropY, 2.6, 0, Math.PI * 2);
      ctx.fill();
    }

    // Golden Crown
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.moveTo(-11, -17);
    ctx.lineTo(-13, -28);
    ctx.lineTo(-5, -22);
    ctx.lineTo(0, -31);
    ctx.lineTo(5, -22);
    ctx.lineTo(13, -28);
    ctx.lineTo(11, -17);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Crown jewels
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(0, -20.5, 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#3b82f6';
    ctx.beginPath();
    ctx.arc(-6.5, -20.5, 1.8, 0, Math.PI * 2);
    ctx.arc(6.5, -20.5, 1.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawSnake() {
    if (!game.snake.active) return;

    const segs = game.snake.segments;
    const spacing = game.snake.segSpacing;
    const boosted = game.snake.boostTimer > 0;

    // Draw body segments from tail to neck
    for (let i = segs; i >= 1; i--) {
      const d = game.snake.dist - i * spacing;
      const pos = sampleTrail(d);
      if (pos.y < TOP_PAD - 34) continue;

      // Subtle slither perpendicular to heading
      const perpX = -Math.sin(pos.angle);
      const perpY = Math.cos(pos.angle);
      const wave = Math.sin(game.time * (boosted ? 15 : 8) - i * 0.65) * 3.8 * (i / segs);

      const sx = pos.x + perpX * wave;
      const sy = pos.y + perpY * wave;

      // Taper toward tail
      const t = 1 - i / (segs + 3);
      const radius = 8 + t * 12;

      // Shadow
      ctx.fillStyle = 'rgba(0,0,0,0.34)';
      ctx.beginPath();
      ctx.arc(sx, sy + 4, radius, 0, Math.PI * 2);
      ctx.fill();

      // Alternating green / purple scaly body
      const isPurpleBand = i % 2 === 0;
      const grad = ctx.createRadialGradient(sx - 3, sy - 3, 2, sx, sy, radius);
      if (boosted) {
        grad.addColorStop(0, isPurpleBand ? '#e879f9' : '#fb7185');
        grad.addColorStop(1, isPurpleBand ? '#581c87' : '#9f1239');
      } else {
        grad.addColorStop(0, isPurpleBand ? '#a855f7' : '#4ade80');
        grad.addColorStop(0.65, isPurpleBand ? '#6b21a8' : '#16a34a');
        grad.addColorStop(1, isPurpleBand ? '#3b0764' : '#14532d');
      }

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(sx, sy, radius, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = 'rgba(0,0,0,0.35)';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // Dorsal diamond scale highlight
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(pos.angle);
      ctx.fillStyle = isPurpleBand ? 'rgba(233, 213, 255, 0.35)' : 'rgba(187, 247, 208, 0.42)';
      ctx.beginPath();
      ctx.moveTo(radius * 0.45, 0);
      ctx.lineTo(0, radius * 0.35);
      ctx.lineTo(-radius * 0.45, 0);
      ctx.lineTo(0, -radius * 0.35);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Draw Giant Snake Head
    const head = sampleTrail(game.snake.dist);
    if (head.y < TOP_PAD - 38) return;

    ctx.save();
    ctx.translate(head.x, head.y);
    ctx.rotate(head.angle);

    // Animated forked red tongue
    const tongueFlick = Math.sin(game.time * (boosted ? 22 : 11));
    if (tongueFlick > -0.25) {
      const tLen = 14 + (tongueFlick + 0.25) * 9;
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(16, 0);
      ctx.lineTo(16 + tLen, 0);
      ctx.lineTo(16 + tLen + 5, -4);
      ctx.moveTo(16 + tLen, 0);
      ctx.lineTo(16 + tLen + 5, 4);
      ctx.stroke();
    }

    // Head shadow
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.beginPath();
    ctx.ellipse(2, 4, 23, 18, 0, 0, Math.PI * 2);
    ctx.fill();

    // Main scaly head shape
    const hGrad = ctx.createRadialGradient(4, -4, 3, 0, 0, 25);
    if (boosted) {
      hGrad.addColorStop(0, '#f43f5e');
      hGrad.addColorStop(0.6, '#9333ea');
      hGrad.addColorStop(1, '#3b0764');
    } else {
      hGrad.addColorStop(0, '#4ade80');
      hGrad.addColorStop(0.55, '#15803d');
      hGrad.addColorStop(1, '#3b0764');
    }
    ctx.fillStyle = hGrad;
    ctx.beginPath();
    ctx.moveTo(23, 0);
    ctx.quadraticCurveTo(18, -16, -2, -18);
    ctx.quadraticCurveTo(-20, -16, -18, 0);
    ctx.quadraticCurveTo(-20, 16, -2, 18);
    ctx.quadraticCurveTo(18, 16, 23, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#052e16';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Purple crown crest on snake head
    ctx.fillStyle = 'rgba(168, 85, 247, 0.72)';
    ctx.beginPath();
    ctx.moveTo(6, 0);
    ctx.lineTo(-4, -8);
    ctx.lineTo(-14, 0);
    ctx.lineTo(-4, 8);
    ctx.closePath();
    ctx.fill();

    // Glowing yellow predator eyes + slit pupils
    for (const side of [-1, 1]) {
      ctx.fillStyle = boosted ? '#fecdd3' : '#fde047';
      ctx.beginPath();
      ctx.ellipse(6, side * 9.5, 5.6, 4.2, side * 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#14532d';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Vertical reptile slit pupil
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.ellipse(7.5, side * 9.5, 1.7, 3.6, 0, 0, Math.PI * 2);
      ctx.fill();

      // Angry brow ridge
      ctx.strokeStyle = '#1e1b4b';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(1, side * 13);
      ctx.lineTo(11, side * 6.5);
      ctx.stroke();
    }

    // Nostrils
    ctx.fillStyle = '#052e16';
    ctx.beginPath();
    ctx.arc(17, -3.5, 1.4, 0, Math.PI * 2);
    ctx.arc(17, 3.5, 1.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  function drawParticlesAndPopups() {
    for (const p of game.particles) {
      const alpha = Math.max(0, Math.min(1, p.life / 0.45));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.fillRect(-p.size / 4, -p.size / 4, p.size / 2, p.size / 2);
      ctx.restore();
    }

    for (const pop of game.popups) {
      const alpha = Math.max(0, Math.min(1, pop.life / 0.5));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = '900 22px Nunito, Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 5;
      ctx.strokeText(pop.text, pop.x, pop.y);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, pop.x, pop.y);
      ctx.restore();
    }
  }

  function render() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.round(LOGICAL_W * dpr);
    const targetH = Math.round(LOGICAL_H * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, LOGICAL_W, LOGICAL_H);

    ctx.save();
    if (game.screenShake > 0) {
      const mag = game.screenShake * 14;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }

    drawDungeonBackground();
    drawExitDoor();
    drawTiles();
    drawKing();
    drawSnake();
    drawParticlesAndPopups();

    ctx.restore();
  }

  // =========================================================================
  // 16. CHEAT SHEET POPULATION & UI EVENTS
  // =========================================================================

  function populateCheatSheet() {
    csVocabList.innerHTML = '';
    LESSON_VOCAB.forEach((item, index) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'vocab-item';
      btn.innerHTML = `
        <div>
          <span class="vocab-en">${index + 1}. ${item.en}</span>
          <span class="vocab-ru">${item.ru}</span>
        </div>
        <span class="vocab-speaker" aria-hidden="true">🔊</span>
      `;
      btn.addEventListener('click', () => {
        sfx.playSelect();
        speech.speak(item.en);
      });
      csVocabList.appendChild(btn);
    });

    csGrammarList.innerHTML = '';
    LESSON_GRAMMAR.forEach(rule => {
      const card = document.createElement('div');
      card.className = 'grammar-card';
      const exHtml = rule.examples
        .map(
          ex => `
          <button type="button" class="grammar-ex-btn" data-speak="${ex.en.replace(/"/g, '&quot;')}">
            <span><strong>${ex.en}</strong> — ${ex.ru}</span>
            <span>🔊</span>
          </button>`
        )
        .join('');
      card.innerHTML = `
        <h3>${rule.title}</h3>
        <p>${rule.desc}</p>
        <div class="grammar-examples">${exHtml}</div>
      `;
      card.querySelectorAll('.grammar-ex-btn').forEach(exBtn => {
        exBtn.addEventListener('click', () => {
          sfx.playSelect();
          speech.speak(exBtn.dataset.speak);
        });
      });
      csGrammarList.appendChild(card);
    });
  }

  function openCheatSheet() {
    if (game.state === 'cheatsheet') return;
    sfx.ensureContext();
    sfx.playSelect();
    game.stateBeforeCheat = game.state;
    game.state = 'cheatsheet';
    cheatsheetModal.classList.remove('hidden');
  }

  function closeCheatSheet() {
    cheatsheetModal.classList.add('hidden');
    if (game.state === 'cheatsheet') {
      game.state = game.stateBeforeCheat;
    }
  }

  // Button bindings
  btnStart.addEventListener('click', startGameFromOverlay);
  btnStartCheatsheet.addEventListener('click', openCheatSheet);
  btnCheatsheet.addEventListener('click', openCheatSheet);
  btnCsClose.addEventListener('click', closeCheatSheet);
  btnCsBack.addEventListener('click', closeCheatSheet);

  btnSound.addEventListener('click', () => {
    const next = !sfx.enabled;
    sfx.enabled = next;
    speech.enabled = next;
    btnSound.textContent = next ? '🔊' : '🔇';
    btnSound.classList.toggle('muted', !next);
    if (next) sfx.playSelect();
  });

  btnQSpeak.addEventListener('click', () => {
    if (game.currentQuestion && game.currentQuestion.speech) {
      speech.speak(game.currentQuestion.speech);
    }
  });

  btnQContinue.addEventListener('click', () => {
    if (game.state === 'question' && game.questionAnswered) {
      resolveWrongMatch();
    }
  });

  btnResPrimary.addEventListener('click', () => {
    sfx.ensureContext();
    sfx.playSelect();
    resultModal.classList.add('hidden');
    if (game.state === 'win') {
      setupLevel(game.level + 1, false);
    } else {
      setupLevel(game.level, false);
    }
    game.state = 'playing';
    updateKingPath();
    updateHUD();
  });

  btnResCheatsheet.addEventListener('click', openCheatSheet);

  csTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      csTabs.forEach(t => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      const target = tab.dataset.tab;
      csBodyVocab.classList.toggle('hidden', target !== 'vocab');
      csBodyGrammar.classList.toggle('hidden', target !== 'grammar');
    });
  });

  // Keyboard shortcuts for fast desktop play
  window.addEventListener('keydown', e => {
    if (game.state === 'cheatsheet' && e.key === 'Escape') {
      closeCheatSheet();
      return;
    }
    if (game.state === 'question') {
      if (!game.questionAnswered && ['1', '2', '3', '4'].includes(e.key)) {
        const idx = Number(e.key) - 1;
        const btns = qOptions.querySelectorAll('.q-opt-btn');
        if (btns[idx]) btns[idx].click();
      } else if (game.questionAnswered && (e.key === 'Enter' || e.key === ' ') && !btnQContinue.classList.contains('hidden')) {
        e.preventDefault();
        resolveWrongMatch();
      }
    }
  });

  // =========================================================================
  // 17. BOOTSTRAP & MAIN ANIMATION LOOP
  // =========================================================================

  populateCheatSheet();
  setupLevel(1, true);
  game.state = 'ready';

  let lastTs = performance.now();
  function frame(ts) {
    const dt = Math.min(0.05, Math.max(0, (ts - lastTs) / 1000));
    lastTs = ts;
    update(dt);
    render();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
