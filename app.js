'use strict';
// Fictional local demo. No accounts, messages or reservations leave this browser.
const $ = id => document.getElementById(id);
const main = $('main');
const dialog = $('dialog');
const esc = value => String(value ?? '').replace(/[&<>"']/g, ch => ({
  '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
}[ch]));
const categories = ['Tutoring','Tech support','Home care','Gardening','Errands'];
const modes = {
  services:['Services','Search services','Maths tutoring','Explore Services'],
  tasks:['Open Tasks','Search paid tasks','Help with errands','Browse Tasks'],
  events:['Volunteering','Search volunteer events','Community clean-up','Explore Events']
};
const icons = {
  search:'M16 16l5 5 M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0',
  pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0 M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  Tutoring:'M2 4q5-2 10 1 5-3 10-1v15q-5-2-10 1-5-3-10-1Z M12 5v15',
  'Tech support':'M4 5h16v12H4Z M2 20h20',
  'Home care':'M2 11l10-9 10 9 M5 9v12h5v-7h4v7h5V9',
  Gardening:'M4 20C3 8 9 6 21 3c0 12-5 18-15 15 M3 22l12-12',
  Errands:'M5 7h14l2 14H3Z M9 8V5a3 3 0 0 1 6 0v3',
  all:'M3 3h7v7H3Z M14 3h7v7h-7Z M3 14h7v7H3Z M14 14h7v7h-7Z'
};
function icon(key) {
  return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+(icons[key]||icons.all)+'"/></svg>';
}
Object.assign(icons,{
  add:'M12 5v14M5 12h14',
  tasks:'M9 5H5v16h14V5h-4M9 3h6v4H9zM8 14l3 3 5-6',
  events:'M12 21 3 12C-2 5 7 0 12 7c5-7 14-2 9 5Z',
  how:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M10 8l6 4-6 4Z',
  profile:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-2c0-6 16-6 16 0v2'
});
document.querySelectorAll('#links a').forEach(link=>{
  const key=link.hash.slice(1);
  link.insertAdjacentHTML('afterbegin',icon(key==='services'?'all':key));
});
$('profile').insertAdjacentHTML('afterbegin',icon('profile'));
document.querySelector('.bar>.btn').insertAdjacentHTML('afterbegin',icon('add'));

