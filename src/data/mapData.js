export const RUNWAY_CENTER = { lat: 32.663, lng: 35.170 };
const KM_PER_DEG_LAT = 111.32;
const KM_PER_DEG_LNG = 111.32 * Math.cos((32.7 * Math.PI) / 180);

// Planned runway heading 300°/120° (per NTA noise forecast תחזית רעש נת״י)
const RUNWAY_TRUE_HEADING = 120;
const ROTATION_RAD = ((90 - RUNWAY_TRUE_HEADING) * Math.PI) / 180;
const COS_ROT = Math.cos(ROTATION_RAD);
const SIN_ROT = Math.sin(ROTATION_RAD);

// Asymmetric zones calibrated from NTA noise forecast map (ITM grid)
// Noise extends much further toward WNW (heading 300°, coast approach)
// than toward ESE (heading 120°, valley departure)
export const NOISE_ZONES = [
  { level: 75, eseKm: 1.5,  wnwKm: 1.5,  minorKm: 0.6,  color: '#dc2626', fillColor: '#ef4444', label: '75 Ldn' },
  { level: 70, eseKm: 2.5,  wnwKm: 3.5,  minorKm: 1.2,  color: '#ea580c', fillColor: '#f97316', label: '70 Ldn' },
  { level: 65, eseKm: 3.5,  wnwKm: 9.0,  minorKm: 2.8,  color: '#d97706', fillColor: '#f59e0b', label: '65 Ldn' },
  { level: 60, eseKm: 8.5,  wnwKm: 24.5, minorKm: 5.5,  color: '#ca8a04', fillColor: '#eab308', label: '60 Ldn' },
  { level: 55, eseKm: 14.0, wnwKm: 36.0, minorKm: 11.5, color: '#a3a30a', fillColor: '#facc15', label: '55 Ldn' },
];

export function generateEllipsePolygon(zone, numPoints = 96) {
  const points = [];
  for (let i = 0; i <= numPoints; i++) {
    const angle = (2 * Math.PI * i) / numPoints;
    const cosA = Math.cos(angle);
    const a = cosA >= 0 ? zone.eseKm : zone.wnwKm;
    const rawX = a * cosA;
    const rawY = zone.minorKm * Math.sin(angle);
    const dxKm = rawX * COS_ROT - rawY * SIN_ROT;
    const dyKm = rawX * SIN_ROT + rawY * COS_ROT;
    const lat = RUNWAY_CENTER.lat + dyKm / KM_PER_DEG_LAT;
    const lng = RUNWAY_CENTER.lng + dxKm / KM_PER_DEG_LNG;
    points.push([lat, lng]);
  }
  return points;
}

export function getNoiseZone(lat, lng) {
  const dxKm = (lng - RUNWAY_CENTER.lng) * KM_PER_DEG_LNG;
  const dyKm = (lat - RUNWAY_CENTER.lat) * KM_PER_DEG_LAT;

  const alignedX = dxKm * COS_ROT + dyKm * SIN_ROT;
  const alignedY = -dxKm * SIN_ROT + dyKm * COS_ROT;

  for (const zone of NOISE_ZONES) {
    const a = alignedX >= 0 ? zone.eseKm : zone.wnwKm;
    const val = (alignedX / a) ** 2 + (alignedY / zone.minorKm) ** 2;
    if (val <= 1) return zone.level;
  }
  return null;
}

