/* Getting around: static advice, researched by Claude on 28 Nov 2026 (it changes rarely, so it lives in
   code, not in the shared state). Each stop gets a local note and its nearest stations; the country
   sheet holds the rules once. Full notes and sources: plans/transport-research.md.
   Sources: nationthailand.com (MRT card payment, Feb 2026; Chao Phraya fares, Nov 2026; taxi fares,
   Oct 2026), tisland.travel (BTS/MRT, Sep 2026), khaosodenglish.com (foodpanda exit, Apr 2025),
   trvlogue.com (Grab vs Bolt, 2026), hospitalitynet.org (Park Inn shuttle), insidesamui.com,
   islanders-properties.com (Phangan taxis, Mar 2026), 12go.asia (Chiang Mai to Pai), bento.travel (Laos,
   Aug 2026), vietnamtourism.com (Grab in Vietnam, Oct 2026), hanoitimes.vn (Xanh SM). */

export const TRANSIT_CHECKED = "28 בנובמבר 2026";

export type TransitCountry = "vn" | "th" | "la";

/** `en` is English shown on its own line (app names), so it keeps its order in right-to-left text. */
export type TransitItem = { icon: string; title: string; text?: string; en?: string; value?: string };
export type TransitBlock = { title: string; items: TransitItem[]; footer?: string };
export type CountryTransit = { name: string; title: string; intro: string; blocks: TransitBlock[] };

/** What to know about getting around in this city, and the stations near where we sleep. */
export type StopTransit = { note: string; items?: TransitItem[] };

export const STOP_TRANSIT: Record<string, StopTransit> = {
  bkk: {
    note: "ברכבות הכי מהיר, בטח בשעות העומס. מונית רק לקטע האחרון. למלון יש הסעת טוק־טוק בחינם לתחנות Nana ו־Asok.",
    items: [
      { icon: "train", title: "BTS Nana, הרכבת העילית", text: "אשראי לא עובד בשערים. קונים כרטיס בודד במכונה, במזומן, או כרטיס Rabbit. 17 עד 65 באט, עד חצות בערך. כרטיס יומי עולה בערך 150 באט בקופה, במזומן, ומשתלם רק מחמש נסיעות ב־BTS באותו יום.", value: "8 דק׳" },
      { icon: "train", title: "MRT Sukhumvit, הרכבת התחתית", text: "בלי תור רק עם כרטיס EMV: כרטיס אשראי Visa או Mastercard עם סמל ההצמדה. מצמידים אותו לשער עם הסמל TAP HERE, כל אחד כרטיס משלו, ויוצאים עם אותו כרטיס. כרטיס דביט נחשב רק מבנק תאילנדי, אז עם דביט ישראלי, Revolut או Wise עומדים בתור לאסימון בקופה. 17 עד 44 באט, 06:00 עד חצות. ליד BTS Asok.", value: "12 דק׳" },
      { icon: "boat", title: "סירה על הנהר, דגל כתום", text: "18 באט במזומן. לצ׳יינה טאון, Wat Pho ו־ICONSIAM. מגיעים אליה ב־BTS ל־Saphan Taksin." },
      { icon: "phone", title: "MuvMi", text: "טוק־טוק חשמלי שמזמינים באפליקציה, בתוך סוקומוויט בין סוי 3 לסוי 51. זול ונוח לקפיצות קצרות." },
    ],
  },
  "bkk-ny": {
    note: "ברכבות הכי מהיר. בערב השנה החדשה יש פקקים ענקיים ליד הנהר ו־Grab כמעט לא זז, אז לאייקון סיאם ובחזרה רק ברכבת ובסירה. כדאי להגיע מוקדם אחר הצהריים.",
    items: [
      { icon: "train", title: "MRT, הקו הכחול", text: "מהואי קוואנג או סות׳יסאן לאסוק (תחנת Sukhumvit) בלי החלפה, ומשם ל־Silom. נכנסים עם כרטיס אשראי Visa או Mastercard עם סמל ההצמדה, או אסימון בקופה. 17 עד 44 באט." },
      { icon: "train", title: "BTS, הרכבת העילית", text: "מאסוק לסנטרל וורלד (Chit Lom) 3 תחנות. רק מזומן או כרטיס Rabbit. 17 עד 65 באט." },
      { icon: "boat", title: "לאייקון סיאם בסירה", text: "BTS ל־Saphan Taksin, ומרציף סאתורן יוצאת סירת הסעה של אייקון סיאם, או הסירה הכתומה (18 באט). בערב השנה החדשה התורים לסירות ארוכים." },
      { icon: "train", title: "לאייקון סיאם ברכבת", text: "BTS לתחנת Krung Thon Buri, ומשם רכבת Gold Line לתחנת Charoen Nakhon, צמודה לקניון. בלילה של השנה החדשה הרכבות בדרך כלל פועלות עד מאוחר, אבל כדאי לבדוק את השעות כשמתקרבים." },
    ],
  },
  cm: {
    note: "Grab ו־Bolt עובדים. סונגתאו אדום: עוצרים ביד, אומרים לאן וסוגרים מחיר לפני שעולים, בערך 30 עד 60 באט לאדם בתוך העיר.",
    items: [
      { icon: "bus", title: "מיניוואן לפאי", text: "Prempracha מתחנת Arcade 2, או Aya עם איסוף מהמלון. בערך 150 עד 250 באט, 3 עד 4 שעות. להזמין יום לפני. 762 עיקולים: כדור נגד בחילה ולשבת מקדימה." },
    ],
  },
  pai: {
    note: "כנראה אין כאן Grab ו־Bolt, כדאי לבדוק כשמגיעים. המרכז קטן והולכים ברגל. למקומות רחוקים קטנוע, או מונית דרך המלון.",
  },
  samui: {
    note: "Grab ו־Bolt עובדים בצ׳אוונג, ורק קצת זולים ממונית. מוניות לא מפעילות מונה, אז סוגרים מחיר לפני. משדה התעופה לצ׳אוונג: 150 עד 200 באט באפליקציה, 250 עד 400 במונית.",
  },
  tao: {
    note: "אין Grab ו־Bolt. טנדרים שהם מוניות מחכים ליד הסבן־אילבן בסאירי ובמזח, והם יקרים, אז סוגרים מחיר. סאירי קטנה והולכים ברגל. הגבעות תלולות: קטנוע רק למי שמנוסה.",
  },
  phangan: {
    note: "Grab ו־Bolt לא עובדים. סונגתאו משותף מתונג סאלה להאד רין עולה בערך 100 באט לאדם, ובלילה 50 עד 100 יותר. בלילות מסיבה סוגרים מחיר לפני, ולא חוזרים על קטנוע.",
  },
};

