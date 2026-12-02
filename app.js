import {houses, types} from './data.js';
const KEY = 'terra-demo-bookings-v1';
const $ = id => document.getElementById(id);
const money = n => new Intl.NumberFormat('ru-RU').format(n) + ' ₽';
const people = n => `${n} ${n===1?'гость':n>=2&&n<=4?'гостя':'гостей'}`;
const nightsText = n => `${n} ${n%10===1&&n%100!==11?'ночь':n%10>=2&&n%10<=4&&!(n%100>=12&&n%100<=14)?'ночи':'ночей'}`;
let bookings = [];
let selected = null;
let storageOK = true;
const warning = msg => { $('storage-warning').hidden = false; $('storage-warning').textContent = msg; };
function load() {
 try {
  const raw = localStorage.getItem(KEY); if (!raw) return;
  const value = JSON.parse(raw);
  if (!Array.isArray(value)) throw new Error('schema');
  const ids = new Set(), numbers = new Set();
  for (const b of value) {
   const h = houses.find(x=>x.id===b?.houseId);
   if (!h || h.occupied || typeof b.id!=='string' || !/^TR-[A-Z0-9-]+$/.test(b.id) || numbers.has(b.id) || ids.has(h.id) || !Number.isInteger(b.guests)||b.guests<1||b.guests>h.capacity||!Number.isInteger(b.nights)||b.nights<1||b.nights>30||b.total!==h.price*b.nights) throw new Error('schema');
   ids.add(h.id); numbers.add(b.id);
  }
  bookings = value;
 } catch(e) { warning('Не удалось восстановить брони: данные повреждены или доступ к хранилищу закрыт. Можно продолжить в учебном режиме.'); }
}
function save(){try{localStorage.setItem(KEY,JSON.stringify(bookings)); storageOK=true; $('storage-warning').hidden=true;}catch(e){storageOK=false;warning('Браузер не разрешил сохранение. Брони доступны до обновления страницы.');}}
const busy = h => h.occupied || bookings.some(b=>b.houseId===h.id);
const state = h => busy(h)?'occupied':selected===h.id?'selected':'free';
const symbols = {free:'○',selected:'✓',occupied:'×'};
const labels = {free:'Свободен',selected:'Выбран',occupied:'Занят'};
const filtered = () => houses.filter(h=>(!Number($('filter-guests').value)||h.capacity>=Number($('filter-guests').value))&&(!Number($('filter-price').value)||h.price<=Number($('filter-price').value))&&($('filter-type').value==='all'||h.type===$('filter-type').value));
function announce(text){$('status').textContent=text; $('bookings-feedback').textContent=text;}
function preserveFocus(container, id, fallback){ if(id){const next=container.querySelector(`[data-id="${id}"]`);if(next&&!next.disabled)next.focus({preventScroll:true});else if(fallback)fallback.focus({preventScroll:true});} }
function renderObjects(){
 const current=filtered(), mf=$('markers'), list=$('house-list');
 const focusedMap=mf.contains(document.activeElement)?document.activeElement.dataset.id:null;
 const focusedList=list.contains(document.activeElement)?document.activeElement.dataset.id:null;
 mf.innerHTML='';list.innerHTML='';
 for(const h of current){
  const st=state(h), name=`${h.name}, ${labels[st]}, до ${people(h.capacity)}, ${money(h.price)} за ночь`;
  const m=document.createElement('button');m.type='button';m.className=`marker is-${st}`;m.dataset.id=h.id;m.style.left=h.x+'%';m.style.top=h.y+'%';m.disabled=st==='occupied';m.setAttribute('aria-label',name);m.title=name;m.setAttribute('aria-pressed',String(st==='selected'));m.innerHTML=`<span class="marker-symbol" aria-hidden="true">${symbols[st]}</span><span>${h.id}</span>`;mf.append(m);
  const c=document.createElement('button');c.type='button';c.className=`house-card is-${st}`;c.dataset.id=h.id;c.disabled=st==='occupied';c.setAttribute('aria-label',name);c.setAttribute('aria-pressed',String(st==='selected'));c.innerHTML=`<img src="assets/${h.type}.svg" alt="" loading="lazy"><span class="card-status">${symbols[st]} ${labels[st]}</span><span class="house-card-info"><span class="house-card-title"><strong>${h.name}</strong><span>${money(h.price)} / ночь</span></span><small>${h.id} · ${types[h.type]} · до ${people(h.capacity)}</small></span>`;list.append(c);
 }
 const free=current.filter(h=>!busy(h)).length;
 $('result-count').textContent=`${current.length} из ${houses.length} · свободно ${free}`;
 $('list-summary').textContent=`${current.length} / ${houses.length}`;
 $('map-empty').hidden=current.length>0;
 if(!current.length){list.innerHTML='<div class="list-empty">Нет подходящих домиков. Измените или сбросьте фильтры.</div>';}
 preserveFocus(mf,focusedMap,$('filter-guests'));preserveFocus(list,focusedList,$('filter-guests'));
}
function renderDetail(){
 const box=$('detail-content'), h=houses.find(x=>x.id===selected);
 if(!h){box.replaceChildren($('empty-detail').content.cloneNode(true));return;}
 const minGuests=Math.max(1,Number($('filter-guests').value)||1);
 box.innerHTML=`<div class="detail-photo"><img src="assets/${h.type}.svg" alt="Иллюстрация ${types[h.type]}"><span class="tag">✓ ВЫБРАН / ${h.id}</span></div><div class="detail-title"><h3>${h.name}</h3><span class="price">${money(h.price)}<small>за ночь</small></span></div><p class="detail-description">${h.description}</p><div class="detail-meta"><span>⌂ ${types[h.type]}</span><span>до ${people(h.capacity)}</span></div><form id="booking-form" novalidate><div class="form-grid"><div><label for="guests">Гостей</label><input id="guests" name="guests" type="number" min="1" max="${h.capacity}" step="1" value="${Math.min(h.capacity,minGuests)}" required aria-describedby="guests-error"><p class="error" id="guests-error" hidden></p></div><div><label for="nights">Ночей</label><input id="nights" name="nights" type="number" min="1" max="30" step="1" value="1" required aria-describedby="nights-error"><p class="error" id="nights-error" hidden></p></div></div><div class="total"><span>Итого</span><strong id="total" aria-live="polite">${money(h.price)}</strong></div><button type="submit" class="action detail-action">Забронировать <span aria-hidden="true">↗</span></button><p id="form-error" class="error" role="alert" hidden></p></form>`;
}
function select(id){const h=houses.find(x=>x.id===id);if(!h||busy(h)||!filtered().includes(h))return;if(selected===id)return;selected=id;renderObjects();renderDetail();announce(`Выбран домик «${h.name}». Укажите гостей и ночи.`);if(matchMedia('(max-width: 760px)').matches)$('detail').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'nearest'});}
function onFilter(){if(selected&&!filtered().some(h=>h.id===selected)){selected=null;renderDetail();announce('Выбор сброшен: домик не соответствует фильтрам.');}else{announce('Фильтры обновлены.');}renderObjects();}
function setError(input,message){const el=$(input.id+'-error');el.textContent=message;el.hidden=!message;input.setAttribute('aria-invalid',String(!!message));}
function validate(show=true){const h=houses.find(x=>x.id===selected);if(!h||!$('guests'))return null;const g=$('guests'),n=$('nights');const guests=g.valueAsNumber,nights=n.valueAsNumber;const ge=Number.isInteger(guests)&&guests>=1&&guests<=h.capacity?'':`Введите целое число от 1 до ${h.capacity}.`;const ne=Number.isInteger(nights)&&nights>=1&&nights<=30?'':'Введите целое число от 1 до 30.';if(show){setError(g,ge);setError(n,ne);} $('total').textContent=ge||ne?'—':money(h.price*nights);return ge||ne?null:{h,guests,nights,total:h.price*nights};}
function renderBookings(){const box=$('reservation-list');$('nav-count').textContent=bookings.length;box.replaceChildren();if(!bookings.length){box.innerHTML='<div class="empty-res"><span class="mini-icon" aria-hidden="true">✳</span><div><strong>Пока нет броней</strong><p>Самое время найти своё место на природе.</p></div><a class="pill" href="#booking">Выбрать домик ↗</a></div>';return;}
 for(const b of bookings){const h=houses.find(x=>x.id===b.houseId), row=document.createElement('article');row.className='reservation-row';row.innerHTML=`<img src="assets/${h.type}.svg" alt=""><div><h3>${h.name}</h3><p>${people(b.guests)} · ${nightsText(b.nights)}</p><small>№ <span class="booking-id"></span> · Подтверждена</small></div><span class="sum">${money(b.total)}</span><button class="cancel" type="button" aria-label="Отменить бронь домика ${h.name}">Отменить ×</button>`;row.querySelector('.booking-id').textContent=b.id;row.querySelector('button').dataset.booking=b.id;box.append(row);}
}
function renderAll(){renderObjects();renderDetail();renderBookings();}
$('markers').addEventListener('click',e=>{const btn=e.target.closest('button[data-id]');if(btn)select(btn.dataset.id);});
$('house-list').addEventListener('click',e=>{const btn=e.target.closest('button[data-id]');if(btn)select(btn.dataset.id);});
for(const id of ['filter-guests','filter-price','filter-type'])$(id).addEventListener('change',onFilter);
$('reset-filters').addEventListener('click',()=>{$('filter-guests').value='0';$('filter-price').value='0';$('filter-type').value='all';onFilter();});
document.querySelectorAll('[data-type]').forEach(a=>a.addEventListener('click',()=>{$('filter-type').value=a.dataset.type;$('filter-guests').value='0';$('filter-price').value='0';onFilter();}));
$('detail').addEventListener('input',e=>{if(e.target.matches('#guests,#nights'))validate();});
$('detail').addEventListener('click',e=>{if(e.target.closest('[data-action="new-booking"]')){renderDetail();return;}if(e.target.closest('[data-action="empty-confirm"]')){$('empty-error').hidden=false;announce('Сначала выберите свободный домик.');}});
$('detail').addEventListener('submit',e=>{if(e.target.id!=='booking-form')return;e.preventDefault();const valid=validate();if(!valid){e.target.querySelector('[aria-invalid="true"]')?.focus();return;}const {h,guests,nights,total}=valid;if(busy(h)){$('form-error').textContent='Этот домик уже занят.';$('form-error').hidden=false;return;}
 const submit=e.target.querySelector('[type=submit]');submit.disabled=true;
 const id='TR-'+`${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2,8).toUpperCase()}`;
 bookings.push({id,houseId:h.id,guests,nights,total});save();selected=null;renderAll();announce(`Бронь ${id} подтверждена: «${h.name}», ${money(total)}.${storageOK?' Сохранена в этом браузере.':' Не удалось сохранить после обновления.'}`);$('detail-content').innerHTML=`<div class="detail-success" role="status" tabindex="-1"><span class="success-icon">✓</span><span class="tag">БРОНЬ ПОДТВЕРЖДЕНА</span><h3>До встречи <i>в TERRA!</i></h3><p>Домик «${h.name}» теперь забронирован.</p><div class="success-summary"><span>Номер ${id}</span><span>${people(guests)} · ${nightsText(nights)}</span><strong>${money(total)}</strong></div><p>${storageOK?'Бронь сохранена в этом браузере.':'Браузер не разрешил сохранение. Бронь доступна до обновления.'}</p><a class="action detail-action" href="#/bookings">Перейти в мои брони ↗</a><button type="button" class="pill outline" data-action="new-booking">Выбрать другой домик</button></div>`; $('detail-content').firstElementChild.focus({preventScroll:true});
});
$('reservation-list').addEventListener('click',e=>{const btn=e.target.closest('[data-booking]');if(!btn)return;const b=bookings.find(x=>x.id===btn.dataset.booking);if(!b)return;const h=houses.find(x=>x.id===b.houseId);bookings=bookings.filter(x=>x.id!==b.id);save();renderAll();announce(`Бронь «${h.name}» отменена. Домик снова свободен.`);$('reservations-title').setAttribute('tabindex','-1');$('reservations-title').focus({preventScroll:true});});
$('reset-demo').addEventListener('click',()=>{if(!confirm('Сбросить все учебные бронирования TERRA?'))return;bookings=[];selected=null;try{localStorage.removeItem(KEY);storageOK=true;$('storage-warning').hidden=true;}catch(e){storageOK=false;warning('Не удалось очистить сохранённые данные в браузере.');}renderAll();announce('Демо сброшено.');});
load();renderAll();
function route(){const isBookings=location.hash==='#/bookings';$('home-view').hidden=isBookings;$('reservations').hidden=!isBookings;document.querySelector('.nav-book').setAttribute('aria-current',isBookings?'page':'false');document.title=isBookings?'Мои брони — terra.':'terra. — ближе к природе';if(isBookings){window.scrollTo(0,0);$('reservations-title').setAttribute('tabindex','-1');$('reservations-title').focus({preventScroll:true});}else if(location.hash){requestAnimationFrame(()=>document.getElementById(location.hash.slice(1))?.scrollIntoView({block:'start'}));} }
window.addEventListener('hashchange',route);route();
// Map coordinates are shared by the artwork, labels and markers.
const scene=$('map-scene'), world=$('map-world');let scale=1,tx=0,ty=0;const points=new Map();let moved=false, suppressClick=false;
function clampMap(){const w=scene.clientWidth,h=scene.clientHeight;tx=Math.max(w*(1-scale),Math.min(0,tx));ty=Math.max(h*(1-scale),Math.min(0,ty));}
function paintMap(){clampMap();world.style.transform=`translate(${tx}px,${ty}px) scale(${scale})`;$('zoom-level').textContent=Math.round(scale*100)+'%';$('zoom-in').disabled=scale>=3;$('zoom-out').disabled=scale<=1;}
function zoomMap(next,x=scene.clientWidth/2,y=scene.clientHeight/2){next=Math.max(1,Math.min(3,next));const ratio=next/scale;tx=x-(x-tx)*ratio;ty=y-(y-ty)*ratio;scale=next;paintMap();}
$('zoom-in').addEventListener('click',()=>zoomMap(scale*1.3));$('zoom-out').addEventListener('click',()=>zoomMap(scale/1.3));$('zoom-reset').addEventListener('click',()=>{scale=1;tx=ty=0;paintMap();});
scene.addEventListener('wheel',e=>{e.preventDefault();const r=scene.getBoundingClientRect();zoomMap(scale*Math.exp(-e.deltaY*.002),e.clientX-r.left,e.clientY-r.top);},{passive:false});
function local(e){const r=scene.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top};}
scene.addEventListener('pointerdown',e=>{if(e.target.closest('.map-controls')||e.button!==0)return;if(!points.size){moved=false;suppressClick=false;}points.set(e.pointerId,local(e));if(points.size>1){moved=true;for(const id of points.keys())scene.setPointerCapture(id);}});
scene.addEventListener('pointermove',e=>{if(!points.has(e.pointerId))return;const old=points.get(e.pointerId),now=local(e);if(points.size===1){const dx=now.x-old.x,dy=now.y-old.y;if(!moved&&Math.hypot(dx,dy)<4)return;moved=true;scene.setPointerCapture(e.pointerId);tx+=dx;ty+=dy;points.set(e.pointerId,now);paintMap();}else{const other=[...points.entries()].find(([id])=>id!==e.pointerId)[1];const d1=Math.hypot(old.x-other.x,old.y-other.y),d2=Math.hypot(now.x-other.x,now.y-other.y);const mx=(old.x+other.x)/2,my=(old.y+other.y)/2;if(d1>0)zoomMap(scale*d2/d1,mx,my);tx+=(now.x-old.x)/2;ty+=(now.y-old.y)/2;points.set(e.pointerId,now);paintMap();}scene.classList.toggle('dragging',moved);});
function endPointer(e){if(!points.has(e.pointerId))return;points.delete(e.pointerId);if(moved)suppressClick=true;if(!points.size)scene.classList.remove('dragging');}
for(const ev of ['pointerup','pointercancel','lostpointercapture'])scene.addEventListener(ev,endPointer);
scene.addEventListener('click',e=>{if(suppressClick&&!e.target.closest('.map-controls')&&e.detail!==0){e.stopImmediatePropagation();e.preventDefault();suppressClick=false;}},true);
scene.addEventListener('pointerleave',e=>{if(!scene.hasPointerCapture(e.pointerId))endPointer(e);});
scene.tabIndex=0;scene.addEventListener('keydown',e=>{if(e.target!==scene)return;const d=45;switch(e.key){case '+':case '=':zoomMap(scale*1.3);break;case '-':zoomMap(scale/1.3);break;case 'ArrowLeft':tx+=d;break;case 'ArrowRight':tx-=d;break;case 'ArrowUp':ty+=d;break;case 'ArrowDown':ty-=d;break;case 'Home':scale=1;tx=ty=0;break;default:return;}e.preventDefault();paintMap();});
new ResizeObserver(()=>{if(scene.clientWidth)paintMap();}).observe(scene);paintMap();

