/* =====================================================
   AqCoin KG — Логика приложения
   Команда Golden | Финансовый ассистент для молодёжи КР
   Валюта: Сом (с) | Умный AI-классификатор | Геймификация
====================================================== */

'use strict';

/* ── 1. КОНФИГУРАЦИЯ ────────────────────────────────── */

const GROQ_API_KEY = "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";
const GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions";
const GROQ_MODEL   = "meta-llama/llama-4-scout-17b-16e-instruct";

/* ── КАТЕГОРИИ РАСХОДОВ ─────────────────────────────── */
const EXPENSE_CATEGORIES = [
  { cat: "Еда",          icon: "🍔", color: "rgba(239,159,39,0.14)"   },
  { cat: "Транспорт",    icon: "🚌", color: "rgba(127,119,221,0.14)"  },
  { cat: "Развлечения",  icon: "🎮", color: "rgba(93,202,165,0.14)"   },
  { cat: "Одежда",       icon: "👕", color: "rgba(212,83,126,0.14)"   },
  { cat: "Здоровье",     icon: "💊", color: "rgba(29,158,117,0.14)"   },
  { cat: "Учёба",        icon: "📚", color: "rgba(55,138,221,0.14)"   },
  { cat: "Коммуналка",   icon: "🏠", color: "rgba(99,153,34,0.14)"    },
  { cat: "Красота",      icon: "💄", color: "rgba(212,83,180,0.14)"   },
  { cat: "Спорт",        icon: "⚽", color: "rgba(55,200,100,0.14)"   },
  { cat: "Подарки",      icon: "🎁", color: "rgba(255,100,100,0.14)"  },
  { cat: "Кафе/Кофе",   icon: "☕", color: "rgba(180,120,60,0.14)"   },
  { cat: "Прочее",       icon: "📦", color: "rgba(136,135,128,0.14)"  },
];

/* ── КАТЕГОРИИ ДОХОДОВ ──────────────────────────────── */
const INCOME_CATEGORIES = [
  { cat: "Зарплата",     icon: "💼", color: "rgba(29,158,117,0.14)"   },
  { cat: "Фриланс",      icon: "💻", color: "rgba(55,138,221,0.14)"   },
  { cat: "Стипендия",    icon: "🎓", color: "rgba(127,119,221,0.14)"  },
  { cat: "Подработка",   icon: "🔧", color: "rgba(239,159,39,0.14)"   },
  { cat: "Подарок",      icon: "🎁", color: "rgba(212,83,126,0.14)"   },
  { cat: "Продажа",      icon: "🛍️", color: "rgba(93,202,165,0.14)"  },
  { cat: "Инвестиции",   icon: "📈", color: "rgba(55,200,100,0.14)"   },
  { cat: "Переводы",     icon: "💸", color: "rgba(198,172,86,0.14)"   },
];

/* Объединённый словарь иконок */
const CAT_ICONS = {};
const CAT_COLORS = {};
[...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES].forEach(c => {
  CAT_ICONS[c.cat]  = c.icon;
  CAT_COLORS[c.cat] = c.color;
});

/* ── РАСШИРЕННЫЙ AI-КЛАССИФИКАТОР ───────────────────── */
// Ключевые слова для расходов
const EXPENSE_KEYWORDS = {
  "Еда": [
    "бургер","пицца","кофе","шаурма","самса","пельмени","лапша","лагман","манты","плов",
    "тандыр","шаверма","хлеб","молоко","сок","вода","рис","мясо","курица","картошка","суп",
    "обед","ужин","завтрак","кафе","ресторан","фастфуд","столовая","перекус","снек",
    "еда","продукты","магазин","супермаркет","шоколад","конфеты","чипсы","орехи","сухофрукты",
    "йогурт","кефир","сметана","сыр","яйцо","яблоко","фрукт","овощ","салат","пирожное",
    "мороженое","торт","булка","батон","лепёшка","нарын","боорсок","тоштук","кесме",
    "доставка еды","яндекс еда","glovo","chocofood","кола","фанта","чай","зелёный чай",
    "shawarma","burger","pizza","food","kfc","burger king","mcdonalds","мак"
  ],
  "Транспорт": [
    "маршрутка","такси","автобус","бензин","проезд","uber","яндекс такси","indrive",
    "metro","метро","поезд","самолёт","билет","авиа","парковка","топливо","бак","заправка",
    "машина","ремонт авто","шины","мойка","каршеринг","велосипед","самокат","электросамокат",
    "трамвай","троллейбус","транспорт","дорога","водитель","проезд"
  ],
  "Развлечения": [
    "кино","игра","netflix","spotify","концерт","клуб","развлечение","кальян","бар",
    "ночной","gaming","steam","playstation","xbox","стриминг","боулинг","бильярд",
    "аттракцион","парк","зоопарк","театр","выставка","тусовка","дискотека","вечеринка",
    "youtube premium","tiktok","онлайн игра","mmo","pubg","valorant","fifa","cs","dota",
    "escape room","karaoke","боулинг","снукер","батут","аквапарк","кинотеатр"
  ],
  "Одежда": [
    "одежда","кроссовки","джинсы","футболка","куртка","обувь","шапка","платье","брюки",
    "рубашка","пальто","сумка","рюкзак","носки","белье","спорт одежда","zara","h&m",
    "adidas","nike","puma","reebok","fashion","стиль","бутик","шоппинг","вещи","костюм",
    "свитер","толстовка","худи","юбка","шорты","кепка","перчатки","шарф","ботинки","туфли",
    "кеды","балетки","сапоги","пиджак","галстук","ремень","портмоне","очки"
  ],
  "Здоровье": [
    "аптека","врач","таблетки","витамины","больница","клиника","лекарство","анализы",
    "операция","стоматолог","зубной","массаж","медицина","здоровье","психолог","окулист",
    "терапевт","хирург","педиатр","гинеколог","уролог","ортопед","невролог","мрт","рентген",
    "укол","капельница","прививка","маска","антисептик","парацетамол","ибупрофен"
  ],
  "Учёба": [
    "книга","курс","учёба","репетитор","университет","колледж","тетрадь","ручка","канцелярия",
    "онлайн курс","udemy","coursera","обучение","школа","учебник","лекция","семинар",
    "english","языки","программирование","python","java","дизайн","курсы","тренинг",
    "сертификат","экзамен","ielts","toefl","мба","mba","мастер-класс","воркшоп","платформа"
  ],
  "Коммуналка": [
    "интернет","свет","вода","газ","аренда","квартира","коммунал","электричество",
    "отопление","жкх","телефон","мобильный","связь","мегаком","beeline","o!","билайн",
    "страховка","налог","хостел","общежитие","эл счёт","счёт","жкх","квплата"
  ],
  "Красота": [
    "парикмахер","стрижка","маникюр","педикюр","шеллак","салон","косметика","крем",
    "шампунь","гель","лак","тушь","помада","тональный","пудра","духи","перфюм",
    "эпиляция","брови","ресницы","окрашивание","завивка","spa","spа","уход за кожей",
    "lush","mac","benefit","lancome","l'oreal","maybelline","beauty"
  ],
  "Спорт": [
    "спортзал","фитнес","абонемент","тренажёр","протеин","бассейн","секция","тренировка",
    "йога","пилатес","кросс","марафон","велоспорт","бег","ролики","лыжи","сноуборд",
    "скалолазание","бокс","борьба","каратэ","тэквондо","теннис","волейбол","баскетбол"
  ],
  "Подарки": [
    "подарок","сувенир","цветы","букет","день рождения","новый год","праздник","свадьба",
    "юбилей","торт на праздник","открытка","упаковка","бант","корзина"
  ],
  "Кафе/Кофе": [
    "americano","latte","cappuccino","кофейня","coffee","бариста","espresso","flat white",
    "frappuccino","raff","холодный кофе","кофе с собой","frappé","арт кофе"
  ],
};