const SCOOTER: TransitItem = {
  icon: "info", title: "קטנוע",
  text: "צריך רישיון בינלאומי, ודרגת אופנוע (A) ברישיון הישראלי. בלי זה הביטוח בדרך כלל לא משלם אחרי תאונה. קנס עד 2,000 באט על נסיעה בלי קסדה.",
};

export const COUNTRY_TRANSIT: Record<TransitCountry, CountryTransit> = {
  th: {
    name: "תאילנד",
    title: "תחבורה בתאילנד",
    intro: "בערים פותחים גם Grab וגם Bolt ומשווים: Bolt בדרך כלל זול יותר, ל־Grab יש יותר נהגים. באיים קו טאו וקו פנגן שתי האפליקציות לא עובדות.",
    blocks: [
      {
        title: "מוניות ונסיעות",
        items: [
          { icon: "phone", title: "Bolt", text: "בדרך כלל 10% עד 40% זול מ־Grab. בעיירות קטנות יש פחות נהגים." },
          { icon: "phone", title: "Grab", text: "הכי הרבה נהגים. אשראי זר עובד באפליקציה, וגם מזומן." },
          { icon: "car", title: "מונית עם מונה", text: "מבקשים meter. אם הנהג מסרב, לוקחים מונית אחרת.", value: "35 ฿ פתיחה" },
          { icon: "car", title: "טוק־טוק", text: "סוגרים מחיר לפני שעולים." },
          SCOOTER,
        ],
      },
      {
        title: "אוכל והזמנות",
        items: [
          { icon: "fork", title: "משלוחי אוכל", en: "GrabFood  LINE MAN", text: "foodpanda כבר לא פועלת בתאילנד, היא יצאה ב־2025." },
          { icon: "fork", title: "הזמנת מקום במסעדה", en: "Hungry Hub", text: "מחיר קבוע ובלי תשלום מראש. חזק במיוחד בבופה בבנגקוק." },
        ],
      },
      {
        title: "מעבורות וטיסות",
        items: [
          { icon: "boat", title: "12Go", text: "כרטיסים למעבורות, מיניוואנים ורכבות. אפשר גם ישר באתר של החברה." },
          { icon: "boat", title: "בין סמוי, טאו ופנגן", en: "Lomprayah  Seatran  Songserm", text: "Lomprayah הכי מהירה, Songserm הכי זולה. בנובמבר ובדצמבר הים גבוה: כדור נגד בחילה לפני." },
          { icon: "flight", title: "טיסות פנים", text: "באתר של חברת התעופה. לסמוי טסה בעיקר Bangkok Airways, ולכן זה יקר." },
        ],
      },
    ],
  },
  vn: {
    name: "וייטנאם",
    title: "תחבורה בווייטנאם",
    intro: "Grab הכי קל לזרים, לנסיעות ולאוכל. כדאי להשוות עם Be, ובגשם להזמין Xanh SM, שהמחיר שלה לא קופץ.",
    blocks: [
      {
        title: "מוניות ונסיעות",
        items: [
          { icon: "phone", title: "Grab", text: "עובד בהאנוי, הו צ׳י מין ודה נאנג. בהוי אן מחכים הרבה, ובסאפה כמעט אין. אשראי זר בדרך כלל עובד, כרטיס דביט לפעמים לא. מזומן תמיד עובד." },
          { icon: "phone", title: "Be", text: "לרוב הכי זול, בעיקר על קטנוע." },
          { icon: "phone", title: "Xanh SM", text: "מוניות וקטנועים חשמליים ירוקים, במחיר קבוע בלי תוספת עומס. ייתכן שלא מקבלת אשראי זר, אז כדאי מזומן." },
        ],
      },
      {
        title: "אוכל",
        items: [
          { icon: "fork", title: "משלוחי אוכל", en: "GrabFood  ShopeeFood", text: "GrabFood הכי קל לזרים." },
        ],
      },
    ],
  },
  la: {
    name: "לאוס",
    title: "תחבורה בלאוס",
    intro: "בלאוס אין Grab. האפליקציה המקומית היא LOCA, ובכל מקום אחר טוק־טוק עם מחיר שסוגרים לפני.",
    blocks: [
      {
        title: "מוניות ונסיעות",
        items: [
          { icon: "phone", title: "LOCA", text: "בוויינטיאן, לואנג פראבנג, ואנג ויאנג ופאקסה. עובדת עם מספר טלפון זר. מזומן, QR או אשראי (בתוספת 4%)." },
          { icon: "phone", title: "Green SM", text: "מוניות חשמליות, רק בוויינטיאן ובוואנג ויאנג." },
          { icon: "car", title: "טוק־טוק", text: "לסגור מחיר לפני, ולוודא אם הוא לאדם או לכל הרכב." },
        ],
      },
      {
        title: "הרכבת לסין",
        footer: "הקו עובר בין ויינטיאן, ואנג ויאנג ולואנג פראבנג.",
        items: [
          { icon: "train", title: "כרטיסים", text: "באפליקציה LCR Ticket עם פרטי הדרכון, בקופה בעיר (מזומן בלבד), או דרך המלון ו־12Go בתוספת. המכירה נפתחת 7 ימים לפני, והרכבות המהירות נגמרות מהר." },
          { icon: "info", title: "ביום הנסיעה", text: "להגיע שעה לפני לבדיקה הביטחונית, עם הדרכון. סיגריה אלקטרונית אסורה." },
        ],
      },
      {
        title: "אוכל ומעבר מתאילנד",
        items: [
          { icon: "fork", title: "משלוחי אוכל", en: "foodpanda  Chompa", text: "רק בוויינטיאן." },
          { icon: "train", title: "מנונג קאי", text: "רכבת על הגשר לוויינטיאן, או אוטובוס." },
          { icon: "boat", title: "מצ׳יאנג קונג", text: "חוצים להואי שאי, ומשם סירה איטית של יומיים ללואנג פראבנג." },
        ],
      },
    ],
  },
};

export const isTransitCountry = (c: string): c is TransitCountry => Object.hasOwn(COUNTRY_TRANSIT, c);