export const VILLAGES = [
  // Coordinates verified from Wikipedia / GeoHack
  { name: 'רמת דוד', lat: 32.6666, lng: 35.1833, type: 'קיבוץ' },
  { name: 'כפר יהושע', lat: 32.6836, lng: 35.1539, type: 'מושב' },
  { name: 'יפעת', lat: 32.6764, lng: 35.2244, type: 'קיבוץ' },
  { name: 'כפר גדעון', lat: 32.6433, lng: 35.2911, type: 'מושב' },
  { name: 'שדה יעקב', lat: 32.6967, lng: 35.1411, type: 'מושבה' },
  { name: 'בית שערים', lat: 32.6961, lng: 35.1772, type: 'מושב' },
  { name: 'נהלל', lat: 32.6908, lng: 35.1961, type: 'מושב' },
  { name: 'שמשית', lat: 32.7325, lng: 35.2465, type: 'ישוב קהילתי' },
  { name: 'אלונים', lat: 32.7197, lng: 35.1439, type: 'קיבוץ' },
  { name: 'רמת ישי', lat: 32.7033, lng: 35.1650, type: 'עיר' },
  { name: 'נווה יער', lat: 32.7130, lng: 35.1480, type: 'מרכז מחקר חקלאי' },
  { name: 'קריית טבעון', lat: 32.7162, lng: 35.1275, type: 'עיר' },
  { name: 'כפר ברוך', lat: 32.6464, lng: 35.1894, type: 'מושב' },
  { name: 'תמרת', lat: 32.7033, lng: 35.2250, type: 'ישוב קהילתי' },
  { name: 'הושעיה', lat: 32.7583, lng: 35.2933, type: 'ישוב קהילתי' },
  { name: 'גבת', lat: 32.6753, lng: 35.2117, type: 'קיבוץ' },
  { name: 'אלוני אבא', lat: 32.7294, lng: 35.1717, type: 'מושב שיתופי' },
  { name: 'הרדוף', lat: 32.7060, lng: 35.1000, type: 'קיבוץ' },
  { name: 'בלפוריה', lat: 32.6303, lng: 35.2964, type: 'מושב' },
  { name: 'מגדל העמק', lat: 32.6764, lng: 35.2410, type: 'עיר' },
  { name: 'עפולה', lat: 32.6080, lng: 35.2920, type: 'עיר' },
  { name: 'נצרת', lat: 32.7020, lng: 35.3040, type: 'עיר' },
  { name: 'יקנעם', lat: 32.6594, lng: 35.1114, type: 'עיר' },
  { name: 'גניגר', lat: 32.6639, lng: 35.2583, type: 'קיבוץ' },
  { name: 'מרחביה', lat: 32.6058, lng: 35.3072, type: 'קיבוץ' },
  { name: 'ציפורי', lat: 32.7456, lng: 35.2786, type: 'מושב' },
  { name: 'כפר החורש', lat: 32.7015, lng: 35.2730, type: 'קיבוץ' },
  { name: 'כפר תבור', lat: 32.6880, lng: 35.4170, type: 'מושבה' },
  { name: 'דבוריה', lat: 32.6919, lng: 35.3717, type: 'מועצה מקומית' },
  { name: 'נוף הגליל', lat: 32.7134, lng: 35.3212, type: 'עיר' },
  // NW corridor — Haifa hills
  { name: 'רכסים', lat: 32.7488, lng: 35.1008, type: 'עיר' },
  { name: 'נשר', lat: 32.7711, lng: 35.0394, type: 'עיר' },
  { name: 'שער העמקים', lat: 32.7231, lng: 35.1133, type: 'קיבוץ' },
  { name: 'כפר המכבי', lat: 32.7903, lng: 35.1156, type: 'קיבוץ' },
  { name: 'יגור', lat: 32.7440, lng: 35.0870, type: 'קיבוץ' },
  { name: 'קריית אתא', lat: 32.8100, lng: 35.1100, type: 'עיר' },
  { name: 'טירת כרמל', lat: 32.7600, lng: 35.0250, type: 'עיר' },
  // Valley — additional settlements
  { name: 'בית לחם הגלילית', lat: 32.7346, lng: 35.1913, type: 'מושב' },
  { name: 'גבעת אלה', lat: 32.7217, lng: 35.2436, type: 'ישוב קהילתי' },
  { name: 'תל עדשים', lat: 32.6553, lng: 35.3011, type: 'מושב' },
  { name: 'כפר יחזקאל', lat: 32.5672, lng: 35.3589, type: 'מושב' },
  { name: 'איכסאל', lat: 32.6830, lng: 35.3170, type: 'מועצה מקומית' },
  { name: 'כפר כנא', lat: 32.7500, lng: 35.3500, type: 'מועצה מקומית' },
  { name: 'ריינה', lat: 32.7330, lng: 35.3050, type: 'מועצה מקומית' },
  { name: 'זרזיר', lat: 32.7000, lng: 35.2270, type: 'מועצה מקומית' },
  { name: 'מזרע', lat: 32.6800, lng: 35.2000, type: 'מושב' },
  { name: 'הזורעים', lat: 32.6720, lng: 35.2120, type: 'מושב' },
  { name: 'הסוללים', lat: 32.7180, lng: 35.1100, type: 'קיבוץ' },
  { name: 'אלון הגליל', lat: 32.7400, lng: 35.1450, type: 'ישוב קהילתי' },
  { name: 'כפר ביאליק', lat: 32.7900, lng: 35.0950, type: 'מועצה מקומית' },
  { name: 'כפר הנוער הדתי', lat: 32.7080, lng: 35.1350, type: 'כפר נוער' },
].map(v => ({ ...v, zone: getNoiseZone(v.lat, v.lng) }))
  .sort((a, b) => a.name.localeCompare(b.name, 'he'));