// Ключевые слова для доходов
const INCOME_KEYWORDS = {
  "Зарплата":    ["зарплата","оклад","получил зп","аванс","ставка","месячная","выплата","получка","зп"],
  "Фриланс":     ["фриланс","freelance","проект","заказ","клиент","работа на дому","удалёнка","upwork","fiverr","разработка","дизайн заказ"],
  "Стипендия":   ["стипендия","стипа","университет доход","грант","scholarship"],
  "Подработка":  ["подработка","part-time","дополнительная работа","временная","шабашка","разгрузка"],
  "Подарок":     ["подарили","дали денег","подарок деньги","перевод от мамы","от родителей","от друга"],
  "Продажа":     ["продал","продажа","olx","сбыт","реализация","авито","слил","продал вещь","продал телефон"],
  "Инвестиции":  ["дивиденды","инвестиции","акции","крипто","btc","bitcoin","процент","вклад","депозит","прибыль"],
  "Переводы":    ["перевод","переслали","скинули","mbank","элсом","оплата","оплатили мне"],
};

/* ── ДОСТИЖЕНИЯ ─────────────────────────────────────── */
// Достижения разделены по категориям и уровням:
// 🌱 Старт — первые шаги в приложении
// 📝 Активность — за количество транзакций (уровни)
// 💰 Баланс — за накопленные суммы (уровни)
// 📉 Расходы — контроль трат по категориям
// 📈 Доходы — разнообразие источников дохода
// 🔥 Стрик — за ежедневное использование (уровни)
// 🤖 AI — взаимодействие с FinBot
// 🏅 Мастер — комплексные достижения
const ACHIEVEMENTS = [

  // ── 🌱 СТАРТ ─────────────────────────────────────────
  // Самые первые действия нового пользователя
  {
    key: "first_tx",
    icon: "🌱", name: "Первый шаг",
    desc: "Добавь свою первую транзакцию",
    xp: 50, rarity: "common",
    check: (s) => s.transactions.length >= 1
  },
  {
    key: "income_added",
    icon: "💼", name: "Источник дохода",
    desc: "Добавь первый доход",
    xp: 80, rarity: "common",
    check: (s) => s.transactions.some(t => t.type === "income")
  },
  {
    key: "expense_added",
    icon: "🧾", name: "Первый расход",
    desc: "Зафиксируй первый расход",
    xp: 30, rarity: "common",
    check: (s) => s.transactions.some(t => t.type === "expense")
  },
  {
    key: "first_week",
    icon: "📅", name: "Первая неделя",
    desc: "Добавляй транзакции 7 дней",
    xp: 120, rarity: "uncommon",
    check: (s) => {
      const dates = new Set(s.transactions.map(t => new Date(t.date).toDateString()));
      return dates.size >= 7;
    }
  },

  // ── 📝 АКТИВНОСТЬ (уровни) ───────────────────────────
  // За количество добавленных транзакций — 5 уровней
  {
    key: "tx5",
    icon: "📝", name: "Записной I",
    desc: "Добавь 5 транзакций",
    xp: 75, rarity: "common",
    check: (s) => s.transactions.length >= 5
  },
  {
    key: "tx20",
    icon: "📊", name: "Записной II",
    desc: "Добавь 20 транзакций",
    xp: 150, rarity: "uncommon",
    check: (s) => s.transactions.length >= 20
  },
  {
    key: "tx50",
    icon: "🗂️", name: "Записной III",
    desc: "Добавь 50 транзакций",
    xp: 300, rarity: "rare",
    check: (s) => s.transactions.length >= 50
  },
  {
    key: "tx100",
    icon: "📚", name: "Записной IV",
    desc: "Добавь 100 транзакций",
    xp: 500, rarity: "rare",
    check: (s) => s.transactions.length >= 100
  },
  {
    key: "tx200",
    icon: "🏛️", name: "Записной V — Мастер",
    desc: "Добавь 200 транзакций",
    xp: 900, rarity: "legendary",
    check: (s) => s.transactions.length >= 200
  },

  // ── 💰 БАЛАНС (уровни) ──────────────────────────────
  // За накопленный баланс — 5 уровней
  {
    key: "saver_1k",
    icon: "🪙", name: "Копилка I",
    desc: "Накопи 1 000 с на балансе",
    xp: 60, rarity: "common",
    check: (s) => s.balance >= 1000
  },
  {
    key: "saver_5k",
    icon: "💰", name: "Копилка II",
    desc: "Накопи 5 000 с на балансе",
    xp: 100, rarity: "common",
    check: (s) => s.balance >= 5000
  },
  {
    key: "saver_20k",
    icon: "💵", name: "Копилка III",
    desc: "Накопи 20 000 с на балансе",
    xp: 200, rarity: "uncommon",
    check: (s) => s.balance >= 20000
  },
  {
    key: "saver_50k",
    icon: "🏦", name: "Копилка IV",
    desc: "Накопи 50 000 с на балансе",
    xp: 350, rarity: "rare",
    check: (s) => s.balance >= 50000
  },
  {
    key: "saver_200k",
    icon: "👑", name: "Богач КР",
    desc: "Накопи 200 000 с на балансе",
    xp: 700, rarity: "legendary",
    check: (s) => s.balance >= 200000
  },

  // ── 📉 РАСХОДЫ — контроль категорий ─────────────────
  // Воздержание от трат в конкретных категориях
  {
    key: "no_fastfood_3",
    icon: "🥗", name: "Диета I",
    desc: "3 дня без расходов на Еду",
    xp: 80, rarity: "common",
    check: (s) => checkNoCategory(s, "Еда", 3)
  },
  {
    key: "no_fastfood_7",
    icon: "🥦", name: "Диета II",
    desc: "7 дней без расходов на Еду",
    xp: 150, rarity: "uncommon",
    check: (s) => checkNoCategory(s, "Еда", 7)
  },
  {
    key: "no_entertain_3",
    icon: "🧘", name: "Аскет I",
    desc: "3 дня без Развлечений",
    xp: 60, rarity: "common",
    check: (s) => checkNoCategory(s, "Развлечения", 3)
  },
  {
    key: "no_entertain_7",
    icon: "🏔️", name: "Аскет II",
    desc: "7 дней без Развлечений",
    xp: 120, rarity: "uncommon",
    check: (s) => checkNoCategory(s, "Развлечения", 7)
  },
  {
    key: "no_cafe_7",
    icon: "☕", name: "Домашний бариста",
    desc: "7 дней без Кафе/Кофе",
    xp: 100, rarity: "uncommon",
    check: (s) => checkNoCategory(s, "Кафе/Кофе", 7)
  },
  {
    key: "budget_month",
    icon: "📐", name: "Бюджетник",
    desc: "Расходы меньше доходов за месяц",
    xp: 200, rarity: "uncommon",
    check: (s) => {
      const now = new Date();
      const month = s.transactions.filter(t => {
        const d = new Date(t.date);
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      });
      const inc = month.filter(t => t.type === "income").reduce((a,t) => a + t.amount, 0);
      const exp = month.filter(t => t.type === "expense").reduce((a,t) => a + t.amount, 0);
      return inc > 0 && exp > 0 && exp < inc;
    }
  },

  // ── 📈 ДОХОДЫ — разнообразие ────────────────────────
  // За разные виды доходов
  {
    key: "income_3cat",
    icon: "🌐", name: "Разные источники",
    desc: "Имей доходы из 3 разных категорий",
    xp: 150, rarity: "uncommon",
    check: (s) => {
      const cats = new Set(s.transactions.filter(t => t.type === "income").map(t => t.category));
      return cats.size >= 3;
    }
  },
  {
    key: "income_10k",
    icon: "📈", name: "Хороший месяц",
    desc: "Получи 10 000 с дохода за месяц",
    xp: 180, rarity: "uncommon",
    check: (s) => {
      const now = new Date();
      const monthIncome = s.transactions
        .filter(t => t.type === "income" && new Date(t.date).getMonth() === now.getMonth())
        .reduce((a, t) => a + t.amount, 0);
      return monthIncome >= 10000;
    }
  },
  {
    key: "freelance_income",
    icon: "💻", name: "Фрилансер",
    desc: "Добавь доход из категории Фриланс",
    xp: 100, rarity: "common",
    check: (s) => s.transactions.some(t => t.type === "income" && t.category === "Фриланс")
  },
  {
    key: "invest_income",
    icon: "📊", name: "Инвестор",
    desc: "Добавь доход из Инвестиций",
    xp: 150, rarity: "rare",
    check: (s) => s.transactions.some(t => t.type === "income" && t.category === "Инвестиции")
  },

  // ── 🔥 СТРИК (уровни) ───────────────────────────────
  // За ежедневное открытие приложения — 5 уровней
  {
    key: "streak3",
    icon: "🔥", name: "Стрик I — 3 дня",
    desc: "Открывай приложение 3 дня подряд",
    xp: 100, rarity: "common",
    check: (s) => s.streak >= 3
  },
  {
    key: "streak7",
    icon: "⚡", name: "Стрик II — неделя",
    desc: "7 дней подряд с AqCoin",
    xp: 200, rarity: "uncommon",
    check: (s) => s.streak >= 7
  },
  {
    key: "streak14",
    icon: "🌙", name: "Стрик III — 2 недели",
    desc: "14 дней финансовой дисциплины",
    xp: 350, rarity: "rare",
    check: (s) => s.streak >= 14
  },
  {
    key: "streak30",
    icon: "🌟", name: "Стрик IV — месяц",
    desc: "30 дней подряд с AqCoin",
    xp: 600, rarity: "legendary",
    check: (s) => s.streak >= 30
  },
  {
    key: "streak100",
    icon: "💎", name: "Стрик V — 100 дней",
    desc: "100 дней! Ты легенда финансов",
    xp: 1500, rarity: "legendary",
    check: (s) => s.streak >= 100
  },

  // ── 🤖 AI ────────────────────────────────────────────
  // За взаимодействие с FinBot
  {
    key: "ai_used",
    icon: "🤖", name: "AI Друг I",
    desc: "Получи первый совет от FinBot",
    xp: 60, rarity: "common",
    check: (s) => s.chatHistory && s.chatHistory.length >= 2
  },
  {
    key: "ai_power",
    icon: "🧠", name: "AI Друг II",
    desc: "Задай FinBot 10 вопросов",
    xp: 150, rarity: "uncommon",
    check: (s) => s.chatHistory && s.chatHistory.filter(m => m.role === "user").length >= 10
  },
  {
    key: "ai_classify",
    icon: "✨", name: "Умный ввод",
    desc: "Дай AI автоматически определить категорию 5 раз",
    xp: 80, rarity: "common",
    check: (s) => s.transactions.filter(t => t.aiClassified).length >= 5
  },

  // ── 🏅 МАСТЕР — комплексные ──────────────────────────
  // Сложные достижения, требующие комбинации условий
  {
    key: "all_expense_cats",
    icon: "🗺️", name: "Исследователь расходов",
    desc: "Трать деньги во всех 12 категориях расходов",
    xp: 400, rarity: "rare",
    check: (s) => {
      const cats = new Set(s.transactions.filter(t => t.type === "expense").map(t => t.category));
      return cats.size >= 12;
    }
  },
  {
    key: "positive_balance_always",
    icon: "✅", name: "Всегда в плюсе",
    desc: "Иметь положительный баланс с 10+ транзакциями",
    xp: 250, rarity: "rare",
    check: (s) => s.balance > 0 && s.transactions.length >= 10
  },
  {
    key: "golden_legend",
    icon: "🏆", name: "Легенда Golden",
    desc: "Достигни ранга «Легенда Golden» (7000 XP)",
    xp: 1000, rarity: "legendary",
    check: (s) => s.xp >= 7000
  },
];

