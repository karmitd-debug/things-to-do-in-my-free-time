import {activities,categories,regions,isMatch,sharedDraft,suggestions,validUrl,weekend} from './catalog.mjs';

const $ = id => document.getElementById(id);
const state = {items:[], category:'', image:null, ocr:'', editing:null, opening:0, attachmentRequest:0, pendingImage:false, saving:false, deleteId:null};
const objectUrls = new Set();
const db = new Promise((resolve,reject) => {
  const request = indexedDB.open('zman-panui',1);
  request.onupgradeneeded = () => request.result.createObjectStore('posts',{keyPath:'id'});
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error);
  request.onblocked = () => reject(new Error('Database blocked'));
});
async function transact(mode, run) {
  const connection = await db;
  return new Promise((resolve,reject) => {
    const transaction = connection.transaction('posts',mode);
    const request = run(transaction.objectStore('posts'));
    transaction.oncomplete = () => resolve(request.result);
    transaction.onabort = () => reject(transaction.error || new Error('Storage transaction aborted'));
  });
}
function option(value,text = value) { return new Option(text,value); }
function fill(id,placeholder,items) {
  $(id).replaceChildren(option('',placeholder),...items.map(item => typeof item === 'string' ? option(item) : option(item.id,item.name)));
}
function el(tag, className = '', value = '') {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = value;
  return node;
}
function button(text,action,cls = 'quiet') {
  const node = el('button',cls,text);
  node.type = 'button';
  node.dataset.action = action;
  return node;
}
function categoryImage(category, width = 580) {
  if (category.id === 'other') return 'https://images.pexels.com/photos/33924951/pexels-photo-33924951.jpeg?auto=compress&cs=tinysrgb&w='+width;
  const imageId = category.photo;
  return 'https://images.unsplash.com/photo-'+imageId+'?auto=format&fit=crop&w='+width+'&q=80';
}
function image(src,classes = '',alt = '') {
  const node = el('img',classes);
  node.src = src;
  node.alt = alt;
  node.referrerPolicy = 'no-referrer';
  node.addEventListener('error',() => {node.hidden = true;});
  return node;
}
function objectUrl(blob) {
  const url = URL.createObjectURL(blob);
  objectUrls.add(url);
  return url;
}
function formatDate(value) {
  return new Intl.DateTimeFormat('he-IL',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})
    .format(new Date(value+'T00:00:00Z'));
}
function toast(message) {
  $('toast').textContent = message;
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => {$('toast').textContent = '';},3500);
}
function makeTopics() {
  for (const category of categories) {
    const node = button(category.name,'category','topic');
    node.dataset.id = category.id;
    node.setAttribute('aria-pressed','false');
    node.prepend(image(categoryImage(category)));
    $('categories').append(node);
  }
}
function activeFilters() {
  const dateFilter = $('date-filter').value;
  const range = dateFilter === 'weekend' ? weekend() : dateFilter === 'range' ? [$('from').value,$('to').value] : [];
  return {category:state.category,region:$('region-filter').value,activity:$('activity-filter').value,query:$('query').value.trim(),from:range[0],to:range[1]};
}
function makeCard(item) {
  const category = categories.find(entry => entry.id === item.category) || categories.at(-1);
  const article = el('article','post');
  article.dataset.id = item.id;
  const cover = item.image ? image(objectUrl(item.image),'cover screenshot','צילום המסך של הפרסום') : image(categoryImage(category),'cover');
  cover.loading = 'lazy';
  article.append(cover);
  const content = el('div','post-content');
  content.append(el('p','meta',category.name),el('h3','',item.title));
  const details = [item.place,item.region,item.date ? formatDate(item.date) : ''].filter(Boolean);
  if (details.length) content.append(el('p','meta',details.join(' · ')));
  if (item.body) {
    if (item.body.length <= 145) content.append(el('p','',item.body));
    else {
      const disclosure = el('details');
      disclosure.append(el('summary','','טקסט הפרסום'),el('p','',item.body));
      content.append(disclosure);
    }
  }
  if (item.tags.length) {
    const chips = el('div','chips');
    chips.append(...item.tags.map(tag => el('span','chip',tag)));
    content.append(chips);
  }
  const actions = el('div','actions');
  const url = validUrl(item.url);
  if (url) {
    const link = el('a','quiet','פתיחת המקור');
    Object.assign(link,{href:url,target:'_blank',rel:'noreferrer noopener'});
    actions.append(link);
  }
  actions.append(button('שיתוף','share'),button('עריכה','edit'),button('מחיקה','delete'));
  article.append(content,actions);
  return article;
}
function render() {
  const filters = activeFilters();
  const filtered = Boolean(Object.values(filters).some(Boolean) || $('date-filter').value);
  $('clear').hidden = !filtered;
  $('range').hidden = $('date-filter').value !== 'range';
  $('all').setAttribute('aria-pressed',String(!state.category));
  for (const button of $('categories').children) button.setAttribute('aria-pressed',String(button.dataset.id === state.category));
  $('results-title').textContent = categories.find(category => category.id === state.category)?.name || 'הפרסומים שלי';
  const matches = state.items.filter(item => isMatch(item,filters));
  $('count').textContent = matches.length === 1 ? 'פרסום אחד' : matches.length+' פרסומים';
  for (const url of objectUrls) URL.revokeObjectURL(url);
  objectUrls.clear();
  if (matches.length) {
    $('results').replaceChildren(...matches.map(makeCard));
    return;
  }
  const empty = el('div','empty');
  const invalidRange = filters.from && filters.to && filters.from > filters.to;
  const headline = invalidRange ? 'טווח התאריכים הפוך' : filtered ? 'אין פרסומים שמתאימים לחיפוש' : 'עוד אין פרסומים שמורים';
  const message = invalidRange ? 'תאריך ההתחלה צריך להיות לפני תאריך הסיום.' : filtered ? 'אפשר לשנות את החיפוש או את הסינון.' : 'שמרי קישור, צילום מסך או טקסט של בילוי שתרצי למצוא שוב.';
  empty.append(el('h3','',headline),el('p','',message));
  if (!filtered) empty.append(button('שמירת פרסום ראשון','add','secondary'));
  $('results').replaceChildren(empty);
}
async function reload() {
  state.items = (await transact('readonly',store => store.getAll())).sort((a,b) => b.created-a.created);
  refreshActivities();
  render();
}
function refreshActivities() {
  const current = $('activity-filter').value;
  const labels = [...new Set([...Object.keys(activities),...state.items.flatMap(item => item.tags)])];
  fill('activity-filter','כל הפעילויות',labels);
  if (labels.includes(current)) $('activity-filter').value = current;
}
function resetFilters() {
  state.category = '';
  for (const id of ['query','region-filter','activity-filter','date-filter','from','to']) $(id).value = '';
  render();
}
let previewUrl;
function showAttachment() {
  if (previewUrl) URL.revokeObjectURL(previewUrl);
  $('attachment').hidden = !state.image;
  if (state.image) {
    previewUrl = URL.createObjectURL(state.image);
    $('attachment-preview').src = previewUrl;
  } else {
    previewUrl = '';
    $('attachment-preview').removeAttribute('src');
  }
}
function openEditor(item) {
  state.editing = item || null;
  state.opening += 1;
  state.attachmentRequest += 1;
  state.pendingImage = false;
  state.image = item?.image || null;
  state.ocr = item?.ocr || '';
  $('entry').reset();
  $('editor-title').textContent = item ? 'עריכת פרסום' : 'שמירה חדשה';
  $('editor-error').hidden = true;
  $('suggest-status').textContent = '';
  $('suggest').disabled = false;
  for (const [key,id] of Object.entries({url:'url',body:'body',title:'title',region:'region',place:'place',date:'event-date'})) $(id).value = item?.[key] || '';
  $('category').value = item?.category || state.category;
  $('tags').value = item?.tags.join(', ') || '';
  showAttachment();
  $('editor').showModal();
}
function editorError(message) {
  $('editor-error').textContent = message;
  $('editor-error').hidden = !message;
}
function tagsFromInput() {
  return [...new Set($('tags').value.split(/[,،\n]/u).map(word => word.trim()).filter(Boolean))];
}
async function prepareImage(file) {
  if (!file.type.startsWith('image/') || file.type === 'image/svg+xml' || file.size > 25*1024*1024) throw new Error('Unsupported image');
  const bitmap = await createImageBitmap(file);
  try {
    const ratio = Math.min(1,2048/Math.max(bitmap.width,bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1,Math.round(bitmap.width*ratio));
    canvas.height = Math.max(1,Math.round(bitmap.height*ratio));
    const context = canvas.getContext('2d',{alpha:false});
    context.fillStyle = 'white';
    context.fillRect(0,0,canvas.width,canvas.height);
    context.drawImage(bitmap,0,0,canvas.width,canvas.height);
    return await new Promise((resolve,reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Image encoding failed')),'image/jpeg',.88));
  } finally {bitmap.close();}
}
async function setAttachment(file) {
  if (!file) return;
  const request = ++state.attachmentRequest;
  state.pendingImage = true;
  editorError('');
  try {
    const blob = await prepareImage(file);
    if (request !== state.attachmentRequest) return;
    state.image = blob;
    state.ocr = '';
    $('suggest-status').textContent = '';
    showAttachment();
  } catch {
    if (request === state.attachmentRequest) editorError('לא הצלחנו לפתוח את התמונה. אפשר לנסות קובץ JPG או PNG עד 25 מ״ב.');
  } finally {
    if (request === state.attachmentRequest) state.pendingImage = false;
    $('photo').value = '';
  }
}
let ocrLibrary;
function loadOcr() {
  if (window.Tesseract) return Promise.resolve(window.Tesseract);
  ocrLibrary ||= new Promise((resolve,reject) => {
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@6.0.1/dist/tesseract.min.js';
    script.onload = () => window.Tesseract ? resolve(window.Tesseract) : reject(new Error('OCR unavailable'));
    script.onerror = () => reject(new Error('OCR unavailable'));
    document.head.append(script);
  }).catch(error => {ocrLibrary = undefined; throw error;});
  return ocrLibrary;
}
async function recognize(blob) {
  const engine = await loadOcr();
  const worker = await engine.createWorker(['heb','eng']);
  try { return (await worker.recognize(blob)).data.text.trim(); }
  finally {await worker.terminate();}
}
function applySuggestions(fields, includeTitle = true) {
  for (const [key,id] of Object.entries({category:'category',region:'region',place:'place',date:'event-date',...(includeTitle ? {title:'title'} : {})})) {
    if (!$(id).value && fields[key]) $(id).value = fields[key];
  }
  if (!$('tags').value.trim()) $('tags').value = fields.tags.join(', ');
}
function openSharedDraft() {
  if ($('editor').open || state.saving) return;
  const draft = sharedDraft(window.location.hash);
  if (!draft) return;
  history.replaceState(history.state,'',window.location.pathname+window.location.search);
  if (!draft.url && !draft.body) {
    toast('לא התקבל קישור או טקסט. נסי לשתף את הקישור מהפרסום.');
    return;
  }
  openEditor();
  $('editor-title').textContent = 'שמירה משיתוף';
  $('url').value = draft.url;
  $('body').value = draft.body;
  $('title').value = draft.title;
  $('category').value = '';
  applySuggestions(suggestions([draft.title,draft.body].filter(Boolean).join('\n'),draft.url));
}
async function suggest() {
  if (state.pendingImage) {editorError('צילום המסך עדיין נטען. נסי שוב בעוד רגע.');return;}
  editorError('');
  const opening = state.opening;
  const attachment = state.attachmentRequest;
  const attachedImage = state.image;
  const stillOpen = () => opening === state.opening && $('editor').open;
  $('suggest').disabled = true;
  let imageStatus = '';
  try {
    if (attachedImage && !state.ocr) {
      $('suggest-status').textContent = 'קוראת את צילום המסך…';
      try {
        const text = await recognize(attachedImage);
        if (!stillOpen() || attachment !== state.attachmentRequest) return;
        state.ocr = text;
        imageStatus = text ? '' : 'לא זוהה טקסט בצילום. ';
      } catch {
        if (!stillOpen() || attachment !== state.attachmentRequest) return;
        imageStatus = 'זיהוי התמונה לא הצליח. ';
      }
    }
    const fields = suggestions([$('title').value,$('body').value,state.ocr].filter(Boolean).join('\n'),validUrl($('url').value) || '');
    applySuggestions(fields);
    $('suggest-status').textContent = imageStatus+(fields.category || fields.region || fields.date || fields.tags.length
      ? 'בדקי את הפרטים שהוצעו וערכי אותם לפי הצורך.'
      : 'אפשר להדביק טקסט מהפרסום כדי לקבל הצעות, או למלא את הפרטים ידנית.');
  } finally {
    if (stillOpen()) $('suggest').disabled = false;
  }
}
async function save(event) {
  event.preventDefault();
  if (state.saving) return;
  if (state.pendingImage) return editorError('צילום המסך עדיין נטען. נסי לשמור בעוד רגע.');
  const read = id => $(id).value.trim();
  const url = validUrl(read('url'));
  if (url === null) return editorError('הדביקי כתובת אינטרנט תקינה.');
  const body = read('body');
  if (!url && !body && !state.image) return editorError('הוסיפי קישור, טקסט או צילום מסך.');
  const found = suggestions([read('title'),body,state.ocr].filter(Boolean).join('\n'),url);
  if (!state.editing) applySuggestions(found);
  const title = read('title') || (url ? new URL(url).hostname.replace(/^www\./u,'') : 'צילום מסך');
  const item = {
    id:state.editing?.id || crypto.randomUUID(), created:state.editing?.created || Date.now(),
    title, url, body, image:state.image, ocr:state.ocr, category:read('category') || 'other',
    region:read('region'), place:read('place'), date:read('event-date'), tags:tagsFromInput()
  };
  state.saving = true;
  const submit = $('entry').querySelector('[type=submit]');
  submit.disabled = true;
  try {
    await transact('readwrite',store => store.put(item));
    $('editor').close();
    await reload();
    toast('הפרסום נשמר');
  } catch {editorError('השמירה לא הצליחה. אפשר לנסות שוב.');}
  finally {state.saving = false;submit.disabled = false;openSharedDraft();}
}
let shareUrl;
async function share(item) {
  const text = [item.title,[item.place,item.region].filter(Boolean).join(' · '),item.date && formatDate(item.date),item.body].filter(Boolean).join('\n');
  const url = validUrl(item.url);
  const base = {title:item.title,text,...(url ? {url} : {})};
  const file = item.image ? new File([item.image],'zman-panui.jpg',{type:item.image.type}) : null;
  const withFile = file ? {...base,files:[file]} : base;
  try {
    if (navigator.share && (!file || navigator.canShare?.({files:[file]}))) {
      await navigator.share(withFile);
      return;
    }
  } catch (error) {if (error.name === 'AbortError') return;}
  $('share-text').value = [text,url].filter(Boolean).join('\n');
  $('share-status').textContent = '';
  $('download-share').hidden = !file;
  if (file) {
    shareUrl = URL.createObjectURL(file);
    $('download-share').href = shareUrl;
    $('download-share').download = file.name;
  }
  $('share-dialog').showModal();
}
async function removePost() {
  const id = state.deleteId;
  if ($('delete-dialog').returnValue !== 'delete' || !id) return;
  try {
    await transact('readwrite',store => store.delete(id));
    await reload();
    toast('הפרסום נמחק');
  } catch {toast('המחיקה לא הצליחה. אפשר לנסות שוב.');}
}
fill('category','בחירת קטגוריה',categories);
fill('region','בחירת אזור',regions.map(region => region.name));
fill('region-filter','כל האזורים',['צפון','מרכז','דרום',...regions.map(region => region.name).filter(name => !['צפון','מרכז','דרום'].includes(name))]);
refreshActivities();
makeTopics();
$('search-form').addEventListener('submit',event => {event.preventDefault();render();$('results-title').scrollIntoView({block:'nearest'});});
$('query').addEventListener('input',render);
for (const id of ['region-filter','activity-filter','date-filter','from','to']) $(id).addEventListener('change',render);
$('clear').addEventListener('click',resetFilters);
$('all').addEventListener('click',() => {state.category = '';render();});
$('entry').addEventListener('submit',save);
$('suggest').addEventListener('click',suggest);
$('photo').addEventListener('change',event => setAttachment(event.target.files[0]));
$('editor').addEventListener('paste',event => {
  const pasted = [...(event.clipboardData?.files || [])].find(file => file.type.startsWith('image/'));
  if (pasted) {event.preventDefault();setAttachment(pasted);}
});
$('remove-photo').addEventListener('click',() => {
  state.attachmentRequest += 1;state.pendingImage = false;state.image = null;state.ocr = '';
  $('suggest-status').textContent = '';showAttachment();
});
$('editor').addEventListener('cancel',event => {if (state.saving) event.preventDefault();});
$('editor').addEventListener('close',() => {state.attachmentRequest += 1;state.image = null;showAttachment();});
$('delete-dialog').addEventListener('close',removePost);
$('share-dialog').addEventListener('close',() => {if (shareUrl) URL.revokeObjectURL(shareUrl);shareUrl = '';});
$('copy-share').addEventListener('click',async () => {
  try {await navigator.clipboard.writeText($('share-text').value);$('share-status').textContent = 'הטקסט הועתק.';}
  catch {$('share-text').focus();$('share-text').select();$('share-status').textContent = 'הטקסט מסומן ואפשר להעתיק אותו.';}
});
document.addEventListener('click',event => {
  const close = event.target.closest('[data-close]');
  if (close) {if (!state.saving) $(close.dataset.close).close();return;}
  if (event.target.closest('[data-add]')) {openEditor();return;}
  const action = event.target.closest('button[data-action]');
  if (!action) return;
  if (action.dataset.action === 'category') {
    state.category = state.category === action.dataset.id ? '' : action.dataset.id;
    render();return;
  }
  if (action.dataset.action === 'add') {openEditor();return;}
  const item = state.items.find(entry => entry.id === action.closest('article')?.dataset.id);
  if (!item) return;
  switch (action.dataset.action) {
    case 'edit': openEditor(item);break;
    case 'share': share(item);break;
    case 'delete':
      state.deleteId = item.id;
      $('delete-dialog').returnValue = '';
      $('delete-name').textContent = item.title;
      $('delete-dialog').showModal();break;
  }
});
reload().catch(() => {render();toast('אחסון מקומי אינו זמין בדפדפן הזה.');});
window.addEventListener('hashchange',openSharedDraft);
$('editor').addEventListener('close',openSharedDraft);
openSharedDraft();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});

