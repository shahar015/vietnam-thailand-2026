/* Cash and ATMs: static advice, researched by Claude on 27-28 Nov 2026 (it changes rarely, so it lives in
   code, not in the shared state). Each Thailand stop gets a local note and a Google Maps search; the
   country sheet holds the rules once.
   Sources: wise.com/gb/blog/atms-in-thailand, chiangmaicitylife.com (AEON fee), thelongestwayhome.com
   (Money in Thailand 2026), trvlogue.com (SuperRich Asok vs airport, 2026), BCEL fee schedule (bcel.com.la),
   you.co/sg/blog/laos-atm-withdrawal-guide, thefunkyturtle.com (Koh Tao ATMs). The airport Kasikorn screen
   (350 THB fee, 31.28 THB/USD offered while the market was about 34.02) was seen by Shahar on 28 Nov 2026. */

export const MONEY_CHECKED = "28 בנובמבר 2026";

export type MoneyCountry = "th" | "la";

/** `en` is English text shown on its own line (a button label, a list of bank names), so it keeps its
    order in right-to-left text. */
export type MoneyItem = { title: string; text?: string; en?: string; value?: string };
export type MoneyBlock = { title: string; items: MoneyItem[]; footer?: string };
export type CountryMoney = { name: string; title: string; intro: string; blocks: MoneyBlock[] };

/** What to know about cash in this city, and what to search for on the map. */
export type StopMoney = { note: string; search: { query: string; label: string }[] };

export const STOP_MONEY: Record<string, StopMoney> = {
  bkk: {
    note: "כספומטים של AEON יש בתוך Big C ו־Lotus's. דולרים מחליפים ב־SuperRich: הסניף הראשי ברצ'דמרי, ליד סיאם, או הסניף באסוק בסוקומוויט.",
    search: [{ query: "AEON ATM", label: "כספומטים של AEON" }, { query: "SuperRich", label: "סניפים של SuperRich" }],
  },
  "bkk-ny": {
    note: "כספומטים של AEON יש בתוך Big C ו־Lotus's. דולרים מחליפים ב־SuperRich: הסניף הראשי ברצ'דמרי, ליד סיאם, או הסניף באסוק. בערב השנה החדשה כדאי להגיע עם מזומן: ליד אייקון סיאם יהיו תורים לכספומטים.",
    search: [{ query: "AEON ATM", label: "כספומטים של AEON" }, { query: "SuperRich", label: "סניפים של SuperRich" }],
  },
  cm: {
    note: "יש AEON בתוך Big C ו־Lotus's. בפאי, העצירה הבאה, משלמים בעיקר במזומן, אז כדאי למשוך כאן לפני שיוצאים.",
    search: [{ query: "AEON ATM", label: "כספומטים של AEON" }],
  },
  pai: {
    note: "בפאי משלמים בעיקר במזומן: גסטהאוסים, אוכל רחוב והשוק. במרכז יש כספומטים של בנקים רגילים, בעמלה של 220 עד 250 באט. הכי טוב להגיע עם מזומן מצ'יאנג מאי.",
    search: [{ query: "ATM", label: "כספומטים במרכז" }],
  },
  samui: {
    note: "יש AEON בתוך Big C ו־Lotus's. באיים הבאים, קו טאו וקו פנגן, ברים ומקומות קטנים רוצים מזומן, אז זה המקום למלא את הארנק.",
    search: [{ query: "AEON ATM", label: "כספומטים של AEON" }],
  },
  tao: {
    note: "באי יש עשרות כספומטים, בעיקר בסאירי ובמה האד, כולם בעמלה הרגילה (בערך 220 באט). מקומות קטנים מעדיפים מזומן.",
    search: [{ query: "ATM", label: "כספומטים קרובים" }],
  },
  phangan: {
    note: "ברים על החוף והמסיבות (הארמוני ומג'יק פורסט) עובדים במזומן. כדאי למשוך ביום, לפני ערב המסיבה, ולא בלילה עצמו ליד הכניסה.",
    search: [{ query: "ATM", label: "כספומטים קרובים" }],
  },
};