/* ── РАНГИ (по XP) ──────────────────────────────────── */
const RANKS = [
  { name: "Новичок",          emoji: "🥉", min: 0,    color: "#7a9485" },
  { name: "Экономист",        emoji: "🥈", min: 300,  color: "#a0a0c0" },
  { name: "Финансист",        emoji: "🥇", min: 800,  color: "#c6ac56" },
  { name: "Инвестор",         emoji: "💎", min: 1800, color: "#5dcaa5" },
  { name: "Мастер бюджета",   emoji: "🏆", min: 3500, color: "#ef9f27" },
  { name: "Легенда Golden",   emoji: "👑", min: 7000, color: "#e8d08a" },
];

/* ── 2. СОСТОЯНИЕ ───────────────────────────────────── */
let state = {
  balance:      0,
  xp:           0,
  streak:       1,
  transactions: [],
  achievements: [],
  chatHistory:  [],
};

let currentType     = "expense";
let selectedCat     = null;
let aiClassifyTimer = null;

/* ── 3. LOCALSTORAGE ─────────────────────────────────────────────────
   Сохранение и загрузка состояния приложения в браузере.
   Данные хранятся в ключе 'aqcoin_state'.
   При загрузке поддерживается миграция со старой версии приложения.
────────────────────────────────────────────────────────────────── */
function saveState() {
  try {
    localStorage.setItem("aqcoin_state", JSON.stringify({
      balance:      state.balance,
      xp:           state.xp,
      streak:       state.streak,
      transactions: state.transactions,
      achievements: state.achievements,
    }));
  } catch (e) { console.warn("Ошибка сохранения:", e); }
}