const services = [
  {id:'algebra',title:'Algebra tutoring',name:'Aina Rahim',place:'Online',category:'Tutoring',price:30,unit:'hour',image:'study',description:'Work through maths problems together, from linear equations to exam practice. Bring one problem you want to solve.',tags:'mathematics math tutor'},
  {id:'laptop',title:'Laptop tune-up',name:'Jason Lim',place:'Alor Setar',category:'Tech support',price:65,unit:'visit',image:'laptop',description:'Check startup performance, storage and software settings together. Hardware and replacement parts are outside this visit.'},
  {id:'garden',title:'Balcony gardening',name:'Amir Aziz',place:'Alor Setar',category:'Gardening',price:45,unit:'hour',image:'garden',description:'Choose suitable plants for the light on your balcony and learn a practical watering routine. Bring your own plants and pots.'},
  {id:'homecare',title:'Home organising',name:'Mira Tan',place:'Alor Setar',category:'Home care',price:38,unit:'hour',description:'Plan a storage layout and organise one room with a local helper.'},
  {id:'errand',title:'Local errand run',name:'Adam Lee',place:'Alor Setar',category:'Errands',price:20,unit:'visit',description:'Get help collecting a prepaid order from a nearby store. Purchase costs are excluded.'},
  {id:'geometry',title:'Geometry tutoring',name:'Sara Idris',place:'Alor Setar',category:'Tutoring',price:40,unit:'hour',tags:'maths mathematics tutor',description:'Practise angles, triangles and geometry proofs during an in-person maths lesson.'}
];
const tasks = [
  {id:'parcel',title:'Collect a parcel',place:'Alor Setar',when:'6 Jan · 2 pm',price:25,description:'Collect a prepaid parcel and meet at the campus gate.',tags:'help with errands'},
  {id:'poster',title:'Format a research poster',place:'Online',when:'8 Jan · 6 pm',price:80,description:'Arrange supplied text and charts into a readable research poster.'}
];
const events = [
  {id:'river',title:'Riverbank clean-up',place:'Anak Bukit',when:'9 Jan · 8 am',day:'09',spots:20,description:'Meet neighbours along Sungai Kedah. Join the clean-up on 9 January.',image:'river',tags:'community cleanup'},
  {id:'reading',title:'Saturday reading club',place:'Alor Setar',when:'16 Jan · 10 am',day:'16',spots:12,description:'Help set up the community library and lead a reading circle.'}
];
let data = {name:'',posts:[],offers:[],activity:[]};
let persistent = false;
try {
  const saved = JSON.parse(localStorage.getItem('taskmate-demo-v1'));
  if (saved && ['posts','offers','activity'].every(key => Array.isArray(saved[key]))) data = saved;
  persistent = true;
} catch { /* Private browsing may disable local storage. */ }
// Local demo profiles personalise shortcuts only. Listings and activity are shared.
const profileTypes=[
  {label:'Volunteer',hint:'Join unpaid community events.',icon:'events',links:[['events','Find volunteer events']]},
  {label:'Customer',hint:'Book a service or post a task.',icon:'search',links:[['services','Book a service'],['post','Post a task']]},
  {label:'Service Provider',hint:'Find paid tasks or offer your skills.',icon:'tasks',links:[['offer','Offer a service'],['tasks','Find paid tasks']]}
];
if(!Array.isArray(data.profiles)) data.profiles=[];
if(typeof data.name!=='string') data.name='';
function findProfile(name){
  return data.profiles.find(x=>typeof x?.name==='string' && x.name.toLowerCase()===name.toLowerCase());
}
if(data.name && !findProfile(data.name)) data.profiles.push({name:data.name,role:''});
function save() {
  try { localStorage.setItem('taskmate-demo-v1',JSON.stringify(data)); persistent=true }
  catch { persistent=false }
}
function items(kind) {
  return kind==='services' ? [...services,...data.offers] : kind==='tasks' ? [...data.posts,...tasks] : events;
}
function route() {
  const [path,query] = (location.hash.slice(1)||'home').split('?');
  return [path,new URLSearchParams(query)];
}
function target(path,params={}) {
  const q=new URLSearchParams(params).toString();
  return '#'+path+(q?'?'+q:'');
}
function go(href) {
  if(location.hash===href) render();
  else location.hash=href;
}
function total(item,minutes=60) {
  return item.unit==='hour' ? item.price*Number(minutes)/60 : item.price;
}
function rm(n) {return 'RM'+Number(n).toLocaleString('en-MY',{maximumFractionDigits:2})}
function photo(item) {
  return item.image ? '<img alt="" src="assets/'+item.image+'.png">' : '<div class="placeholder">'+icon(item.category)+'</div>';
}
function options(values,selected) {
  return values.map(([value,label])=>`<option value="${esc(value)}" ${String(value)===String(selected)?'selected':''}>${esc(label)}</option>`).join('');
}
// Homepage image choices are separate from listing data and booking logic.
const cardPhotos=new Map(Object.entries({
  algebra:5905709, laptop:1181244, garden:4505166, homecare:3965545,
  errand:4246264, geometry:3184325, parcel:4246120, poster:4778611,
  river:7656748, reading:256541
}));
function homePhoto(item,loading="lazy"){
  const id=cardPhotos.get(item.id);
  return id ? `<img loading="${loading}" alt="" src="assets/${id}.jpg">` : icon('tasks');
}
function serviceCard(item,params){
  const url=esc(target('service/'+item.id,params));
  const minutes=params?.get('minutes')==='90'?90:60;
  const unit=item.unit==='visit'?'visit':params?minutes+' min':'hour';
  const price=params?total(item,minutes):item.price;
  return `<article class="serviceTile">
    <a class="cover" href="${url}" aria-label="View ${esc(item.title)}">${homePhoto(item)}
      <span>${icon(item.category)}${esc(item.category)}</span></a>
    <div class="tileBody">
      <small>${esc(item.name)} · ${esc(item.place)}</small>
      <h3><a href="${url}">${esc(item.title)}</a></h3>
      <div class="between"><b>${rm(price)}<small> / ${unit}</small></b>
      <a class="btn" href="${url}">${params?"View Details":"Request Booking"} <span aria-hidden="true">→</span></a></div>
    </div></article>`;
}
function boardCard(item,kind){
  const event=kind==='events';
  const url=esc(target(kind+'/'+item.id,{}));
  return `<article class="boardTile ${event?'volunteer':'paid'}">
    <div class="thumb">${homePhoto(item)}${event?`<strong>JAN ${esc(item.day)}</strong>`:''}</div>
    <div class="tileBody">
      <h3><a href="${url}">${esc(item.title)}</a></h3>
      <p>${icon('pin')}${esc(item.place)} · ${esc(item.when)}</p>
      <div class="between"><b>${event?'Unpaid · '+remaining(item)+' places':rm(item.price)+' budget'}</b>
      <a class="btn" href="${url}">View ${event?'Event':'Task'} <span aria-hidden="true">→</span></a></div>
    </div></article>`;
}
function communityCard(item,kind,p){
  const event=kind==='events';
  const recorded=data.activity.some(a=>a.ref===item.id);
  const url=esc(target(kind+'/'+item.id,p));
  const status=recorded?(event?'Registered':'Applied'):(event?'Unpaid':'Paid task');
  return `<article class="serviceTile communityTile">
    <a class="cover" href="${url}" aria-label="View ${esc(item.title)}">
      ${homePhoto(item,"eager")}<span>${icon(kind)}${status}</span>
    </a>
    <div class="tileBody">
      <small>${icon('pin')}${esc(item.place)} · ${esc(item.when)}</small>
      <h3><a href="${url}">${esc(item.title)}</a></h3>
      <p>${esc(item.description)}</p>
      <div class="between">
        <b>${event?(recorded?"Unpaid · ":"")+remaining(item)+' places left':rm(item.price)+' budget'}</b>
        <a class="btn" href="${url}">View ${event?'Event':'Task'} <span aria-hidden="true">→</span></a>
      </div>
    </div>
  </article>`;
}
function communityFinder(kind,p,count){
  const event=kind==='events';
  return `<form id="filters" class="fields finder" data-kind="${kind}">
    <div class="findRow">
      <label>${icon('search')}<span class="sr">${modes[kind][1]}</span>
        <input type="search" name="q" placeholder="${modes[kind][1]}" value="${esc(p.get('q'))}"></label>
      <label>${icon('pin')}<span class="sr">Location</span>
        <input name="place" placeholder="Any location" value="${esc(p.get('place'))}"></label>
      <button class="btn">Search ${event?'events':'tasks'} <span aria-hidden="true">→</span></button>
    </div>
  </form>
  <div class="boardSummary"><h2 aria-live="polite">${count} ${event?"event":"task"}${count===1?"":"s"}</h2>
    <a href="#${kind}" data-action="resetBoard">Reset filters</a></div>`;
}
function remaining(item) {return item.spots-Number(data.activity.some(a=>a.ref===item.id))}
const heading=(title,kind)=>`<div class="between"><h2>${title}</h2><a href="#${kind}">See all →</a></div>`;
const heroPhotos=[
  [3184360,'Study together'],
  [4246264,'Help with a move'],
  [6995245,'Sort donations'],
  [5940841,'Learn from each other']
];
function showHeroPhoto(index){
  const gallery=$('heroPhotos');
  const next=(index+heroPhotos.length)%heroPhotos.length;
  gallery.dataset.index=next;
  gallery.querySelectorAll('img').forEach((img,i)=>img.classList.toggle('shown',i===next));
  $('heroCaption').textContent=heroPhotos[next][1];
  $('heroCount').textContent=(next+1)+' / '+heroPhotos.length;
}
function homePage() {
  return `<div class="wrap">
    <section class="hero" aria-label="Local discovery"><div class="heroCopy">
    <strong class="area">${icon('pin')} Alor Setar, Kedah</strong>
    <h1>Local skills.<span>Shared progress<b>.</b></span></h1>
    <p>Book a service, apply for paid tasks or volunteer in your community.</p>
    <div class="tabs" role="group" aria-label="Search type">${Object.entries(modes).map(([key,m])=>`<button class="link" data-mode="${key}" aria-pressed="${key==='services'}">${icon(key==="services"?"all":key)}${m[0]}</button>`).join('')}</div>
    <form id="search" class="search" data-kind="services">
    <label>${icon('search')}<span id="searchLabel">Search services</span><input type="search" name="q" id="term" placeholder="Maths tutoring"></label>
    <label>${icon('pin')}<span>Location</span><input name="place" placeholder="Alor Setar"></label>
    <button class="btn" id="explore">${icon("search")}<span id="exploreLabel">Explore Services</span></button></form></div>
    <div id="heroPhotos" data-index="0" role="group" aria-label="Community photos">
      <div class="mosaic">
      ${heroPhotos.map(([id],i)=>`<img class="${i===0?'shown':''}" alt="" src="assets/${id}.jpg" fetchpriority="${i===0?'high':'low'}">`).join('')}
      <div class="tiles" aria-hidden="true"><i></i><i></i><i></i></div></div>
      <div class="heroControls">
        <div aria-live="polite" aria-atomic="true"><small id="heroCount">1 / ${heroPhotos.length}</small>
        <strong id="heroCaption">${heroPhotos[0][1]}</strong></div>
        <button class="tilePause" data-action="tilePause" aria-label="Pause tile animation">Ⅱ</button>
        <button data-photo="-1" aria-label="Previous photo">←</button>
        <button data-photo="1" aria-label="Next photo">→</button>
      </div>
    </div></section>
    <section class="block"><div class="between"><h2>Explore categories</h2><a href="#services">View all →</a></div>
    <div class="chips">${categories.map(c=>`<a href="${target('services',{category:c})}">${icon(c)}${c}</a>`).join('')}<a href="#services">${icon('all')}All services</a></div></section>
    <section class="block">${heading('Featured services','services')}<div class="grid">${services.slice(0,3).map(item=>serviceCard(item)).join('')}</div>
    <details class="moreServices"><summary>More services</summary>
      <div class="grid">${services.slice(3).map(item=>serviceCard(item)).join('')}</div>
    </details></section>
    <div class="split block"><section>${heading('Latest tasks','tasks')}<div>${items('tasks').slice(0,2).map(t=>boardCard(t,'tasks')).join('')}</div></section>
    <section>${heading('Volunteer events','events')}<div>${events.map(e=>boardCard(e,'events')).join('')}</div></section></div>
    <section class="story block">
      <img loading="lazy" src="assets/7656748.jpg" alt="Gloved hands picking up litter in tall grass">
      <div><small>Community spotlight</small>
        <h2>A morning by the river</h2>
        <p>Join the riverbank clean-up along Sungai Kedah. Meet other volunteers in Anak Bukit for an unpaid community event.</p>
        <div class="eventLine">${icon('pin')} ${esc(events[0].place)} · ${esc(events[0].when)}</div>
        <a class="btn" href="#events/river">View Event <span aria-hidden="true">↗</span></a>
      </div>
    </section>
    <section class="block" id="how" aria-labelledby="howTitle">
      <h2 id="howTitle" tabindex="-1">How TaskMate works</h2>
      <p>Choose what you want to do today.</p>
      <div class="steps">
        <article>
          <div class="pathPhoto"><img loading="lazy" src="assets/5905709.jpg" alt=""><span>${icon('search')} Services</span></div>
          <h3>Book a service</h3>
          <ol><li>Compare providers by price and location.</li><li>Choose a time and check the total.</li><li>Send a booking request for review.</li></ol>
          <a href="#services">Compare services <span aria-hidden="true">→</span></a>
        </article>
        <article>
          <div class="pathPhoto"><img loading="lazy" src="assets/4246264.jpg" alt=""><span>${icon('tasks')} Paid tasks</span></div>
          <h3>Apply for paid work</h3>
          <ol><li>Find a task that fits your schedule.</li><li>Check the budget and location.</li><li>Apply with your price and start time.</li></ol>
          <a href="#tasks">Browse open tasks <span aria-hidden="true">→</span></a>
        </article>
        <article>
          <div class="pathPhoto"><img loading="lazy" src="assets/6995245.jpg" alt=""><span>${icon('events')} Volunteering</span></div>
          <h3>Volunteer nearby</h3>
          <ol><li>Choose an unpaid community event.</li><li>Check the time and available places.</li><li>Register to join the event.</li></ol>
          <a href="#events">Explore events <span aria-hidden="true">→</span></a>
        </article>
      </div>
      <div class="guideNotes">
        <details><summary>Does a booking request confirm a session?</summary><p>No. A provider still needs to agree to the request. This demo only saves it in your browser.</p></details>
        <details><summary>Can I suggest a different price for a task?</summary><p>Yes. Change the proposed price and enter your availability before applying. The posted budget stays the same.</p></details>
        <details><summary>Where can I find my volunteer registrations?</summary><p>Open <a href="#activity">My Activity</a> in the same browser. Each registration reserves one demo place and is unpaid.</p></details>
      </div>
    </section>
    <section class="cta block">
      <img loading="lazy" src="assets/4503273.jpg" alt="A row of potted plants">
      <div><h2>Have a skill to share?</h2><p>Tell neighbours what you can help with and set your hourly rate in RM.</p></div>
      <a class="btn" href="#offer">${icon('add')} Offer a Service</a>
    </section></div>`;
}
// Local search keeps online providers unless the visitor explicitly requests in-person results.
function filtered(kind,p) {
  const q=(p.get('q')||'').trim().toLowerCase().split(/[\s-]+/);
  const place=(p.get('place')||'').trim().toLowerCase();
  const minutes=p.get('minutes')==='90'?90:60;
  const cost=x=>total(x,minutes);
  const result=items(kind).filter(x=>{
    const text=[x.title,x.name,x.tags,x.description,x.category].join(' ').toLowerCase();
    if(!q.every(t=>text.includes(t)))return false;
    const online=x.place.toLowerCase()==='online';
    if(!online&&!x.place.toLowerCase().includes(place))return false;
    if(kind!=='services')return true;
    return (!p.get('category')||p.get('category')===x.category)
      && (!p.get('budget')||cost(x)<=Number(p.get('budget')))
      && (p.get('mode')!=='local'||!online) && (p.get('mode')!=='online'||online);
  });
  if(kind==='services'&&['asc','desc'].includes(p.get('sort'))) result.sort((a,b)=>(cost(a)-cost(b))*(p.get('sort')==='asc'?1:-1));
  return result;
}
function serviceFilters(p){
  const select=(label,key,list)=>`<label>${label}<select name="${key}">${options(list,p.get(key))}</select></label>`;
  const labels={
    place:p.get('place'),category:p.get('category'),
    mode:p.get('mode')==='online'?'Online only':p.get('mode')==='local'?'In person only':'',
    minutes:p.get('minutes')==='90'?'90 min':'',
    budget:p.get('budget')?'Up to RM'+p.get('budget'):'',
    sort:p.get('sort')==='asc'?'Lowest total first':p.get('sort')==='desc'?'Highest total first':''
  };
  const active=Object.entries(labels).filter(([,value])=>value);
  const chips=active.map(([key,label])=>{
    const next=new URLSearchParams(p);
    next.delete(key);
    return `<a href="${esc(target('services',next))}" aria-label="Remove ${esc(label)}">${esc(label)} ×</a>`;
  }).join('');
  return `<form id="filters" data-kind="services" class="fields finder">
    <div class="findRow">
      <label>${icon('search')}<span class="sr">Search services</span><input type="search" name="q" placeholder="Search services or providers" value="${esc(p.get('q'))}"></label>
      <button class="btn" type="button" data-action="refine" aria-controls="refine" aria-expanded="false">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M2 7h5m4 0h11M2 17h11m4 0h5"/><circle cx="9" cy="7" r="2"/><circle cx="15" cy="17" r="2"/></svg>
        Filters${active.length?' ('+active.length+')':''}</button>
      <button class="btn">${icon('search')} Search</button>
    </div>
    <div id="refine" hidden>
      <label>Location<input name="place" placeholder="Any location" value="${esc(p.get('place'))}"></label>
      ${select('Category','category',[['','All categories'],...categories.map(c=>[c,c])])}
      ${select('Delivery','mode',[['','Include online'],['local','In person only'],['online','Online only']])}
      ${select('Hourly session','minutes',[[60,'60 minutes'],[90,'90 minutes']])}
      <label>Max. total (RM)<input name="budget" type="number" min="1" step="0.01" placeholder="No limit" value="${esc(p.get('budget'))}"></label>
      ${select('Sort by','sort',[['','Featured'],['asc','Lowest total first'],['desc','Highest total first']])}
      <div class="row"><button class="btn">Apply filters</button><a data-action="resetServices" href="#services">Reset filters</a></div>
    </div>
  </form>
  ${chips||p.get('q')?`<div class="applied row">${chips}<a href="#services">Clear all</a></div>`:''}`;
}
function compareTasks(rows){
  return `<details class="comparison">
    <summary>Compare task budgets</summary>
    <div class="compareBody">
      <div class="scrollTable" tabindex="0" role="region" aria-label="Task comparison">
        <table><caption>Matching tasks and budgets in Malaysian ringgit</caption>
          <thead><tr><th scope="col">Task</th><th scope="col">Location</th><th scope="col">Budget</th></tr></thead>
          <tbody>${rows.map(x=>`<tr><th scope="row">${esc(x.title)}</th><td>${esc(x.place)}</td><td>${rm(x.price)}</td></tr>`).join('')}</tbody>
        </table>
      </div>
      <figure><canvas id="budgetChart" aria-hidden="true">Budget amounts are listed in the table above.</canvas>
      <figcaption>Budgets start at RM0. Bar numbers follow the table order.</figcaption></figure>
    </div></details>`;
}
function setupComparison(rows){
  const chart=$('budgetChart');
  if(!chart)return;
  const panel=chart.closest('details');
  function draw(){
    if(!panel.open)return;
    const w=chart.clientWidth, h=rows.length*36+8;
    if(!w)return;
    const scale=Math.min(window.devicePixelRatio||1,2);
    chart.width=Math.round(w*scale);chart.height=Math.round(h*scale);
    chart.style.height=h+'px';
    const ctx=chart.getContext('2d');
    if(!ctx)return;
    ctx.scale(scale,scale);ctx.font='bold 14px Arial';ctx.textBaseline='middle';
    const max=rows.reduce((v,x)=>Math.max(v,Number(x.price)),1);
    const space=Math.max(1,w-132);
    rows.forEach((x,i)=>{
      const y=i*36+22;
      ctx.fillStyle='#151b36';ctx.fillText(String(i+1),4,y,30);
      ctx.fillStyle='#efeeff';ctx.fillRect(38,y-9,space,18);
      ctx.fillStyle='#284bb0';ctx.fillRect(38,y-9,space*Number(x.price)/max,18);
      ctx.fillText(rm(x.price),space+46,y,84);
    });
  }
  panel.addEventListener('toggle',draw);
  if('ResizeObserver' in window){
    chartObserver=new ResizeObserver(draw);chartObserver.observe(panel);
  }
}
let chartObserver;
function listing(kind,p) {
  const isService=kind==='services', result=filtered(kind,p);
  const clear=new URLSearchParams(p);clear.delete('budget');
  return `<section class="wrap page catalog ${kind}"><a href="#home">← Home</a><h1>${modes[kind][0]}</h1>
  ${isService?serviceFilters(p)+`<h2 aria-live="polite">${result.length} ${result.length===1?'result':'results'}</h2>`:
    communityFinder(kind,p,result.length)}
  ${isService?`<p>Totals shown for ${p.get('minutes')==='90'?90:60} minutes. Per-visit prices stay fixed.</p>`:''}
  ${result.length?`<div class="grid">${result.map(x=>isService?serviceCard(x,p):communityCard(x,kind,p)).join('')}</div>${kind==='tasks'?compareTasks(result):''}`:
  `<div class="panel"><h3>No matches for these filters</h3><p>Try a shorter search or another location.</p>
  <div class="row">${isService&&p.get('budget')?`<a class="btn" href="${esc(target(kind,clear))}">Remove budget limit</a>`:''}<a href="#${kind}">Show all</a></div></div>`}
  </section>`;
}
function servicePage(s,p) {
  const visit=s.unit==='visit',minutes=p.get('minutes')==='90'?90:60;
  const durations=visit?[60]:[60,90];
  return `<section class="wrap page">
  <a href="${esc(target('services',p))}">← Back to results</a>
  <h1>${esc(s.title)}</h1><p>${esc(s.name)} · ${esc(s.place)} · ${esc(s.category)}</p>
  <div class="detail"><div>${photo(s)}<h2>About this service</h2><p>${esc(s.description)}</p>
  <table><caption>Pricing and sample availability</caption><thead><tr><th scope="col">Session</th><th scope="col">Start time</th><th scope="col">Total</th></tr></thead>
  <tbody>${durations.map(n=>`<tr><th scope="row">${visit?'One visit':n+' min'}</th><td>10 am or 2 pm</td><td>${rm(total(s,n))}</td></tr>`).join('')}</tbody></table>
  ${visit?'':'<figure><canvas id="chart" width="900" height="180" aria-label="Session totals shown in the table above">See pricing table.</canvas><figcaption>Cost by session length in RM</figcaption></figure>'}</div>
  <section class="panel" id="booking"><h2>Request a booking</h2>
  <p>${rm(s.price)} per ${s.unit}. Choose a future date and time in Malaysia.</p>
  <form class="fields" id="book" data-id="${esc(s.id)}">
  <label>Session<select id="duration" name="minutes">${options(durations.map(n=>[n,visit?'One visit':n+' minutes']),minutes)}</select></label>
  <label>Preferred date<input name="date" type="date" required min="${tomorrow()}"></label>
  <label>Start time<select required name="time"><option value="">Select time</option><option>10:00</option><option disabled>12:00 — unavailable</option><option>14:00</option></select></label>
  <label>Display name<input name="name" value="${esc(data.name)}" maxlength="40" required pattern=".*\\S.*" placeholder="Use a nickname"></label>
  <label>Notes (optional)<textarea name="note" maxlength="240" rows="3" placeholder="What would you like help with?"></textarea></label>
  <output id="amount" aria-live="polite" class="notice"></output>
  <small>Local simulation only. No payment or message is sent. Do not enter sensitive information.</small>
  <button class="btn">Request Booking</button><div id="error" role="alert"></div>
  </form></section></div></section>`;
}
function tomorrow() {
  return new Date(Date.now()+32*3600000).toISOString().slice(0,10);
}
function drawPrices(s,p) {
  function update() {
    const price=total(s,$('duration').value);
    $('amount').textContent='Total: '+rm(price)+(p.get('budget')&&price>Number(p.get('budget'))?' · Above your selected budget':'');
  }
  $('duration').onchange=update;update();
  const ctx=$('chart')?.getContext('2d');
  if(!ctx)return;
  ctx.font='bold 32px Arial';
  [60,90].forEach((n,i)=>{
    const y=14+i*83;
    ctx.fillStyle='#151b36';ctx.fillText(n+' min',0,y+41);
    ctx.fillStyle=i?'#5146e5':'#006755';ctx.fillRect(146,y,500*n/90,57);
    ctx.fillStyle='#151b36';ctx.fillText(rm(total(s,n)),673,y+42);
  });
}
function communityPage(x,kind,p) {
  const event=kind==='events',done=data.activity.some(a=>a.ref===x.id);
  return `<section class="wrap narrow page communityDetail ${kind}"><a href="${esc(target(kind,p))}">← ${modes[kind][0]}</a>
  <h1>${esc(x.title)}</h1><p>${esc(x.place)} · ${esc(x.when)}</p>${cardPhotos.has(x.id)?homePhoto(x):''}
  <p>${esc(x.description)}</p><h2>${event?'Unpaid · '+remaining(x)+' places':rm(x.price)+' budget'}</h2>
  ${done?'<p class="notice">Already recorded in this demo.</p><a href="#activity">My Activity →</a>':
  `<form id="community" class="fields panel" data-id="${esc(x.id)}" data-kind="${kind}">
  ${event?'':`<label>Proposed price (RM)<input required type="number" name="bid" min="1" max="9999" value="${x.price}"></label>
  <label>Availability<input required name="availability" maxlength="55" placeholder="When can you help?"></label>`}
  <small>This action stays in your browser.</small><button class="btn">${event?'Register to volunteer':'Apply for task'}</button></form>`}</section>`;
}
function publishPage(offer) {
  return `<section class="wrap narrow page"><a href="#home">← Home</a><h1>${offer?'Offer a Service':'Post a Task'}</h1>
  <p>Sample posts are visible only in this browser. Use a general area, never a private address.</p>
  <form id="publish" class="fields panel" data-kind="${offer?'services':'tasks'}">
  <label>Title<input name="title" required pattern=".*\\S.*" maxlength="70"></label>
  <label>Description<textarea name="description" rows="3" required maxlength="350"></textarea></label>
  <label>Location or Online<input name="place" required pattern=".*\\S.*" maxlength="40"></label>
  <label>${offer?'Hourly rate':'Budget'} (RM)<input name="price" type="number" required min="1" max="9999"></label>
  ${offer?`<label>Category<select name="category">${options(categories.map(x=>[x,x]))}</select></label>`:
  `<label>Due date<input type="date" min="${tomorrow()}" name="when" required></label>`}
  <button class="btn">Save local listing</button></form></section>`;
}
function activityPage(confirmation) {
  const rows=confirmation?data.activity.filter(x=>x.id===confirmation):data.activity;
  return `<section class="wrap narrow page"><a href="#home">← Home</a><h1>${confirmation&&rows.length?'Demo request recorded':'My Activity'}</h1>
  <p>Nothing has been sent to a provider or organiser. ${persistent?'Saved in this browser.':'Storage unavailable. Records last only until reload.'}</p>
  ${rows.map(x=>`<article class="panel"><small>${esc(x.type)}</small><h2>${esc(x.title)}</h2><p>${esc(x.summary)}</p><small>Reference · ${esc(x.id)}</small></article>`).join('')||'<p>No local requests found.</p>'}
  <p class="row">${confirmation?'<a href="#activity">View all activity</a>':''}<a href="#services">Explore Services →</a></p>
  ${confirmation?'':'<button class="link" data-action="clear">Reset local demo data</button>'}</section>`;
}
function record(ref,type,title,summary,extra={}) {
  const id='TM-'+Date.now().toString(36).toUpperCase();
  data.activity.unshift({ref,type,title,summary,id,...extra});save();go('#confirmation/'+id);
}
function popup(title,content) {
  dialog.innerHTML=`<div class="dialogHead"><h2 id="dialog-title">${title}</h2><button type="button" class="dismiss" data-action="close">Close</button></div>${content}<p><button class="link" data-action="close">Close</button></p>`;
  dialog.showModal();
}
function updateProfile(name){
  const user=document.querySelector('#book input[name=name]');
  if(user && (!user.value || user.value===data.name)) user.value=name;
  data.name=name;
  save();
  $('profileLabel').textContent=name?'My Profile':'Login / Register';
}
function showAccount(mode){
  const current=findProfile(data.name);
  const type=profileTypes.find(t=>t.label===current?.role);
  const note=`<small>Local demo · Use fictional details and a made-up password. Listings and activity are shared in this browser. Email is checked only and never saved or sent.</small>`;
  let content,title;
  if(mode==='profile' && current && type){
    title='My Profile';
    content=`<p><strong>${esc(current.fullName||current.name)}</strong> · ${type.label}<br>${current.fullName?'@'+esc(current.name):'Legacy nickname · Register a new username after logout.'}</p>
      <div class="accountLinks">${type.links.map(([path,label])=>`<a href="#${path}" data-action="close">${label} →</a>`).join('')}
      <a href="#activity" data-action="close">My Activity →</a></div>
      <div class="row"><button class="btn" data-action="logout">Log out</button>
      <button class="link" data-action="editRole">Change role</button></div>`;
  }else{
    const editing=Boolean(current);
    const register=mode==='register';
    title=editing?'Choose your role':'TaskMate';
    const roles=profileTypes.map(t=>`<label><input type="radio" name="role"  value="${t.label}" required ${type===t?'checked':''}>${icon(t.icon)}<span>${t.label}<small>${t.hint}</small></span></label>`).join('');
    content=`${editing?`<p>${esc(current.name)}</p>`:`<div class="accountTabs">
      <button data-action="login" aria-pressed="${!register}">Login</button>
      <button data-action="register" aria-pressed="${register}">Register</button></div>`}
      <form class="fields" id="account" method="dialog" autocomplete="off" data-mode="${editing?'editRole':mode}">
      ${editing?'':`<div class="credentials">
        ${register?'<label>Full Name<input name="fullName" maxlength="80" autocomplete="off" required placeholder="Alex Example"></label>':''}
        <label>Username<input name="username" autocomplete="off" required maxlength="40" autocapitalize="none" spellcheck="false" placeholder="RiverFox"></label>
        <label>Password<input type="password" name="password" required autocomplete="off" maxlength="128" ${register?'minlength="8" placeholder="At least 8 characters"':''}></label>
        ${register?`<label>Email<input name="email" type="email" autocomplete="off" required maxlength="254" placeholder="alex@example.com"></label>
        <label>Confirm Password<input name="confirmPassword" type="password" required maxlength="128" autocomplete="off"></label>`:''}
      </div>`}
      ${editing||register?`<fieldset class="roles"><legend>Profile type</legend>${roles}</fieldset>`:''}
      <span role="alert" id="accountError"></span>
      <button class="btn">${editing?'Save role':register?'Register':'Login'}</button></form>
      ${editing?'<button class="link" data-action="logout">Log out</button>':''}`;
  }
  popup(title,`<div class="accountBox">${note}${content}${persistent?'':'<strong>Storage unavailable. Profiles last until reload.</strong>'}</div>`);
  dialog.scrollTop=0;
  dialog.querySelector('.credentials input, input:checked, .accountLinks a, input[type=radio]')?.focus({preventScroll:true});
}
// Local demonstration only. Do not use this check to authorise actions.
async function demoVerifier(password,salt){
  const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveBits']);
  const bits=await crypto.subtle.deriveBits({
    name:'PBKDF2',hash:'SHA-256',salt:new Uint8Array(salt),iterations:600000
  },key,256);
  return Array.from(new Uint8Array(bits)).join('.');
}
async function submitAccount(form){
  const mode=form.dataset.mode;
  const fields=new FormData(form);
  const error=$('accountError');
  const button=form.querySelector('button');
  if(button.disabled)return;
  error.textContent='';
  function fail(message,field){
    error.textContent=message;
    const input=form.elements.namedItem(field);
    if(input){input.setCustomValidity(message);input.reportValidity()}
  }
  const name=mode==='editRole'?data.name:fields.get('username').trim();
  const role=fields.get('role');
  if(!name)return fail('Enter a username.','username');
  let profile=findProfile(name);
  if(mode==='editRole'){
    if(!profile)return;
    profile.role=role;
  }else{
    const register=mode==='register';
    const password=fields.get('password');
    if(register){
      if(!fields.get('fullName').trim())return fail('Enter your full name.','fullName');
      if(profile)return fail('Username already in use. Choose another.','username');
      if(!password.trim())return fail('Use a non-blank demo password.','password');
      if(password!==fields.get('confirmPassword'))return fail('Passwords do not match.','confirmPassword');
    }else if(!profile?.verifier){
      error.textContent=profile?'This nickname has no password. Register with a new username.':'Incorrect username or password.';
      return;
    }
    button.disabled=true;
    try{
      const salt=register?Array.from(crypto.getRandomValues(new Uint8Array(16))):profile.salt;
      const verifier=await demoVerifier(password,salt);
      if(!dialog.open || !form.isConnected)return;
      if(register){
        profile={name,fullName:fields.get('fullName').trim(),role,salt,verifier};
        data.profiles.push(profile);
      }else if(verifier!==profile.verifier){
        error.textContent='Incorrect username or password.';
        return;
      }
    }catch{
      error.textContent='Password checks are unavailable. Open the demo on localhost in a modern browser.';
      return;
    }finally{button.disabled=false}
  }
  updateProfile(profile.name);
  showAccount('profile');
}
dialog.addEventListener('input',e=>{
  if(e.target.closest('#account')){
    $('accountError').textContent='';
    for(const field of $('account').querySelectorAll('input'))field.setCustomValidity('');
  }
});
dialog.addEventListener('close',()=>{if(!dialog.open)dialog.replaceChildren()});
const menuButton = document.querySelector('.menu');
function showMenu(open) {
  $('links').classList.toggle('open',open);
  menuButton.setAttribute('aria-expanded',String(open));
  if(open) $('links').querySelector('a').focus();
}
function dismissOutsideMenu(e) {
  if(!e.target.closest('#links, .menu')) showMenu(false);
}
document.addEventListener('focusin',dismissOutsideMenu);
document.addEventListener('click',dismissOutsideMenu);
matchMedia('(max-width: 940px)').addEventListener('change',e=>{
  const focused=document.activeElement;
  showMenu(false);
  if(e.matches && $('links').contains(focused)) menuButton.focus();
  if(!e.matches && focused===menuButton) $('links').querySelector('a').focus();
});
document.addEventListener('click',e=>{
  const el=e.target.closest('button,a');if(!el)return;
  if(el.matches('.skip')){
    e.preventDefault();
    main.focus();
    main.scrollIntoView();
    return;
  }
  const action=el.dataset.action;
  if(action==='home' && location.hash==='#home'){
    e.preventDefault();
    main.focus();
    window.scrollTo(0,0);
    return;
  }
  if(action==='menu')return showMenu(!$('links').classList.contains('open'));
  if(el.closest('#links.open')){
    showMenu(false);
    if(action==='profile') menuButton.focus();
    else if(el.hash===location.hash) main.focus();
  }
  if(action==='resetBoard' && el.hash===location.hash){
    e.preventDefault();
    $('filters').reset();
    $('filters').elements.q.focus();
    return;
  }
  if(action==='resetServices' && location.hash==='#services'){
    e.preventDefault();
    render();
    return;
  }
  if(action==='refine'){
    const panel=$('refine');
    if(!panel.hidden && !el.form.reportValidity())return;
    panel.hidden=!panel.hidden;
    el.setAttribute('aria-expanded',String(!panel.hidden));
    return;
  }
  if(action==='tilePause'){
    const paused=$('heroPhotos').toggleAttribute('data-paused');
    el.textContent=paused?'▶':'Ⅱ';
    el.setAttribute('aria-label',paused?'Resume tile animation':'Pause tile animation');
    return;
  }
  if(el.dataset.photo) return showHeroPhoto(Number($('heroPhotos').dataset.index)+Number(el.dataset.photo));
  if(el.dataset.mode){
    const key=el.dataset.mode,mode=modes[key];
    document.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b===el)));
    $('search').dataset.kind=key;$('term').placeholder=mode[2];$('searchLabel').textContent=mode[1];$('exploreLabel').textContent=mode[3];
    showHeroPhoto(Object.keys(modes).indexOf(key));
  }
  if(action==='close')dialog.close();
  if(action==='about')popup('About TaskMate','<p>Explore paid services, post tasks and volunteer locally. This demo uses fictional listings, simulated bookings and browser storage. There is no live account or payment system.</p>');
  if(action==='safety')popup('Trust & Safety','<p>Keep contact details and private addresses out of public posts. Review the location, terms and total before agreeing. This demo does not verify identities.</p>');
  if(action==='profile')return showAccount(data.name?'profile':'login');
  if(['register','login','editRole'].includes(action))return showAccount(action);
  if(action==='logout'){updateProfile('');dialog.close()}
  if(action==='clear')popup('Reset this browser?','<p>This removes all local demo profiles, local listings and activity on this device.</p><button class="btn" data-action="confirmClear">Reset demo</button>');
  if(action==='confirmClear'){data={name:'',profiles:[],posts:[],offers:[],activity:[]};save();dialog.close();render()}
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && $('refine') && !$('refine').hidden && !dialog.open){
    const toggle=document.querySelector('[data-action="refine"]');
    $('refine').hidden=true;
    toggle.setAttribute('aria-expanded','false');
    toggle.focus();
    return;
  }
  if(e.key==='Escape' && $('links').classList.contains('open')){
    showMenu(false);
    menuButton.focus();
  }
});
document.addEventListener('invalid',e=>{
  if(e.target.closest('#refine')){
    $('refine').hidden=false;
    document.querySelector('[data-action="refine"]').setAttribute('aria-expanded','true');
  }
},true);
document.addEventListener('submit',e=>{
  e.preventDefault();
  const form=e.target,kind=form.dataset.kind;
  if(form.id==='account')return submitAccount(form);
  const values=Object.fromEntries([...new FormData(form)].map(([k,v])=>[k,v.trim()]));
  if(['filters','search'].includes(form.id)){
    const p=new URLSearchParams();
    for(const [k,v] of Object.entries(values))if(v)p.set(k,v);
    go(target(kind,p));
  }
  if(form.id==='book'){
    const s=items('services').find(x=>x.id===form.dataset.id);
    const ref=[s.id,values.date,values.time].join('|');
    if(values.date<tomorrow()){$('error').textContent='Choose a future date.';return}
    if(data.activity.some(a=>a.ref===ref)){$('error').textContent='You already requested this time. Choose another time or view My Activity.';return}
    const duration=s.unit==='visit'?'One visit':values.minutes+' minutes';
    record(ref,'Booking request · simulated',s.title,[s.name,values.date,values.time+' MYT',duration,rm(total(s,values.minutes))].join(' · '),{request:values});
  }
  if(form.id==='community'){
    const x=items(kind).find(x=>x.id===form.dataset.id);
    if(data.activity.some(a=>a.ref===x.id))return go('#activity');
    record(x.id,kind==='events'?'Volunteer registration':'Task application',x.title,kind==='events'?x.when:rm(values.bid)+' · '+values.availability);
  }
  if(form.id==='publish'){
    const item={...values,id:'local-'+Date.now(),price:Number(values.price)};
    if(kind==='tasks')data.posts.unshift(item);
    else data.offers.unshift({...item,name:data.name||'Local provider',unit:'hour'});
    save();go(kind==='tasks'?'#tasks':'#service/'+item.id);
  }
});
const cardEntrance = 'IntersectionObserver' in window ? new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
    if(!isIntersecting) continue;
    cardEntrance.unobserve(target);
    target.classList.add('entered');
  }
},{threshold:0.12}) : null;
function render(){
  const [path,p]=route(),[kind,id]=path.split('/');
  if(path==='main'){location.replace('#home');return}
  if(dialog.open)dialog.close();
  showMenu(false);$('profileLabel').textContent=data.name?'My Profile':'Login / Register';
  let html='',service;
  if(path==='home'||path==='how')html=homePage();
  else if(kind==='service'){
    service=items('services').find(x=>x.id===id);
    if(service)html=servicePage(service,p);
  }else if(kind==='tasks'||kind==='events'){
    const item=items(kind).find(x=>x.id===id);
    if(!id)html=listing(kind,p);else if(item)html=communityPage(item,kind,p);
  }else if(kind==='services')html=listing(kind,p);
  else if(kind==='post'||kind==='offer')html=publishPage(kind==='offer');
  else if(kind==='activity'||kind==='confirmation')html=activityPage(id);
  main.innerHTML=html||'<section class="wrap page"><h1>Listing unavailable</h1><p><a href="#home">Return home</a></p></section>';
  const current=kind==='service'?'services':kind;
  document.querySelectorAll('.bar a').forEach(link=>{
    if(link.hash==='#'+current) link.setAttribute('aria-current',id?'location':'page');
    else link.removeAttribute('aria-current');
  });
  const landing=path==='home'||path==='how'||['services','tasks','events'].includes(kind);
  main.classList.toggle('landing',landing);
  cardEntrance?.disconnect();
  if(landing && cardEntrance && !matchMedia('(prefers-reduced-motion: reduce)').matches){
    main.querySelectorAll('.chips a,.grid>.serviceTile,.boardTile,.steps article').forEach(card=>{
      if(!card.closest('details')) cardEntrance.observe(card);
    });
  }
  chartObserver?.disconnect();
  if(kind==='tasks'&&!id)setupComparison(filtered(kind,p));
  if(service)drawPrices(service,p);
  document.title='TaskMate | '+(path==='how'?'How TaskMate works':path==='home'?'Local skills. Shared progress.':main.querySelector('h1').textContent);
  main.focus({preventScroll:true});
  if(path==='how'){
    $('howTitle').focus({preventScroll:true});
    $('how').scrollIntoView();
  }else window.scrollTo(0,0);
}
window.addEventListener('hashchange',render);
render();
