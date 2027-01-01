/* Hebrew for the hanetz pages.
   One shared file: a language toggle at the top of each page, and a translator that swaps every English text on
   the page (including text the page writes later) for Hebrew, without touching the page's own code or elements.
   Translations are keyed by the English text; numbers, coordinates, times, dates and durations inside a text are
   matched by tokens: {N} number, {C} coordinate pair, {T} clock time, {D} date, {U} duration, {L} distance (m or km),
   {A} area or point code (K7, N3, B), {X} any text. The Hebrew uses {1}, {2}... for the tokens in English order.
   Anything not in the list stays in English. */
(function () {
  'use strict';
  var LRI = '\u2066', PDI = '\u2069';

  var WD = { Sunday: 'יום ראשון', Monday: 'יום שני', Tuesday: 'יום שלישי', Wednesday: 'יום רביעי', Thursday: 'יום חמישי', Friday: 'יום שישי', Saturday: 'שבת',
    Sun: 'א׳', Mon: 'ב׳', Tue: 'ג׳', Wed: 'ד׳', Thu: 'ה׳', Fri: 'ו׳', Sat: 'שבת' };
  var MO = { January: 'ינואר', February: 'פברואר', March: 'מרץ', April: 'אפריל', May: 'מאי', June: 'יוני', July: 'יולי', August: 'אוגוסט', September: 'ספטמבר', October: 'אוקטובר', November: 'נובמבר', December: 'דצמבר',
    Jan: 'ינו׳', Feb: 'פבר׳', Mar: 'מרץ', Apr: 'אפר׳', Jun: 'יוני', Jul: 'יולי', Aug: 'אוג׳', Sep: 'ספט׳', Sept: 'ספט׳', Oct: 'אוק׳', Nov: 'נוב׳', Dec: 'דצמ׳' };
  var WDR = 'Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sun|Mon|Tue|Wed|Thu|Fri|Sat';
  var MOR = 'January|February|March|April|May|June|July|August|September|October|November|December|Sept|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Oct|Nov|Dec';
  var COMPASS = { N: 'צפון', E: 'מזרח', S: 'דרום', W: 'מערב', NE: 'צפון-מזרח', SE: 'דרום-מזרח', SW: 'דרום-מערב', NW: 'צפון-מערב',
    ENE: 'מזרח-צפון-מזרח', ESE: 'מזרח-דרום-מזרח', WNW: 'מערב-צפון-מערב', WSW: 'מערב-דרום-מערב', NNE: 'צפון-צפון-מזרח', SSE: 'דרום-דרום-מזרח', SSW: 'דרום-דרום-מערב', NNW: 'צפון-צפון-מערב' };

  var TOK = {
    C: '([\u2212+-]?\\d+\\.\\d+, [\u2212+-]?\\d+\\.\\d+)',
    T: '(\\d{1,2}:\\d{2}(?::\\d{2})?)',
    D: '((?:(?:' + WDR + '),? )?\\d{1,2} (?:' + MOR + ')(?: \\d{4})?)',
    U: '([\u2212+-]?(?:\\d+ h )?(?:\\d+ min )?\\d+ s|[\u2212+-]?\\d+ min)',
    L: '(\\d+(?:,\\d{3})*(?:\\.\\d+)? (?:m|km))',
    N: '([\u2212+-]?\\d+(?:,\\d{3})*(?:\\.\\d+)?)',
    A: '([A-Z]\\d?)',
    X: '(.+?)'
  };
  function sign(s) { return /^[\u2212+-]/.test(s); }
  function heDate(s) {
    var m = s.match(new RegExp('^(?:(' + WDR + '),? )?(\\d{1,2}) (' + MOR + ')(?: (\\d{4}))?$'));
    if (!m) return s;
    return (m[1] ? WD[m[1]] + ', ' : '') + m[2] + ' ב' + MO[m[3]] + (m[4] ? ' ' + m[4] : '');
  }
  function heDur(s) {
    var sg = '', m = s.match(/^([\u2212+-]?)(.*)$/); sg = m[1]; s = m[2];
    var out = s.replace(/(\d+) h/, '$1 שע׳').replace(/(\d+) min/, '$1 דק׳').replace(/(\d+) s$/, '$1 שנ׳');
    return sg ? LRI + sg + PDI + out : out;
  }
  function heLen(s) { var m = s.match(/^(.*) (m|km)$/); return m[1] + (m[2] === 'km' ? ' ק״מ' : ' מ׳'); }
  function conv(type, v) {
    if (type === 'N') return sign(v) ? LRI + v + PDI : v;
    if (type === 'C') return LRI + v + PDI;
    if (type === 'D') return heDate(v);
    if (type === 'U') return heDur(v);
    if (type === 'L') return heLen(v);
    if (type === 'X') { var t = COMPASS[v] || exact[v]; return t != null ? t : v; }
    return v;
  }

  /* ---------------- The dictionary ---------------- */
  var E = [
    /* language bar, shared */
    ['Today', 'היום'], ['Tomorrow', 'מחר'], ['Shabbos', 'שבת'],
    ['@The coming Shabbos (today, if today is Shabbos)', 'השבת הקרובה (היום, אם היום שבת)'],
    ['@Next day', 'היום הבא'], ['@Previous day', 'היום הקודם'], ['@Zoom in', 'התקרבות'], ['@Zoom out', 'התרחקות'],
    ['@A JavaScript library for interactive maps', 'ספריית JavaScript למפות אינטראקטיביות'],
    ['Pick a day', 'בחירת יום'], ['Date', 'תאריך'], ['Dates', 'תאריכים'], ['Days', 'ימים'], ['Area', 'אזור'], ['Spot', 'נקודה'],
    ['Time', 'שעה'], ['Latitude', 'קו רוחב'], ['Longitude', 'קו אורך'], ['Air', 'אוויר'],
    ['Stand at', 'מקום העמידה'], ['Ground height', 'גובה הקרקע'], ['open in Google Maps', 'פתיחה במפות Google'],
    ['Copy as CSV', 'העתקה כ-CSV'], ['Every day ({N} rows)', 'כל הימים ({1} שורות)'],
    ['How this was made, and how far to trust it', 'איך זה חושב, ועד כמה אפשר לסמוך על זה'],
    ['This schedule covers {D} through {D}.', 'הלוח מכסה את הימים מ-{1} עד {2}.'],
    ['{D} to {D}', '{1} עד {2}'], ['{D}', '{1}'], ['{D}, {X}', '{1}, {2}'],
    ['{U} to {U}', '{1} עד {2}'], ['{U}', '{1}'],
    ['Terrain data: FABDEM V1-2 (Hawker et al., University of Bristol), licensed CC BY-NC-SA 4.0, derived from the Copernicus DEM.', 'נתוני השטח: FABDEM V1-2 (Hawker ואחרים, אוניברסיטת בריסטול), ברישיון CC BY-NC-SA 4.0, על בסיס מודל הגבהים Copernicus DEM.'],
    ['{N} m above sea level, plus {N} m eye height', '{1} מ׳ מעל פני הים, ועוד {2} מ׳ גובה עיניים'],
    ['ground {N} km away', 'קרקע במרחק {1} ק״מ'], ['{N} km', '{1} ק״מ'],
    ['azimuth {N}° ({X}), skyline {N}° from level', 'אזימוט {1}° ({2}), קו האופק {3}° מהמישור'],
    ['Sun azimuth', 'אזימוט השמש'], ['Skyline', 'קו האופק'], ['skyline', 'קו האופק'], ['Skyline distance', 'מרחק קו האופק'],
    ['explore any town', 'חיפוש לכל עיר'], ['netz calculator', 'מחשבון הנץ'], ['netz map', 'מפת הנץ'], ['shkia', 'שקיעה'],
    ['Ramat Shlomo ·', 'רמת שלמה ·'], ['Ramat Shlomo', 'רמת שלמה'], ['RAMAT SHLOMO', 'רמת שלמה'], ['BEN TOV', 'בן טוב'],
    ['buildings', 'בניינים'], ['the neighborhood', 'השכונה'], ['standard air', 'אוויר תקני'],
    ['{N} spots, exact one each day (daily table)', '{1} נקודות, נקודה מדויקת לכל יום (בטבלה היומית)'],
    ['Netz', 'נץ'], ['Second zman', 'הזמן השני'], ['Shkia', 'שקיעה'],

    /* ---------- netz map ---------- */
    ['@Hanetz: netz day by day, and the second zman', 'הנץ: נץ החמה יום אחר יום, והזמן השני'],
    ['@Map of Ramat Shlomo with the netz spots within {N} km and the second zman spots in the neighborhood', 'מפת רמת שלמה עם נקודות הנץ בטווח {1} ק״מ ונקודות הזמן השני בתוך השכונה'],
    ['Netz, day by day', 'נץ החמה, יום אחר יום'],
    ['Netz: the earliest spot within {N} km of the neighborhood', 'הנץ: הנקודה המוקדמת ביותר בטווח {1} ק״מ מהשכונה'],
    ['first sliver of the sun, Israel clock time,', 'הופעת קצה השמש הראשון, שעון ישראל,'],
    ['standard air (no forecast reaches this day yet)', 'אוויר תקני (התחזית עדיין לא מגיעה ליום זה)'],
    ['with the forecast for that morning ({N}°C), the same air the calculator uses', 'לפי התחזית לאותו בוקר ({1}°C), אותו אוויר שבו משתמש המחשבון'],
    [', area', ', אזור'],
    ['From the buildings', 'מרחק מהבניינים'], ['{N} m from the nearest building wall', '{1} מ׳ מקיר הבניין הקרוב'],
    ['Sun appears at', 'השמש מופיעה'], ['Over ground', 'מעל קרקע'],
    ['Second zman: the earliest spot in the neighborhood', 'הזמן השני: הנקודה המוקדמת ביותר בתוך השכונה'],
    ['{U} after', '{1} אחרי'], ['the netz. Area {A}', 'הנץ. אזור {1}'], ['the netz. Area {A},', 'הנץ. אזור {1},'], ['(ground {N} m) ·', '(קרקע {1} מ׳) ·'],
    ['. Sun appears at azimuth {N}°, skyline {N}° from level, {N} km away.', '. השמש מופיעה באזימוט {1}°, קו האופק {2}° מהמישור, במרחק {3} ק״מ.'],
    ['Open this day in the calculator', 'פתיחת יום זה במחשבון'],
    ['Map: the netz spots and the second zman spots', 'מפה: נקודות הנץ ונקודות הזמן השני'],
    ['within {N} km of the neighborhood', 'בטווח {1} ק״מ מהשכונה'], ['new buildings on Ben Tov', 'בניינים חדשים ברחוב בן טוב'],
    ['New building on HaRav Moshe Ben Tov', 'בניין חדש ברחוב הרב משה בן טוב'],
    ['Netz spot, area {A}: {C}, {N} m from the nearest building wall', 'נקודת נץ, אזור {1}: {2}, {3} מ׳ מקיר הבניין הקרוב'],
    ['Second zman spot, area {A}: {C}', 'נקודת הזמן השני, אזור {1}: {2}'],
    ['Green triangles, areas {A} to {A}: every netz spot used during the year; the filled triangle is this day’s.', 'משולשים ירוקים, אזורים {1} עד {2}: כל נקודות הנץ שבשימוש במשך השנה; המשולש המלא הוא של היום הזה.'],
    ['Orange circles, areas {A} to {A}: every second zman spot; the filled circle is this day’s.', 'עיגולים כתומים, אזורים {1} עד {2}: כל נקודות הזמן השני; העיגול המלא הוא של היום הזה.'],
    ['The orange area is the neighborhood: inside its outline or up to {N} m beyond it.', 'השטח הכתום הוא השכונה: בתוך קו המתאר שלה או עד {1} מ׳ מחוצה לו.'],
    ['Dashed lines: the direction of the sun at first sliver.', 'קווים מקווקווים: כיוון השמש בהופעת קצה השמש הראשון.'],
    ['Netz: which spot on which dates', 'הנץ: איזו נקודה בכל תאריך'],
    ['Each day uses its own exact earliest spot within {N} km of the outer wall of a building in the neighborhood.', 'כל יום משתמש בנקודה המוקדמת ביותר המדויקת שלו, בטווח {1} ק״מ מהקיר החיצוני של בניין בשכונה.'],
    ['The spots fall in eight small areas, {A} to {A} on the map (north to south).', 'הנקודות נופלות בשמונה אזורים קטנים, {1} עד {2} במפה (מצפון לדרום).'],
    ['The table shows which area is used on which dates; the daily table below gives the exact spot for every day.', 'הטבלה מראה באיזה אזור משתמשים בכל תאריך; הטבלה היומית למטה נותנת את הנקודה המדויקת לכל יום.'],
    ['Click a row to see its first day.', 'לחיצה על שורה מציגה את היום הראשון שלה.'],
    ['Netz, first day', 'נץ, יום ראשון'], ['Netz, last day', 'נץ, יום אחרון'],
    ['Second zman: which spot on which dates', 'הזמן השני: איזו נקודה בכל תאריך'],
    ['Each day uses the earliest spot in the neighborhood itself: inside the neighborhood’s outline, or up to {N} m beyond it (the orange area on the map).', 'כל יום משתמש בנקודה המוקדמת ביותר בשכונה עצמה: בתוך קו המתאר של השכונה, או עד {1} מ׳ מחוצה לו (השטח הכתום במפה).'],
    ['The spots fall in four areas, {A} to {A} on the map.', 'הנקודות נופלות בארבעה אזורים, {1} עד {2} במפה.'],
    ['Second zman, first day', 'הזמן השני, יום ראשון'], ['Second zman, last day', 'הזמן השני, יום אחרון'],
    ['After the netz', 'אחרי הנץ'], ['Netz spot', 'נקודת הנץ'], ['Second zman spot', 'נקודת הזמן השני'],
    ['The neighborhood is every building OpenStreetMap shows in Ramat Shlomo, with its actual outline, including the {N} new buildings at the bottom of the neighborhood on HaRav Moshe Ben Tov and the end of Chazon Ish, toward Highway {N}.', 'השכונה היא כל בניין ש-OpenStreetMap מראה ברמת שלמה, עם קו המתאר האמיתי שלו, כולל {1} הבניינים החדשים בתחתית השכונה ברחוב הרב משה בן טוב ובקצה רחוב חזון איש, לכיוון כביש {2}.'],
    ['Distances are measured from the outer walls of the buildings.', 'המרחקים נמדדים מהקירות החיצוניים של הבניינים.'],
    ['Netz: for each day, the earliest spot within {N} m of the outer wall of any of those buildings.', 'הנץ: לכל יום, הנקודה המוקדמת ביותר בטווח {1} מ׳ מהקיר החיצוני של אחד מהבניינים האלה.'],
    ['About {N} spots were checked (every {N} m, then every {N} m), then every {N} m around each day’s winner.', 'נבדקו כ-{1} נקודות (כל {2} מ׳, ואחר כך כל {3} מ׳), ואחר כך כל {4} מ׳ סביב הנקודה הזוכה של כל יום.'],
    ['Each day keeps its own exact spot; there is no grouping into fixed points.', 'לכל יום נשמרת הנקודה המדויקת שלו; אין קיבוץ לנקודות קבועות.'],
    ['Second zman: for each day, the earliest spot in the neighborhood itself.', 'הזמן השני: לכל יום, הנקודה המוקדמת ביותר בשכונה עצמה.'],
    ['The neighborhood’s outline follows the outer walls of its buildings, closing the gaps of less than {N} m between buildings; everything inside it counts, and so does everything up to {N} m beyond it.', 'קו המתאר של השכונה עובר לאורך הקירות החיצוניים של הבניינים שלה, וסוגר רווחים של פחות מ-{1} מ׳ בין בניינים; כל מה שבתוכו נחשב, וכך גם כל מה שעד {2} מ׳ מחוצה לו.'],
    ['Every spot there was checked every {N} m, then every {N} m around each day’s winner.', 'כל נקודה שם נבדקה כל {1} מ׳, ואחר כך כל {2} מ׳ סביב הנקודה הזוכה של כל יום.'],
    ['From each spot the skyline was traced east, from {N}° to {N}°, out to {N} km, including the curvature of the earth and normal refraction near the ground.', 'מכל נקודה חושב קו האופק מזרחה, מ-{1}° עד {2}°, עד מרחק {3} ק״מ, כולל עקמומיות כדור הארץ ושבירת אור רגילה סמוך לקרקע.'],
    ['The terrain is FABDEM, a version of the Copernicus {N} m model with buildings and trees removed, so neither buildings nor trees block the view.', 'נתוני השטח הם FABDEM, גרסה של מודל Copernicus ברזולוציה של {1} מ׳ שבה הוסרו בניינים ועצים, כך שלא בניינים ולא עצים מסתירים את הנוף.'],
    ['The eye is {N} m above the ground.', 'העין נמצאת {1} מ׳ מעל הקרקע.'],
    ['Times on this page are the first sliver of the sun, with no margin.', 'הזמנים בעמוד זה הם הופעת קצה השמש הראשון, בלי תוספת זמן.'],
    ['For a day the weather forecast reaches (about two weeks ahead), the two times at the top use that morning’s forecast, the same one the calculator and the explorer use, so all three show the same time.', 'ליום שתחזית מזג האוויר מגיעה אליו (כשבועיים קדימה), שני הזמנים למעלה משתמשים בתחזית של אותו בוקר, אותה תחזית שבה משתמשים המחשבון ודף החיפוש, כך שכל השלושה מראים אותו זמן.'],
    ['Further ahead, and in the tables of dates, they use standard air ({N}°C, {N} hPa), which can differ from the forecast time by a few seconds.', 'לימים רחוקים יותר, ובטבלאות התאריכים, משתמשים באוויר תקני ({1}°C, {2} hPa), שיכול להיות שונה מזמן התחזית בכמה שניות.'],

    /* ---------- shkia ---------- */
    ['@Shkia, day by day: Ramat Shlomo', 'שקיעה, יום אחר יום: רמת שלמה'],
    ['@Map of Ramat Shlomo\'s built area with the shkia spots', 'מפת השטח הבנוי של רמת שלמה עם נקודות השקיעה'],
    ['Shkia, day by day', 'שקיעה, יום אחר יום'], ['Until shkia', 'עד השקיעה'],
    ['Shkia at {T} today, with the forecast', 'שקיעה היום ב-{1}, לפי התחזית'],
    ['Shkia at {T} today', 'שקיעה היום ב-{1}'], ['Shkia at {T} today, standard air', 'שקיעה היום ב-{1}, באוויר תקני'], ['Shkia at {T} tomorrow, standard air', 'שקיעה מחר ב-{1}, באוויר תקני'], ['Shkia at {T} on {D}', 'שקיעה ב-{1}, {2}'], ['Shkia at {T} on {D}, with the forecast', 'שקיעה ב-{1}, {2}, לפי התחזית'], ['Shkia at {T} on {D}, standard air', 'שקיעה ב-{1}, {2}, באוויר תקני'], ['Shkia at {T} tomorrow', 'שקיעה מחר ב-{1}'], ['Shkia at {T} tomorrow, with the forecast', 'שקיעה מחר ב-{1}, לפי התחזית'],
    ['last sliver of the sun, Israel clock time, at the latest spot in the built area, area', 'קצה השמש האחרון, שעון ישראל, בנקודה המאוחרת ביותר בשטח הבנוי, אזור'],
    ['Sun sets at', 'השמש שוקעת'], ['Behind', 'מאחורי'], ['Calendar sunset', 'שקיעה לפי הלוח'],
    ['{T}; shkia is {U} earlier', '{1}; השקיעה מוקדמת ממנה ב-{2}'], ['{T}; shkia is {U} later', '{1}; השקיעה מאוחרת ממנה ב-{2}'],
    ['forecast for that minute, {N}°C, {N} hPa (standard air gives {T})', 'התחזית לאותה דקה, {1}°C, {2} hPa (באוויר תקני: {3})'],
    ['standard air, {N}°C and {N} hPa (no forecast for this date)', 'אוויר תקני, {1}°C ו-{2} hPa (אין תחזית לתאריך זה)'],
    ['Map: where the last sliver is seen latest', 'מפה: היכן קצה השמש האחרון נראה הכי מאוחר'],
    ['the built area (within {N} m of a building)', 'השטח הבנוי (עד {1} מ׳ מבניין)'],
    ['Small squares, areas {A} to {A}: every spot used for shkia during the year.', 'ריבועים קטנים, אזורים {1} עד {2}: כל הנקודות שבשימוש לשקיעה במשך השנה.'],
    ['Filled square: this day’s spot.', 'ריבוע מלא: הנקודה של היום הזה.'],
    ['Dashed line: direction of the sun at the last sliver.', 'קו מקווקו: כיוון השמש בקצה השמש האחרון.'],
    ['Shkia spot, area {A}: {C}', 'נקודת שקיעה, אזור {1}: {2}'],
    ['Which spot on which dates', 'איזו נקודה בכל תאריך'],
    ['There is no fixed set of points for shkia.', 'לשקיעה אין קבוצה קבועה של נקודות.'],
    ['Each day uses its own exact spot in the built area where the last sliver is seen latest.', 'כל יום משתמש בנקודה המדויקת שלו בשטח הבנוי, שממנה קצה השמש האחרון נראה הכי מאוחר.'],
    ['Those spots fall in three parts of the neighborhood, {A} to {A} on the map (west to east).', 'הנקודות האלה נופלות בשלושה חלקים של השכונה, {1} עד {2} במפה (ממערב למזרח).'],
    ['Shkia, first day', 'שקיעה, יום ראשון'], ['Shkia, last day', 'שקיעה, יום אחרון'], ['Versus calendar sunset', 'לעומת השקיעה לפי הלוח'],
    ['{U} earlier', '{1} מוקדם יותר'], ['{U} later', '{1} מאוחר יותר'],
    ['Shkia follows the Rav’s ruling: because going earlier is the safer side here (hefsek taharah and Shabbos), the time is the latest moment the last sliver of the sun is seen from anywhere in Ramat Shlomo’s built area, with no margin around the neighborhood and the mountains on the horizon kept.', 'השקיעה נקבעת לפי פסק הרב: כיוון שכאן הצד המחמיר הוא המוקדם (הפסק טהרה ושבת), הזמן הוא הרגע המאוחר ביותר שבו נראה קצה השמש האחרון מכל מקום בשטח הבנוי של רמת שלמה, בלי שוליים סביב השכונה, וההרים שבאופק נשארים.'],
    ['The built area is every spot within {N} m of one of the {N} buildings OpenStreetMap shows in Ramat Shlomo (the grey dots and the shaded area on the map).', 'השטח הבנוי הוא כל נקודה בטווח {1} מ׳ מאחד מ-{2} הבניינים ש-OpenStreetMap מראה ברמת שלמה (הנקודות האפורות והשטח המוצלל במפה).'],
    ['{N} spots {N} m apart were checked, then every spot {N} m apart around each day’s winner.', 'נבדקו {1} נקודות במרווח {2} מ׳, ואחר כך כל נקודה במרווח {3} מ׳ סביב הנקודה הזוכה של כל יום.'],
    ['From each spot the skyline was traced west, from {N}° to {N}°, out to {N} km, including Earth’s curvature.', 'מכל נקודה חושב קו האופק מערבה, מ-{1}° עד {2}°, עד מרחק {3} ק״מ, כולל עקמומיות כדור הארץ.'],
    ['Each day keeps its own winning spot; there is no grouping into fixed points.', 'לכל יום נשמרת הנקודה הזוכה שלו; אין קיבוץ לנקודות קבועות.'],
    ['Buildings do not count.', 'בניינים אינם נחשבים.'],
    ['The terrain is FABDEM, a version of the Copernicus {N} m model with buildings and trees removed, so both the skyline and the observer are on bare ground.', 'נתוני השטח הם FABDEM, גרסה של מודל Copernicus ברזולוציה של {1} מ׳ שבה הוסרו בניינים ועצים, כך שגם קו האופק וגם הצופה נמצאים על הקרקע החשופה.'],
    ['The observer’s eye is {N} m above the ground.', 'עין הצופה נמצאת {1} מ׳ מעל הקרקע.'],
    ['The table uses standard air, {N}°C and {N} hPa.', 'הטבלה משתמשת באוויר תקני, {1}°C ו-{2} hPa.'],
    ['When a forecast exists for the date (about two weeks ahead), the time at the top uses the forecast temperature and pressure for that minute instead.', 'כשיש תחזית לתאריך (כשבועיים קדימה), הזמן למעלה משתמש במקום זאת בטמפרטורה ובלחץ של התחזית לאותה דקה.'],
    ['That usually moves shkia by a few seconds.', 'בדרך כלל זה מזיז את השקיעה בכמה שניות.'],
    ['Calendar sunset is the usual printed sunset: the center of the sun {N}° below a level horizon at sea level, at {C}.', 'השקיעה לפי הלוח היא השקיעה המודפסת הרגילה: מרכז השמש {1}° מתחת לאופק מישורי בגובה פני הים, בנקודה {2}.'],
    ['The visible shkia here runs from a few minutes earlier than that (summer, mountains to the north-west) to a few minutes later (winter).', 'השקיעה הנראית כאן נעה בין כמה דקות לפני כן (בקיץ, בגלל הרים בצפון-מערב) לבין כמה דקות אחרי כן (בחורף).'],

    /* ---------- calculator ---------- */
    ['@Hanetz Jerusalem', 'הנץ ירושלים'], ['Hanetz Jerusalem', 'הנץ ירושלים'],
    ['visible sunrise, every variable adjustable', 'נץ החמה הנראה, כל משתנה ניתן לשינוי'],
    ['Phase 2: terrain skyline ·', 'שלב 2: קו אופק לפי פני השטח ·'], ['netz map and schedule', 'מפת הנץ והלוח'],
    ['Netz for', 'הנץ עבור'], ['Netz: within {N} km of the neighborhood', 'הנץ: בטווח {1} ק״מ מהשכונה'],
    ['Second zman: in the neighborhood', 'הזמן השני: בתוך השכונה'],
    ['Area {A}, spot {C} (ground {N} m, {N} m from the nearest building wall) ·', 'אזור {1}, נקודה {2} (קרקע {3} מ׳, {4} מ׳ מקיר הבניין הקרוב) ·'],
    ['Area {A}, spot {C} (ground {N} m) ·', 'אזור {1}, נקודה {2} (קרקע {3} מ׳) ·'],
    ['map', 'מפה'],
    ['. Sun comes up at azimuth {N}°; the skyline there is {N}° above level, {N} km away.', '. השמש עולה באזימוט {1}°; קו האופק שם {2}° מעל המישור, במרחק {3} ק״מ.'],
    ['. Sun comes up at azimuth {N}°; the skyline there is {N}° below level, {N} km away.', '. השמש עולה באזימוט {1}°; קו האופק שם {2}° מתחת למישור, במרחק {3} ק״מ.'],
    ['The second zman is {U} later.', 'הזמן השני מאוחר ב-{1}.'],
    ['Both use the forecast for that minute.', 'שניהם לפי התחזית לאותה דקה.'],
    ['Standard air ({N}°C, {N} hPa), no forecast for this date yet.', 'אוויר תקני ({1}°C, {2} hPa), עדיין אין תחזית לתאריך זה.'],
    ['First sliver, no margin.', 'קצה השמש הראשון, בלי תוספת זמן.'],
    ['The neighborhood includes the new buildings on HaRav Moshe Ben Tov.', 'השכונה כוללת את הבניינים החדשים ברחוב הרב משה בן טוב.'],
    ['Time now', 'השעה עכשיו'], ['Until the next netz', 'עד הנץ הבא'],
    ['Netz at {T} today', 'נץ היום ב-{1}'], ['Netz at {T} tomorrow', 'נץ מחר ב-{1}'], ['Netz at {T} on {D}', 'נץ ב-{1}, {2}'],
    ['@Clock and time until the next netz', 'שעון והזמן שנותר עד הנץ הבא'],
    ['Counted for the main netz spot for that day ({C}), with the forecast for that minute, first sliver, no margin.', 'מחושב לנקודת הנץ הראשית של אותו יום ({1}), לפי התחזית לאותה דקה, קצה השמש הראשון, בלי תוספת זמן.'],
    ['Counted for the main netz spot for that day ({C}), with standard air (12°C, 926 hPa), first sliver, no margin.', 'מחושב לנקודת הנץ הראשית של אותו יום ({1}), באוויר תקני (12°C, 926 hPa), קצה השמש הראשון, בלי תוספת זמן.'],
    ['Counted for the spot you picked, with the forecast for that minute, first sliver, no margin.', 'מחושב לנקודה שבחרת, לפי התחזית לאותה דקה, קצה השמש הראשון, בלי תוספת זמן.'],
    ['Counted for the spot you picked, with standard air (12°C, 926 hPa), first sliver, no margin.', 'מחושב לנקודה שבחרת, באוויר תקני (12°C, 926 hPa), קצה השמש הראשון, בלי תוספת זמן.'],
    ['Counted for the spot you picked, level horizon, with the forecast for that minute, first sliver, no margin.', 'מחושב לנקודה שבחרת, באופק מישורי, לפי התחזית לאותה דקה, קצה השמש הראשון, בלי תוספת זמן.'],
    ['It can move by a few seconds when a newer forecast arrives.', 'הזמן יכול לזוז בכמה שניות כשמגיעה תחזית חדשה יותר.'],
    ['No sunrise found for the next three days with these inputs.', 'לא נמצא נץ בשלושת הימים הקרובים עם הנתונים האלה.'],
    ['One point, every variable adjustable:', 'נקודה אחת, כל משתנה ניתן לשינוי:'],
    ['Sun rises at azimuth {N}° ({X}), refraction at that moment {N} arcminutes, apparent altitude of the chosen point {N} arcminutes.', 'השמש עולה באזימוט {1}° ({2}), שבירת האור באותו רגע {3} דקות קשת, הגובה הנראה של הנקודה שנבחרה {4} דקות קשת.'],
    ['With these inputs the chosen point never clears the skyline that morning.', 'עם הנתונים האלה הנקודה שנבחרה על השמש אינה עוברת את קו האופק באותו בוקר.'],
    ['Pin as baseline', 'קיבוע כבסיס להשוואה'],
    ['No baseline pinned. Pin the current result, then change anything to see the difference.', 'לא קובע בסיס להשוואה. קבעו את התוצאה הנוכחית, ואז שנו כל דבר כדי לראות את ההבדל.'],
    ['No baseline pinned.', 'לא קובע בסיס להשוואה.'],
    ['Pin the current result, then change anything to see the difference.', 'קבעו את התוצאה הנוכחית, ואז שנו כל דבר כדי לראות את ההבדל.'],
    ['Baseline {T} (pinned at {T}). Now', 'בסיס {1} (נקבע ב-{2}). עכשיו'], ['Baseline {T} (loaded). Now', 'בסיס {1} (נטען). עכשיו'],
    ['later.', 'מאוחר יותר.'], ['earlier.', 'מוקדם יותר.'], ['the same.', 'אותו דבר.'],
    ['Baseline pinned, but one of the two cases has no sunrise.', 'נקבע בסיס, אבל באחד משני המקרים אין נץ.'],
    ['Compared with other definitions, same inputs', 'השוואה להגדרות אחרות, אותם נתונים'],
    ['Definition', 'הגדרה'], ['vs yours', 'לעומת שלך'],
    ['Printed tables (center at -50\', fixed refraction)', 'לוחות מודפסים (מרכז השמש ב-‎-50׳, שבירה קבועה)'],
    ['First sliver, upper limb', 'קצה ראשון, השפה העליונה'], ['Center of the disk', 'מרכז הדיסקה'], ['Whole disk, lower limb', 'הדיסקה כולה, השפה התחתונה'],
    ['Same point, no refraction at all', 'אותה נקודה, בלי שבירת אור בכלל'],
    ['"Printed tables" means the textbook rule most schedules use: the Sun\'s center 50 arcminutes below a flat sea-level horizon, with a fixed allowance for refraction instead of the day\'s weather.', '"לוחות מודפסים" פירושו הכלל המקובל שבו משתמשים רוב הלוחות: מרכז השמש 50 דקות קשת מתחת לאופק מישורי בגובה פני הים, עם תוספת קבועה לשבירת האור במקום מזג האוויר של אותו יום.'],
    ['Limb altitude in the minutes around sunrise', 'גובה שפת השמש בדקות שסביב הנץ'],
    ['@Apparent altitude of the chosen point on the Sun\'s disk against time, with the horizon line', 'הגובה הנראה של הנקודה שנבחרה על דיסקת השמש לאורך הזמן, עם קו האופק'],
    ['arcminutes above skyline', 'דקות קשת מעל קו האופק'], ['Current inputs', 'הנתונים הנוכחיים'], ['Pinned baseline', 'הבסיס שנקבע'],
    ['What this version does and does not do', 'מה הגרסה הזאת עושה ומה לא'],
    ['Solar position follows Meeus (Astronomical Algorithms) with nutation and aberration, checked against the PyEphem library to within a few seconds.', 'מיקום השמש מחושב לפי Meeus (Astronomical Algorithms) כולל נוטציה וסטייה, ונבדק מול ספריית PyEphem בדיוק של כמה שניות.'],
    ['Refraction uses the Saemundsson formula scaled by the pressure and temperature you enter, applied to the chosen point on the disk, not to the center.', 'שבירת האור מחושבת בנוסחת Saemundsson לפי הלחץ והטמפרטורה שהוזנו, ומופעלת על הנקודה שנבחרה על הדיסקה, לא על המרכז.'],
    ['The observation point and its skyline come from a 30 m bare-ground terrain model (FABDEM, which is the Copernicus model with buildings and trees removed), so buildings do not count as blocking the view.', 'נקודת התצפית וקו האופק שלה מבוססים על מודל שטח של הקרקע החשופה ברזולוציה של 30 מ׳ (FABDEM, מודל Copernicus שבו הוסרו בניינים ועצים), כך שבניינים אינם נחשבים כמסתירים את הנוף.'],
    ['The two times at the top are the netz (the earliest spot within 1 km of the neighborhood) and the second zman (the earliest spot in the neighborhood), each worked out exactly for every day.', 'שני הזמנים למעלה הם הנץ (הנקודה המוקדמת ביותר בטווח 1 ק״מ מהשכונה) והזמן השני (הנקודה המוקדמת ביותר בתוך השכונה), כל אחד מחושב במדויק לכל יום.'],
    ['The calculator below works on one point at a time, by default one of the neighborhood points A to H.', 'המחשבון שלמטה עובד על נקודה אחת בכל פעם, כברירת מחדל אחת מנקודות השכונה A עד H.'],
    ['The', ''], ['netz map and schedule page', 'דף מפת הנץ והלוח'],
    ['shows both and explains the choice.', 'מציג את שניהם ומסביר את הבחירה.'],
    ['The model still needs a check on the ground, so treat times as good to about a minute.', 'המודל עדיין צריך בדיקה בשטח, לכן יש להתייחס לזמנים כמדויקים בערך עד כדי דקה.'],
    ['A spot picked on the map uses different data: worldwide elevation tiles of about 30 m (Mapzen Terrain Tiles on AWS, built mostly from SRTM), which describe the surface and so partly include buildings and trees.', 'נקודה שנבחרת במפה משתמשת בנתונים אחרים: אריחי גובה עולמיים של כ-30 מ׳ (Mapzen Terrain Tiles ב-AWS, שנבנו בעיקר מ-SRTM), המתארים את פני השטח ולכן כוללים חלקית בניינים ועצים.'],
    ['The eye is 1.7 m above that surface.', 'העין נמצאת 1.7 מ׳ מעל פני השטח האלה.'],
    ['Treat those times as estimates.', 'יש להתייחס לזמנים האלה כהערכה.'],
    ['Not yet in this version: a temperature profile or inversion model (the "Refraction multiplier" field lets you explore that by hand).', 'עדיין לא בגרסה הזאת: פרופיל טמפרטורה או מודל של היפוך טמפרטורה (השדה "מכפיל שבירה" מאפשר לבדוק את זה ידנית).'],
    ['That is Phase 3.', 'זה שלב 3.'],
    ['Times are rounded to the second but the real uncertainty on any given morning is tens of seconds from the atmosphere alone, which is exactly what the later phases and the calibration log are for.', 'הזמנים מעוגלים לשנייה, אבל אי-הוודאות האמיתית בכל בוקר היא עשרות שניות מהאטמוספרה בלבד, ובשביל זה בדיוק נועדו השלבים הבאים ויומן הכיול.'],
    ['Place and time', 'מקום וזמן'], ['Time zone for display', 'אזור זמן לתצוגה'], ['Observation point', 'נקודת תצפית'],
    ['Neighborhood point for this date (automatic)', 'נקודת השכונה לתאריך זה (אוטומטי)'],
    ['Point {A} ({C})', 'נקודה {1} ({2})'],
    ['Latitude (degrees north)', 'קו רוחב (מעלות צפון)'], ['Longitude (degrees east)', 'קו אורך (מעלות מזרח)'],
    ['{N} s per {N}°', '{1} שנ׳ לכל {2}°'], ['{N} s per {N} m', '{1} שנ׳ לכל {2} מ׳'], ['{N} s per {N}°C', '{1} שנ׳ לכל {2}°C'], ['{N} s per {N} hPa', '{1} שנ׳ לכל {2} hPa'], ['{N} s per {N}', '{1} שנ׳ לכל {2}'],
    ['Using point {A} ({C}, {N} m), the neighborhood schedule point for this date.', 'משתמשים בנקודה {1} ({2}, {3} מ׳), נקודת השכונה שבלוח לתאריך זה.'],
    ['Using point {A} ({C}, {N} m), chosen by hand.', 'משתמשים בנקודה {1} ({2}, {3} מ׳), שנבחרה ידנית.'],
    ['The schedule point for this date is {A}.', 'נקודת הלוח לתאריך זה היא {1}.'],
    ['It is also the schedule point for this date.', 'היא גם נקודת הלוח לתאריך זה.'],
    ['The skyline is the number you typed, not the terrain.', 'קו האופק הוא המספר שהוקלד, לא פני השטח.'],
    ['See it on the map', 'הצגה במפה'], ['No schedule point for this date.', 'אין נקודת לוח לתאריך זה.'],
    ['Using the spot you picked ({C}) with the skyline number you typed.', 'משתמשים בנקודה שבחרת ({1}) עם מספר קו האופק שהוקלד.'],
    ['Press "Back to the scheduled point" to return.', 'לחזרה, לחצו "חזרה לנקודה שבלוח".'],
    ['Using the spot you picked ({C}), ground about {N} m.', 'משתמשים בנקודה שבחרת ({1}), גובה הקרקע כ-{2} מ׳.'],
    ['The skyline is traced live from worldwide terrain data, so this time is an estimate.', 'קו האופק מחושב כעת מנתוני שטח עולמיים, ולכן הזמן הזה הוא הערכה.'],
    ['On this date the sun comes up over ground {L} away.', 'בתאריך זה השמש עולה מעל קרקע במרחק {1}.'],
    ['That is very close, and is probably a building in the data.', 'זה קרוב מאוד, וכנראה מדובר בבניין שבנתונים.'],
    ['To look past it, set "ignore terrain closer than" to 150 in the Horizon box.', 'כדי להסתכל מעבר לו, הגדירו "התעלמות משטח קרוב מ-" ל-150 בתיבת האופק.'],
    ['This spot is {U} earlier than the main netz ({T}) for this date.', 'הנקודה הזאת מוקדמת ב-{1} מהנץ הראשי ({2}) לתאריך זה.'],
    ['The main netz comes from checked bare-ground terrain data and this spot from rougher worldwide data, so treat the difference with caution.', 'הנץ הראשי מבוסס על נתוני קרקע חשופה שנבדקו, והנקודה הזאת על נתונים עולמיים גסים יותר, ולכן יש להתייחס להבדל בזהירות.'],
    ['This spot is {U} later than the main netz for this date.', 'הנקודה הזאת מאוחרת ב-{1} מהנץ הראשי לתאריך זה.'],
    ['Times are shown in Jerusalem time; for this place, change "Time zone for display" (for example America/New_York).', 'הזמנים מוצגים בשעון ירושלים; למקום הזה, שנו את "אזור זמן לתצוגה" (למשל America/New_York).'],
    ['Using the spot you picked ({C}) with a level horizon, because the terrain data for it could not be loaded (it covers latitudes up to 60 degrees and needs a connection).', 'משתמשים בנקודה שבחרת ({1}) עם אופק מישורי, כי לא ניתן היה לטעון את נתוני השטח עבורה (הם מכסים קווי רוחב עד 60 מעלות ודורשים חיבור לרשת).'],
    ['Tracing the skyline for the spot you picked ({C}). Showing a level horizon until it is ready.', 'מחשב את קו האופק לנקודה שבחרת ({1}). בינתיים מוצג אופק מישורי.'],
    ['Tracing the skyline for the spot you picked ({C}).', 'מחשב את קו האופק לנקודה שבחרת ({1}).'],
    ['Showing a level horizon until it is ready.', 'בינתיים מוצג אופק מישורי.'],
    ['Back to the scheduled point', 'חזרה לנקודה שבלוח'], ['Click anywhere on the map to stand there.', 'לחצו בכל מקום במפה כדי לעמוד שם.'],
    ['@Map. Click a spot to use it as the observation point.', 'מפה. לחצו על נקודה כדי להשתמש בה כנקודת תצפית.'],
    ['Schedule point {A}', 'נקודת לוח {1}'],
    ['The map could not be loaded. You can still type coordinates above.', 'לא ניתן היה לטעון את המפה. עדיין אפשר להקליד קואורדינטות למעלה.'],
    ['The coordinates fill themselves in with the neighborhood schedule point (A to H) for this date.', 'הקואורדינטות מתמלאות מעצמן בנקודת השכונה שבלוח (A עד H) לתאריך זה.'],
    ['Click the map, or type coordinates, to stand somewhere else: the page then traces the skyline for that spot from worldwide terrain data.', 'אפשר ללחוץ על המפה, או להקליד קואורדינטות, כדי לעמוד במקום אחר: הדף מחשב אז את קו האופק לאותה נקודה מנתוני שטח עולמיים.'],
    ['That is an estimate.', 'זו הערכה.'],
    ['On our checked points it was within about a minute on most days and within two minutes on nine days out of ten, and it can be far off where a building stands right beside the spot.', 'בנקודות שבדקנו היא הייתה בטווח של כדקה ברוב הימים ובטווח של שתי דקות בתשעה ימים מתוך עשרה, והיא יכולה לסטות מאוד במקום שבו עומד בניין ממש ליד הנקודה.'],
    ['A spot you pick is for this visit only and is not remembered.', 'נקודה שבוחרים נשמרת רק לביקור הזה ולא נזכרת.'],
    ['What counts as sunrise', 'מה נחשב נץ'], ['Point on the Sun\'s disk', 'הנקודה על דיסקת השמש'],
    ['First sliver (upper limb)', 'קצה ראשון (השפה העליונה)'], ['Upper quarter of the disk', 'הרבע העליון של הדיסקה'],
    ['Whole disk up (lower limb)', 'הדיסקה כולה למעלה (השפה התחתונה)'], ['Custom fraction', 'חלק לבחירה'],
    ['Custom fraction (+1 top edge, 0 center, -1 bottom edge)', 'חלק לבחירה (‎+1 הקצה העליון, 0 המרכז, ‎-1 הקצה התחתון)'],
    ['Horizon', 'אופק'], ['Skyline elevation at the sunrise azimuth (degrees)', 'גובה קו האופק באזימוט הנץ (מעלות)'],
    ['Observer height above the horizon plane (m)', 'גובה הצופה מעל מישור האופק (מ׳)'],
    ['For a spot you picked: ignore terrain closer than (m)', 'לנקודה שבחרת: התעלמות משטח קרוב מ- (מ׳)'],
    ['Skyline elevation is the angle of the ground the Sun actually rises behind (buildings do not count), measured from level.', 'גובה קו האופק הוא הזווית של הקרקע שמאחוריה השמש עולה בפועל (בניינים אינם נחשבים), נמדדת מהמישור.'],
    ['For a schedule point it is filled in from terrain data at the azimuth where the Sun appears; typing a number here replaces it.', 'בנקודת לוח הוא מתמלא מנתוני השטח באזימוט שבו השמש מופיעה; הקלדת מספר כאן מחליפה אותו.'],
    ['Observer height matters when the ground falls away toward the east; leave it at 0 if the skyline is above eye level.', 'גובה הצופה חשוב כשהקרקע יורדת לכיוון מזרח; השאירו 0 אם קו האופק מעל גובה העיניים.'],
    ['The last field only matters for a spot picked on the map: the worldwide data partly includes buildings, so if one beside the spot is blocking the view, enter 150 to look past it.', 'השדה האחרון חשוב רק לנקודה שנבחרה במפה: הנתונים העולמיים כוללים חלקית בניינים, ולכן אם בניין ליד הנקודה מסתיר את הנוף, הזינו 150 כדי להסתכל מעבר לו.'],
    ['Atmosphere', 'אטמוספרה'], ['Air temperature (°C)', 'טמפרטורת האוויר (°C)'], ['Station pressure at the observer (hPa)', 'לחץ האוויר אצל הצופה (hPa)'],
    ['Refraction multiplier (1 = standard air)', 'מכפיל שבירה (1 = אוויר תקני)'], ['Refresh forecast', 'רענון התחזית'],
    ['Forecast for {T} on {D}: {N}°C, {N} hPa.', 'תחזית ל-{1} ביום {2}: {3}°C, {4} hPa.'], ['Fetched at {T}.', 'נטענה ב-{1}.'],
    ['You typed your own temperature; press reset to use the forecast.', 'הקלדת טמפרטורה משלך; לחצו "איפוס" כדי להשתמש בתחזית.'],
    ['You typed your own pressure; press reset to use the forecast.', 'הקלדת לחץ משלך; לחצו "איפוס" כדי להשתמש בתחזית.'],
    ['You typed your own temperature and pressure; press reset to use the forecast.', 'הקלדת טמפרטורה ולחץ משלך; לחצו "איפוס" כדי להשתמש בתחזית.'],
    ['Getting the latest forecast for the sunrise time.', 'טוען את התחזית העדכנית לשעת הנץ.'],
    ['Using typical values, {N}°C and {N} hPa.', 'משתמשים בערכים טיפוסיים, {1}°C ו-{2} hPa.'],
    ['Could not reach the weather service.', 'לא ניתן היה להתחבר לשירות מזג האוויר.'], ['Press the button to try again.', 'לחצו על הכפתור כדי לנסות שוב.'],
    ['No forecast for this date (the service covers about a week back and two weeks ahead).', 'אין תחזית לתאריך זה (השירות מכסה כשבוע אחורה ושבועיים קדימה).'],
    ['Temperature and pressure fill themselves in from the latest forecast for the minute of sunrise, fetched each time the page opens.', 'הטמפרטורה והלחץ מתמלאים מעצמם מהתחזית העדכנית לדקת הנץ, שנטענת בכל פעם שהדף נפתח.'],
    ['Station pressure is the pressure where you stand, not the sea-level value weather sites show.', 'לחץ האוויר אצל הצופה הוא הלחץ במקום שבו עומדים, לא הערך בגובה פני הים שאתרי מזג האוויר מציגים.'],
    ['Jerusalem at 780 m sits near 925 hPa.', 'ירושלים, בגובה 780 מ׳, נמצאת סביב 925 hPa.'],
    ['The multiplier is a hand control for the inversion question: a strong morning inversion over the rift bends light more (try 1.2 to 1.5), dry warm air less.', 'המכפיל הוא כלי ידני לשאלת היפוך הטמפרטורה: היפוך חזק בבוקר מעל בקע הירדן מכופף את האור יותר (נסו 1.2 עד 1.5), ואוויר חם ויבש פחות.'],
    ['Save and share settings', 'שמירה ושיתוף של ההגדרות'], ['Copy settings', 'העתקת ההגדרות'], ['Load pasted settings', 'טעינת הגדרות שהודבקו'], ['Reset everything', 'איפוס הכול'],
    ['@Copied settings appear here. Paste a settings line from someone else, then press Load.', 'ההגדרות שהועתקו מופיעות כאן. הדביקו שורת הגדרות ממישהו אחר, ואז לחצו "טעינה".'],
    ['Select and copy the text below.', 'סמנו והעתיקו את הטקסט שלמטה.'], ['That is not a settings line this page can read.', 'זו לא שורת הגדרות שהדף יכול לקרוא.'],
    ['reset', 'איפוס'], ['Asia/Jerusalem', 'Asia/Jerusalem'],

    /* ---------- explore ---------- */
    ['@Hanetz explorer', 'חיפוש נץ'], ['Hanetz explorer', 'חיפוש נץ'], ['any town, three ways to measure', 'לכל עיר, שלוש דרכים למדוד'],
    ['back to the calculator', 'חזרה למחשבון'], ['Ramat Shlomo map', 'מפת רמת שלמה'], ['Find a place', 'חיפוש מקום'], ['Search', 'חיפוש'],
    ['@A town or neighborhood, for example Lakewood, Beitar Illit, Monsey', 'עיר או שכונה, למשל לייקווד, ביתר עילית, מונסי'],
    ['@Place to search for', 'המקום לחיפוש'],
    ['Ramat Shlomo, Jerusalem (the starting example)', 'רמת שלמה, ירושלים (הדוגמה ההתחלתית)'],
    ['Your spot (pin)', 'הנקודה שלך (סיכה)'], ['Earliest in the town', 'המוקדם ביותר בעיר'], ['Earliest beyond it', 'המוקדם ביותר מחוצה לה'],
    ['Solid line: around the town. Dashed line: about how far beyond it the search goes.', 'קו מלא: מסביב לעיר. קו מקווקו: בערך עד כמה רחוק מחוצה לה החיפוש מגיע.'],
    ['Solid line: around the town.', 'קו מלא: מסביב לעיר.'], ['Dashed line: about how far beyond it the search goes.', 'קו מקווקו: בערך עד כמה רחוק מחוצה לה החיפוש מגיע.'],
    ['Found {N} buildings that lie within {N} m of one another, wall to wall, starting from the one nearest the pin (OpenStreetMap data).', 'נמצאו {1} בניינים שנמצאים במרחק של עד {2} מ׳ זה מזה, מקיר לקיר, החל מהבניין הקרוב ביותר לסיכה (נתוני OpenStreetMap).'],
    ['"In the town" means inside the outline along their outer walls (gaps under {N} m closed) or up to {N} m beyond it, and the distance beyond is measured from their walls.', '"בעיר" פירושו בתוך קו המתאר שלאורך הקירות החיצוניים שלהם (רווחים של פחות מ-{1} מ׳ נסגרים) או עד {2} מ׳ מחוצה לו, והמרחק מחוץ לעיר נמדד מהקירות שלהם.'],
    ['The line around them is only a guide; drag a corner to use your own outline instead.', 'הקו שמסביבם הוא רק הנחיה; גררו פינה כדי להשתמש בקו מתאר משלכם במקום זה.'],
    ['Only {N} buildings join up here.', 'רק {1} בניינים מתחברים כאן.'],
    ['OpenStreetMap is probably missing many of the buildings in this place (common outside Israel and Europe), so this outline is likely too small.', 'כנראה שחסרים ב-OpenStreetMap רבים מהבניינים במקום הזה (דבר נפוץ מחוץ לישראל ולאירופה), ולכן קו המתאר הזה כנראה קטן מדי.'],
    ['Drag the corners out to the real edge of the town.', 'גררו את הפינות החוצה עד הקצה האמיתי של העיר.'],
    ['The buildings keep going past the {N} km that was loaded, so this place has no clear edge (a big city, or towns that run into each other).', 'הבניינים ממשיכים מעבר ל-{1} הק״מ שנטענו, ולכן אין למקום הזה קצה ברור (עיר גדולה, או ערים שמתחברות זו לזו).'],
    ['The outline below is cut off at that distance.', 'קו המתאר שלמטה נחתך במרחק הזה.'], ['Drag it to the area you mean.', 'גררו אותו לאזור שהתכוונתם אליו.'],
    ['Find the edge again around the pin', 'מציאת הקצה מחדש סביב הסיכה'], ['Copy a link to this setup', 'העתקת קישור להגדרה הזאת'],
    ['Click the map to move the pin, or drag it.', 'לחצו על המפה כדי להזיז את הסיכה, או גררו אותה.'],
    ['Drag a square corner to move the edge; drag a round dot between corners to add a corner; right-click a corner (or press and hold on a phone) to remove it.', 'גררו פינה מרובעת כדי להזיז את הקצה; גררו נקודה עגולה שבין פינות כדי להוסיף פינה; לחיצה ימנית על פינה (או לחיצה ארוכה בטלפון) מוחקת אותה.'],
    ['Every change is recalculated by itself.', 'כל שינוי מחושב מחדש מעצמו.'],
    ['@Map. Click to move the pin. Drag the square corners to change the outline.', 'מפה. לחצו כדי להזיז את הסיכה. גררו את הפינות המרובעות כדי לשנות את קו המתאר.'],
    ['@Your spot. Drag it, or click the map.', 'הנקודה שלך. גררו אותה, או לחצו על המפה.'],
    ['@Drag to move. Right-click or long-press to remove.', 'גררו כדי להזיז. לחיצה ימנית או לחיצה ארוכה מוחקת.'],
    ['@Drag to add a corner here.', 'גררו כדי להוסיף כאן פינה.'],
    ['Using your own outline: "inside" is inside the line, and the distance beyond is measured from the line.', 'משתמשים בקו מתאר משלכם: "בפנים" הוא בתוך הקו, והמרחק מחוצה לו נמדד מהקו.'],
    ['Press "Find the edge again" to go back to the buildings.', 'לחצו "מציאת הקצה מחדש" כדי לחזור לבניינים.'],
    ['Nothing found for "{X}".', 'לא נמצא דבר עבור "{1}".'], ['Try adding the country, for example "Lakewood, New Jersey".', 'נסו להוסיף את המדינה, למשל "Lakewood, New Jersey".'],
    ['Showing the first match. Not the right one? Pick another:', 'מוצגת התוצאה הראשונה. לא המקום הנכון? בחרו אחר:'],
    ['The search service did not answer. Try again in a moment, or drag the pin by hand.', 'שירות החיפוש לא ענה. נסו שוב בעוד רגע, או גררו את הסיכה ידנית.'],
    ['Loading the buildings within {N} km of the pin from OpenStreetMap. This can take up to half a minute.', 'טוען מ-OpenStreetMap את הבניינים בטווח {1} ק״מ מהסיכה. זה יכול לקחת עד חצי דקה.'],
    ['Waiting for the outline.', 'ממתין לקו המתאר.'],
    ['The building data could not be loaded (the free servers are sometimes busy).', 'לא ניתן היה לטעון את נתוני הבניינים (השרתים החינמיים לפעמים עמוסים).'],
    ['A 300 m circle is drawn instead.', 'במקום זה מצויר עיגול של 300 מ׳.'],
    ['Drag its corners to the edge of the town, or press "Find the edge again" in a minute.', 'גררו את הפינות שלו לקצה העיר, או לחצו "מציאת הקצה מחדש" בעוד דקה.'],
    ['OpenStreetMap has no buildings drawn within {N} km of the pin.', 'ב-OpenStreetMap אין בניינים מסומנים בטווח {1} ק״מ מהסיכה.'],
    ['The nearest building in OpenStreetMap is {L} from the pin.', 'הבניין הקרוב ביותר ב-OpenStreetMap נמצא {1} מהסיכה.'],
    ['Move the pin into the town and press "Find the edge again".', 'הזיזו את הסיכה לתוך העיר ולחצו "מציאת הקצה מחדש".'],
    ['Recalculating...', 'מחשב מחדש...'], ['Loading terrain...', 'טוען נתוני שטח...'], ['Loading more terrain...', 'טוען עוד נתוני שטח...'],
    ['Checking {N} spots, {N}%', 'בודק {1} נקודות, {2}%'], ['Working out the best spots, {N}%', 'מחשב את הנקודות הטובות ביותר, {1}%'],
    ['Closing in on the best spots...', 'מתמקד בנקודות הטובות ביותר...'],
    ['The sun does not rise here on this date.', 'השמש לא זורחת כאן בתאריך זה.'], ['The sun does not clear the skyline from here.', 'מכאן השמש אינה עוברת את קו האופק.'],
    ['Visible sunrise (first sliver)', 'נץ החמה הנראה (קצה השמש הראשון)'], ['From where', 'מאיפה'], ['vs inside', 'לעומת בתוך העיר'], ['same', 'אותו זמן'],
    ['Your spot (the pin)', 'הנקודה שלך (הסיכה)'], ['Move the pin here', 'העברת הסיכה לכאן'], ['Not found.', 'לא נמצא.'],
    ['Ground about {N} m.', 'גובה הקרקע כ-{1} מ׳.'],
    ['The sun comes up over ground {L} away.', 'השמש עולה מעל קרקע במרחק {1}.'],
    ['The sun comes up over ground {L} away, which is very close: a hillside, or buildings in the data (raise "Ignore anything closer than" to look past buildings).', 'השמש עולה מעל קרקע במרחק {1}, שזה קרוב מאוד: מדרון, או בניינים בנתונים (הגדילו את "התעלמות מכל מה שקרוב מ-" כדי להסתכל מעבר לבניינים).'],
    ['({C})', '({1})'], ['({C}) Terrain: FABDEM, bare ground.', '({1}) נתוני שטח: FABDEM, קרקע חשופה.'],
    ['({C}) Terrain: Mapzen (surface, may include buildings and trees).', '({1}) נתוני שטח: Mapzen (פני השטח, עשוי לכלול בניינים ועצים).'],
    ['({C}) Terrain: FABDEM {N}%, Mapzen for the rest.', '({1}) נתוני שטח: FABDEM ‏{2}%, והשאר Mapzen.'],
    ['Terrain: FABDEM, bare ground.', 'נתוני שטח: FABDEM, קרקע חשופה.'],
    ['Terrain: Mapzen (surface, may include buildings and trees).', 'נתוני שטח: Mapzen (פני השטח, עשוי לכלול בניינים ועצים).'],
    ['The pin is outside the outline.', 'הסיכה מחוץ לקו המתאר.'],
    ['Earliest in the town (inside its outline or up to {N} m beyond it)', 'המוקדם ביותר בעיר (בתוך קו המתאר שלה או עד {1} מ׳ מחוצה לו)'],
    ['Earliest inside the outline', 'המוקדם ביותר בתוך קו המתאר'], ['This one is inside the town.', 'הנקודה הזאת בתוך העיר.'],
    ['{L} from the nearest building wall.', '{1} מקיר הבניין הקרוב.'], ['{L} beyond the outline.', '{1} מחוץ לקו המתאר.'],
    ['Nothing beyond the town is earlier than the best spot inside it.', 'שום נקודה מחוץ לעיר אינה מוקדמת מהנקודה הטובה ביותר בתוכה.'],
    ['Earliest up to {L} from the buildings', 'המוקדם ביותר עד {1} מהבניינים'], ['Earliest up to {L} beyond the outline', 'המוקדם ביותר עד {1} מחוץ לקו המתאר'],
    ['The Ramat Shlomo calculator for this date', 'מחשבון רמת שלמה לתאריך זה'],
    ['Netz at its spot ({C}, {N} m from the nearest building wall); second zman at its spot ({C}).', 'הנץ בנקודה שלו ({1}, {2} מ׳ מקיר הבניין הקרוב); הזמן השני בנקודה שלו ({3}).'],
    ['Same forecast as the calculator.', 'אותה תחזית כמו במחשבון.'],
    ['Standard air, as the calculator uses when no forecast reaches this date.', 'אוויר תקני, כמו שהמחשבון משתמש כשאין תחזית לתאריך זה.'],
    ['The calculator’s spots were found once, by a slower and finer search of the same terrain; this page searches afresh each time.', 'הנקודות של המחשבון נמצאו פעם אחת, בחיפוש איטי ומדויק יותר באותם נתוני שטח; הדף הזה מחפש מחדש בכל פעם.'],
    ['The two netz spots lie close together on the same ridge, and the {N} s between them is within what the two searches can tell apart.', 'שתי נקודות הנץ קרובות זו לזו על אותו רכס, ו-{1} השניות שביניהן הן בתוך מה ששני החיפושים יכולים להבחין ביניהם.'],
    ['The calculator is the official time.', 'המחשבון הוא הזמן הרשמי.'],
    ['Standard sunrise at the pin', 'הנץ הרגיל בסיכה'],
    ['The textbook figure most calendars print: sea-level horizon, no hills.', 'הזמן המקובל שרוב הלוחות מדפיסים: אופק בגובה פני הים, בלי הרים.'],
    ['Times in {X}.', 'הזמנים לפי {1}.'],
    ['Checked {N} spots, {N} m apart, then closed in to 5 m around the best ones, in {N} s.', 'נבדקו {1} נקודות במרווח {2} מ׳, ואחר כך במרווח 5 מ׳ סביב הטובות ביותר, תוך {3} שנ׳.'],
    ['Air at sunrise from the forecast: {N}°C, {N} hPa at the pin.', 'האוויר בזמן הנץ לפי התחזית: {1}°C, {2} hPa בסיכה.'],
    ['No forecast for this date, so standard air for the height is used.', 'אין תחזית לתאריך זה, ולכן משתמשים באוויר תקני לפי הגובה.'],
    ['Settings', 'הגדרות'], ['How far beyond the edge to look (m)', 'עד כמה רחוק מעבר לקצה לחפש (מ׳)'],
    ['Ignore anything closer than (m)', 'התעלמות מכל מה שקרוב מ- (מ׳)'], ['Time zone (leave empty to use the place\'s own)', 'אזור זמן (השאירו ריק לאזור הזמן של המקום)'],
    ['The Rav\'s rule is up to 1,000 m beyond the last buildings.', 'הכלל של הרב הוא עד 1,000 מ׳ מעבר לבניינים האחרונים.'],
    ['Set it to 0 to stay inside the town.', 'הגדירו 0 כדי להישאר בתוך העיר.'],
    ['"Ignore anything closer than" is used only where the terrain comes from Mapzen, which can include buildings; with FABDEM, which is bare ground, nothing is ignored.', '"התעלמות מכל מה שקרוב מ-" פועל רק במקום שבו נתוני השטח באים מ-Mapzen, שיכולים לכלול בניינים; עם FABDEM, שהוא קרקע חשופה, אין התעלמות מכלום.'],
    ['How this works, and how far to trust it', 'איך זה עובד, ועד כמה אפשר לסמוך על זה'],
    ['The three answers.', 'שלוש התשובות.'],
    ['Your spot is wherever the pin stands, for example a shul.', 'הנקודה שלך היא היכן שהסיכה עומדת, למשל בית כנסת.'],
    ['The earliest inside the outline is the first place in the town where the sun is seen.', 'המוקדם ביותר בתוך קו המתאר הוא המקום הראשון בעיר שבו השמש נראית.'],
    ['The earliest beyond it allows the extra distance set above, which is where Rav Keller\'s vantage points lie for Ramat Shlomo.', 'המוקדם ביותר מחוצה לה מאפשר את המרחק הנוסף שהוגדר למעלה, ושם נמצאות נקודות התצפית של הרב קלר לרמת שלמה.'],
    ['The edge.', 'הקצה.'],
    ['The page loads the buildings within 2.5 km of the pin from OpenStreetMap, with their outlines, and joins every building to any other whose wall is within 60 m of its wall, starting from the one nearest the pin.', 'הדף טוען מ-OpenStreetMap את הבניינים בטווח 2.5 ק״מ מהסיכה, עם קווי המתאר שלהם, ומחבר כל בניין לכל בניין אחר שהקיר שלו נמצא עד 60 מ׳ מהקיר שלו, החל מהבניין הקרוב ביותר לסיכה.'],
    ['The town’s outline follows the outer walls of that group, closing the gaps of less than 60 m between buildings.', 'קו המתאר של העיר עובר לאורך הקירות החיצוניים של הקבוצה הזאת, וסוגר רווחים של פחות מ-60 מ׳ בין בניינים.'],
    ['A spot counts as in the town when it is inside that outline or up to 35 m beyond it, and the distance beyond is measured from the walls, the same way as the Ramat Shlomo calculator.', 'נקודה נחשבת בעיר כשהיא בתוך קו המתאר הזה או עד 35 מ׳ מחוצה לו, והמרחק מחוצה לו נמדד מהקירות, באותה דרך כמו במחשבון רמת שלמה.'],
    ['This is only as good as the map: where OpenStreetMap is missing buildings, the town will come out too small.', 'זה טוב רק כמו המפה: במקום שבו חסרים בניינים ב-OpenStreetMap, העיר תצא קטנה מדי.'],
    ['You can drag the line around the town to use your own outline instead.', 'אפשר לגרור את הקו שמסביב לעיר כדי להשתמש בקו מתאר משלכם במקום זה.'],
    ['In a big city the buildings never stop, so there is no edge to find.', 'בעיר גדולה הבניינים לא נגמרים, ולכן אין קצה למצוא.'],
    ['The search.', 'החיפוש.'],
    ['The page lays a grid of up to about 4,000 spots over the town and the band around it, looks from each one toward where the sun comes up, then works out the best 20 inside and the best 20 overall exactly, with a skyline traced out to 80 km, and finally closes in on the two winners to within 5 m.', 'הדף פורש רשת של עד כ-4,000 נקודות על העיר ועל הרצועה שמסביבה, מסתכל מכל אחת לכיוון שבו השמש עולה, ואז מחשב במדויק את 20 הטובות ביותר בפנים ואת 20 הטובות ביותר בסך הכול, עם קו אופק עד מרחק 80 ק״מ, ולבסוף מתמקד בשתי הזוכות בדיוק של 5 מ׳.'],
    ['The data.', 'הנתונים.'],
    ['In Israel, and nearby as far as the skyline reaches, heights come from FABDEM, the same 30 m bare-ground model the Ramat Shlomo calculator uses, with buildings and trees removed, at its own grid.', 'בישראל, ובסביבתה עד כמה שקו האופק מגיע, הגבהים באים מ-FABDEM, אותו מודל קרקע חשופה ברזולוציה של 30 מ׳ שבו משתמש מחשבון רמת שלמה, שבו הוסרו בניינים ועצים, ברשת שלו עצמו.'],
    ['Everywhere else they come from Mapzen Terrain Tiles on AWS, built mostly from SRTM, which describe the surface and so partly include buildings and trees; there each spot takes the lowest height within about 25 m of it, and anything closer than the distance set above is ignored.', 'בכל מקום אחר הם באים מ-Mapzen Terrain Tiles ב-AWS, שנבנו בעיקר מ-SRTM, המתארים את פני השטח ולכן כוללים חלקית בניינים ועצים; שם כל נקודה מקבלת את הגובה הנמוך ביותר בטווח כ-25 מ׳ ממנה, ומתעלמים מכל מה שקרוב יותר מהמרחק שהוגדר למעלה.'],
    ['Each answer says which terrain it used.', 'כל תשובה אומרת באילו נתוני שטח השתמשה.'],
    ['Air at sunrise comes from the Open-Meteo forecast when the date is within about two weeks.', 'האוויר בזמן הנץ בא מתחזית Open-Meteo כשהתאריך בטווח של כשבועיים.'],
    ['Places are found with OpenStreetMap Nominatim.', 'מקומות נמצאים בעזרת OpenStreetMap Nominatim.'],
    ['Credit.', 'קרדיט.'],
    ['FABDEM V1-2 (Hawker, Neal and others, University of Bristol and Fathom), licensed CC BY-NC-SA 4.0.', 'FABDEM V1-2 (Hawker, Neal ואחרים, אוניברסיטת בריסטול ו-Fathom), ברישיון CC BY-NC-SA 4.0.'],
    ['FABDEM is produced using Copernicus WorldDEM-30 © DLR e.V.', 'FABDEM is produced using Copernicus WorldDEM-30 © DLR e.V.'],
    ['The chunks this page reads were prepared from it for this page and carry the same licence.', 'קטעי הנתונים שהדף הזה קורא הוכנו ממנו עבור הדף, ונושאים את אותו רישיון.'],
    ['How good is it.', 'עד כמה זה טוב.'],
    ['Where FABDEM is used, the page works from the same terrain as the Ramat Shlomo calculator; for Ramat Shlomo its answers come within a few seconds of the calculator\'s.', 'במקום שבו משתמשים ב-FABDEM, הדף עובד מאותם נתוני שטח כמו מחשבון רמת שלמה; ברמת שלמה התשובות שלו קרובות לאלה של המחשבון בכמה שניות.'],
    ['Where only Mapzen is available, treat it as an estimate to play with, not a luach.', 'במקום שבו יש רק Mapzen, התייחסו לזה כהערכה להתנסות, לא כלוח.'],
    ['Either way it cannot be better than a 30 m terrain model and OpenStreetMap\'s buildings.', 'בכל מקרה זה לא יכול להיות טוב יותר ממודל שטח של 30 מ׳ ומהבניינים של OpenStreetMap.'],
    ['Link copied. It opens this exact setup.', 'הקישור הועתק. הוא פותח בדיוק את ההגדרה הזאת.'],
    ['Copy the address from the browser bar.', 'העתיקו את הכתובת משורת הדפדפן.'],
    ['Outline loaded from the link.', 'קו המתאר נטען מהקישור.'], ['Pin from the link', 'סיכה מהקישור'], ['@found automatically', 'נמצא אוטומטית'], ['found automatically', 'נמצא אוטומטית'],
    ['The map could not be loaded. Check the connection and reload the page.', 'לא ניתן היה לטעון את המפה. בדקו את החיבור וטענו את הדף מחדש.'],

    /* ---------- netz clock ---------- */
    ['@Netz clock', 'שעון נץ'], ['Brachos', 'ברכות'], ['Kaddish', 'קדיש'], ['Barchu', 'ברכו'], ['Shema', 'שמע'], ['V’yatziv', 'ויציב'], ["V'yatziv", 'ויציב'], ['Tehillos', 'תהלות'],
    ['{D} · tomorrow', '{1} · מחר'],
    ['Netz: Ramat Shlomo, within 1 km of the neighborhood', 'נץ: רמת שלמה, בטווח 1 ק״מ מהשכונה'], ['Netz: Ramat Shlomo, second zman', 'נץ: רמת שלמה, הזמן השני'],
    ['Netz: visible at the shul', 'נץ: הנראה מבית הכנסת'], ['Netz: earliest in the town', 'נץ: המוקדם ביותר בעיר'],
    ['Netz: earliest up to {N} m beyond the town', 'נץ: המוקדם ביותר עד {1} מ׳ מחוץ לעיר'], ['Netz: typed in by hand', 'נץ: הוזן ידנית'],
    ['With the forecast ({N}°C, {N} hPa)', 'לפי התחזית ({1}°C, {2} hPa)'],
    ['With the forecast ({N}°C, {N} hPa), updated {T}', 'לפי התחזית ({1}°C, {2} hPa), עודכן ב-{3}'],
    ['With the forecast ({N}°C, {N} hPa), checked {T}', 'לפי התחזית ({1}°C, {2} hPa), נבדק ב-{3}'],
    ['Standard air (no forecast for this date yet)', 'אוויר תקני (עדיין אין תחזית לתאריך זה)'],
    ['Standard air (no forecast for this date yet), checked {T}', 'אוויר תקני (עדיין אין תחזית לתאריך זה), נבדק ב-{1}'],
    ['Set by hand', 'הוזן ידנית'], ['No netz for this date.', 'אין נץ לתאריך זה.'],
    ['Type a netz time in the settings, for example 06:35:10.', 'הקלידו זמן נץ בהגדרות, למשל 06:35:10.'],
    ['Set the shul’s location in the settings.', 'הגדירו את מיקום בית הכנסת בהגדרות.'],
    ['Working out netz for this place…', 'מחשב את הנץ למקום הזה…'],
    ['The netz search did not finish. It will try again in a few minutes.', 'חיפוש הנץ לא הסתיים. ינסה שוב בעוד כמה דקות.'],
    ['The sun does not clear the skyline there on this date.', 'בתאריך זה השמש אינה עוברת שם את קו האופק.'],
    ['Netz clock settings', 'הגדרות שעון הנץ'], ['Done', 'סיום'],
    ['Settings are kept on this device. To set up another device the same way, use "Copy a link with these settings" at the bottom.', 'ההגדרות נשמרות במכשיר הזה. כדי להגדיר מכשיר נוסף באותה צורה, השתמשו ב"העתקת קישור עם ההגדרות האלה" למטה.'],
    ['Netz from', 'הנץ לפי'], ['Ramat Shlomo: netz', 'רמת שלמה: נץ'],
    ['The earliest spot within 1 km of the neighborhood, as on the calculator. Exact for every day, with the morning\'s forecast.', 'הנקודה המוקדמת ביותר בטווח 1 ק״מ מהשכונה, כמו במחשבון. מדויק לכל יום, לפי התחזית של הבוקר.'],
    ['Ramat Shlomo: second zman', 'רמת שלמה: הזמן השני'],
    ['The earliest spot in the neighborhood itself, as on the calculator.', 'הנקודה המוקדמת ביותר בשכונה עצמה, כמו במחשבון.'],
    ['Visible netz at the shul', 'הנץ הנראה מבית הכנסת'],
    ['The skyline traced from the shul\'s own location (below).', 'קו האופק מחושב מהמיקום של בית הכנסת עצמו (למטה).'],
    ['Earliest in the town around the shul', 'המוקדם ביותר בעיר שסביב בית הכנסת'],
    ['The earliest spot inside the town\'s outline or up to 35 m beyond it, found from OpenStreetMap buildings around the shul\'s location.', 'הנקודה המוקדמת ביותר בתוך קו המתאר של העיר או עד 35 מ׳ מחוצה לו, לפי בנייני OpenStreetMap שסביב מיקום בית הכנסת.'],
    ['Earliest up to a distance beyond the town', 'המוקדם ביותר עד מרחק מסוים מחוץ לעיר'],
    ['Up to', 'עד'], ['m beyond the outer walls of the town\'s buildings.', 'מ׳ מחוץ לקירות החיצוניים של בנייני העיר.'],
    ['A time I type in', 'זמן שאני מקליד'], ['used every day until changed.', 'בשימוש בכל יום עד שישונה.'],
    ['The shul\'s location', 'מיקום בית הכנסת'], ['Use this device\'s location', 'שימוש במיקום של המכשיר הזה'],
    ['Needed only for the three choices that use the shul\'s location. Stand in the shul when pressing the button, or type the coordinates (from Google Maps: press and hold on the spot).', 'נדרש רק לשלוש האפשרויות שמשתמשות במיקום בית הכנסת. עמדו בבית הכנסת כשלוחצים על הכפתור, או הקלידו את הקואורדינטות (ממפות Google: לחיצה ארוכה על המקום).'],
    ['What to show', 'מה להציג'], ['Show', 'הצגה'], ['Name', 'שם'], ['Minutes before netz', 'דקות לפני הנץ'],
    ['{N} min {N} s before', '{1} דק׳ {2} שנ׳ לפני'], ['the netz itself', 'הנץ עצמו'],
    ['Each line is shown that many minutes before netz. Decimals are fine: 2.5 means 2 minutes 30 seconds, 0.75 means 45 seconds. Untick a line to leave it out. Names can be changed.', 'כל שורה מוצגת כמספר הדקות הזה לפני הנץ. אפשר שברים: 2.5 פירושו 2 דקות ו-30 שניות, 0.75 פירושו 45 שניות. בטלו סימון של שורה כדי להשמיט אותה. אפשר לשנות את השמות.'],
    ['Show a countdown to the next one', 'הצגת ספירה לאחור לשורה הבאה'], ['Next to the coming time, counting down to zero.', 'ליד הזמן הקרוב, סופרת לאחור עד אפס.'],
    ['Keep times that have passed on the screen', 'השארת זמנים שעברו על המסך'], ['Shown faded. Untick to show only what is still coming.', 'מוצגים בצבע חלש. בטלו את הסימון כדי להציג רק את מה שעוד לא הגיע.'],
    ['Screen', 'מסך'], ['White on navy', 'לבן על כחול כהה'], ['White on black', 'לבן על שחור'], ['Black on white', 'שחור על לבן'],
    ['Other devices', 'מכשירים נוספים'], ['Copy a link with these settings', 'העתקת קישור עם ההגדרות האלה'],
    ['This device cannot give its location. Type the coordinates instead.', 'המכשיר הזה לא יכול לתת את מיקומו. הקלידו את הקואורדינטות במקום זה.'],
    ['Finding this device’s location…', 'מאתר את מיקום המכשיר…'], ['Location set, accurate to about {N} m.', 'המיקום הוגדר, בדיוק של כ-{1} מ׳.'],
    ['The location could not be found (permission refused or no signal). Type the coordinates instead.', 'לא ניתן היה לאתר את המיקום (ההרשאה נדחתה או שאין קליטה). הקלידו את הקואורדינטות במקום זה.'],
    ['Link copied. Open it on the other device and it will be set up the same way.', 'הקישור הועתק. פתחו אותו במכשיר השני והוא יוגדר באותה צורה.'],
    ['@Full screen', 'מסך מלא'], ['Calculator', 'מחשבון'], ['Map', 'מפה'], ['Shkia', 'שקיעה'], ['Explore', 'חיפוש בכל מקום'], ['This week', 'השבוע'], ['Netz clock', 'שעון נץ'], ['Guide', 'מדריך'], ['Other netz pages', 'דפי נץ נוספים'], ['This week\'s netz: printed and now', 'הנץ של השבוע: מודפס ועכשיו'], ['@This week\'s netz zmanim: printed and now', 'הנץ של השבוע: מודפס ועכשיו'],
    ['Netz printed on the sheet in shul, and netz now with the latest weather forecast.', 'הנץ המודפס בדף שבבית הכנסת, והנץ עכשיו לפי תחזית מזג האוויר העדכנית.'],
    ['Day', 'יום'], ['Discrepancy', 'הבדל'], ['Sunday', 'ראשון'], ['Monday', 'שני'], ['Tuesday', 'שלישי'], ['Wednesday', 'רביעי'], ['Thursday', 'חמישי'], ['Friday', 'שישי'], ["Warmer air bends the light a little less, so the sun is seen {N} seconds later.", "אוויר חם יותר מכופף את האור קצת פחות, ולכן השמש נראית {1} שניות מאוחר יותר."], ["Warmer air bends the light a little less, so the sun is seen {N} second later.", "אוויר חם יותר מכופף את האור קצת פחות, ולכן השמש נראית שנייה {1} מאוחר יותר."], ["Warmer air bends the light a little less, so the sun is seen {N} seconds earlier.", "אוויר חם יותר מכופף את האור קצת פחות, ולכן השמש נראית {1} שניות מוקדם יותר."], ["Warmer air bends the light a little less, so the sun is seen {N} second earlier.", "אוויר חם יותר מכופף את האור קצת פחות, ולכן השמש נראית שנייה {1} מוקדם יותר."], ["Warmer air bends the light a little less, so the sun is seen at almost the same moment (less than a second).", "אוויר חם יותר מכופף את האור קצת פחות, ולכן השמש נראית כמעט באותו רגע (פחות משנייה)."], ["Colder air bends the light a little more, so the sun is seen {N} seconds later.", "אוויר קר יותר מכופף את האור קצת יותר, ולכן השמש נראית {1} שניות מאוחר יותר."], ["Colder air bends the light a little more, so the sun is seen {N} second later.", "אוויר קר יותר מכופף את האור קצת יותר, ולכן השמש נראית שנייה {1} מאוחר יותר."], ["Colder air bends the light a little more, so the sun is seen {N} seconds earlier.", "אוויר קר יותר מכופף את האור קצת יותר, ולכן השמש נראית {1} שניות מוקדם יותר."], ["Colder air bends the light a little more, so the sun is seen {N} second earlier.", "אוויר קר יותר מכופף את האור קצת יותר, ולכן השמש נראית שנייה {1} מוקדם יותר."], ["Colder air bends the light a little more, so the sun is seen at almost the same moment (less than a second).", "אוויר קר יותר מכופף את האור קצת יותר, ולכן השמש נראית כמעט באותו רגע (פחות משנייה)."], ["Thinner air bends the light a little less, so the sun is seen {N} seconds later.", "אוויר דליל יותר מכופף את האור קצת פחות, ולכן השמש נראית {1} שניות מאוחר יותר."], ["Thinner air bends the light a little less, so the sun is seen {N} second later.", "אוויר דליל יותר מכופף את האור קצת פחות, ולכן השמש נראית שנייה {1} מאוחר יותר."], ["Thinner air bends the light a little less, so the sun is seen {N} seconds earlier.", "אוויר דליל יותר מכופף את האור קצת פחות, ולכן השמש נראית {1} שניות מוקדם יותר."], ["Thinner air bends the light a little less, so the sun is seen {N} second earlier.", "אוויר דליל יותר מכופף את האור קצת פחות, ולכן השמש נראית שנייה {1} מוקדם יותר."], ["Thinner air bends the light a little less, so the sun is seen at almost the same moment (less than a second).", "אוויר דליל יותר מכופף את האור קצת פחות, ולכן השמש נראית כמעט באותו רגע (פחות משנייה)."], ["Denser air bends the light a little more, so the sun is seen {N} seconds later.", "אוויר דחוס יותר מכופף את האור קצת יותר, ולכן השמש נראית {1} שניות מאוחר יותר."], ["Denser air bends the light a little more, so the sun is seen {N} second later.", "אוויר דחוס יותר מכופף את האור קצת יותר, ולכן השמש נראית שנייה {1} מאוחר יותר."], ["Denser air bends the light a little more, so the sun is seen {N} seconds earlier.", "אוויר דחוס יותר מכופף את האור קצת יותר, ולכן השמש נראית {1} שניות מוקדם יותר."], ["Denser air bends the light a little more, so the sun is seen {N} second earlier.", "אוויר דחוס יותר מכופף את האור קצת יותר, ולכן השמש נראית שנייה {1} מוקדם יותר."], ["Denser air bends the light a little more, so the sun is seen at almost the same moment (less than a second).", "אוויר דחוס יותר מכופף את האור קצת יותר, ולכן השמש נראית כמעט באותו רגע (פחות משנייה)."], ["Weather at sunrise", "מזג האוויר בזמן הנץ"], ["Temperature", "טמפרטורה"], ["Air pressure", "לחץ אוויר"], ["{N} hPa", "{1} hPa"], ["standard (12°C)", "תקני (12°C)"], ["standard (926 hPa)", "תקני (926 hPa)"], ["Why {N} seconds later than printed", "למה {1} שניות מאוחר מהמודפס"], ["Why {N} second later than printed", "למה שנייה {1} מאוחר מהמודפס"], ["Why {N} seconds earlier than printed", "למה {1} שניות מוקדם מהמודפס"], ["Why {N} second earlier than printed", "למה שנייה {1} מוקדם מהמודפס"], ["The forecast temperature for sunrise changed from {N}°C to {N}°C.", "התחזית לטמפרטורה בזמן הנץ השתנתה מ-{1}°C ל-{2}°C."], ["The forecast air pressure changed from {N} to {N} hPa.", "התחזית ללחץ האוויר השתנתה מ-{1} ל-{2} hPa."], ["The calculator itself now gives {N} seconds later for the same weather, so its data or rules were updated after the sheet was printed.", "המחשבון עצמו נותן עכשיו {1} שניות מאוחר יותר לאותו מזג אוויר, כלומר הנתונים או הכללים שלו עודכנו אחרי שהדף הודפס."], ["The calculator itself now gives {N} second later for the same weather, so its data or rules were updated after the sheet was printed.", "המחשבון עצמו נותן עכשיו שנייה {1} מאוחר יותר לאותו מזג אוויר, כלומר הנתונים או הכללים שלו עודכנו אחרי שהדף הודפס."], ["The calculator itself now gives {N} seconds earlier for the same weather, so its data or rules were updated after the sheet was printed.", "המחשבון עצמו נותן עכשיו {1} שניות מוקדם יותר לאותו מזג אוויר, כלומר הנתונים או הכללים שלו עודכנו אחרי שהדף הודפס."], ["The calculator itself now gives {N} second earlier for the same weather, so its data or rules were updated after the sheet was printed.", "המחשבון עצמו נותן עכשיו שנייה {1} מוקדם יותר לאותו מזג אוויר, כלומר הנתונים או הכללים שלו עודכנו אחרי שהדף הודפס."], ["The remaining {N} seconds is rounding: each effect is a fraction of a second that tips the time to the next whole second.", "{1} השניות הנותרות הן עיגול: כל השפעה היא חלק משנייה שמעביר את הזמן לשנייה השלמה הבאה."], ["The remaining {N} second is rounding: each effect is a fraction of a second that tips the time to the next whole second.", "השנייה הנותרת היא עיגול: כל השפעה היא חלק משנייה שמעביר את הזמן לשנייה השלמה הבאה."], ["The change is a fraction of a second that tipped the time to the next whole second.", "השינוי הוא חלק משנייה שהעביר את הזמן לשנייה השלמה הבאה."], ["The sheet was printed with standard air (no forecast reached this morning then); now there is a forecast for it.", "הדף הודפס לפי אוויר תקני (אז עוד לא הייתה תחזית לבוקר הזה); עכשיו יש תחזית."], ["There is no forecast for this morning now, so \"now\" uses standard air.", "אין עכשיו תחזית לבוקר הזה, ולכן \"עכשיו\" משתמש באוויר תקני."], ["The weather forecast could not be reached, so \"now\" is standard air. Reload to try again.", "לא ניתן היה להגיע לתחזית מזג האוויר, ולכן \"עכשיו\" הוא לפי אוויר תקני. טענו מחדש כדי לנסות שוב."], ["Weather and \"Why\":", "מזג האוויר ו\"למה\":"], ["under each day are the temperature and air pressure forecast for the minute of sunrise, as printed and as now. When the time has moved, a box explains how much of the change came from the temperature, how much from the pressure, and whether any came from rounding or from an update to the calculator.", "מתחת לכל יום מופיעות הטמפרטורה ולחץ האוויר שנחזו לדקת הנץ, כפי שהודפסו וכפי שהם עכשיו. כשהזמן זז, תיבה מסבירה כמה מהשינוי נבע מהטמפרטורה, כמה מהלחץ, והאם חלק ממנו נבע מעיגול או מעדכון של המחשבון."], ['@This week\'s netz zmanim: printed and now', 'זמני הנץ של השבוע: מודפס ועכשיו'], ['This week\'s netz zmanim: printed and now', 'זמני הנץ של השבוע: מודפס ועכשיו'],
    ['Netz clock', 'שעון נץ'], ['Netz calculator', 'מחשבון הנץ'], ['Netz map', 'מפת הנץ'],
    ['Each day shows the time printed on the sheet in shul and the time the calculator gives now, with the latest weather forecast. If they differ, the last column says by how much. The times are the calculator\'s netz (within 1 km of the neighborhood), first sliver, no margin.', 'לכל יום מוצגים הזמן המודפס בדף שבבית הכנסת והזמן שהמחשבון נותן עכשיו, לפי תחזית מזג האוויר העדכנית. אם יש הבדל, העמודה האחרונה מראה בכמה. הזמנים הם הנץ של המחשבון (בטווח 1 ק״מ מהשכונה), קצה השמש הראשון, בלי תוספת זמן.'],
    ['Loading the printed sheet…', 'טוען את הדף המודפס…'], ['No printed sheet has been made yet.', 'עדיין לא הוכן דף מודפס.'],
    ['Printed', 'מודפס'], ['Now', 'עכשיו'], ['Difference', 'הבדל'], ['{U} later', '{1} מאוחר יותר'], ['{U} earlier', '{1} מוקדם יותר'],
    ['{N} min {N} s later', '{1} דק׳ {2} שנ׳ מאוחר יותר'], ['{N} min {N} s earlier', '{1} דק׳ {2} שנ׳ מוקדם יותר'],
    ['Printed with {N}°C, {N} hPa. Now: {N}°C, {N} hPa.', 'הודפס לפי {1}°C, {2} hPa. עכשיו: {3}°C, {4} hPa.'],
    ['Printed with standard air. Now: {N}°C, {N} hPa.', 'הודפס לפי אוויר תקני. עכשיו: {1}°C, {2} hPa.'], ['Printed with {N}°C, {N} hPa. Now: loading the forecast…', 'הודפס לפי {1}°C, {2} hPa. עכשיו: טוען את התחזית…'],
    ['Printed with {N}°C, {N} hPa. Now: the weather forecast could not be reached, so this is standard air. Reload to try again.', 'הודפס לפי {1}°C, {2} hPa. עכשיו: לא ניתן היה להגיע לתחזית מזג האוויר, ולכן זה לפי אוויר תקני. טענו מחדש כדי לנסות שוב.'],
    ['Printed with {N}°C, {N} hPa. Now: no forecast for this morning, standard air.', 'הודפס לפי {1}°C, {2} hPa. עכשיו: אין תחזית לבוקר הזה, אוויר תקני.'],
    ['Sheet printed:', 'הדף הודפס:'], ['Now checked:', 'נבדק עכשיו:'], ['loading the forecast…', 'טוען את התחזית…'], ['Download the sheet', 'הורדת הדף'],
    ['{X}, {D}, {T}', '{1}, {2}, {3}'], ['{X} {D}, {T}', '{1} {2}, {3}'],
    ['How to read this', 'איך לקרוא את זה'],
    ['is what the sheet says. It was worked out from the weather forecast on the night it was made.', 'הוא מה שכתוב בדף. הוא חושב לפי תחזית מזג האוויר בלילה שבו הוכן.'],
    ['is the calculator\'s time with the newest forecast for that morning. It is the same number the calculator page shows for that day.', 'הוא הזמן של המחשבון לפי התחזית החדשה ביותר לאותו בוקר. זה אותו מספר שדף המחשבון מראה לאותו יום.'],
    ['Difference:', 'הבדל:'],
    ['"same" means the sheet is right to the second. Red means the real time is later than printed, green means earlier. Once a morning has passed, "now" uses the last forecast for that morning.', '"אותו זמן" פירושו שהדף מדויק עד לשנייה. אדום פירושו שהזמן האמיתי מאוחר מהמודפס, ירוק פירושו מוקדם ממנו. אחרי שהבוקר עבר, "עכשיו" משתמש בתחזית האחרונה לאותו בוקר.'], ['Inversion {N} s', 'היפוך {1} שנ׳'], ['· Inversion layer: {N} s', '· שכבת היפוך: {1} שנ׳'], ['Inversion layer', 'שכבת היפוך'],
    ['The "Inversion" button adds', 'הכפתור "היפוך" מוסיף'], ['seconds', 'שניות'],
    ['The netz time does not include an inversion layer. On a morning with one, tap "Inversion" at the top of the clock: every time on the board moves by this many seconds, and the bottom line says so. It turns itself off after that day\'s netz. Use a minus number to move the times earlier instead.', 'זמן הנץ אינו כולל שכבת היפוך. בבוקר שיש בו היפוך, לחצו על "היפוך" בראש השעון: כל הזמנים על הלוח זזים במספר השניות הזה, והשורה התחתונה מציינת זאת. הכפתור מתבטל מעצמו אחרי הנץ של אותו יום. מספר שלילי מקדים את הזמנים במקום זאת.'], ['@Show this line', 'הצגת השורה'], ['@Move up', 'הזזה למעלה'], ['@Move down', 'הזזה למטה'], ['@netz search', 'חיפוש נץ']
  ];

  /* ---------------- Engine ---------------- */
  var exact = Object.create(null), attrExact = Object.create(null), tpls = [], attrTpls = [];
  function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  E.forEach(function (p) {
    var en = p[0], isAttr = en.charAt(0) === '@'; if (isAttr) en = en.slice(1);
    var types = [], rx = '', last = 0, m, re = /\{([NCTDULAX])\}/g;
    while ((m = re.exec(en))) { rx += esc(en.slice(last, m.index)) + TOK[m[1]]; types.push(m[1]); last = re.lastIndex; }
    if (!types.length) { (isAttr ? attrExact : exact)[en] = p[1]; if (!isAttr && !(en in attrExact)) attrExact[en] = p[1]; return; }
    rx += esc(en.slice(last));
    var t = { re: new RegExp('^' + rx + '$'), types: types, he: p[1] };
    (isAttr ? attrTpls : tpls).push(t); if (!isAttr) attrTpls.push(t);
  });
  function fill(t, m) { return t.he.replace(/\{(\d)\}/g, function (_, i) { return conv(t.types[+i - 1], m[+i]); }); }
  function one(s, ex, list) {
    if (s in ex) return ex[s];
    for (var i = 0; i < list.length; i++) { var m = list[i].re.exec(s); if (m) return fill(list[i], m); }
    return null;
  }
  var cache = Object.create(null);
  function tr(s, attr) {
    var key = (attr ? '@' : '') + s; if (key in cache) return cache[key];
    var ex = attr ? attrExact : exact, list = attr ? attrTpls : tpls;
    var r = one(s, ex, list);
    if (r == null) {
      var parts = s.split(/(?<=[.!?]["”’)]?)\s+(?=["“(A-Z0-9])/);
      if (parts.length > 1) {
        var any = false, outp = parts.map(function (p) { var x = one(p, ex, list); if (x != null) { any = true; return x; } return p; });
        if (any) r = outp.join(' ');
      }
    }
    cache[key] = r; return r;
  }

  var rec = new WeakMap(), on = false, obs = null, origTitle = null;
  var LETTERS = /[A-Za-z]{2}/, HASDIGIT = /\d/, ANYLETTER = /[A-Za-z\u0590-\u05FF]/;
  function skip(el) { return !el || el.closest('script,style,noscript,textarea,#hz-langbar,.leaflet-control-attribution,[data-noi18n]'); }
  function doText(n) {
    var cur = n.nodeValue, r = rec.get(n);
    if (r && cur === r.he) return;
    if (skip(n.parentElement)) return;
    var mm = cur.match(/^(\s*)([\s\S]*?)(\s*)$/), core = mm[2]; if (!core) return;
    var out = null;
    if (LETTERS.test(core) || /\d\s?(?:s|m|km|h|min)$/.test(core)) { var h = tr(core.replace(/\s+/g, ' '), false); if (h != null) out = mm[1] + h + mm[3]; }
    else if (HASDIGIT.test(core) && !ANYLETTER.test(core) && core.indexOf(LRI) < 0) out = mm[1] + LRI + core + PDI + mm[3];
    if (out != null && out !== cur) { rec.set(n, { en: cur, he: out }); n.nodeValue = out; }
  }
  var ATTRS = ['title', 'placeholder', 'aria-label'];
  function doAttrs(el) {
    if (!el || el.closest('#hz-langbar,.leaflet-control-attribution,[data-noi18n]')) return;
    ATTRS.forEach(function (a) {
      var v = el.getAttribute(a); if (!v || !LETTERS.test(v)) return;
      var k = 'data-i18n-' + a, he = el.getAttribute(k + '-he');
      if (he === v) return;
      var t = tr(v.replace(/\s+/g, ' ').trim(), true); if (t == null) return;
      el.setAttribute(k, v); el.setAttribute(k + '-he', t); el.setAttribute(a, t);
    });
  }
  function walk(root) {
    if (root.nodeType === 3) { doText(root); return; }
    if (root.nodeType !== 1) return;
    var tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n;
    while ((n = tw.nextNode())) doText(n);
    if (root.hasAttribute) doAttrs(root);
    root.querySelectorAll('[title],[placeholder],[aria-label]').forEach(doAttrs);
  }
  function doTitle() { if (origTitle == null) origTitle = document.title; var t = tr(origTitle, true); if (t) document.title = t; }
  function enable() {
    on = true; document.documentElement.setAttribute('lang', 'he'); document.documentElement.setAttribute('dir', 'rtl');
    walk(document.body); doTitle();
    obs = new MutationObserver(function (ms) {
      ms.forEach(function (m) {
        if (m.type === 'characterData') doText(m.target);
        else if (m.type === 'childList') m.addedNodes.forEach(walk);
        else if (m.type === 'attributes') doAttrs(m.target);
      });
    });
    obs.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }
  function disable() {
    on = false; if (obs) obs.disconnect(); obs = null;
    var tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), n;
    while ((n = tw.nextNode())) { var r = rec.get(n); if (r && n.nodeValue === r.he) n.nodeValue = r.en; rec.delete(n); }
    document.querySelectorAll('[data-i18n-title],[data-i18n-placeholder],[data-i18n-aria-label]').forEach(function (el) {
      ATTRS.forEach(function (a) { var k = 'data-i18n-' + a; if (el.hasAttribute(k)) { if (el.getAttribute(a) === el.getAttribute(k + '-he')) el.setAttribute(a, el.getAttribute(k)); el.removeAttribute(k); el.removeAttribute(k + '-he'); } });
    });
    if (origTitle != null) document.title = origTitle;
    document.documentElement.setAttribute('lang', 'en'); document.documentElement.removeAttribute('dir');
  }

  /* ---------------- The toggle ---------------- */
  var css = '#hz-langbar{display:flex;justify-content:flex-end;align-items:center;gap:10px 16px;flex-wrap:wrap;max-width:1120px;margin:0 auto 12px}' +
    '#hz-nav{flex:1;display:flex;flex-wrap:wrap;gap:4px 6px;font:600 15px/1.2 Arial,"Segoe UI","Noto Sans Hebrew",sans-serif}' +
    '#hz-nav a{padding:6px 10px;border-radius:8px;color:var(--accent,#1f4fa0);text-decoration:none;white-space:nowrap}' +
    '#hz-nav a:hover{background:rgba(0,0,0,.06)}' +
    '#hz-nav a.cur{background:var(--accent,#1f4fa0);color:var(--panel,#fff)}' +
    '#hz-langbtn{font:600 15px/1 Arial,"Segoe UI",sans-serif;padding:9px 16px;border:1.5px solid var(--accent,#a5531b);border-radius:999px;background:var(--panel,#fff);color:var(--accent,#a5531b);cursor:pointer}' +
    '#hz-langbtn:hover{background:var(--accent,#a5531b);color:var(--panel,#fff)}' +
    'html[dir=rtl] body{font-family:"Segoe UI",Arial,"Noto Sans Hebrew","Arial Hebrew",sans-serif}' +
    'html[dir=rtl] svg,html[dir=rtl] .leaflet-container,html[dir=rtl] input[type=number],html[dir=rtl] input[type=date],html[dir=rtl] #f-tz,html[dir=rtl] #f-lat,html[dir=rtl] #f-lon{direction:ltr}' +
    'html[dir=rtl] .mono{unicode-bidi:isolate}' +
    'html[dir=rtl] select,html[dir=rtl] option,html[dir=rtl] input::placeholder,html[dir=rtl] textarea::placeholder{font-family:Arial,"Segoe UI",sans-serif}';
  function store(l) { try { localStorage.setItem('hanetz-lang', l); } catch (e) {} }
  function stored() { try { return localStorage.getItem('hanetz-lang'); } catch (e) { return null; } }
  function setLang(l) {
    var btn = document.getElementById('hz-langbtn');
    if (l === 'he' && !on) enable(); else if (l !== 'he' && on) disable();
    if (btn) { btn.textContent = l === 'he' ? 'English' : 'עברית'; btn.setAttribute('aria-label', l === 'he' ? 'Switch to English' : 'החלפה לעברית'); btn.setAttribute('lang', l === 'he' ? 'en' : 'he'); }
    store(l);
  }
  /* One set of links on every page, absolute so they work from laivyhart.com and netz.laivyhart.com alike. */
  var NAV = [['Calculator', 'https://laivyhart.com/hanetz', /^\/hanetz\/?$/], ['Map', 'https://laivyhart.com/hanetz/map', /^\/hanetz\/map/],
    ['Shkia', 'https://laivyhart.com/hanetz/shkia', /^\/hanetz\/shkia/], ['Explore', 'https://laivyhart.com/hanetz/explore', /^\/hanetz\/explore/],
    ['This week', 'https://laivyhart.com/hanetz/week', /^\/hanetz\/week/], ['Netz clock', 'https://netz.laivyhart.com/', /^\/hanetz\/clock/],
    ['Guide', 'https://laivyhart.com/hanetz/guide', /^\/hanetz\/guide/]];
  function navEl() {
    var n = document.createElement('nav'); n.id = 'hz-nav';
    NAV.forEach(function (x) { var a = document.createElement('a'); a.href = x[1]; a.textContent = x[0]; if (x[2].test(location.pathname)) { a.className = 'cur'; a.setAttribute('aria-current', 'page'); } n.appendChild(a); });
    return n;
  }
  window.HanetzNav = navEl;
  function init() {
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var bar = document.createElement('div'); bar.id = 'hz-langbar';
    var btn = document.createElement('button'); btn.type = 'button'; btn.id = 'hz-langbtn';
    btn.addEventListener('click', function () { setLang(on ? 'en' : 'he'); });
    var inFrame = false; try { inFrame = window.self !== window.top; } catch (e) { inFrame = true; }
    if (!document.body.hasAttribute('data-nonav') && !inFrame) bar.appendChild(navEl());
    bar.appendChild(btn); document.body.insertBefore(bar, document.body.firstChild);
    var q = /[?&]lang=(he|en)\b/.exec(location.search), l = q ? q[1] : stored() || 'en';
    setLang(l);
  }
  window.HanetzI18n = { tr: function (s) { return tr(s, false); }, setLang: setLang };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