function loadState() {
  try {
    const raw = localStorage.getItem("aqcoin_state")
             || localStorage.getItem("moneymind_state"); // миграция со старой версии
    if (!raw) return;
    const saved = JSON.parse(raw);
    state.balance      = saved.balance      ?? 0;
    state.xp           = saved.xp           ?? 0;
    state.streak       = saved.streak       ?? 1;
    state.transactions = saved.transactions ?? [];
    state.achievements = saved.achievements ?? [];
  } catch (e) { console.warn("Ошибка загрузки:", e); }
}

/* ── 4. НАВИГАЦИЯ ────────────────────────────────────────────────────
   Переключение между экранами (дашборд, добавить, прогноз,
   достижения, чат). При переходе на экран вызывается его рендер.
────────────────────────────────────────────────────────────────── */
function switchTab(screen) {
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  const el = document.getElementById("screen-" + screen);
  if (el) el.classList.add("active");

  document.querySelectorAll(".nav-item").forEach(n => {
    n.classList.toggle("active", n.dataset.screen === screen);
  });

  if (screen === "dashboard")    renderDashboard();
  if (screen === "forecast")     renderForecast();
  if (screen === "achievements") renderAchievements();
  if (screen === "chat")         scrollChatToBottom();
  if (screen === "add")          renderCatGrid();
}

/* ── 5. ФОРМА ДОБАВЛЕНИЯ ─────────────────────────────────────────────
   Логика экрана "Добавить транзакцию":
   - renderCatGrid()  — рисует кнопки категорий (расход / доход)
   - selectType()     — переключает тип + обновляет плейсхолдер поля
   - selectCat()      — выбирает категорию из сетки
   - addTransaction() — валидирует и сохраняет транзакцию
   - resetAddForm()   — очищает форму после добавления
────────────────────────────────────────────────────────────────── */

// Рендер сетки категорий в зависимости от типа
function renderCatGrid() {
  const categories = currentType === "expense" ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;
  const grid = document.getElementById("catGrid");

  grid.innerHTML = categories.map(c => `
    <div class="cat-btn" data-cat="${c.cat}" onclick="selectCat(this)">
      <span class="ci">${c.icon}</span>${c.cat}
    </div>
  `).join("");

  // Восстановить выбор если категория доступна в новом типе
  if (selectedCat) {
    const found = grid.querySelector(`[data-cat="${selectedCat}"]`);
    if (found) found.classList.add("selected");
    else selectedCat = null;
  }
}

function selectType(type) {
  currentType = type;
  document.getElementById("btnExpense").classList.toggle("active", type === "expense");
  document.getElementById("btnIncome").classList.toggle("active",  type === "income");
  selectedCat = null;
  renderCatGrid();

  // Менять плейсхолдер поля описания в зависимости от типа транзакции
  const descInput = document.getElementById("txDesc");
  if (descInput) {
    descInput.placeholder = type === "expense"
      ? "Например: маршрутка 30 с"
      : "Например: получил стипендию 3500 с";
  }

  // Скрыть AI тег при смене типа
  document.getElementById("aiTag").classList.remove("show");
  // Переклассифицировать текущее описание
  const desc = document.getElementById("txDesc").value;
  if (desc) aiClassify(desc);
}

function selectCat(el) {
  document.querySelectorAll(".cat-btn").forEach(b => b.classList.remove("selected"));
  el.classList.add("selected");
  selectedCat = el.dataset.cat;
}

