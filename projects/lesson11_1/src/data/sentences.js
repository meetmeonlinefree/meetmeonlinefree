// Lesson 11.1 — All 50 sentences with clean Russian translations,
// realistic grammar traps (Present Simple -s / doesn't / would like / need to),
// and meaning-based distractors so players train both fluency and precision.

export const SENTENCES_11_1 = [
  {
    id: 1,
    en: "He usually comes home late",
    ru: "Он обычно приходит домой поздно",
    ruAlt: "Он обычно возвращается домой поздно",
    grammarWrong: "He usually come home late",
    meaningWrong: "He usually goes to work late",
    tip: "He / She / It → глагол с окончанием -s: comes"
  },
  {
    id: 2,
    en: "My girlfriend lives in another place",
    ru: "Моя девушка живёт в другом месте",
    ruAlt: "Моя девушка живёт в другом месте",
    grammarWrong: "My girlfriend live in another place",
    meaningWrong: "My friend works in another place",
    tip: "My girlfriend (she) → lives"
  },
  {
    id: 3,
    en: "We want to know English",
    ru: "Мы хотим знать английский",
    ruAlt: "Мы хотим знать английский",
    grammarWrong: "We want know English",
    meaningWrong: "We want to learn English",
    tip: "После want перед вторым глаголом ставим to: want to know"
  },
  {
    id: 4,
    en: "It doesn't work",
    ru: "Это не работает",
    ruAlt: "Это не работает",
    grammarWrong: "It don't work",
    meaningWrong: "It doesn't help",
    tip: "It → отрицание с doesn't (не don't)"
  },
  {
    id: 5,
    en: "Those things don't interest me at all",
    ru: "Те вещи вовсе не интересуют меня",
    ruAlt: "Меня это совершенно не интересует",
    grammarWrong: "Those things doesn't interest me at all",
    meaningWrong: "These things don't attract me at all",
    tip: "Those things (множ. число) → don't"
  },
  {
    id: 6,
    en: "I want to learn English",
    ru: "Я хочу выучить английский",
    ruAlt: "Я хочу выучить английский",
    grammarWrong: "I want learn English",
    meaningWrong: "I want to know English",
    tip: "want to learn — учить / выучить"
  },
  {
    id: 7,
    en: "I like English",
    ru: "Мне нравится английский",
    ruAlt: "Мне нравится английский",
    grammarWrong: "I likes English",
    meaningWrong: "I know English",
    tip: "После I глагол без -s: I like"
  },
  {
    id: 8,
    en: "We don't understand it",
    ru: "Мы не понимаем это",
    ruAlt: "Мы этого не понимаем",
    grammarWrong: "We doesn't understand it",
    meaningWrong: "We don't remember it",
    tip: "We → don't understand"
  },
  {
    id: 9,
    en: "I don't want to live in this country",
    ru: "Я не хочу жить в этой стране",
    ruAlt: "Я не хочу жить в этой стране",
    grammarWrong: "I don't want live in this country",
    meaningWrong: "I don't want to live in another place",
    tip: "want to live — не забывай частицу to!"
  },
  {
    id: 10,
    en: "I have so many interesting ideas",
    ru: "У меня есть так много интересных идей",
    ruAlt: "У меня так много интересных идей",
    grammarWrong: "I has so many interesting ideas",
    meaningWrong: "He has so many interesting friends",
    tip: "I have + so many (с исчисляемыми во множ. числе)"
  },
  {
    id: 11,
    en: "You need to remember it",
    ru: "Тебе нужно запомнить это",
    ruAlt: "Вам нужно это запомнить",
    grammarWrong: "You need remember it",
    meaningWrong: "You need to understand it",
    tip: "need to + глагол: need to remember"
  },
  {
    id: 12,
    en: "This thing doesn't interest me",
    ru: "Эта вещь не интересует меня",
    ruAlt: "Меня это не интересует",
    grammarWrong: "This thing don't interest me",
    meaningWrong: "This thing doesn't seem interesting",
    tip: "This thing (ед. число = it) → doesn't"
  },
  {
    id: 13,
    en: "I see its success",
    ru: "Я вижу её/его успех (вещи/компании)",
    ruAlt: "Я вижу его успех",
    grammarWrong: "I see it's success",
    meaningWrong: "I see his success",
    tip: "its (без апострофа) = её/его для неодушевлённого"
  },
  {
    id: 14,
    en: "I don't believe him",
    ru: "Я не верю ему",
    ruAlt: "Я ему не верю",
    grammarWrong: "I don't believe he",
    meaningWrong: "I don't believe her",
    tip: "believe him (ему — объектное местоимение)"
  },
  {
    id: 15,
    en: "She'd like to go to another place",
    ru: "Она хотела бы пойти в другое место",
    ruAlt: "Она хотела бы поехать в другое место",
    grammarWrong: "She'd like go to another place",
    meaningWrong: "She'd like to live in another place",
    tip: "would like to + глагол: She'd like to go"
  },
  {
    id: 16,
    en: "He likes this dress",
    ru: "Ему нравится это платье",
    ruAlt: "Ему нравится это платье",
    grammarWrong: "He like this dress",
    meaningWrong: "He wants this dress",
    tip: "He → likes"
  },
  {
    id: 17,
    en: "I really need more practice",
    ru: "Мне действительно нужно больше практики",
    ruAlt: "Мне действительно нужно больше практики",
    grammarWrong: "I really needs more practice",
    meaningWrong: "I really need more money",
    tip: "I really need + существительное (без to)"
  },
  {
    id: 18,
    en: "He needs to find a good job",
    ru: "Ему нужно найти хорошую работу",
    ruAlt: "Ему нужно найти хорошую работу",
    grammarWrong: "He need to find a good job",
    meaningWrong: "He wants to find a good job",
    tip: "He → needs to find a good job (артикль a!)"
  },
  {
    id: 19,
    en: "You need it",
    ru: "Тебе это нужно",
    ruAlt: "Вам это нужно",
    grammarWrong: "You needs it",
    meaningWrong: "You like it",
    tip: "You need it — коротко и без to перед it"
  },
  {
    id: 20,
    en: "You like it",
    ru: "Тебе это нравится",
    ruAlt: "Вам нравится это",
    grammarWrong: "You likes it",
    meaningWrong: "You want it",
    tip: "You like it"
  },
  {
    id: 21,
    en: "I need to improve my English",
    ru: "Мне нужно улучшить свой английский",
    ruAlt: "Мне нужно улучшить свой английский",
    grammarWrong: "I need improve my English",
    meaningWrong: "I need to know English better",
    tip: "need to improve — нужно улучшить"
  },
  {
    id: 22,
    en: "I need to know English better",
    ru: "Мне нужно знать английский лучше",
    ruAlt: "Мне нужно лучше знать английский",
    grammarWrong: "I need know English better",
    meaningWrong: "I want to learn English better",
    tip: "know English better — лучше в конце фразы"
  },
  {
    id: 23,
    en: "I really need you",
    ru: "Ты мне действительно нужна",
    ruAlt: "Ты мне очень нужна",
    grammarWrong: "I really need to you",
    meaningWrong: "I really support you",
    tip: "need you — без предлога to!"
  },
  {
    id: 24,
    en: "I want to train my memory",
    ru: "Я хочу тренировать мою память",
    ruAlt: "Я хочу тренировать свою память",
    grammarWrong: "I want train my memory",
    meaningWrong: "I need to improve my memory",
    tip: "want to train my memory"
  },
  {
    id: 25,
    en: "He'd like to become a doctor",
    ru: "Он хотел бы стать врачом",
    ruAlt: "Он хотел бы стать врачом",
    grammarWrong: "He'd like to become doctor",
    meaningWrong: "She'd like to become a teacher",
    tip: "Профессия в ед. числе с артиклем: a doctor"
  },
  {
    id: 26,
    en: "I'd like to drink a cup of coffee",
    ru: "Я хотел бы выпить чашку кофе",
    ruAlt: "Я бы хотел выпить чашечку кофе",
    grammarWrong: "I'd like drink a cup of coffee",
    meaningWrong: "I'd like to order a cup of coffee",
    tip: "I'd like to drink a cup of coffee"
  },
  {
    id: 27,
    en: "My boss usually checks all the information",
    ru: "Мой босс обычно проверяет всю информацию",
    ruAlt: "Мой начальник обычно проверяет всю информацию",
    grammarWrong: "My boss usually check all the information",
    meaningWrong: "My boss doesn't have this information",
    tip: "My boss (he/she) → checks; all the information"
  },
  {
    id: 28,
    en: "She'd like to become a teacher",
    ru: "Она хотела бы стать учительницей",
    ruAlt: "Она хотела бы стать учительницей",
    grammarWrong: "She'd like become a teacher",
    meaningWrong: "He'd like to become a doctor",
    tip: "She'd like to become a teacher"
  },
  {
    id: 29,
    en: "You speak English very well",
    ru: "Ты очень хорошо говоришь по-английски",
    ruAlt: "Вы очень хорошо говорите по-английски",
    grammarWrong: "You speak English very good",
    meaningWrong: "You know English very well",
    tip: "Говорить хорошо → very well (наречие, не good)"
  },
  {
    id: 30,
    en: "My brother goes to work",
    ru: "Мой брат ходит на работу",
    ruAlt: "Мой брат ходит на работу",
    grammarWrong: "My brother go to work",
    meaningWrong: "My brother comes home late",
    tip: "go → goes (для he/she/it)"
  },
  {
    id: 31,
    en: "My friend doesn't seem the same",
    ru: "Мой друг не кажется прежним",
    ruAlt: "Мой друг выглядит как-то иначе",
    grammarWrong: "My friend don't seem the same",
    meaningWrong: "My friend doesn't agree with you",
    tip: "doesn't seem the same — не кажется прежним"
  },
  {
    id: 32,
    en: "He doesn't have this information",
    ru: "У него нет этой информации",
    ruAlt: "У него нет этой информации",
    grammarWrong: "He doesn't has this information",
    meaningWrong: "He checks all the information",
    tip: "После doesn't всегда чистый have (не has!)"
  },
  {
    id: 33,
    en: "I don't believe her",
    ru: "Я не верю ей",
    ruAlt: "Я ей не верю",
    grammarWrong: "I don't believe she",
    meaningWrong: "I don't believe him",
    tip: "believe her (ей)"
  },
  {
    id: 34,
    en: "We don't want to live in another place",
    ru: "Мы не хотим жить в другом месте",
    ruAlt: "Мы не хотим жить в другом месте",
    grammarWrong: "We doesn't want to live in another place",
    meaningWrong: "I don't want to live in this country",
    tip: "We don't want to live in another place"
  },
  {
    id: 35,
    en: "I want it",
    ru: "Я хочу это",
    ruAlt: "Я хочу это",
    grammarWrong: "I wants it",
    meaningWrong: "I need it",
    tip: "I want it"
  },
  {
    id: 36,
    en: "That thing doesn't seem interesting",
    ru: "Та вещь не кажется интересной",
    ruAlt: "Эта штука не кажется интересной",
    grammarWrong: "That thing don't seem interesting",
    meaningWrong: "This thing doesn't interest me",
    tip: "That thing (ед. число) → doesn't seem"
  },
  {
    id: 37,
    en: "I like your lessons",
    ru: "Мне нравятся ваши уроки",
    ruAlt: "Мне нравятся ваши уроки",
    grammarWrong: "I likes your lessons",
    meaningWrong: "I need your lessons",
    tip: "I like your lessons"
  },
  {
    id: 38,
    en: "She doesn't remember it",
    ru: "Она не помнит это",
    ruAlt: "Она этого не помнит",
    grammarWrong: "She doesn't remembers it",
    meaningWrong: "She doesn't understand it",
    tip: "После doesn't глагол без -s: doesn't remember"
  },
  {
    id: 39,
    en: "I want this thing",
    ru: "Я хочу эту вещь",
    ruAlt: "Я хочу эту вещь",
    grammarWrong: "I want these thing",
    meaningWrong: "I like this thing",
    tip: "this + единственное число (thing)"
  },
  {
    id: 40,
    en: "We'd like to order it right now",
    ru: "Мы хотели бы заказать это прямо сейчас",
    ruAlt: "Мы хотели бы заказать это прямо сейчас",
    grammarWrong: "We'd like order it right now",
    meaningWrong: "We need to remember it right now",
    tip: "We'd like to order it right now"
  },
  {
    id: 41,
    en: "I like this thing",
    ru: "Мне нравится эта вещь",
    ruAlt: "Мне это нравится",
    grammarWrong: "I like these thing",
    meaningWrong: "I want this thing",
    tip: "I like this thing"
  },
  {
    id: 42,
    en: "He misses you",
    ru: "Он скучает по тебе",
    ruAlt: "Он скучает по тебе",
    grammarWrong: "He miss you",
    meaningWrong: "He supports you",
    tip: "miss → misses (после -ss добавляем -es)"
  },
  {
    id: 43,
    en: "These things don't attract me",
    ru: "Эти вещи не привлекают меня",
    ruAlt: "Меня это не привлекает",
    grammarWrong: "These things doesn't attract me",
    meaningWrong: "Those things don't interest me",
    tip: "These things (множ. число) → don't attract"
  },
  {
    id: 44,
    en: "This company has money",
    ru: "У этой компании есть деньги",
    ruAlt: "У этой компании есть деньги",
    grammarWrong: "This company have money",
    meaningWrong: "This company needs money",
    tip: "This company (it) → has"
  },
  {
    id: 45,
    en: "We need to go home",
    ru: "Нам нужно идти домой",
    ruAlt: "Нам нужно идти домой",
    grammarWrong: "We need to go to home",
    meaningWrong: "We want to go home",
    tip: "go home — БЕЗ предлога to перед home!"
  },
  {
    id: 46,
    en: "I support you",
    ru: "Я поддерживаю тебя",
    ruAlt: "Я тебя поддерживаю",
    grammarWrong: "I supports you",
    meaningWrong: "I agree with you",
    tip: "I support you"
  },
  {
    id: 47,
    en: "I don't know it at all",
    ru: "Я вовсе не знаю это",
    ruAlt: "Я этого совсем не знаю",
    grammarWrong: "I doesn't know it at all",
    meaningWrong: "I don't remember it at all",
    tip: "not ... at all — совсем не / вовсе не"
  },
  {
    id: 48,
    en: "She agrees with you",
    ru: "Она согласна с тобой",
    ruAlt: "Она с тобой согласна",
    grammarWrong: "She agree with you",
    meaningWrong: "She believes you",
    tip: "She → agrees with you (соглашаться = глагол!)"
  },
  {
    id: 49,
    en: "He has so many friends",
    ru: "У него есть так много друзей",
    ruAlt: "У него так много друзей",
    grammarWrong: "He have so many friends",
    meaningWrong: "I have so many interesting ideas",
    tip: "He → has so many friends"
  },
  {
    id: 50,
    en: "You don't understand us",
    ru: "Ты не понимаешь нас",
    ruAlt: "Вы нас не понимаете",
    grammarWrong: "You doesn't understand us",
    meaningWrong: "We don't understand it",
    tip: "You don't understand us (нас = us)"
  }
];