export const COUNTRY_MONEY: Record<MoneyCountry, CountryMoney> = {
  th: {
    name: "תאילנד",
    title: "כסף בתאילנד",
    intro: "בתאילנד אין כספומט בלי עמלה לכרטיס זר, כמו VPBank בווייטנאם. כל בנק גובה עמלה קבועה על כל משיכה, ולכן מה שחוסך הכי הרבה הוא למשוך מעט פעמים, בסכומים גדולים.",
    blocks: [
      {
        title: "כמה עולה משיכה, בבאט",
        items: [
          { title: "AEON", text: "הזול ביותר. עד 20,000 באט במשיכה. מכונות ורודות־סגולות, בעיקר בתוך סופרים כמו Big C ו־Lotus's ובקניונים.", value: "150" },
          { title: "בנקים אחרים", en: "Bangkok Bank  Krungsri  Kasikorn  SCB  Krungthai", value: "220 עד 250" },
          { title: "שדה התעופה", text: "כך הופיע בכספומט של Kasikorn בסוברנבומי ב־28 בנובמבר.", value: "350" },
        ],
        footer: "על העמלה של הכספומט נוספות העמלות של הכרטיס שלכם (משיכת מזומן בחו״ל והמרה).",
      },
      {
        title: "ליד המכונה",
        items: [
          { title: "לא מאשרים את ההמרה של הכספומט", text: "כשמופיע שער ושאלה אם להמשיך איתו, בוחרים בכפתור הזה. בסוברנבומי הוצע 31.28 באט לדולר כשהשער בשוק היה בערך 34, כלומר בערך 8% יותר יקר.", en: "No, continue without conversion" },
          { title: "מושכים את המקסימום", text: "העמלה קבועה: על 20,000 באט עמלה של 220 באט היא בערך 1%, ועל 5,000 באט היא כבר 4.4%." },
          { title: "לא מחפשים AEON בכל העיר", text: "ההפרש מבנק רגיל הוא 70 עד 100 באט. משיכה גדולה בבנק שבדרך עדיפה על נסיעה מיוחדת." },
        ],
      },
      {
        title: "דולרים במזומן",
        items: [
          { title: "SuperRich", text: "השער הכי טוב לדולרים. שטרות של 100$ (וגם 50$) מקבלים שער טוב יותר משטרות קטנים, והם צריכים להיות נקיים ולא מקומטים." },
          { title: "בשדה התעופה", text: "לא באולם הנוסעים הנכנסים. הדלפקים בקומה B, ליד הרכבת לעיר, נותנים שער הרבה יותר טוב. מחליפים שם רק את מה שצריך עד העיר." },
        ],
      },
      {
        title: "תשלום בכרטיס",
        items: [
          { title: "תוספת של 3%", text: "הרבה עסקים מוסיפים בערך 3% על תשלום בכרטיס. כשיש דולרים במזומן, במקומות כאלה עדיף מזומן." },
          { title: "משלמים בבאט", text: "אם המסוף מציע לחייב בשקלים או בדולרים, בוחרים בבאט. זה אותו טריק כמו בכספומט." },
        ],
      },
    ],
  },
  la: {
    name: "לאוס",
    title: "כסף בלאוס",
    intro: "בלאוס הדולר במזומן שווה הכי הרבה, והכספומטים מוגבלים ויקרים. כדאי להיכנס עם דולרים, ולמשוך רק אם חייבים.",
    blocks: [
      {
        title: "מה להביא",
        items: [
          { title: "דולרים נקיים", text: "שטרות של 100$ מקבלים את השער הכי טוב. שטרות ישנים או מקומטים לא מתקבלים או מקבלים שער נמוך." },
          { title: "ויזה בכניסה", text: "משלמים בדולרים. בבאט או בקיפ השער גרוע." },
        ],
      },
      {
        title: "כספומטים",
        items: [
          { title: "BCEL", text: "עד בערך 2 מיליון קיפ (בערך 90$) במשיכה, ולכן צריך הרבה משיכות קטנות.", value: "30,000 קיפ" },
          { title: "בעיירות קטנות", text: "יש מעט כספומטים, והם לא אמינים (הפסקות חשמל). לא לסמוך עליהם." },
        ],
        footer: "גם כאן בוחרים בלי המרה של הכספומט, כדי שהמשיכה תהיה בקיפ.",
      },
      {
        title: "איפה ובמה משלמים",
        items: [
          { title: "החלפה בסניפי BCEL", text: "השער הכי טוב במדינה." },
          { title: "באט תאילנדי", text: "מקבלים אותו בלואנג פרבנג, בוואנג וינג ובמעבר הגבול, בשער פחות טוב. נוח לשארית מתאילנד." },
          { title: "קיפ", text: "לקניות קטנות ביום־יום. קשה להחליף אותו בחזרה, אז כדאי לגמור אותו לפני שיוצאים." },
        ],
      },
    ],
  },
};

export const mapsSearch = (query: string, ll: [number, number]) =>
  `https://www.google.com/maps/search/${encodeURIComponent(query)}/@${ll[0]},${ll[1]},15z`;