function addTransaction() {
  const desc   = document.getElementById("txDesc").value.trim();
  const amount = parseFloat(document.getElementById("txAmount").value);

  if (!desc)            { showToast("⚠️ Введи описание!"); return; }
  if (!amount || amount <= 0) { showToast("⚠️ Введи корректную сумму!"); return; }
  if (!selectedCat)     { showToast("⚠️ Выбери категорию!"); return; }

  const tx = {
    id:           Date.now().toString(),
    desc,
    amount,
    type:         currentType,
    category:     selectedCat,
    date:         new Date().toISOString(),
    aiClassified: document.getElementById("aiTag").classList.contains("show"),
  };

  state.transactions.unshift(tx);

  if (currentType === "expense") state.balance -= amount;
  else                           state.balance += amount;

  state.xp += 20;
  if (tx.aiClassified) state.xp += 5;

  saveState();
  checkAchievements();
  renderDashboard();
  updateXpPill();
  showToast("✅ Добавлено! +20 XP 🎉");
  resetAddForm();
  switchTab("dashboard");
}

function resetAddForm() {
  document.getElementById("txDesc").value   = "";
  document.getElementById("txAmount").value = "";
  document.getElementById("aiTag").classList.remove("show");
  selectedCat = null;
  selectType("expense");
}

/* ── 6. УМНЫЙ AI-КЛАССИФИКАТОР ───────────────────────────────────────
   Локальный классификатор категорий на основе ключевых слов.
   Работает без интернета, с задержкой 280мс после ввода (debounce).
   Алгоритм: подбирает категорию с наибольшим числом совпадений,
   длинные ключевые слова имеют вес ×2. Автовыбирает кнопку категории.
────────────────────────────────────────────────────────────────── */
function aiClassify(text) {
  clearTimeout(aiClassifyTimer);

  if (!text || text.length < 2) {
    document.getElementById("aiTag").classList.remove("show");
    return;
  }

  aiClassifyTimer = setTimeout(() => {
    const lower = text.toLowerCase();
    const keywords = currentType === "expense" ? EXPENSE_KEYWORDS : INCOME_KEYWORDS;
    let found   = null;
    let maxScore = 0;

    // Scoring: находим категорию с наибольшим числом совпадений
    for (const [cat, kws] of Object.entries(keywords)) {
      let score = 0;
      for (const kw of kws) {
        if (lower.includes(kw)) {
          // Длинные ключевые слова — более высокий вес
          score += kw.length > 5 ? 2 : 1;
        }
      }
      if (score > maxScore) {
        maxScore = score;
        found = cat;
      }
    }

    // Дополнительная эвристика: числа + сом = транзакция
    // если ничего не найдено, попробуем угадать по контексту
    if (!found && currentType === "expense") {
      if (/\d/.test(lower) && (lower.includes("с") || lower.includes("сом"))) {
        found = "Прочее";
        maxScore = 1;
      }
    }

    const aiTag = document.getElementById("aiTag");

    if (found && maxScore > 0) {
      document.getElementById("aiCatLabel").textContent = found + " " + CAT_ICONS[found];
      aiTag.classList.add("show");

      // Автоматически выбираем кнопку категории
      document.querySelectorAll(".cat-btn").forEach(btn => {
        const isMatch = btn.dataset.cat === found;
        btn.classList.toggle("selected", isMatch);
      });
      selectedCat = found;
    } else {
      aiTag.classList.remove("show");
    }
  }, 280);
}

/* ── 7. ДАШБОРД ──────────────────────────────────────────────────────
   Главный экран: баланс, доходы/расходы за месяц, прогноз,
   список последних транзакций.
   renderDashboard() — главная функция рендера дашборда
   renderTxList()    — рисует последние 10 транзакций
   updateXpPill()    — обновляет XP-пилюлю в шапке
────────────────────────────────────────────────────────────────── */
function renderDashboard() {
  document.getElementById("balanceAmt").textContent = formatNum(state.balance);

  const now       = new Date();
  const thisMonth = state.transactions.filter(t => {
    const d = new Date(t.date);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });

  const monthIncome  = thisMonth.filter(t => t.type === "income").reduce((s,t) => s + t.amount, 0);
  const monthExpense = thisMonth.filter(t => t.type === "expense").reduce((s,t) => s + t.amount, 0);

  document.getElementById("statIncome").textContent  = "+" + formatNum(monthIncome) + " с";
  document.getElementById("statExpense").textContent = "−" + formatNum(monthExpense) + " с";

  const monthName = now.toLocaleString("ru-RU", { month: "long", year: "numeric" });
  document.getElementById("statMonthLabel").textContent = capitalize(monthName);

  const days = calcPredictionDays();
  const predEl = document.getElementById("balancePrediction");
  if (days !== null) {
    const emoji = days <= 5 ? "🔴" : days <= 14 ? "🟡" : "🟢";
    predEl.textContent = emoji + " Деньги закончатся через " + days + " " + plural(days, "день", "дня", "дней");
    predEl.style.color = days <= 5 ? "var(--red)" : days <= 14 ? "var(--amber)" : "var(--emerald-light)";
  } else {
    predEl.textContent = "🔮 Добавь расходы для прогноза";
    predEl.style.color = "";
  }

  renderTxList();
  updateXpPill();
}

