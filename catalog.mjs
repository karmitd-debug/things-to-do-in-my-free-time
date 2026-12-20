export const categories = [
  {id:'trips', name:'טיולים', photo:'1779220133612-bd474f9c3e43', words:['טיול','טיולים','מסלול','הליכה','שמורת טבע','נחל','פריחה','תצפית','מעיין','זרימה','מפל','hike','trail']},
  {id:'food', name:'מסעדות', photo:'1682264938594-3e655fd8541d', words:['מסעדה','מסעדות','בראנץ','בית קפה','עגלת קפה','קולינריה','תפריט','יקב','ארוחה','restaurant','brunch']},
  {id:'shows', name:'הופעות', photo:'1760446235842-3f30baef044a', words:['הופעה','הופעות','קונצרט','סטנדאפ','סטנד אפ','מוזיקה חיה','כרטיסים להופעה','מופע','live music','concert']},
  {id:'festivals', name:'פסטיבלים', photo:'1776539788630-3ecd301d0e5d', words:['פסטיבל','פסטיבלים','יריד','קרנבל','חגיגות','שוק חג','festival']},
  {id:'other', name:'עוד בילויים', photo:'1779220133612-bd474f9c3e43', words:['מוזיאון','תערוכה','סדנה','סיור מודרך','גלריה','שוק']}
];
export const regions = [
  {name:'גולן וכנרת', group:'צפון', places:['רמת הגולן','גולן','כנרת','טבריה','עין גב','קצרין','מג׳דל שמס']},
  {name:'גליל עליון', group:'צפון', places:['גליל עליון','צפת','ראש פינה','מטולה','קריית שמונה','קרית שמונה','דן','דפנה','הגושרים','בניאס','נחל שניר']},
  {name:'גליל מערבי', group:'צפון', places:['גליל מערבי','נהריה','עכו','כברי','אכזיב','ראש הנקרה','מעלות']},
  {name:'גליל תחתון', group:'צפון', places:['גליל תחתון','נצרת','ציפורי','כפר תבור','הר תבור','כפר כמא','בקעת בית נטופה']},
  {name:'עמק יזרעאל והעמקים', group:'צפון', places:['עמק יזרעאל','מגידו','עפולה','יקנעם','שמשית','נהלל','בית שערים','עמק המעיינות','בית שאן','גלבוע','רמות מנשה']},
  {name:'חיפה והכרמל', group:'צפון', places:['חיפה','כרמל','דליית אל כרמל','עוספיא','נשר','עתלית','חוף הכרמל','זכרון יעקב','זיכרון יעקב']},
  {name:'השרון', group:'מרכז', places:['שרון','נתניה','רעננה','הרצליה','כפר סבא','הוד השרון','קיסריה','חדרה','עמק חפר','פרדס חנה']},
  {name:'תל אביב וגוש דן', group:'מרכז', places:['תל אביב','גוש דן','יפו','רמת גן','גבעתיים','חולון','פתח תקווה','ראשון לציון']},
  {name:'השפלה ומישור החוף', group:'מרכז', places:['שפלה','אשדוד','רחובות','נס ציונה','רמלה','לוד','בית גוברין','מודיעין']},
  {name:'ירושלים והסביבה', group:'', places:['ירושלים','הרי יהודה','עין כרם','אבו גוש','בית שמש','מטה יהודה']},
  {name:'ים המלח ומדבר יהודה', group:'דרום', places:['ים המלח','מדבר יהודה','מצדה','עין גדי','קומראן','עין בוקק']},
  {name:'הנגב', group:'דרום', places:['נגב','באר שבע','מצפה רמון','שדה בוקר','ירוחם','שדרות','נתיבות','אשקלון','דרום אדום']},
  {name:'הערבה ואילת', group:'דרום', places:['ערבה','אילת','תמנע','יטבתה','עין יהב','פארן']},
  {name:'צפון', group:''}, {name:'מרכז', group:''}, {name:'דרום', group:''}
];
export const activities = {
  'פריחה':['פריחה','כלניות','רקפות','אירוסים','נרקיסים','תורמוסים','פרחים'],
  'זרימה':['זרימה','זורם','זורמים','מפל','מפלים','מים זורמים','שטפון','שיטפון'],
  'תצפית':['תצפית','תצפיות','מצפור','נוף פנורמי'],
  'מעיין':['מעיין','מעיינות','בריכת שכשוך'],
  'בית קפה':['בית קפה','עגלת קפה','בראנץ'],
  'יקב':['יקב','יקבים','טעימות יין'],
  'מוזיקה חיה':['מוזיקה חיה','הופעה','קונצרט','live music'],
  'סטנדאפ':['סטנדאפ','סטנד אפ'],
  'שוק או יריד':['שוק','דוכנים','יריד'],
  'מוזיאון':['מוזיאון','תערוכה','גלריה'],
  'סדנה':['סדנה','סדנאות']
};
export function normalize(text = '') {
  return String(text).toLowerCase().normalize('NFKD').replace(/[\u0591-\u05c7]/gu,'')
    .replace(/['"״׳’]/gu,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
}
function containsTerm(haystack, term) {
  const needle = normalize(term);
  return ['','ב','ל','מ','ה','ו','וב','בה','של'].some(prefix => (' '+haystack+' ').includes(' '+prefix+needle+' '));
}
function matchesWord(haystack, word) {
  return [word, word.replace(/^[ובלמה]{1,2}(?=[\u05d0-\u05ea]{3})/u,'')]
    .some(term => haystack.includes(term));
}
export function israelToday(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Jerusalem',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);
  const part = key => parts.find(item => item.type === key).value;
  return [part('year'),part('month'),part('day')].join('-');
}
const iso = date => date.toISOString().slice(0,10);
export function weekend(now = new Date()) {
  const today = new Date(israelToday(now)+'T00:00:00Z');
  const day = today.getUTCDay();
  const friday = new Date(today);
  friday.setUTCDate(friday.getUTCDate()+5-day);
  const saturday = new Date(friday);
  saturday.setUTCDate(friday.getUTCDate()+1);
  return [iso(friday),iso(saturday)];
}
const months = ['ינואר','פברואר','מרץ','אפריל','מאי','יוני','יולי','אוגוסט','ספטמבר','אוקטובר','נובמבר','דצמבר'];
function makeDate(year,month,day) {
  if (year < 1900 || year > 2100 || month < 1 || month > 12 || day < 1 || day > 31) return '';
  const date = new Date(Date.UTC(year,month-1,day));
  return date.getUTCMonth() === month-1 ? iso(date) : '';
}
export function suggestDate(text, now = new Date()) {
  const year = Number(israelToday(now).slice(0,4));
  const formatted = text.match(/(?:^|[^\d])((?:19|20)\d{2})-(\d{2})-(\d{2})(?!\d)/u);
  if (formatted) return makeDate(+formatted[1],+formatted[2],+formatted[3]);
  const numeric = text.match(/(?:^|[^\d./])(\d{1,2})[./](\d{1,2})(?:[./](\d{4}|\d{2}))?(?![\d./])(?=\s|$|[,!?:)])/u);
  if (numeric) return makeDate(numeric[3] ? (numeric[3].length === 2 ? 2000 : 0)+Number(numeric[3]) : year,+numeric[2],+numeric[1]);
  const hebrew = text.match(new RegExp('(?:^|[^0-9])(\\d{1,2})\\s+ב?('+months.join('|')+')(?:\\s+(\\d{4}))?(?![א-ת0-9])','u'));
  return hebrew ? makeDate(Number(hebrew[3] || year),months.indexOf(hebrew[2])+1,+hebrew[1]) : '';
}
function urlWords(url) {
  try {
    const parsed = new URL(url);
    if (/(^|\.)(facebook\.com|fb\.com|instagram\.com|tiktok\.com|youtube\.com|youtu\.be)$/iu.test(parsed.hostname)) return '';
    return decodeURIComponent(parsed.pathname).split('/').filter(segment => segment.length > 3).join(' ');
  } catch {return '';}
}
export function suggestions(text, url, now = new Date()) {
  const source = text.trim() || urlWords(url);
  const normalized = normalize(source);
  const scores = categories.map(category => ({id:category.id, score:category.words.filter(word => containsTerm(normalized,word)).length}));
  scores.sort((a,b) => b.score-a.score);
  const location = regions.flatMap(region => (region.places || [region.name]).map(place => ({region,place})))
    .filter(entry => containsTerm(normalized,entry.place)).sort((a,b) => b.place.length-a.place.length)[0];
  const tags = Object.entries(activities).filter(([,words]) => words.some(word => containsTerm(normalized,word))).map(([tag]) => tag);
  return {category:scores[0].score ? scores[0].id : '', region:location?.region.name || '',
    place:location?.region.places && location.place !== location.region.name ? location.place : '',
    tags,date:suggestDate(text,now), title:source.split(/\r?\n/u).find(line => line.trim())?.trim().slice(0,100) || ''};
}
const singular = {trips:'טיול',food:'מסעדה',shows:'הופעה',festivals:'פסטיבל',other:'בילוי'};
export function isMatch(item, filters) {
  const category = categories.find(entry => entry.id === item.category);
  const group = regions.find(entry => entry.name === item.region)?.group;
  const tags = item.tags || [];
  if (filters.category && item.category !== filters.category) return false;
  if (filters.region && item.region !== filters.region && group !== filters.region) return false;
  if (filters.activity && !tags.some(tag => normalize(tag) === normalize(filters.activity))) return false;
  if ((filters.from || filters.to) && (!item.date || (filters.from && item.date < filters.from) || (filters.to && item.date > filters.to))) return false;
  const query = normalize(filters.query).split(' ').filter(term => term && !['ב','של','עם'].includes(term));
  const haystack = normalize([item.title,item.body,item.ocr,item.url,item.region,group,item.place,
    category?.name,singular[item.category],...tags].join(' '));
  return query.every(word => matchesWord(haystack,word));
}
export function validUrl(text) {
  if (!text.trim()) return '';
  try {
    const candidate = text.trim();
    const value = new URL(/^[\w+.-]+:/u.test(candidate) ? candidate : 'https://'+candidate);
    return ['https:','http:'].includes(value.protocol) && value.hostname.includes('.') && !value.username && !value.password ? value.href : null;
  } catch {return null;}
}

export function sharedDraft(hash) {
  const fields = new URLSearchParams(hash.replace(/^#/u,''));
  if (fields.get('share') !== '1') return null;

  const text = (fields.get('text') || '').trim();
  const explicitUrl = (fields.get('url') || '').trim();
  const embeddedUrl = text.match(/https?:\/\/[^\s<>"\u200e\u200f\u202a-\u202e\u2066-\u2069]+/iu)?.[0].replace(/[.,!?;:)\]]+$/u,'') || '';
  const url = validUrl(explicitUrl) || validUrl(embeddedUrl) || '';
  const remainingText = url && validUrl(embeddedUrl) === url ? text.replace(embeddedUrl,'').trim() : text;
  const body = /^[\p{P}\s]*$/u.test(remainingText) ? '' : remainingText;
  const title = (fields.get('title') || '').trim();
  return {url:url.slice(0,3000), body:body.slice(0,15000), title:title.slice(0,140)};
}