export const BUILDING_COUNTS = {
  55: 6173,
  60: 6000,
  65: 3349,
  70: 538,
  75: 25,
};

export const DB_COMPARISONS = {
  75: { text: 'משאית כבדה חולפת במרחק 15 מטר', peak: '~105 dB', icon: '🔊' },
  70: { text: 'שואב אבק פועל ברציפות ליד האוזן', peak: '~100 dB', icon: '🔊' },
  65: { text: 'כביש סואן עם תנועה כבדה', peak: '~95 dB', icon: '🔉' },
  60: { text: 'מכונת כביסה פועלת בחדר הסמוך', peak: '~85 dB', icon: '🔉' },
  55: { text: 'מזגן רועש שפועל ללא הפסקה', peak: '~75 dB', icon: '🔈' },
};

export const ZONE_IMPACTS = {
  75: {
    severity: 'קריטי',
    severityClass: 'bg-red-600',
    flyoverNote: 'בשעות השיא, מטוס יחלוף כל 3-5 דקות. רמת רעש שיא של כ-105 דציבל — כמו עמידה ליד רמקול בהופעת רוק.',
    health: [
      'סכנה ממשית לנזק בלתי הפיך לשמיעה בחשיפה ממושכת',
      'הפרעות שינה כרוניות — חוסר שינה מתמשך הפוגע בכל מערכות הגוף',
      'סיכון מוגבר פי 3 למחלות לב וכלי דם (לפי ארגון הבריאות העולמי)',
      'לחץ דם גבוה כרוני, עלייה ברמות קורטיזול',
      'סיכון מוגבר לסרטן כתוצאה מלחץ כרוני וזיהום אוויר מצטבר',
      'פגיעה חמורה בהתפתחות קוגניטיבית של ילדים — ירידה בהישגים לימודיים',
      'עלייה דרמטית בסימפטומים של ADHD בילדים (מחקר פרופ\' אביטל, הטכניון)',
      'פגיעה בזיכרון לטווח קצר ובריכוז — השפעה על תפקוד יומיומי',
    ],
    environment: [
      'הרס מוחלט של בתי גידול לחיות בר בליבת העמק',
      'פגיעה קטלנית בנתיב נדידת חצי מיליארד ציפורים בין אירופה לאפריקה',
      'סכנת הכחדה לציפורים נדירות הקוננות באזור — עקב רעש, אורות וזיהום',
      'זיהום אוויר כבד מפליטות דלק סילוני — חלקיקים עדינים, תחמוצות חנקן',
      'המבנה הטופוגרפי "הקערתי" של העמק ייצור כליאת מזהמים ורעש',
      'פגיעה אנושה במסדרון האקולוגי הייחודי של עמק יזרעאל',
      'סכנת התנגשות מטוס-ציפור גבוהה ביותר — "שדה תעופה ברמת דוד זו קטסטרופה" (פרופ\' יוסי לשם)',
    ],
    agriculture: [
      'הפקעת אדמות חקלאיות מיידית — אובדן בלתי הפיך של קרקע פוריה',
      'סגירת כלל הרפתות והלולים — חובה לפי תקנות רת"א בשל סכנת ציפורים למטוסים',
      'פגיעה קשה במשק חלב מהגדולים במדינה (~25,000 פרות באזור)',
      'איסור על גידולים המושכים ציפורים — פגיעה ב-250,000 דונם חקלאיים',
      'אובדן מקור פרנסה לאלפי חקלאים ומשפחותיהם',
    ],
    community: [
      'פגיעה בלתי הפיכה ב"רוח היזרעאלית" — אורח חיים כפרי-קהילתי ייחודי',
      'ירידת ערך נכסים של עד 30-40% — נזק כלכלי אישי עצום',
      'בריחת תושבים מהאזור, פירוק קהילות ותיקות',
      'חוסר יכולת לקיים פעילות חוץ, טיולים, ספורט',
      'פגיעה קשה באיכות ההוראה — רעש בשיעורים, ירידה בביצועי תלמידים',
      'פגיעה באקלים בית הספר ובעבודת המורים (ד"ר נועה ציון, אורנים)',
    ],
  },
  70: {
    severity: 'חמור מאוד',
    severityClass: 'bg-orange-600',
    flyoverNote: 'בשעות השיא, מטוס כל 3-5 דקות. רעש שיא של כ-100 דציבל — כמו אופנוע מירוץ חולף לידכם.',
    health: [
      'סיכון משמעותי לפגיעה בשמיעה בחשיפה ארוכת טווח',
      'הפרעות שינה חוזרות — קושי להירדם והתעוררויות חוזרות',
      'סיכון מוגבר פי 2.5 למחלות לב וכלי דם',
      'עלייה בלחץ הדם ובהורמוני סטרס',
      'פגיעה בהתפתחות קוגניטיבית בילדים — קריאה, הבנה וזיכרון',
      'סימפטומים מוגברים של חרדה, מתח ודיכאון',
      'עלייה בתחלואה הכללית ובעלויות הרפואיות',
    ],
    environment: [
      'פגיעה חמורה בבתי גידול של חיות בר ובמסדרון האקולוגי',
      'שיבוש חמור של נתיבי נדידת ציפורים ואתרי קינון',
      'זיהום אוויר מפליטות — חלקיקים עדינים PM2.5 וגזי חממה',
      'רעש סביבתי מתמשך הפוגע בכל מערכת אקולוגית באזור',
      'סיכון גבוה להתנגשויות מטוס-ציפור',
    ],
    agriculture: [
      'הגבלות חמורות על סוגי הגידולים החקלאיים (תמ"א 15)',
      'סגירת רפתות ולולים בסמיכות לשדה',
      'פגיעה חמורה במשקי החלב והעופות באזור',
      'ירידה בתפוקה החקלאית עקב מגבלות תכנוניות',
      'אובדן שטחים חקלאיים לטובת תשתיות שדה התעופה',
    ],
    community: [
      'ירידה משמעותית בערך הנדל"ן — עד 25-35%',
      'פגיעה קשה באיכות החיים — רעש מתמשך לאורך היום',
      'שחיקה של המרקם הקהילתי וה"רוח היזרעאלית"',
      'הגבלות על בנייה ופיתוח ביישובים',
      'פגיעה בתפקוד מוסדות חינוך — ירידה בהישגים',
    ],
  },
  65: {
    severity: 'חמור',
    severityClass: 'bg-amber-600',
    flyoverNote: 'מטוס כל 3-5 דקות בשעות השיא. רעש שיא של כ-95 דציבל — כמו מסור חשמלי פועל.',
    health: [
      'הפרעות שינה — התעוררויות בלילה, קושי להירדם מחדש',
      'סיכון מוגבר של כ-50% למחלות לב',
      'לחץ כרוני ועלייה ברמות קורטיזול',
      'פגיעה בריכוז ובזיכרון — השפעה על תפקוד בעבודה ובלימודים',
      'ירידה בביצועי קריאה והבנת הנקרא בילדים',
      'עייפות כרונית עקב הפרעות שינה',
    ],
    environment: [
      'שיבוש נתיבי נדידת ציפורים ופעילות חיות בר',
      'זיהום אוויר מצטבר מפליטות מטוסים',
      'פגיעה בשטחים הפתוחים ובנוף המורשת של העמק',
      'רעש סביבתי הפוגע באיכות המרחב הפתוח',
    ],
    agriculture: [
      'הגבלות על סוגי גידולים — איסור על גידולים המושכים ציפורים',
      'פגיעה בתפוקות חקלאיות ובאיכות התוצרת',
      'ירידה בכדאיות הכלכלית של עיבוד חקלאי',
      'הגבלות תכנוניות על הרחבת משקים',
    ],
    community: [
      'ירידה בערכי נדל"ן — כ-15-25%',
      'פגיעה באיכות החיים — קושי לנהל שיחה בחוץ בזמן מעבר מטוס',
      'הגבלות בנייה ופיתוח עתידי של היישוב',
      'פגיעה בחוויית הלמידה בבתי ספר ובגני ילדים',
    ],
  },
  60: {
    severity: 'בינוני-גבוה',
    severityClass: 'bg-yellow-600',
    flyoverNote: 'מטוס כל 3-5 דקות בשעות השיא. רעש שיא של כ-85 דציבל — כמו צפירת רכב מתמשכת.',
    health: [
      'הפרעות שינה — במיוחד בשעות הלילה המאוחרות ובבוקר המוקדם',
      'סיכון מוגבר של כ-30% למחלות לב בחשיפה ארוכת טווח',
      'עלייה ברמות מתח ועצבנות',
      'פגיעה בריכוז וביכולת למידה בילדים',
      'שינויים בדפוסי שינה — שינה קלה ולא מרעננת',
    ],
    environment: [
      'הרחקת חיות בר מאזורי מחייה מסורתיים',
      'פגיעה באיכות המרחב הפתוח והנוף הכפרי',
      'זיהום אוויר מצטבר ברמה בינונית',
      'פגיעה באתרי קינון של ציפורים באזור',
    ],
    agriculture: [
      'הגבלות תכנוניות על שימושי קרקע',
      'ירידה בכדאיות של חלק מענפי החקלאות',
      'מגבלות על הקמת לולים ורפתות חדשים',
    ],
    community: [
      'ירידה בערכי נדל"ן — כ-10-20%',
      'פגיעה בשלווה הכפרית ובאיכות החיים',
      'הגבלות על פיתוח היישוב',
      'מטרד רעש ביום ובלילה',
    ],
  },
  55: {
    severity: 'בינוני',
    severityClass: 'bg-yellow-500',
    flyoverNote: 'מטוס כל 3-5 דקות בשעות השיא. רעש שיא של כ-75 דציבל — כמו צעקה חזקה ממרחק קצר.',
    health: [
      'הפרעות שינה קלות — התעוררויות מזדמנות',
      'עלייה קלה בסיכון למחלות לב בחשיפה ממושכת',
      'מתח ועצבנות — במיוחד בזמן מעבר מטוסים',
      'פגיעה בריכוז בזמן למידה ועבודה',
    ],
    environment: [
      'שיבוש דפוסי פעילות של חיות בר',
      'פגיעה בחוויית הטבע והשקט הכפרי',
      'זיהום אוויר קל מפליטות מטוסים',
    ],
    agriculture: [
      'הגבלות תכנוניות עתידיות על שימושי קרקע',
      'חשש מהרחבת שדה התעופה לעבר אזורים נוספים',
    ],
    community: [
      'ירידה בערכי נדל"ן — כ-5-15%',
      'פגיעה באווירה הכפרית השלווה',
      'חשש מפיתוח עתידי שיחריף את המצב',
    ],
  },
};