function renderTxList() {
  const listEl = document.getElementById("txList");

  if (state.transactions.length === 0) {
    listEl.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">💳</div>
        Нет транзакций. Нажми «+ добавить»!
      </div>`;
    return;
  }

  const recent = state.transactions.slice(0, 10);
  listEl.innerHTML = recent.map(tx => {
    const icon    = CAT_ICONS[tx.category]  || "📦";
    const color   = CAT_COLORS[tx.category] || "rgba(255,255,255,0.06)";
    const dateStr = formatDate(tx.date);
    const aiLabel = tx.aiClassified ? " · 🤖" : "";
    const sign    = tx.type === "expense" ? "−" : "+";
    const cls     = tx.type === "expense" ? "neg" : "pos";
    return `
      <div class="tx-item">
        <div class="tx-icon" style="background:${color}">${icon}</div>
        <div class="tx-info">
          <div class="tx-name">${escHtml(tx.desc)}</div>
          <div class="tx-cat">${tx.category} · ${dateStr}${aiLabel}</div>
        </div>
        <div class="tx-amount ${cls}">${sign}${formatNum(tx.amount)} с</div>
      </div>`;
  }).join("");
}

function updateXpPill() {
  const pill = document.getElementById("topXpPill");
  if (pill) pill.textContent = formatNum(state.xp) + " XP";
}

/* ── 8. ПРОГНОЗ ──────────────────────────────────────────────────────
   Экран прогноза: считает, через сколько дней закончится баланс
   на основе средних расходов за последние 30 дней.
   calcPredictionDays() — возвращает число дней (или null)
   renderForecast()     — рисует карточку, прогресс-бар, статистику
   renderCatBreakdown() — рисует топ расходов по категориям
────────────────────────────────────────────────────────────────── */
function calcPredictionDays() {
  const expenses = state.transactions.filter(t => t.type === "expense");
  if (expenses.length === 0) return null;

  const now    = new Date();
  const cutoff = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const recent = expenses.filter(t => new Date(t.date) >= cutoff);
  if (recent.length === 0) return null;

  const oldest    = new Date(Math.min(...recent.map(t => new Date(t.date).getTime())));
  const daysDiff  = Math.max(1, (now - oldest) / (24 * 60 * 60 * 1000));
  const totalSpent = recent.reduce((s,t) => s + t.amount, 0);
  const dailyAvg  = totalSpent / daysDiff;

  if (dailyAvg <= 0 || state.balance <= 0) return null;
  return Math.round(state.balance / dailyAvg);
}

function renderForecast() {
  const expenses = state.transactions.filter(t => t.type === "expense");

  if (expenses.length === 0) {
    setEl("forecastDays", "—");
    setEl("forecastSub", "Добавь транзакции для расчёта");
    setEl("forecastEndDate", "—");
    setEl("fstatDaily",   "0 с");
    setEl("fstatWeekly",  "0 с");
    setEl("fstatMonthly", "0 с");
    document.getElementById("catBreakdown").innerHTML = '<div class="empty-state"><div class="empty-icon">📊</div>Нет данных</div>';
    document.getElementById("forecastFill").style.width = "100%";
    return;
  }

  const now    = new Date();
  const cutoff = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const recent = expenses.filter(t => new Date(t.date) >= cutoff);
  const calcBase = recent.length > 0 ? recent : expenses;

  const oldest    = new Date(Math.min(...calcBase.map(t => new Date(t.date).getTime())));
  const daysDiff  = Math.max(1, (now - oldest) / (24 * 60 * 60 * 1000));
  const totalSpent = calcBase.reduce((s,t) => s + t.amount, 0);
  const dailyAvg  = totalSpent / daysDiff;

  const days = state.balance > 0 && dailyAvg > 0 ? Math.round(state.balance / dailyAvg) : 0;
  const cls  = days <= 5 ? "danger" : days <= 14 ? "warning" : "safe";
  const icon = days <= 5 ? "💸" : days <= 14 ? "⚠️" : "✅";
  const sub  = days === 0
    ? "Баланс на нуле или в минусе!"
    : "деньги закончатся через ~" + days + " " + plural(days, "день", "дня", "дней");

  const endDate    = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
  const endDateStr = endDate.toLocaleDateString("ru-RU", { day: "numeric", month: "long" });

  const daysEl = document.getElementById("forecastDays");
  daysEl.textContent = days > 0 ? days + " дн." : "0";
  daysEl.className   = "forecast-days " + cls;

  document.getElementById("forecastCard").className = "forecast-card " + cls;
  document.getElementById("forecastIcon").textContent = icon;
  setEl("forecastSub", sub);
  setEl("forecastEndDate", endDateStr);

  const pct  = Math.min(100, Math.round((days / 30) * 100));
  const fill = document.getElementById("forecastFill");
  fill.style.width      = pct + "%";
  fill.style.background = cls === "danger" ? "var(--red)" : cls === "warning" ? "var(--amber)" : "var(--emerald)";

  setEl("fstatDaily",   formatNum(Math.round(dailyAvg))    + " с");
  setEl("fstatWeekly",  formatNum(Math.round(dailyAvg * 7)) + " с");
  setEl("fstatMonthly", formatNum(Math.round(dailyAvg * 30)) + " с");

  renderCatBreakdown(expenses);
}

function renderCatBreakdown(expenses) {
  const totals = {};
  expenses.forEach(t => { totals[t.category] = (totals[t.category] || 0) + t.amount; });

  const sorted    = Object.entries(totals).sort((a,b) => b[1] - a[1]);
  const maxAmount = sorted[0]?.[1] || 1;
  const container = document.getElementById("catBreakdown");

  if (sorted.length === 0) {
    container.innerHTML = '<div class="empty-state">Нет расходов</div>';
    return;
  }

  container.innerHTML = sorted.map(([cat, amount]) => {
    const pct  = Math.round((amount / maxAmount) * 100);
    const icon = CAT_ICONS[cat] || "📦";
    return `
      <div class="cat-break-item">
        <div class="cat-break-header">
          <span class="cat-break-name">${icon} ${cat}</span>
          <span class="cat-break-amount">−${formatNum(amount)} с</span>
        </div>
        <div class="cat-break-bar">
          <div class="cat-break-fill" style="width:${pct}%"></div>
        </div>
      </div>`;
  }).join("");
}

/* ── 9. ДОСТИЖЕНИЯ И РАНГИ ───────────────────────────────────────────
   Система геймификации: XP, ранги, достижения.
   checkAchievements() — проверяет все условия, начисляет XP
   getCurrentRank()    — возвращает текущий ранг по XP
   getNextRank()       — возвращает следующий ранг (для прогресс-бара)
   renderAchievements()— рисует стрик, XP-бар, сетку достижений

   Уровни достижений (rarity):
     common    — лёгкие, для начинающих
     uncommon  — требуют усилий и времени
     rare      — сложные долгосрочные цели
     legendary — исключительные достижения
────────────────────────────────────────────────────────────────── */
function checkAchievements() {
  let newUnlocked = false;

  ACHIEVEMENTS.forEach(ach => {
    if (!state.achievements.includes(ach.key) && ach.check(state)) {
      state.achievements.push(ach.key);
      state.xp += ach.xp;
      newUnlocked = true;
      setTimeout(() => {
        showToast(`🏆 Достижение: «${ach.name}» +${ach.xp} XP!`);
      }, 500);
    }
  });

  if (newUnlocked) saveState();
}

function getCurrentRank() {
  let rank = RANKS[0];
  for (const r of RANKS) {
    if (state.xp >= r.min) rank = r;
  }
  return rank;
}

function getNextRank() {
  for (let i = 0; i < RANKS.length; i++) {
    if (state.xp < RANKS[i].min) return RANKS[i];
  }
  return null;
}

function renderAchievements() {
  document.getElementById("streakNum").textContent = state.streak;

  const rank     = getCurrentRank();
  const nextRank = getNextRank();

  // Обновляем ранг-бейдж
  const rankBadge = document.getElementById("rankBadge");
  if (rankBadge) rankBadge.textContent = rank.emoji + " " + rank.name;

  // XP прогресс
  const xpStart = rank.min;
  const xpEnd   = nextRank ? nextRank.min : rank.min + 5000;
  const xpPct   = Math.min(100, Math.round(((state.xp - xpStart) / (xpEnd - xpStart)) * 100));

  document.getElementById("levelName").textContent = rank.name;
  document.getElementById("xpVal").textContent     = formatNum(state.xp) + " / " + formatNum(xpEnd) + " XP";
  document.getElementById("xpFill").style.width    = xpPct + "%";

  const xpNext = document.getElementById("xpNext");
  if (xpNext) {
    if (nextRank) {
      xpNext.textContent = "До ранга «" + nextRank.name + "»: " + formatNum(nextRank.min - state.xp) + " XP";
    } else {
      xpNext.textContent = "Максимальный ранг достигнут! 👑";
    }
  }

  const unlockedCount = ACHIEVEMENTS.filter(a => state.achievements.includes(a.key)).length;
  document.getElementById("achCount").textContent = unlockedCount + " / " + ACHIEVEMENTS.length;

  const RARITY_LABELS = { common: "Обычное", uncommon: "Необычное", rare: "Редкое", legendary: "Легендарное" };
  const RARITY_COLORS = { common: "#7a9485", uncommon: "#5dcaa5", rare: "#7f77dd", legendary: "#c6ac56" };

  document.getElementById("achGrid").innerHTML = ACHIEVEMENTS.map(ach => {
    const done = state.achievements.includes(ach.key);
    const rarityColor = RARITY_COLORS[ach.rarity] || "#7a9485";
    return `
      <div class="ach-card ${done ? "unlocked" : "locked"}">
        <div class="ach-icon">${ach.icon}</div>
        <div class="ach-name">${ach.name}</div>
        <div class="ach-desc">${ach.desc}</div>
        <div style="font-size:9px;color:${rarityColor};margin-top:4px;font-weight:600;">${RARITY_LABELS[ach.rarity]}</div>
        <div class="ach-xp-reward ${done ? "done" : "locked"}">
          ${done ? "+" + ach.xp + " XP ✓" : ach.xp + " XP"}
        </div>
      </div>`;
  }).join("");
}

/* ── 10. AI ЧАТБОТ ───────────────────────────────────────────────────
   FinBot — финансовый советник на базе Groq API (Llama 4).
   sendChat()         — отправляет сообщение, получает ответ от AI
   buildSystemPrompt()— формирует контекст: баланс, транзакции, ранг
   sendSuggestion()   — нажатие кнопки-подсказки = отправка в чат
   appendMessage()    — добавляет сообщение в UI
   appendTyping()     — показывает анимацию «печатает...»
────────────────────────────────────────────────────────────────── */
async function sendChat() {
  const input   = document.getElementById("chatInput");
  const sendBtn = document.getElementById("sendBtn");
  const text    = input.value.trim();

  if (!text) return;

  input.value       = "";
  sendBtn.disabled  = true;

  appendMessage(text, "user");
  state.chatHistory.push({ role: "user", content: text });

  const typingEl = appendTyping();

  try {
    const systemPrompt = buildSystemPrompt();

    const response = await fetch(GROQ_API_URL, {
      method: "POST",
      headers: {
        "Content-Type":  "application/json",
        "Authorization": "Bearer " + GROQ_API_KEY,
      },
      body: JSON.stringify({
        model:       GROQ_MODEL,
        max_tokens:  800,
        temperature: 0.65,
        messages: [
          { role: "system", content: systemPrompt },
          ...state.chatHistory.slice(-14),
        ],
      }),
    });

    typingEl.remove();

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      const errMsg  = errData?.error?.message || "Ошибка " + response.status;
      appendMessage("⚠️ Ошибка API: " + errMsg, "bot");
      state.chatHistory.push({ role: "assistant", content: errMsg });
    } else {
      const data  = await response.json();
      const reply = data.choices?.[0]?.message?.content || "Не получил ответ, попробуй ещё раз.";

      appendMessage(reply, "bot");
      state.chatHistory.push({ role: "assistant", content: reply });

      state.xp += 5;
      saveState();
      checkAchievements(); // может разблокировать "AI Друг"
      updateXpPill();
    }

  } catch (err) {
    typingEl.remove();
    console.error("Groq API error:", err);
    appendMessage("⚠️ Не удалось подключиться к AI. Проверь интернет или попробуй позже.", "bot");
  }

  sendBtn.disabled = false;
  scrollChatToBottom();
}

function buildSystemPrompt() {
  const expenses  = state.transactions.filter(t => t.type === "expense").reduce((s,t) => s + t.amount, 0);
  const income    = state.transactions.filter(t => t.type === "income").reduce((s,t) => s + t.amount, 0);
  const days      = calcPredictionDays();
  const topCats   = getTopCategories();
  const rank      = getCurrentRank();

  // Детальный список последних 10 транзакций
  const recentTxList = state.transactions.slice(0, 10).map(t =>
    `  - ${t.type === "expense" ? "Расход" : "Доход"}: ${t.desc} | ${formatNum(t.amount)} с | ${t.category} | ${formatDate(t.date)}`
  ).join("\n") || "  (нет транзакций)";

  // Анализ расходов по категориям
  const catTotals = {};
  state.transactions.filter(t => t.type === "expense").forEach(t => {
    catTotals[t.category] = (catTotals[t.category] || 0) + t.amount;
  });
  const catAnalysis = Object.entries(catTotals)
    .sort((a,b) => b[1] - a[1])
    .map(([cat, amt]) => `  ${cat}: ${formatNum(amt)} с`)
    .join("\n") || "  (нет расходов)";

  return `Ты — AqCoin FinBot, умный финансовый ассистент приложения AqCoin KG от команды Golden.
Ты помогаешь молодёжи Кыргызстана грамотно управлять деньгами.
Отвечай СТРОГО на русском языке. Будь дружелюбным, конкретным и мотивирующим.
Валюта — кыргызский сом (с). Используй эмодзи умеренно.
Давай развёрнутые советы — 3-6 предложений, по делу.

━━━ ПРОФИЛЬ ПОЛЬЗОВАТЕЛЯ ━━━
💰 Баланс: ${formatNum(state.balance)} с
📈 Всего доходов: ${formatNum(income)} с
📉 Всего расходов: ${formatNum(expenses)} с
🔮 Прогноз: ${days !== null ? "деньги закончатся через " + days + " дней" : "недостаточно данных"}
🏅 Ранг: ${rank.emoji} ${rank.name} (${formatNum(state.xp)} XP)
🔥 Стрик: ${state.streak} дней

━━━ РАСХОДЫ ПО КАТЕГОРИЯМ ━━━
${catAnalysis}

━━━ ПОСЛЕДНИЕ ТРАНЗАКЦИИ ━━━
${recentTxList}

━━━ ЗАДАЧА ━━━
Давай конкретные, персонализированные советы на основе реальных данных пользователя.
Если данных мало — давай общие советы по финансовой грамотности для молодёжи КР.
Умей объяснять: как вести бюджет, где экономить, как накопить на цель.`;
}

function sendSuggestion(text) {
  document.getElementById("chatInput").value = text;
  sendChat();
}

function appendMessage(text, role) {
  const el      = document.createElement("div");
  el.className  = "msg " + role;
  el.innerHTML  = escHtml(text)
    .replace(/\n/g, "<br>")
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>");
  document.getElementById("chatMessages").appendChild(el);
  scrollChatToBottom();
  return el;
}

function appendTyping() {
  const el     = document.createElement("div");
  el.className = "msg bot typing-indicator";
  el.innerHTML = '<span class="typing-dot"></span><span class="typing-dot"></span><span class="typing-dot"></span>';
  document.getElementById("chatMessages").appendChild(el);
  scrollChatToBottom();
  return el;
}

function scrollChatToBottom() {
  const c = document.getElementById("chatMessages");
  if (c) setTimeout(() => { c.scrollTop = c.scrollHeight; }, 60);
}

function getTopCategories() {
  const totals = {};
  state.transactions.filter(t => t.type === "expense").forEach(t => {
    totals[t.category] = (totals[t.category] || 0) + t.amount;
  });
  return Object.entries(totals)
    .sort((a,b) => b[1] - a[1])
    .slice(0, 3)
    .map(([cat, val]) => `${cat} (${formatNum(val)} с)`)
    .join(", ");
}

/* ── 11. ТОСТ ────────────────────────────────────────────────────────
   Всплывающие уведомления внизу экрана.
   showToast(msg) — показывает сообщение на 2.8 секунды
────────────────────────────────────────────────────────────────── */
let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById("toast");
  clearTimeout(toastTimer);
  el.textContent = msg;
  el.classList.add("show");
  toastTimer = setTimeout(() => el.classList.remove("show"), 2800);
}

/* ── 12. ВСПОМОГАТЕЛЬНЫЕ ─────────────────────────────────────────────
   Небольшие утилиты, используемые по всему коду:
   formatNum(n)              — форматирование числа (1 000 000)
   formatDate(iso)           — дата в читаемом виде (12 апр.)
   setEl(id, text)           — быстрая замена textContent по id
   escHtml(str)              — экранирование HTML-символов
   capitalize(str)           — первая буква заглавная
   plural(n, one, few, many) — склонение слова по числу
   checkNoCategory(s, cat, days) — нет трат в категории N дней
────────────────────────────────────────────────────────────────── */
function formatNum(n) {
  return Math.round(n).toLocaleString("ru-RU");
}
function formatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString("ru-RU", { day: "2-digit", month: "short" });
}
function setEl(id, text) {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}
function escHtml(str) {
  return String(str)
    .replace(/&/g,  "&amp;")
    .replace(/</g,  "&lt;")
    .replace(/>/g,  "&gt;")
    .replace(/"/g,  "&quot;");
}
function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}
function plural(n, one, few, many) {
  const mod10  = n % 10;
  const mod100 = n % 100;
  if (mod100 >= 11 && mod100 <= 14) return many;
  if (mod10 === 1) return one;
  if (mod10 >= 2 && mod10 <= 4) return few;
  return many;
}
function checkNoCategory(s, category, days) {
  const cutoff = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  return !s.transactions.some(
    t => t.category === category && t.type === "expense" && new Date(t.date) > cutoff
  );
}

/* ── 13. ИНИЦИАЛИЗАЦИЯ ───────────────────────────────────────────────
   Точка входа приложения. Вызывается при DOMContentLoaded.
   init()         — загружает состояние, рендерит UI, обновляет стрик
   updateStreak() — считает дни подряд (сравнивает с вчерашней датой)
────────────────────────────────────────────────────────────────── */
function init() {
  loadState();
  renderDashboard();
  renderCatGrid();
  updateStreak();
  console.log("✅ AqCoin KG загружен. Команда Golden 💎");
}

function updateStreak() {
  const lastKey  = "aqcoin_last_open";
  const today    = new Date().toDateString();
  const lastOpen = localStorage.getItem(lastKey);

  if (!lastOpen) {
    localStorage.setItem(lastKey, today);
    return;
  }

  if (lastOpen !== today) {
    const yesterday = new Date(Date.now() - 86400000).toDateString();
    if (lastOpen === yesterday) {
      state.streak = (state.streak || 1) + 1;
    } else {
      state.streak = 1;
    }
    localStorage.setItem(lastKey, today);
    saveState();
  }
}

document.addEventListener("DOMContentLoaded", init);