export const OUTSIDE_ZONE_INFO = {
  title: 'אזור ללא חשיפה ישירה לרעש — אך עדיין מושפע',
  description: 'גם אם הישוב שלך לא נמצא בתחום הרעש הישיר, ההקמה של שדה תעופה בינלאומי בעמק יזרעאל תשפיע על כל תושבי האזור:',
  impacts: [
    'פגיעה סביבתית — זיהום אוויר, פגיעה בנדידת ציפורים ובמערכת האקולוגית של כל העמק',
    'פגיעה כלכלית — הרס ענף החקלאות, אובדן 250,000 דונם שטחים חקלאיים',
    'פגיעה חברתית — שינוי אופי האזור מכפרי-חקלאי לתעשייתי',
    'פגיעה בביטחון — העמק בטווח רקטות וטילים, סגירת מרחב אווירי בעימות',
    'פגיעה במורשת — עמק יזרעאל הוא ערש ההתיישבות והציונות',
    'ירידה בערכי נדל"ן באזור כולו',
    'עומס תחבורתי כבד על כבישי האזור',
  ],
};

export const MAP_CENTER = { lat: 32.710, lng: 35.150 };
export const DEFAULT_ZOOM = 11;

export function playJetFlyover(zoneLevel) {
  const volumeScales = { 55: 0.12, 60: 0.22, 65: 0.38, 70: 0.6, 75: 0.85 };
  const vol = volumeScales[zoneLevel] || 0.1;
  const duration = 12;

  const ctx = new (window.AudioContext || window.webkitAudioContext)();

  const bufferSize = ctx.sampleRate * duration;
  const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = noiseBuffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }

  const noiseSource = ctx.createBufferSource();
  noiseSource.buffer = noiseBuffer;

  const bandpass = ctx.createBiquadFilter();
  bandpass.type = 'bandpass';
  bandpass.frequency.setValueAtTime(300, ctx.currentTime);
  bandpass.frequency.linearRampToValueAtTime(600, ctx.currentTime + duration * 0.4);
  bandpass.frequency.linearRampToValueAtTime(250, ctx.currentTime + duration);
  bandpass.Q.value = 0.7;

  const lowpass = ctx.createBiquadFilter();
  lowpass.type = 'lowpass';
  lowpass.frequency.value = 2000;

  const rumble = ctx.createOscillator();
  rumble.type = 'sawtooth';
  rumble.frequency.setValueAtTime(60, ctx.currentTime);
  rumble.frequency.linearRampToValueAtTime(90, ctx.currentTime + duration * 0.4);
  rumble.frequency.linearRampToValueAtTime(50, ctx.currentTime + duration);

  const rumbleGain = ctx.createGain();
  rumbleGain.gain.setValueAtTime(0, ctx.currentTime);
  rumbleGain.gain.linearRampToValueAtTime(vol * 0.4, ctx.currentTime + duration * 0.3);
  rumbleGain.gain.linearRampToValueAtTime(vol * 0.6, ctx.currentTime + duration * 0.45);
  rumbleGain.gain.linearRampToValueAtTime(vol * 0.3, ctx.currentTime + duration * 0.7);
  rumbleGain.gain.linearRampToValueAtTime(0, ctx.currentTime + duration);

  const whine = ctx.createOscillator();
  whine.type = 'sine';
  whine.frequency.setValueAtTime(800, ctx.currentTime);
  whine.frequency.linearRampToValueAtTime(1200, ctx.currentTime + duration * 0.4);
  whine.frequency.linearRampToValueAtTime(600, ctx.currentTime + duration);

  const whineGain = ctx.createGain();
  whineGain.gain.setValueAtTime(0, ctx.currentTime);
  whineGain.gain.linearRampToValueAtTime(vol * 0.15, ctx.currentTime + duration * 0.3);
  whineGain.gain.linearRampToValueAtTime(vol * 0.25, ctx.currentTime + duration * 0.45);
  whineGain.gain.linearRampToValueAtTime(vol * 0.1, ctx.currentTime + duration * 0.7);
  whineGain.gain.linearRampToValueAtTime(0, ctx.currentTime + duration);

  const masterGain = ctx.createGain();
  masterGain.gain.setValueAtTime(0, ctx.currentTime);
  masterGain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
  masterGain.gain.linearRampToValueAtTime(vol, ctx.currentTime + duration * 0.4);
  masterGain.gain.linearRampToValueAtTime(vol * 1.1, ctx.currentTime + duration * 0.45);
  masterGain.gain.linearRampToValueAtTime(vol * 0.6, ctx.currentTime + duration * 0.65);
  masterGain.gain.linearRampToValueAtTime(0.01, ctx.currentTime + duration - 0.5);
  masterGain.gain.linearRampToValueAtTime(0, ctx.currentTime + duration);

  noiseSource.connect(bandpass);
  bandpass.connect(lowpass);
  lowpass.connect(masterGain);
  rumble.connect(rumbleGain);
  rumbleGain.connect(masterGain);
  whine.connect(whineGain);
  whineGain.connect(masterGain);
  masterGain.connect(ctx.destination);

  noiseSource.start();
  rumble.start();
  whine.start();
  noiseSource.stop(ctx.currentTime + duration);
  rumble.stop(ctx.currentTime + duration);
  whine.stop(ctx.currentTime + duration);

  return { duration, stop: () => { try { ctx.close(); } catch (_) { /* noop */ } } };
}
