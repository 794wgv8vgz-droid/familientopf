{
const $=i=>document.getElementById(i),E=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const DAY=['Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag','Sonntag'],COL=['#ff9d7a','#8ed1c0','#ffc53d','#b9a3f0','#8dc4f5','#f59ac0','#b7d66b','#e0b48a'];
const CARB={gerste:'Gerste',muesli:'Müesli',bulgur:'Bulgur',quinoa:'Quinoa',suesskartoffel:'Süsskartoffel',salat:'Salat',reis:'Reis',nudeln:'Nudeln',kartoffel:'Kartoffeln',couscous:'Couscous',polenta:'Polenta',brot:'Brot',suppe:'Suppe'};
const pad=n=>String(n).padStart(2,'0'),iso=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const monday=o=>{const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-(d.getDay()+6)%7+o*7);return d};
const list=(a)=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' und '+a.at(-1);

/* ---------- Speicher: gemeinsame Datenbank, sonst dieses Gerät ---------- */
const COLS=['people','plans','checks','extras','app'],S=Object.fromEntries(COLS.map(c=>[c,{}])),KEY='familientopf1';
let net='',db=null,ready=false,loadErr=false,seen=new Set(),pend={},chain={};
let ui={kb:'',kc:'',kn:30,off:0,view:'woche',ex:'',q:'',dlg:null,custom:'',ctype:'s'};
const local=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
function write(col,id,val){
  if(!ready)return;
  if(val)S[col][id]=val;else delete S[col][id];
  render();if(!db)return local();
  const p=col+'/'+id;pend[p]=(pend[p]||0)+1;
  chain[p]=(chain[p]||Promise.resolve()).then(()=>val?db.doc(p).set(JSON.parse(JSON.stringify(val))):db.doc(p).delete())
    .catch(()=>toast('Nicht gespeichert. Du brauchst Bearbeitungsrechte und Internet.')).then(()=>{pend[p]--});
}
async function boot(){
  const slow=setTimeout(()=>{if(!ready){loadErr=true;render()}},10000);
  // Ohne Konto kann die Antwort lange dauern: dann darf man auf diesem Gerät starten
  setTimeout(()=>{if(!ready&&!loadErr){$('head').innerHTML=top('<h1>Familientopf</h1><p>Einen Moment, der gemeinsame Plan wird geladen …</p><p><button data-a="solo">Ohne Konto auf diesem Gerät nutzen</button></p>')}},3000);
  let d=null;const fk=!window.claude&&CLOUD.url&&cloudKey();if(fk)d=cloudDb(fk,netState);else try{d=await window.claude?.use?.('db')||null}catch{}
  if(ready)return;db=d;
  if(!db){clearTimeout(slow);return offline()}
  for(const c of COLS)db.collection(c).onSnapshot(q=>{
    if(!db)return;
    const n={};q.docs.forEach(d=>n[d.id]=d.data());
    for(const id of new Set([...Object.keys(n),...Object.keys(S[c])]))if(!pend[c+'/'+id]){if(n[id])S[c][id]=n[id];else delete S[c][id]}
    if(!q.metadata?.fromCache)seen.add(c);
    if(!ready&&seen.size===COLS.length){clearTimeout(slow);ready=true;loadErr=false;start()}else if(ready)render();
  },()=>{if(db){loadErr=true;render()}});
}
function netState(s){if(s==='abgelehnt')return toast('Ein Eintrag wurde nicht angenommen.');if(s===net)return;net=s;
  if(s==='ungueltig'){try{localStorage.removeItem('ft-key')}catch{}if(!ready){loadErr=true;render()}return toast('Dieser Familienlink ist nicht gültig.')}
  if(ready)render()}
const famLink=()=>location.href.split('#')[0]+(db.key.includes('-')?'#':'#f=')+db.key;
const SUGG=t=>{const w=t.toLowerCase().split(/\s+/).filter(Boolean);if(t.trim().length<3)return[];return KATALOG.items.filter(i=>w.every(x=>i[0].toLowerCase().includes(x))).sort((a,b)=>a[0].length-b[0].length).slice(0,6)};
const sugg=t=>SUGG(t).map(i=>`<button class="pick" type="button" data-a="exadd" data-v="${E(i[3])}"><span><b>${E(i[0])}</b><br><span class="mut sm">Aldi Suisse${i[1]?', '+E(i[1]):''}</span></span><span class="sm" style="flex:none">${money(i[2])}</span></button>`).join('')+(SUGG(t).length?`<p class="mut sm">Preise vom ${KATALOG.stand.split('-').reverse().join('.')}. Oder tippe auf „Dazu“ für einen eigenen Eintrag.</p>`:'');
function offline(){db=null;try{const o=JSON.parse(localStorage.getItem(KEY)||'{}');COLS.forEach(c=>Object.assign(S[c],o[c]))}catch{}ready=true;loadErr=false;start()}
const start=()=>{render();if(ui.dlg)openDlg(ui.dlg)};
const OLD={aldi:'aldich',lidl:'lidlch'};
const conf=()=>{const c={...DEF,...S.app.settings};return{...c,stores:c.stores.map(s=>OLD[s]||s)}};
const setC=o=>write('app','settings',{...conf(),...o});
const allP=()=>Object.entries(S.people).map(([id,p])=>({...p,id,famZiel:conf().ziel})).sort((a,b)=>(a.at||0)-(b.at||0));
// Profile bleiben fest; pro Woche wählt man, wer da ist und welche Mahlzeiten gekocht werden
const week=()=>S.app['w'+wk()]||{},setWeek=o=>write('app','w'+wk(),{...week(),...o});
const here=()=>allP().filter(p=>!(week().out||[]).includes(p.id));
// Üblich ist, was im Profil steht. an['0m'][id] = 1/0 ist die Ausnahme für eine Mahlzeit dieser Woche, gt['0m'] sind Gäste
const ALLK=[0,1,2,3,4,5,6].flatMap(d=>['f','m','a'].map(m=>d+m));
const altDa=(p,k)=>{const w=week();if(w.tag?.[k])return w.tag[k].includes(p.id);if(w.cook&&!w.cook.includes(k))return false;const m=w.mit?.[k[1]];return m?m.includes(p.id):att(p,k)};
const gastAt=k=>{const w=week();return w.gt?.[k]??(!w.cook||w.cook.includes(k)?w.gast?.[k[1]]:0)??0};
const mitAt=(ps,k)=>ps.filter(p=>week().an?.[k]?.[p.id]??altDa(p,k));
const daAm=k=>mitAt(here(),k).filter(p=>!(plan()?.slots?.[k]?.out||[]).includes(p.id)).map(p=>p.id);
// Wer am Vorabend etwas mitnimmt, braucht am nächsten Tag kein gekochtes Mittagessen
const nimmtMit=(id,d)=>((d?plan():S.plans[iso(monday(ui.off-1))])?.slots?.[(d?d-1:6)+'a']?.mit||{})[id]>0;
const people=()=>people0().map(p=>p.meals?.m?.some(d=>nimmtMit(p.id,d))?{...p,meals:{...p.meals,m:p.meals.m.filter(d=>!nimmtMit(p.id,d))}}:p);
const people0=()=>{const ps=here(),w=week();if(!w.cook&&!w.mit&&!w.gast&&!w.an&&!w.gt)return ps;const n=Math.max(0,...cooks().map(gastAt)),all=[...ps,...Array.from({length:n},(_,i)=>({id:'gast'+i,name:n>1?'Gast '+(i+1):'Gast',diet:'alles',size:'M',famZiel:conf().ziel,g:i}))],m=all.map(()=>({f:[],m:[],a:[]}));
  for(const k of cooks()){const y=mitAt(ps,k);all.forEach((p,i)=>{if(p.g===undefined?y.includes(p):p.g<gastAt(k))m[i][k[1]].push(+k[0])})}return all.map((p,i)=>({...p,meals:m[i]}))};
const cooks=()=>ALLK.filter(k=>gastAt(k)||mitAt(here(),k).length);
const wk=()=>iso(monday(ui.off)),plan=()=>S.plans[wk()];
// Für den Planer: Gerichte der letzten drei Wochen und was laut Packung bald weg muss (als Wochentag 0–6, später = 6)
const tagNr=dat=>Math.round((new Date(dat+'T12:00')-monday(ui.off).setHours(12,0,0,0))/864e5);
const wegL=()=>Object.entries(conf().weg||{}).filter(([i])=>ING[i]).sort((a,b)=>a[1]<b[1]?-1:1);
// Bewertungen: ein Eintrag je Person und Gericht, damit sich zwei Handys nicht überschreiben
const noten=()=>{const o={};for(const[k,v]of Object.entries(S.app))if(k.startsWith('n_')&&v?.n&&S.people[v.p])(o[v.r]??={})[v.p]=v.n;return o};
const planSet=(neu)=>{const heute=iso(new Date());return{...conf(),noten:noten(),war:[...new Set([1,2,3].map(n=>S.plans[iso(monday(ui.off-n))]).concat(neu?plan():null).flatMap(p=>Object.values(p?.slots||{}).map(s=>s.r)).filter(Boolean))],weg:Object.fromEntries(wegL().filter(([,d])=>d>=heute).map(([i,d])=>[i,Math.min(6,tagNr(d))]).filter(x=>x[1]>=0))}};
const savePlan=p=>write('plans',wk(),p);
let undo=null;
function toast(t,fn){undo=fn||null;const e=$('toast');e.innerHTML=`<span>${E(t)}</span>${fn?'<button data-a="undo">Rückgängig</button>':'<button data-a="hush" aria-label="Meldung schliessen">OK</button>'}`;($('dlg').open?$('dlg'):document.body).append(e);e.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>e.hidden=true,fn?9000:5000)}
const money=n=>'CHF '+n.toLocaleString('de-CH',{minimumFractionDigits:2,maximumFractionDigits:2});
const MEAL={f:'Frühstück',m:'Mittag',a:'Abend'};
const totals=it=>({c:it.reduce((a,i)=>a+i.c,0),no:it.filter(i=>!i.price).length,un:it.filter(i=>i.price&&!i.price.d).length});
const tot$=t=>`<b>${money(t.c)}</b>${t.no?`, ${t.no} ${t.no===1?'Zutat':'Zutaten'} noch ohne Preis`:''}`;
const num=n=>new Intl.NumberFormat('de-DE',{maximumFractionDigits:1}).format(n);
const amt=(id,a)=>{const u=ING[id].u;if(u==='Stück')return num(Math.ceil(a*2)/2)+' Stück';const r=a<20?Math.max(1,Math.round(a)):Math.round(a/5)*5;return r>=1000?num(r/1000)+(u==='g'?' kg':' l'):r+' '+u};

/* ---------- Teller zeichnen ---------- */
const rnd=s=>()=>(s=(s*16807)%2147483647)/2147483647;
const VC={rosenkohl:'#7fae4e',mango:'#ffb732',paprika:'#e2432c',karotte:'#f58a27',brokkoli:'#4d9a45',zucchini:'#86b84f',tomaten:'#e23f2e',spinat:'#3f8141',erbsen:'#79bb45',gurke:'#9fcf79',salat:'#8cc653',mais:'#ffd34a',aubergine:'#6b4075',champignon:'#cdb193',kraut:'#d3e3a4',lauch:'#a9cd77',suesskartoffel:'#f1802d',randen:'#a3214f',kuerbis:'#f39a2b',blumenkohl:'#f6efdc',bohnen:'#5da044',ananas:'#ffd84d',apfel:'#d9e37a',banane:'#ffe27a',beeren:'#8a2f6b',avocado:'#a9c75c'};
function plate(x,o,rim){const r=rnd(x.r.id.length*997+x.r.id.charCodeAt(1)*31+7),c=x.r.carb;let s='';
  s+=`<ellipse cx="52" cy="56" rx="44" ry="42" fill="#32132922"/><circle cx="50" cy="50" r="45" fill="${rim}"/><circle cx="50" cy="50" r="40" fill="var(--plate)"/><circle cx="50" cy="50" r="33" fill="#32132910"/>`;
  if(c==='muesli')s+=`<circle cx="50" cy="50" r="33" fill="#f0dcb4"/>`;
  else if(c==='suppe')s+=`<circle cx="50" cy="50" r="33" fill="${x.r.id==='linsensuppe'?'#ee8f35':'#f3d27a'}"/><path d="M27 44a26 26 0 0 1 28-19" stroke="#fff8" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  else if(c==='nudeln')for(let i=0;i<9;i++)s+=`<path d="M${22+i*3} ${40+i*3}q${12+r()*8} ${-22+r()*8} ${24+r()*6} 0t${10-r()*4} ${10+r()*6}" stroke="${i%2?'#f2c14e':'#ffdb7d'}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  else if(c==='kartoffel'||c==='suesskartoffel')for(let i=0;i<8;i++)s+=`<ellipse cx="${27+r()*28}" cy="${34+r()*34}" rx="9" ry="7" fill="${i%2?'#f0b83f':'#ffd467'}" transform="rotate(${r()*60} 45 50)"/>`;
  else if(c==='brot')s+=`<path d="M20 52a30 27 0 0 1 58-9q4 9-6 12L30 70q-10-4-10-18z" fill="#d99a4e"/><path d="M25 51a25 22 0 0 1 47-7q2 5-5 8L32 64q-6-4-7-13z" fill="#f6d49a"/>`;
  else{const f=c==='reis'?['#fffaf0','#e7dcc4']:c==='polenta'?['#ffd75e','#f0ba35']:['#f0cf8b','#d8ab5c'];s+=`<path d="M20 52q2-28 30-29 24 0 27 24-4 14-24 18-28 6-33-13z" fill="${f[0]}" stroke="${f[1]}"/>`;for(let i=0;i<20;i++)s+=`<rect x="${27+r()*40}" y="${30+r()*28}" width="4.5" height="1.8" rx=".9" fill="${f[1]}" transform="rotate(${r()*90-45} 48 45)"/>`}
  const vs=x.base.map(b=>VC[b[0]]).filter(Boolean);for(let i=0;i<9&&vs.length;i++)s+=`<circle cx="${24+r()*24}" cy="${54+r()*20}" r="${3.5+r()*2}" fill="${vs[i%vs.length]}"/>`;
  const[,k,f]=PRO[o],d='stroke="#32132940" stroke-width=".8"';
  if(k==='cup')s+=`<path d="M46 48h32l-4 23q-12 5-24 0z" fill="#8dc4f5" ${d}/><ellipse cx="62" cy="48" rx="16" ry="6" fill="${f}" ${d}/>`;
  else if(k==='egg')s+=`<path d="M46 60q-1-16 14-16 18 0 17 14t-15 15-16-13z" fill="#fff" ${d}/><circle cx="61" cy="58" r="7" fill="${f}"/>`;
  else if(k==='fillet')s+=`<path d="M42 62q8-18 36-16 2 16-12 24-16 4-24-8z" fill="${f}" ${d}/><path d="M51 53l6 15M60 49l6 18M69 47l3 14" stroke="#fff9" stroke-width="2"/>`;
  else if(k==='sausage')s+=`<g fill="none" stroke-linecap="round"><path d="M44 62q14 10 30-8" stroke="${f}" stroke-width="11"/><path d="M50 62l3 5M59 61l3 5M67 56l3 5" stroke="#3213297a" stroke-width="2"/></g>`;
  else if(k==='strips'||k==='sticks')for(let i=0;i<4;i++)s+=`<rect x="${45+i*7}" y="${46+(i%2)*5}" width="8" height="22" rx="${k==='strips'?4:2}" fill="${f}" ${d} transform="rotate(${24+i*5} ${49+i*7} 58)"/>`;
  else if(k==='disc')for(const[a,b]of[[54,52],[68,56],[58,67]])s+=`<circle cx="${a}" cy="${b}" r="8.5" fill="${f}" ${d}/>`;
  else for(let i=0;i<9;i++){const a=48+(i%3)*11+r()*3,b=46+(i/3|0)*9+r()*3;s+=k==='cubes'?`<rect x="${a-4}" y="${b-4}" width="10" height="9" rx="1.5" fill="${f}" ${d} transform="rotate(${r()*40-20} ${a} ${b})"/>`:`<circle cx="${a}" cy="${b}" r="5" fill="${f}" ${d}/>`}
  return`<svg viewBox="0 0 100 100" aria-hidden="true">${s}</svg>`}
const colorOf=id=>COL[Math.max(0,id.startsWith('gast')?allP().length+ +id.slice(4):allP().findIndex(p=>p.id===id))%COL.length];
const plates=x=>`<div class="plates">${x.groups.flatMap(g=>g.ps.map(p=>`<div class="pl" title="${E(p.name)}: ${E(ING[g.o].n)}">${plate(x,g.o,colorOf(p.id))}<span>${E(p.name)}${p.nimmt?` ${p.da?'+':''}${num(p.nimmt)}`:''}</span></div>`)).join('')}</div>`;
const mitT=x=>list(x.ps.filter(p=>p.nimmt).map(p=>E(p.name)+(p.nimmt===1?'':` (${num(p.nimmt)} Portionen)`)));
const names=ps=>list(ps.map(p=>E(p.name)));
const how=x=>x.groups.length===1?`Alle essen dasselbe: mit ${E(ING[x.groups[0].o].n)}`:x.groups.map(g=>`<b>${E(ING[g.o].n)}</b> für ${names(g.ps)}`).join(', ');
const why=x=>x.empty?(x.ps.length?'Noch kein Gericht gewählt.':'Heute isst niemand mit.'):x.fail==='opts'?`Für ${E(x.why[0])} gibt es hier nichts Passendes.`:`Wegen „${E(ING[x.fail].n)}“ nicht geeignet für ${list(x.why.map(E))}.`;

/* ---------- Ansichten ---------- */
const NAV={woche:['Woche','M4 6h16v14H4zM4 10h16M8 3v4M16 3v4'],familie:['Familie','M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 6.500M18 14a6.500 6.500 0 0 1 3.500 6'],kochbuch:['Kochbuch','M12 6c-2-1.500-5-2-8-2v14c3 0 6 .5 8 2 2-1.500 5-2 8-2V4c-3 0-6 .5-8 2zM12 6v14'],einkauf:['Einkauf','M3 4h3l2.500 11h10l2-8H7M10 20h.1M17 20h.1'],laeden:['Läden','M4 10v10h16V10M3 10l2-6h14l2 6zM10 20v-6h4v6']};
const top=(h,b)=>`<div class="in top">${h}${b||''}</div>`;
const weekNav=()=>{const a=monday(ui.off),b=monday(ui.off);b.setDate(b.getDate()+6);const f=d=>d.toLocaleDateString('de-DE',{day:'numeric',month:'short'});
  return`<div class="row"><button class="ic" data-a="wk" data-v="-1" aria-label="Woche zurück">‹</button><b>${f(a)} bis ${f(b)}</b><button class="ic" data-a="wk" data-v="1" aria-label="Woche vor">›</button></div>`};
const ZEIT=[[0,'Egal'],[10,'Bis 10 Min.'],[15,'Bis 15 Min.'],[20,'Bis 20 Min.'],[30,'Bis 30 Min.'],[45,'Bis 45 Min.'],[60,'Bis 60 Min.']];
const zeitOpt=v=>(ZEIT.some(z=>z[0]===v)?ZEIT:[...ZEIT,[v,`Bis ${v} Min.`]].sort((a,b)=>a[0]-b[0])).map(([a,b])=>`<option value="${a}" ${a===v?'selected':''}>${b}</option>`).join('');
const TONE={reis:'#ffcf7a',nudeln:'#ffb05c',kartoffel:'#f5c451',suesskartoffel:'#ff9a5c',brot:'#eeb06a',couscous:'#f3bd62',bulgur:'#eab55f',quinoa:'#dcc06a',gerste:'#d9bd7a',polenta:'#ffd24d',salat:'#a9d468',suppe:'#ff9466',muesli:'#f29bb0'};
const I={leute:'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.500 20a6.500 6.500 0 0 1 13 0M16 4.500a3.500 3.500 0 0 1 0 6.500M18 14a6.500 6.500 0 0 1 3.500 6',swap:'M4 8h13l-3.500-3.500M20 16H7l3.500 3.500',lock:'M7 11V8a5 5 0 0 1 10 0v3M5 11h14v9H5z',tune:'M4 7h9M17 7h3M4 17h3M11 17h9M15 4.500v5M9 14.500v5',next:'M9 5l7 7-7 7',check:'M5 12.500l4.500 4.500L19 7.500',box:'M4 9h16v10H4zM4 9l2-4h12l2 4M10 13h4',plus:'M12 5v14M5 12h14',clock:'M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z'};
const ico=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${I[n]}"/></svg>`;
const duo=x=>`<span class="duo">${x.groups.slice(0,3).map(g=>plate(x,g.o,colorOf(g.ps[0].id))).join('')}</span>`;
const mal=n=>n===1?'1 Mal':n+' Mal';
const budBox=(set,c,no)=>{const b=set.budget,over=b&&c>b;return`<button class="bud ${over?'over':''}" data-a="prefs" data-v="budget" aria-label="Einkauf ${money(c)}, ${b?'Budget '+money(b):'kein Budget'}. Ändern"><span class="row sp"><span class="mut">Einkauf</span><span class="mut">${b?`Budget ${money(b)}`:'Budget festlegen'}</span></span><span class="row sp"><b class="tot">${money(c)}</b>${b?`<span class="rest">${over?money(c-b)+' zu viel':'noch '+money(b-c)}</span>`:''}</span>${b?`<span class="bar"><i style="width:${Math.min(100,c/b*100)}%"></i></span>`:''}${no?`<span class="mut sm">${no} ${no===1?'Zutat':'Zutaten'} noch ohne Preis, darum wird es etwas mehr.</span>`:''}</button>`};
const wName=()=>ui.off===0?'Diese Woche':ui.off===1?'Nächste Woche':ui.off===-1?'Letzte Woche':'Wochenplan';
const V={
woche(){const ps=people(),set=conf(),pl=plan();
  if(!allP().length||!set.stores.length||(!pl&&Object.keys(S.plans).length===0)){const demo={r:REC[0],base:REC[0].base};
    return[top(`<div class="hero"><div class="stack"><h1>Einmal kochen, alle werden satt</h1><p>Ein Topf Reis, dazu Poulet für die einen und Tofu für die anderen. Aus euren Profilen entsteht das Menü für die ganze Woche.</p></div><svg viewBox="0 0 210 170" aria-hidden="true"><g transform="translate(0 5)">${plate(demo,'huhn',COL[0])
      .replace('<svg ','<svg width="112" height="112" ')}</g><g transform="translate(100 50)">${plate(demo,'tofu',COL[1]).replace('<svg ','<svg width="112" height="112" ')}</g></svg></div>`),
    `<section class="stack"><h2>So geht es los</h2>
    <button class="pick" data-a="go" data-v="familie"><span><b>Wer isst mit?</b><br><span class="mut">${allP().length?names(allP()):'Für jede Person ein Profil anlegen'}</span></span><span>${ps.length?'Erledigt':'Anlegen'}</span></button>
    <button class="pick" data-a="go" data-v="laeden"><span><b>Wo kauft ihr ein?</b><br><span class="mut">${set.stores.length?list(stores(set).map(s=>E(s.n))):'Ein oder mehrere Geschäfte wählen'}</span></span><span>${set.stores.length?'Erledigt':'Auswählen'}</span></button>
    <button class="pick" data-a="wer" ${allP().length?'':'disabled'}><span><b>Wie sieht eure Woche aus?</b><br><span class="mut">Wer bei welcher Mahlzeit da ist</span></span><span>Einrichten</span></button><button class="pick" data-a="prefs"><span><b>Was kocht ihr gern?</b><br><span class="mut">Einfach oder ausgefallen, Budget und Kochzeit</span></span><span>Einstellen</span></button><button class="go" data-a="gen" ${ps.length&&set.stores.length?'':'disabled'}>Woche planen</button></section>`]}
  const dv=derive(pl,ps,set),ok=Object.values(dv).filter(x=>x.groups),items=pl?shop(need(dv),set):[],T=totals(items),c=T.c,now=iso(new Date());
  const head=top(`<div class="row sp"><h1>${wName()}</h1>${weekNav()}</div>
   ${pl?budBox(set,c,T.no):'<p class="mut">Für diese Woche gibt es noch keinen Plan.</p>'}
   <div class="row"><button class="go" data-a="gen">${pl?'Neu mischen':'Woche planen'}</button>${pl?'<button data-a="reset">Zurücksetzen</button>':''}</div>`);
  if(!pl)return[head,prefBtn(ps,set)+'<p class="mut" style="margin-top:16px">Tippe auf „Woche planen“. Danach kannst du jeden Tag einzeln tauschen.</p>'+(S.app['w'+wk()]?'<button data-a="reset">Woche zurücksetzen</button>':'')];
  return[head,`${prefBtn(ps,set)}<ul class="days">${slotKeys(people()).map(k=>{const x=dv[k],d=+k[0],dt=monday(ui.off);dt.setDate(dt.getDate()+d);const lock=pl.slots[k]?.lock,heut=iso(dt)===now,m=timeFor(set,k),lang=x.groups&&m&&x.r.t>m,min=x.groups?`${x.r.t} Min.${lang?', länger als gewünscht':''}`:'';
    const tausch=`<button class="ic" data-a="swap" data-v="${k}" aria-label="${DAY[d]}: Gericht tauschen">${ico('swap')}</button>`,dish=`<button class="dish" data-a="open" data-v="${k}">${x.r?E(x.r.n):'Frei'}</button>`;
    if(heut&&x.groups)return`<li class="day now" style="--t:${TONE[x.r.carb]||'#ffcf7a'}"><p class="when"><b>Heute</b>, ${MEAL[k[1]]}</p>${dish}${plates(x)}<p>${how(x)}</p>${k[1]==='a'?`<button class="take" data-a="open" data-v="${k}" data-s="mitn">${ico('box')}<span>${mitT(x)?`Morgen dabei: ${mitT(x)}`:'Für morgen mitnehmen'}</span></button>`:''}${dazuT(pl.slots[k])?`<p>Dazu: ${dazuT(pl.slots[k])}</p>`:''}<button class="nb1" data-a="open" data-v="${k}" data-s="note">${noteT(x.r.id)||'Bewerten'}</button><div class="row sp"><span class="time">${ico('clock')}${min}${lock?`, ${'bleibt'}`:''}</span>${tausch}</div></li>`;
    return`<li class="day ${iso(dt)<now?'past':''}"><span class="dt" aria-hidden="true"><span>${DAY[d].slice(0,2)}</span><b>${dt.getDate()}</b></span><div><p class="mut sm when">${MEAL[k[1]]}${min?', '+min:''}${lock?`, bleibt ${ico('lock')}`:''}</p>${dish}<p class="mut">${x.groups?how(x):why(x)}</p>${dazuT(pl.slots[k])?`<p class="mut">Dazu: ${dazuT(pl.slots[k])}</p>`:''}${x.groups&&iso(dt)<now?`<button class="nb1" data-a="open" data-v="${k}" data-s="note">${noteT(x.r.id)||'Bewerten'}</button>`:''}${x.groups&&mitT(x)?`<p class="mitn">${ico('box')} Für ${DAY[(d+1)%7]}: ${mitT(x)}</p>`:''}</div>${x.groups?duo(x):'<span></span>'}${tausch}</li>`}).join('')}</ul><p class="mut sm" style="margin-top:14px">Tippe auf ein Gericht für das Rezept. Dort kannst du es auch behalten oder ein anderes aussuchen.</p>${restBtn(dv,items)}<div class="row"><button data-a="copyplan">Plan kopieren</button></div>`]},
familie(){const ps=allP();return[top(`<h1>Wer isst mit?</h1><p class="mut">Jede Person macht ihr eigenes Profil. Änderungen wirken sofort im Wochenplan.</p>`),
  `<div class="ppl">${ps.map(p=>`<button class="per" data-a="person" data-v="${E(p.id)}" style="--t:${colorOf(p.id)}"><span class="av">${E([...(p.name||'?')][0].toUpperCase())}</span><b>${E(p.name)}</b><span>${DIETS[p.diet]?.[0]||''}</span>${(p.ziel||[]).length?`<span class="mut">${list(p.ziel.map(z=>ZIELE[z]?.[0]).filter(Boolean))}</span>`:''}${(p.likes||[]).length?`<span class="mut">Mag ${list(p.likes.map(l=>LIKES[l]).filter(Boolean))}</span>`:''}${[...(p.avoid||[]),...(p.no||[])].length?`<span class="mut">Ohne ${list([...(p.avoid||[]).map(a=>AVOID[a]),...(p.no||[]).map(i=>ING[i]?.n)].filter(Boolean))}</span>`:''}</button>`).join('')}<button class="per neu" data-a="person"><span class="av">${ico('plus')}</span><b>Person hinzufügen</b><span class="mut">Name, Ernährung, Vorlieben</span></button></div>`]},
kochbuch(){return[top('<h1>Kochbuch</h1><p class="mut">446 Rezepte aus aller Welt, auf Deutsch. Jedes lässt sich für einen Tag einplanen.</p>'),
  typeof KOCHBUCH==='undefined'?`<p class="note">${ui.kerr?'Das Kochbuch konnte nicht geladen werden. Prüfe das Internet und öffne die Seite neu.':'Das Kochbuch wird geladen …'}</p>`:`<input id="kq" class="find" value="${E(ui.kb)}" placeholder="Suchen, z. B. Poulet, Linsen, Schokolade" aria-label="Kochbuch durchsuchen"><div class="chips roll" role="group" aria-label="Art des Rezepts">${['',...['Lieblinge','Nicht mehr'].filter(c=>kbNote(c).size),...KCAT].map(c=>`<button data-a="kcat" data-v="${c}" aria-pressed="${ui.kc===c}">${c||'Alle'}</button>`).join('')}</div><div id="kh">${kbHits()}</div>
  <p class="note" style="margin-top:28px">Der Wochenplan nutzt nur Gerichte aus diesem Kochbuch. ${KB_REC.length+KB_FRUEH.length} haben wir dafür mit genauen Mengen und passenden Einlagen für jede Person vorbereitet. Bei allen anderen sind Allergene und Nährwerte nicht geprüft. Rezepte und Fotos: <a href="https://publicdomainrecipes.com" target="_blank" rel="noopener">Public Domain Recipes</a>, gemeinfrei. Übersetzt und auf Schweizer Masse umgerechnet.</p>`]},
einkauf(){const set=conf(),dv=derive(plan(),people(),set),m=need(dv),items=shop(m,set),w=wk(),ss=stores(set);
  const chk=id=>!!S.checks[w+'_'+id],ex=Object.entries(S.extras).sort((a,b)=>a[1].at-b[1].at),done=items.filter(i=>chk(i.id)).length+ex.filter(e=>e[1].done).length,all=items.length+ex.length,T=totals(items);
  const by=[...ss.map(s=>[s,items.filter(i=>i.s?.id===s.id)]),[null,items.filter(i=>!i.s)]].filter(b=>b[1].length);
  const have=set.have.filter(i=>ING[i]);
  return[top(`<div class="row sp"><h1>Einkauf</h1>${weekNav()}</div><div class="sum"><p>${ss.length>1?`Zusammen in ${by.filter(b=>b[0]).length} ${by.filter(b=>b[0]).length===1?'Laden':'Läden'}`:'Zusammen'}</p><p class="tot">${money(T.c)}</p><div class="bar" role="img" aria-label="${done} von ${all} erledigt"><i style="width:${all?done/all*100:0}%"></i></div><div class="row sp"><p>${done} von ${all} im Wagen${T.no?`<br>${T.no} ${T.no===1?'Zutat':'Zutaten'} noch ohne Preis`:''}</p><button data-a="copylist">Liste kopieren</button></div></div>`),
  `${items.length?`<div class="shops">${by.map(([s,l])=>`<section style="margin:0"><h2><span>${s?E(s.n):'Einkaufsliste'}</span><span>${money(l.reduce((a,i)=>a+i.c,0))}</span></h2>${Object.keys(AISLES).map(a=>{const q=l.filter(i=>ING[i.id].a===a);return q.length?`<h3>${AISLES[a]}</h3>`+q.map(i=>{const g=ING[i.id];return`<div class="it ${chk(i.id)?'done':''}"><label><input type="checkbox" id="c-${i.id}" data-c="check" data-v="${i.id}" ${chk(i.id)?'checked':''}><span><b>${E(g.n)}</b><br><span class="mut sm">${amt(i.id,i.a)}${g.u==='Stück'?`, ${i.n} ${g.pn}`:`, ${i.n} × ${g.pn}`}${i.maybe?'<br>Dort eventuell nicht im Sortiment':''}</span></span></label><button class="txt pr" data-a="price" data-v="${i.id}" aria-label="${E(g.n)}: Preis und Geschäft"><span>${i.price?money(i.c).slice(4):'Preis fehlt'}</span>${ico('next')}</button></div>`}).join(''):''}).join('')}</section>`).join('')}</div>`:'<p>Noch leer. Sobald es einen Wochenplan gibt, stehen hier alle Zutaten, sortiert nach Geschäft.</p>'}
  <section><h2>Ausserdem</h2><form class="row" data-f="extra" style="flex-wrap:nowrap"><input id="ex" value="${E(ui.ex)}" placeholder="Zum Beispiel Milch fürs Frühstück" aria-label="Eigener Eintrag" maxlength="80"><button class="go">Dazu</button></form><div id="sugg">${sugg(ui.ex)}</div>${ex.map(([id,e])=>`<div class="it ${e.done?'done':''}"><label><input type="checkbox" id="x-${E(id)}" data-c="exchk" data-v="${E(id)}" ${e.done?'checked':''}><span>${E(e.t)}${e.p?`<br><span class="mut sm">${money(e.p)} bei Aldi Suisse${e.d?', Stand '+E(e.d.split('-').reverse().join('.')):''}</span>`:''}</span></label><button class="txt" data-a="exdel" data-v="${E(id)}">Löschen</button></div>`).join('')}</section>
  ${have.length?`<section><h2>Haben wir schon</h2><p class="mut sm">Antippen, wenn es wieder auf die Liste soll.</p><div class="chips" style="margin-top:10px">${have.map(i=>`<button data-a="unhave" data-v="${i}">${E(ING[i].n)}</button>`).join('')}</div></section>`:''}
  <p class="note" style="margin-top:28px">Öl, Essig, Salz und Gewürze setzt die Liste voraus. Preise in CHF. Tippe auf einen Preis für Quelle, Datum und ein anderes Geschäft. Gerechnet wird mit ganzen Packungen.${T.un?` Bei ${T.un} Preisen ist das Datum unbekannt.`:''}</p>`]},
laeden(){const set=conf(),ss=stores(set),sel=(id,v,o)=>`<select id="${id}" data-c="set" data-v="${id}">${o.map(([a,b])=>`<option value="${E(a)}" ${String(v)===String(a)?'selected':''}>${E(b)}</option>`).join('')}</select>`;
  return[top(`<h1>Wo kauft ihr ein?</h1><p>${ss.length?`${ss.length===1?'Ein Geschäft':ss.length+' Geschäfte'} ausgewählt: ${list(ss.map(s=>E(s.n)))}`:'Tippe alle Geschäfte an, in die ihr geht.'}</p>`),
  `<section class="stack"><div class="shp">${[...STORES,...set.custom].map((s,n)=>{const c=Object.keys(ING).filter(i=>priceOf(i,s,set)).length,on=set.stores.includes(s.id);return`<button data-a="store" data-v="${E(s.id)}" aria-pressed="${on}"><span class="av" style="--t:${COL[n%COL.length]}">${on?ico('check'):E([...s.n][0].toUpperCase())}</span><b>${E(s.n)}</b><span class="mut">${c?`${c} von ${Object.keys(ING).length} Preisen`:'Noch ohne Preise'}</span></button>`}).join('')}</div>
   <form class="row" data-f="store"><input id="cn" style="flex:1 1 180px" value="${E(ui.custom)}" placeholder="Anderes Geschäft" aria-label="Name des Geschäfts" maxlength="40"><select id="ct" style="flex:0 1 150px;width:auto" aria-label="Art des Geschäfts">${Object.entries(TYPES).map(([k,t])=>`<option value="${k}" ${k===ui.ctype?'selected':''}>${t[0]}</option>`).join('')}</select><button>Hinzufügen</button></form></section>
  ${ss.length>1?`<section><h2>Was kauft ihr wo?</h2><p class="mut">Zum Beispiel Fleisch immer im Supermarkt, den Rest beim Discounter.</p><div class="set" style="margin-top:14px">${Object.entries(AISLES).map(([a,n])=>`<label class="f">${n}<select id="ai-${a}" data-c="aisle" data-v="${a}"><option value="">Automatisch</option>${ss.map(s=>`<option value="${E(s.id)}" ${set.aisle[a]===s.id?'selected':''}>${E(s.n)}</option>`).join('')}</select></label>`).join('')}</div></section>`:''}
  <p class="note" style="margin-top:24px">Aldi, Lidl und Denner: Preise direkt von den Seiten der Läden gelesen, mit Datum. Coop, Migros und Volg sperren das oder sind gerade offline, dort stammen die Preise aus Suchergebnissen und haben kein Datum. Aktionen sind nicht eingerechnet. Einen Preis findest du mit Quelle, wenn du ihn in der Einkaufsliste antippst.</p>
  ${ss.length?`<section class="stack"><h2>Preise vom Kassenbon</h2><p class="mut">Lies eure eigenen Einkäufe ein, dann rechnet die App mit den Preisen, die ihr wirklich bezahlt habt.</p><button data-a="bon">Kassenbon einlesen</button></section>`:''}
  <section><h2>So plant die App</h2><div class="set">
   <label class="f">Einkauf aufteilen ${sel('mode',set.mode,[['billig','Möglichst günstig'],['wenig','Möglichst wenige Läden']])}</label>
   <label class="f">Varianten pro Gericht ${sel('maxVar',set.maxVar,[[2,'Höchstens 2, wenn möglich'],[3,'Höchstens 3, wenn möglich'],[9,'Egal']])}</label></div>
   <p class="mut sm" style="margin-top:12px">Das gilt ab dem nächsten Mischen. Budget und Kochzeit stellt ihr bei der Woche ein.</p></section>
  ${db?.key?`<section class="stack"><h2>Familie einladen</h2><p>Schicke diesen Link zum Beispiel per WhatsApp. Wer ihn öffnet, ist sofort dabei, ohne Konto. Wer den Link hat, kann alles sehen und ändern.</p><button class="go" data-a="copylink">Familienlink teilen</button><p class="mut sm">Auf dem iPhone den Link in Safari öffnen, dann „Teilen“ und „Zum Home-Bildschirm“.</p><p class="mut sm">${net==='offline'?'Gerade kein Internet. Änderungen werden später übertragen.':'Mit der Familie verbunden.'}</p></section>`:!window.claude&&CLOUD.url?`<section class="stack"><h2>Mit der Familie verbinden</h2><div class="row" style="flex-wrap:nowrap"><input id="fl" placeholder="Familienlink einfügen" aria-label="Familienlink" autocomplete="off"><button data-a="usekey">Verbinden</button></div></section>`:`<section class="stack"><h2>Ohne Claude-Konto nutzen</h2><p>Kopiere den Familiencode und schicke ihn zum Beispiel per WhatsApp. Auf dem anderen Handy hier einfügen, dann ist alles übernommen. Das ist eine Kopie: Spätere Änderungen brauchen einen neuen Code.</p><button data-a="copycode">Familiencode kopieren</button><div class="row" style="flex-wrap:nowrap"><input id="code" placeholder="Code einfügen" aria-label="Familiencode" autocomplete="off"><button data-a="loadcode">Übernehmen</button></div></section>`}
  ${db?'':'<p class="note" style="margin-top:28px">Hier wird nur auf diesem Gerät gespeichert.</p>'}`]}
};
let lastView;
const loadKb=()=>{if(typeof KOCHBUCH!=='undefined'||ui.kl)return;ui.kl=true;const e=document.createElement('script');e.src='kochbuch.js';e.onload=()=>{if(ui.view==='kochbuch')render();if(ui.dlg?.t==='kb')drawDlg()};e.onerror=()=>{ui.kl=false;ui.kerr=true;if(ui.view==='kochbuch')render();if(ui.dlg?.t==='kb')drawDlg()};document.head.append(e)};
const KCAT=['Schnell','Poulet','Rind','Schwein','Fisch','Pasta','Reis','Suppe','Eintopf','Salat','Gemüse','Kartoffeln','Frühstück','Dessert','Backen','Brot','Snack','Sauce','Getränk','Schweizerisch','Italienisch','Mexikanisch','Indisch','Asiatisch','Französisch'];
const KT={Dessert:'#f29bb0',Süss:'#f29bb0',Backen:'#eeb06a',Brot:'#eeb06a',Getränk:'#8dc4f5',Suppe:'#ff9466',Eintopf:'#ff9466',Salat:'#a9d468',Gemüse:'#a9d468',Fisch:'#8ed1c0',Pasta:'#ffcf7a',Reis:'#ffcf7a',Curry:'#ffc53d',Sauce:'#ff9d7a',Frühstück:'#ffd98a',Poulet:'#ffbf80',Rind:'#e88f7a',Schwein:'#f5a893'};
const kTone=k=>KT[k[3].find(t=>KT[t])]||'#d9c6a5';
const pic=k=>typeof KB_BILD!=='undefined'&&KB_BILD.has(k[0])?`<img src="bilder/${k[0]}.webp" alt="" loading="lazy" width="480" height="360">`:`<svg viewBox="0 0 120 90" aria-hidden="true" preserveAspectRatio="xMidYMid slice"><rect width="120" height="90" fill="${kTone(k)}"/><ellipse cx="64" cy="52" rx="33" ry="32" fill="#0000001c"/><circle cx="60" cy="46" r="32" fill="#fff"/><circle cx="60" cy="46" r="23" fill="${kTone(k)}" opacity=".55"/><path d="M43 38a19 19 0 0 1 17-11" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M17 24v13q0 5 4 5v25M25 24v13q0 5-4 5M21 24v12M101 67V24q-8 5-8 19 0 5 8 5" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const kbFind=()=>{const w=ui.kb.trim().toLowerCase().split(/\s+/).filter(Boolean),b=k=>typeof KB_BILD!=='undefined'&&KB_BILD.has(k[0])?0:1;const nz=['Lieblinge','Nicht mehr'].includes(ui.kc)&&kbNote(ui.kc);return KOCHBUCH.filter(k=>!ui.kc||(nz?nz.has(k[0]):k[3].includes(ui.kc))).map(k=>{const h=(k[1]+' '+k[2]+' '+k[3].join(' ')).toLowerCase(),z=k[5].join(' ').toLowerCase();let v=0;for(const x of w){if(h.includes(x))v+=2;else if(x.length>1&&z.includes(x))v++;else return null}return[v,k]}).filter(Boolean).sort((a,c)=>c[0]-a[0]||b(a[1])-b(c[1])||a[1][1].localeCompare(c[1][1],'de')).map(x=>x[1])};
const kbNote=c=>{const z=c==='Lieblinge'?2:-1;return new Set(Object.entries(noten()).filter(([,v])=>Object.values(v).includes(z)).map(([r])=>KB_ID[r]))};
const kbHits=()=>{const h=kbFind();return(h.length?`<p class="mut sm">${h.length} ${h.length===1?'Rezept':'Rezepte'}</p>`:'<p>Dazu gibt es im Kochbuch nichts.</p>')+`<div class="kg">${h.slice(0,ui.kn).map(k=>`<button class="kc" data-a="kb" data-v="${k[0]}">${pic(k)}<b>${E(k[1])}</b>${k[3].length?`<span class="mut">${k[3].slice(0,2).map(E).join(', ')}</span>`:''}</button>`).join('')}</div>`+(h.length>ui.kn?'<p style="margin-top:18px;text-align:center"><button data-a="kbmore">Mehr anzeigen</button></p>':'')};
function render(){
  if(ui.view==='kochbuch')loadKb();
  $('nav').innerHTML=Object.entries(NAV).map(([k,[n,p]])=>`<a href="#${k}" ${k===ui.view?'aria-current="page"':''}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${p}"/></svg>${n}</a>`).join('');
  if(!ready){if(loadErr)$('head').innerHTML=top(`<h1>Familientopf</h1><p>${net==='ungueltig'?'Dieser Familienlink ist nicht gültig. Lass dir den Link noch einmal schicken.':'Der gemeinsame Plan lädt gerade nicht. Prüfe das Internet und öffne die Seite neu.'}</p><p><button data-a="solo">Ohne Konto auf diesem Gerät nutzen</button></p>`);return}
  const a=document.activeElement,id=a?.id,inMain=$('main').contains(a),val=inMain&&a.matches('input:not([type=checkbox])')?a.value:null,pos=val!==null&&a.type!=='number'?a.selectionStart:null;
  const[h,m]=V[ui.view]();$('head').innerHTML=h;$('main').innerHTML=m;
  if(inMain&&id&&$(id)){const e=$(id);if(val!==null)e.value=val;e.focus({preventScroll:true});if(pos!==null)e.setSelectionRange(pos,pos)}
  if(lastView!==ui.view){lastView=ui.view;scrollTo(0,0)}
  if(ui.dlg&&$('dlg').open&&ui.dlg.t!=='person'&&(!['person','price','bon','kb'].includes(ui.dlg.t)||$('dlg').open&&ui.dlg?.t==='price'&&!$('dlg').contains(document.activeElement?.closest?.('input'))))drawDlg();
}

/* ---------- Dialoge: Profil, Gericht, Auswahl ---------- */
const chips=(g,o,on)=>`<div class="chips" role="group">${Object.entries(o).map(([k,n])=>`<button type="button" data-a="tog" data-g="${g}" data-v="${k}" aria-pressed="${on.includes(k)}">${E(Array.isArray(n)?n[0]:n)}</button>`).join('')}</div>`;
const rough=x=>[...new Set([...x.base.map(b=>b[0]),...x.groups.map(g=>g.o),...x.extras.map(e=>e.id)])].filter(i=>!NW[i][4]);
const teller=(x,p)=>{const g=x.groups.find(g=>g.ps.includes(p)),s=x.base.find(b=>STARCH.has(b[0])),t=[amt(g.o,PRO[g.o][0]*optF(p)*size(p))+' '+E(ING[g.o].n)];if(s&&baseF(p,s[0])<1)t.push(`nur etwa ${Math.round(baseF(p,s[0])*100)} % der üblichen Menge ${E(ING[s[0]].n)}`);if(x.base.some(b=>baseF(p,b[0])>1))t.push('mehr Gemüse');return list(t)};
const zTags=x=>Object.keys(ZIELE).filter(z=>x.ps.every(p=>hits1(x,p,z))).map(z=>ZIELE[z][0]);
const sorted=k=>{const N=noten();const m=timeFor(conf(),k),late=x=>m&&x.r.t>m?1:0;return choices(k,plan(),people(),conf()).sort((a,b)=>(noteFor(a,N)<0)-(noteFor(b,N)<0)||late(a)-late(b)||noteFor(b,N)-noteFor(a,N)||b.hit-a.hit||b.score-a.score)};
const D={
wer(){const ps=allP(),s=ps.find(p=>p.id===ui.wp),kx=ui.wk&&!s?ui.wk:null,alt=S.app['w'+iso(monday(ui.off-1))],kopf=(a,v,t,l)=>s?`<button data-a="${a}" data-v="${v}" aria-label="${E(s.name)}: ${l} ein oder aus">${t}</button>`:`<span>${t}</span>`,mon=monday(ui.off);
  return`<div class="dh"><div><h2>Wer isst wann?</h2><p>${wName()}</p></div><button class="ic" data-a="close" aria-label="Schliessen">×</button></div><div class="db">
  <div class="chips wp" role="group" aria-label="Ansicht"><button data-a="wp" data-v="" aria-pressed="${!s}">Alle</button>${ps.map(p=>`<button data-a="wp" data-v="${E(p.id)}" aria-pressed="${p===s}">${ini(p)}${E(p.name)}</button>`).join('')}</div>
  <p class="mut sm">${s?`Tippe jede Mahlzeit an, bei der ${E(s.name)} da ist. Ein Tipp auf den Tag oder die Mahlzeit ändert alle auf einmal.`:'Tippe eine Mahlzeit an und wähle, wer da ist. Oder wähle oben eine Person und trage ihre ganze Woche ein.'}</p>
  <div class="plan"><div class="pz pk"><span></span>${Object.entries(MEAL).map(([m,t])=>kopf('spalte',m,t,t)).join('')}</div>${DAY.map((d,i)=>{const dt=new Date(mon);dt.setDate(dt.getDate()+i);
    return`<div class="pz ${iso(dt)===iso(new Date())?'heute':''}">${kopf('zeile',i,`<b>${d.slice(0,2)}</b><small>${dt.getDate()}.</small>`,d)}${['f','m','a'].map(m=>{const k=i+m,da=daAm(k),g=gastAt(k),w=`${d} ${MEAL[m]}`;
      if(s){const on=da.includes(s.id);return`<button class="ze ${on?'an':''}" style="--t:${colorOf(s.id)}" data-a="tmit" data-v="${k+E(s.id)}" aria-pressed="${on}" aria-label="${w}">${on?ico('check'):''}</button>`}
      return`<button class="ze ${kx===k?'auf':''}" data-a="wk1" data-v="${k}" aria-expanded="${kx===k}" aria-label="${w}: ${da.length?names(ps.filter(p=>da.includes(p.id))):'niemand'}${g?`, ${g} ${g===1?'Gast':'Gäste'}`:''}">${da.length||g?`<span class="mini">${ps.filter(p=>da.includes(p.id)).map(p=>ini(p,'k')).join('')}${g?`<span class="av k gs">+${g}</span>`:''}</span>`:'<span class="mut">–</span>'}</button>`}).join('')}</div>${kx&&+kx[0]===i?`<div class="edk"><h3>${d}, ${MEAL[kx[1]]}</h3>${werChips(kx)}${kx[1]==='m'&&ps.some(p=>nimmtMit(p.id,i))?`<p class="mut sm">${names(ps.filter(p=>nimmtMit(p.id,i)))} nimmt vom Vorabend mit und ist darum nicht eingeplant.</p>`:''}</div>`:''}`}).join('')}</div>
  <div class="chips">${s?`<button data-a="ganz" data-v="1">Immer da</button><button data-a="ganz" data-v="0">Ganze Woche weg</button>${anders(s.id)?'<button data-a="ueblich">Wie üblich</button>':''}`:alt?.an||alt?.gt||alt?.cook?'<button data-a="wievor">Wie in der Vorwoche</button>':''}</div>
  <p class="mut sm">Gilt nur für diese Woche. Was normalerweise gilt, steht im Profil unter „Familie“. Wo niemand da ist, wird nicht gekocht.</p></div><div class="df"><span></span><button class="go" data-a="${plan()?'close':'gen'}">${plan()?'Fertig':'Woche planen'}</button></div>`},
prefs(){const set=conf(),z=(m,t)=>`<label class="zl"><span>${t}</span><select id="z-${m}" data-c="zeit" data-v="${m}">${zeitOpt(timeFor(set,'x'+m))}</select></label>`;return`<div class="dh"><div><h2>Gerichte und Budget</h2><p>Gilt für jede Woche</p></div><button class="ic" data-a="close" aria-label="Schliessen">×</button></div><div class="db">
  <div class="grp0"><label class="zl"><span>Gerichte</span><select id="stil" data-c="stil">${Object.entries(STIL).map(([v,t])=>`<option value="${v}" ${set.stil===v?'selected':''}>${t}</option>`).join('')}</select></label><label class="zl" id="p-budget"><span>Budget pro Woche</span><span class="chf">CHF <input id="budget" data-c="set" data-v="budget" type="number" inputmode="numeric" min="0" step="5" value="${set.budget||''}" placeholder="keins"></span></label></div>
  <div><h3>Zeit zum Kochen</h3><div class="grp0">${z('f','Frühstück')}${z('m','Mittag')}${z('a','Abend')}</div></div>
  <div><h3>Worauf achtet ihr?</h3><div class="chips" style="margin-top:10px" role="group" aria-label="Nährwerte">${Object.entries(ZIELE).map(([k,n])=>`<button data-a="ziel" data-v="${k}" aria-pressed="${set.ziel.includes(k)}">${n[0]}</button>`).join('')}</div>${set.ziel.length?`<p class="mut sm" style="margin-top:8px">${set.ziel.map(k=>`${ZIELE[k][0]}: ${ZIELE[k][1]}.`).join(' ')} Gilt für alle.</p>`:''}</div>
  <p class="mut sm">Damit die Änderungen im Plan ankommen, tippe auf „Neu mischen“.</p></div><div class="df"><button data-a="close">Fertig</button><button class="go" data-a="gen">${plan()?'Neu mischen':'Woche planen'}</button></div>`},
reset(){return`<div class="dh"><div><h2>Woche zurücksetzen?</h2><p>${wName()}</p></div><button class="ic" data-a="close" aria-label="Schliessen">×</button></div><div class="db"><p>Der Menüplan, die Auswahl, wer da ist, und die Häkchen auf der Einkaufsliste werden für diese Woche geleert.</p><p class="mut">Eure Profile, Läden, Preise und Einstellungen bleiben. Andere Wochen auch.</p></div><div class="df"><button data-a="close">Abbrechen</button><button class="go" data-a="resetja">Zurücksetzen</button></div>`},
reste(){const set=conf(),dv=derive(plan(),people(),set),R=reste(dv,shop(need(dv),set)),u=R.filter(x=>x.left),g=R.filter(x=>x.uses.length>1),W=wegL();return`<div class="dh"><div><h2>Reste aufbrauchen</h2><p>${wName()}</p></div><button class="ic" data-a="close" aria-label="Schliessen">×</button></div><div class="db">
  <div><h3>Muss bald weg</h3><p class="mut sm">Trage ein, was ihr zuhause habt und welches Datum auf der Packung steht. Der Plan braucht es vorher auf, und es kommt nicht auf die Einkaufsliste.</p><div class="row" style="align-items:end;margin-top:10px"><label class="f sm">Zutat<select id="wz"><option value="">Wählen</option>${Object.values(ING).filter(i=>!W.some(w=>w[0]===i.id)).sort((a,b)=>a.n.localeCompare(b.n,'de')).map(i=>`<option value="${i.id}">${E(i.n)}</option>`).join('')}</select></label><label class="f sm">Haltbar bis<input id="wd" type="date" min="${iso(new Date())}"></label><button class="go" data-a="wegdazu">Eintragen</button></div>
  ${W.map(([i,d])=>{const n=tagNr(d),k=n>=0&&wegAm(dv,i,Math.min(6,n));return`<div class="row sp" style="margin-top:10px"><span><b>${E(ING[i].n)}</b>, bis ${d.split('-').reverse().map(Number).slice(0,2).join('.')}.<br><span class="mut sm">${d<iso(new Date())?'Datum ist vorbei, bitte prüfen':k?`Eingeplant am ${DAY[+k[0]]}`:'Noch nicht eingeplant, „Neu mischen“ antippen'}</span></span><button data-a="wegweg" data-v="${i}" aria-label="${E(ING[i].n)} entfernen">Aufgebraucht</button></div>`}).join('')}</div>
  ${g.length?`<div><h3>Wird in mehreren Gerichten gebraucht</h3>${g.map(x=>`<p style="margin-top:8px"><b>${E(ING[x.id].n)}</b><br><span class="mut sm">Offen ab ${DAY[x.d]}, dann ${list([...new Set(x.uses.slice(1).map(z=>DAY[+z[0][0]]))])}</span></p>`).join('')}</div>`:''}
  ${u.length?`<div><h3>Bleibt übrig</h3>${u.map(x=>`<div class="row sp" style="margin-top:10px;flex-wrap:nowrap"><span><b>${amt(x.id,x.left)} ${E(ING[x.id].n)}</b><br><span class="mut sm">Offen etwa bis ${DT(x.bis)}${FROST.has(x.id)?', besser gleich am ersten Tag einfrieren':''}</span></span><button data-a="restsuch" data-v="${x.id}_${x.d}_${x.bis}">Gericht suchen</button></div>`).join('')}</div>`:'<p class="note">Alle frischen Packungen werden diese Woche aufgebraucht.</p>'}
  <div class="chips"><button data-a="restean" aria-pressed="${set.reste!==false}">Beim Planen Reste vermeiden</button></div>
  <p class="mut sm">Die Tage nach dem Öffnen sind vorsichtige Richtwerte für den Kühlschrank. Steht auf der Packung etwas anderes, gilt die Packung. „Zu verbrauchen bis“ bei Fleisch und Fisch nie überschreiten.</p></div><div class="df"><button data-a="close">Schliessen</button><button class="go" data-a="gen">Neu mischen</button></div>`},
person(q){const p=q.p;return`<div class="dh"><h2>${q.id?'Profil bearbeiten':'Neue Person'}</h2><button class="ic" data-a="close" aria-label="Schliessen">×</button></div><div class="db">
  <label class="f">Name<input id="pn" value="${E(p.name)}" maxlength="24" autocomplete="off"></label>
  <div><h3>Ernährung</h3><br>${chips('diet',DIETS,[p.diet])}</div>
  <div><h3>Worauf achtest du?</h3><br>${chips('ziel',ZIELE,p.ziel)}</div>
  <div><h3>Isst besonders gern</h3><br>${chips('likes',LIKES,p.likes)}</div>
  <div><h3>Verträgt oder mag nicht</h3><br>${chips('avoid',AVOID,p.avoid)}</div>
  <div class="stack"><h3>Andere Zutat ausschliessen</h3><div class="row" style="flex-wrap:nowrap"><select id="pno" aria-label="Zutat"><option value="">Zutat wählen</option>${Object.values(ING).filter(i=>!p.no.includes(i.id)).sort((a,b)=>a.n.localeCompare(b.n,'de')).map(i=>`<option value="${i.id}">${E(i.n)}</option>`).join('')}</select><button data-a="addno">Ausschliessen</button></div>${p.no.length?`<div class="chips">${p.no.map(i=>`<button data-a="delno" data-v="${i}">${E(ING[i]?.n)} ×</button>`).join('')}</div>`:''}</div>
  <div><h3>Portion</h3><br>${chips('size',{S:'Klein (Kind)',M:'Normal',L:'Gross'},[p.size])}</div>
  <div class="stack"><h3>Wann bist du normalerweise da?</h3>${Object.entries(MEAL).map(([m,n])=>`<div class="wk"><button data-a="mall" data-v="${m}" aria-pressed="${p.meals[m].length===7}">${n}</button>${DAY.map((d,i)=>`<button data-a="mday" data-v="${i+m}" aria-pressed="${p.meals[m].includes(i)}" aria-label="${n} am ${d}">${d.slice(0,2)}</button>`).join('')}</div>`).join('')}<p class="mut sm">Auf die Mahlzeit tippen wählt alle Tage an oder ab. Ausnahmen, zum Beispiel in den Ferien, trägst du auf der Seite „Woche“ unter „Wer isst wann?“ ein.</p></div>
  <p class="note sm">Bei Allergien bitte immer die Zutatenliste auf der Packung prüfen und getrennte Pfannen nutzen. Käse kann tierisches Lab enthalten.</p></div>
  <div class="df">${q.id?'<button data-a="delp">Löschen</button>':'<span></span>'}<button class="go" data-a="savep">Speichern</button></div>`},
meal(q){const set=conf(),pl=plan(),all=people(),x=derive(pl,all,set)[q.k];if(!x)return'';const s=pl.slots[q.k]||{},d=+q.k[0],can=all.filter(p=>att(p,q.k));
  const who=`<div><h3>Wer isst am ${DAY[d]} mit?</h3>${werChips(q.k)}</div>`;
  const mitn=q.k[1]!=='a'?'':`<div id="mitn"><h3>Für ${DAY[(d+1)%7]} mitnehmen</h3><p class="mut sm">Wie viele Portionen kochst du mehr? Wer etwas mitnimmt, ist am nächsten Mittag nicht mehr eingeplant.</p>${all.filter(p=>p.g===undefined).map(p=>{const z=s.mit?.[p.id]||0;return`<div class="row sp mrow"><span>${E(p.name)}</span><span class="stp"><button class="ic" data-a="take" data-v="-${E(p.id)}" aria-label="${E(p.name)}: weniger mitnehmen" ${z?'':'disabled'}>−</button><b>${num(z)}</b><button class="ic" data-a="take" data-v="+${E(p.id)}" aria-label="${E(p.name)}: mehr mitnehmen" ${z<4?'':'disabled'}>+</button></span></div>`}).join('')}${x.groups&&mitT(x)?`<p class="note sm">Alle Mengen und die Einkaufsliste sind schon angepasst. Nach dem Kochen abfüllen, rasch abkühlen lassen und in den Kühlschrank stellen.</p>`:''}</div>`;
  const zt=`<label class="f">Zeit zum Kochen, immer am ${DAY[d]} (${MEAL[q.k[1]]})<select id="z-day" data-c="zeit" data-v="${q.k}"><option value="">Wie sonst (${set.zeit[q.k[1]]||set.maxTime?`bis ${timeFor(set,'x'+q.k[1])} Min.`:'egal'})</option>${q.k in set.zeit?zeitOpt(set.zeit[q.k]):zeitOpt(-1).replace(/<option value="-1".*?<\/option>/,'')}</select></label>`;
  const h=`<div class="dh"${x.r?` style="--t:${TONE[x.r.carb]||'#ffcf7a'}"`:''}><div><h2>${x.r?E(x.r.n):'Frei'}</h2><p>${DAY[d]}, ${MEAL[q.k[1]]}${x.r?`, ${x.r.t} Minuten, ${x.r.cui.toLowerCase()}`:''}</p></div><button class="ic" data-a="close" aria-label="Schliessen">×</button></div>`,f=`<div class="df"><button data-a="pick" data-v="${q.k}">Aussuchen</button>${x.groups?`<button data-a="lock" data-v="${q.k}" aria-pressed="${!!s.lock}">${s.lock?'Bleibt':'Behalten'}</button>`:''}<button class="go" data-a="swap" data-v="${q.k}">Tauschen</button></div>`;
  const dz=(s.dazu||[]).map(z=>`<div class="row sp"><button class="txt" data-a="kb" data-v="${E(z.id)}">${E(z.n)}</button><button data-a="kbweg" data-v="${E(z.id)}" aria-label="${E(z.n)} entfernen">Entfernen</button></div>`).join(''),dazu=dz?`<div><h3>Dazu aus dem Kochbuch</h3>${dz}</div>`:'';
  if(!x.groups)return h+`<div class="db"><p>${why(x)}</p>${dazu}${zt}${who}</div>`+f;
  return h+`<div class="db">${plates(x).replace('class="plates"','class="plates" style="max-width:none;justify-content:center"')}
  ${x.swaps.length?`<p class="note">${x.swaps.map(w=>`${w.to?`<b>${E(ING[w.to].n)}</b> statt ${E(ING[w.from].n)}`:`<b>${E(ING[w.from].n)}</b> weglassen`} wegen ${list(w.why.map(E))}.`).join('<br>')}</p>`:''}
  ${who}${mitn}<div><h3>Für alle zusammen kochen</h3><ul class="ing">${x.base.map(([i,a])=>`<li>${amt(i,baseA(x,i,a))} ${E(ING[i].n)}</li>`).join('')}</ul><ol>${x.r.steps.map(t=>`<li>${E(t)}</li>`).join('')}</ol></div>
  <div><h3 style="margin-bottom:10px">${x.groups.length>1?'Dann getrennt dazu':'Dazu'}</h3>${x.groups.map(g=>`<div class="grp"><h3>${E(ING[g.o].n)}</h3><p><b>${amt(g.o,optA(g))}</b> für ${names(g.ps)}</p><p>${E(PRO[g.o][3])}</p></div>`).join('')}</div>
  ${x.extras.length?`<div><h3>Extra auf den Tisch</h3><ul>${x.extras.map(e=>`<li>${amt(e.id,e.amt*sum(e.ps))} ${E(ING[e.id].n)}${e.not.length?`, nicht für ${names(e.not)}`:''}</li>`).join('')}</ul></div>`:''}
  ${x.ps.some(p=>goalsOf(p).length)?`<p class="note">Beim Schöpfen: ${x.ps.filter(p=>goalsOf(p).length).map(p=>`<b>${E(p.name)}</b> ${teller(x,p)}`).join('; ')}.</p>`:''}
  ${noteBox(x.r.id,x.ps.filter(p=>p.g===undefined))}
  <div><h3>Nährwerte pro Portion</h3><table class="nw"><tr><th></th><th>kcal</th><th>Protein</th><th>Kohlenh.</th><th>Fett</th></tr>${x.ps.map(p=>{const n=nutr(x,p);return`<tr><th>${E(p.name)}</th><td>${kcal(x,p)}</td>${n.slice(1).map(v=>`<td>${Math.round(v)} g</td>`).join('')}</tr>`}).join('')}</table><p class="mut sm">Berechnet mit der Schweizer Nährwertdatenbank des Bundes${x.r.f?'':', mit 10 ml Öl pro Person, bei „Kalorienarm“ 5 ml'}.${rough(x).length?` Nur Richtwerte: ${list(rough(x).map(i=>E(ING[i].n)))}.`:''}</p></div>
  <p class="sm"><a href="https://www.google.com/search?q=${encodeURIComponent(x.r.n+' Rezept (site:bettybossi.ch OR site:swissmilk.ch OR site:fooby.ch)')}" target="_blank" rel="noopener">Ähnliche Rezepte bei Betty Bossi, Swissmilk und Fooby suchen</a></p>${KB_ID[x.r.id]?`<p class="sm"><button data-a="kb" data-v="${KB_ID[x.r.id]}">Originalrezept im Kochbuch</button></p>`:''}${dazu}${restNote(q.k,pl,all,set)}${zt}</div>`+f},
kb(q){if(typeof KOCHBUCH==='undefined'){loadKb();return`<header><h2>Kochbuch</h2><button class="ic" data-a="close" aria-label="Schliessen">×</button></header><div class="db"><p class="note">${ui.kerr?'Das Kochbuch konnte nicht geladen werden. Prüfe das Internet und versuche es nochmals.':'Das Rezept wird geladen …'}</p></div>`}
  const k=KOCHBUCH.find(x=>x[0]===q.id),own=REC.filter(r=>KB_ID[r.id]===q.id),H=t=>t.startsWith('# ');return`<div class="kp">${pic(k)}<button class="ic" data-a="close" aria-label="Schliessen">×</button></div><div class="db">
  <div><h2>${E(k[1])}</h2><p class="mut sm" style="margin-top:6px">${[...k[4],...k[3]].map(E).join(', ')}</p></div>
  ${planBox(q.id,own)}${own.map(r=>noteBox(r.id,allP())).join('')}
  <div><h3>Zutaten</h3><p class="mut sm">Antippen setzt die Zutat auf die Einkaufsliste.</p>${k[5].map((t,i)=>H(t)?`<p class="sub">${E(t.slice(2))}</p>`:`<button class="pick" data-a="kbadd" data-v="${i}"><span>${E(t)}</span><span>${ico('plus')}</span></button>`).join('')}</div>
  <div><h3>Zubereitung</h3>${k[6].reduce((a,t)=>{if(H(t))a.push([t.slice(2),[]]);else a.at(-1)[1].push(t);return a},[['',[]]]).map(([h,l])=>(h?`<p class="sub">${E(h)}</p>`:'')+(l.length?`<ol class="st">${l.map(t=>`<li>${E(t)}</li>`).join('')}</ol>`:'')).join('')}</div>
  <p class="mut sm">Aus „Public Domain Recipes“ (gemeinfrei)${k[1]!==k[2]?`, dort „${E(k[2])}“`:''}. Allergene bitte selbst prüfen.</p></div>`},
bon(q){const set=conf(),ss=stores(set).filter(s=>s.id!=='aldich').concat(stores(set).filter(s=>s.id==='aldich')),o=Object.values(ING).sort((a,b)=>a.n.localeCompare(b.n,'de'));return`<div class="dh"><div><h2>Preise vom Kassenbon</h2><p>${q.rows?`${q.rows.length} Einträge gefunden`:'So bekommt ihr echte Preise aus Migros und Coop'}</p></div><button class="ic" data-a="close" aria-label="Schliessen">×</button></div><div class="db">
  ${q.rows?`<p class="note">Wähle zu jedem Artikel die Zutat und trage die Packungsgrösse ein. Was du offen lässt, wird nicht übernommen. Beim nächsten Bon weiss die App es dann schon.</p>${q.rows.map((r,i)=>{const g=ING[r.id];return`<div class="grp"><h3>${E(r.n)}</h3>${r.ak?'<p class="mut sm">War in Aktion, der normale Preis ist wahrscheinlich höher.</p>':''}<label class="f sm" style="margin-top:8px">Zutat<select id="bz-${i}" data-c="bonz" data-v="${i}"><option value="">Nicht übernehmen</option>${o.map(x=>`<option value="${x.id}" ${x.id===r.id?'selected':''}>${E(x.n)}</option>`).join('')}</select></label>${g?`<div class="row" style="flex-wrap:nowrap;margin-top:10px"><label class="f sm">CHF<input id="bp-${i}" data-c="bonp" data-v="${i}" inputmode="decimal" value="${r.p}"></label><label class="f sm">Packung (${g.u})<input id="bq-${i}" data-c="bonq" data-v="${i}" inputmode="decimal" value="${r.q||''}" placeholder="z. B. ${g.pack}"></label></div>`:''}</div>`}).join('')}`
  :`<div class="stack"><label class="f">Geschäft<select id="bs" data-c="bons">${ss.map(s=>`<option value="${E(s.id)}" ${q.s===s.id?'selected':''}>${E(s.n)}</option>`).join('')}</select></label>
  <p><b>Migros:</b> Auf migros.ch bei Cumulus unter „Kassenbons“ als CSV exportieren und hier auswählen.</p><p><b>Coop:</b> Auf supercard.ch unter „Meine Einkäufe“ den Bon öffnen, die Artikelzeilen kopieren und hier einfügen.</p>
  <label class="f">CSV-Datei<input id="bf" type="file" accept=".csv,.txt,text/csv,text/plain" data-c="bonf"></label><label class="f">Oder Text einfügen<textarea id="bt" rows="6" placeholder="Artikel, Menge, Preis"></textarea></label></div>`}</div>
  <div class="df">${q.rows?'<button data-a="bonback">Zurück</button><button class="go" data-a="bonsave">Preise übernehmen</button>':'<span></span><button class="go" data-a="bonread">Lesen</button>'}</div>`},
price(q){const set=conf(),g=ING[q.id],ss=stores(set),it=shop(need(derive(plan(),people(),set)),set).find(i=>i.id===q.id);return`<div class="dh"><div><h2>${E(g.n)}</h2><p>${it?`${amt(q.id,it.a)} für diese Woche`:'Preise in euren Geschäften'}</p></div><button class="ic" data-a="close" aria-label="Schliessen">×</button></div><div class="db"><div>${ss.map(s=>{const p=priceOf(q.id,s,set),hier=it?.s?.id===s.id;return`<div class="grp ${hier?'on':''}"><div class="row sp" style="flex-wrap:nowrap"><h3>${E(s.n)}</h3>${p?`<b class="nb">${money(p.p)}</b>`:''}</div><p class="sm">${p?`${num(p.q)} ${g.u}${p.n?', '+E(p.n):''}<br><span class="mut">${p.own?(p.bon?'Von eurem Kassenbon':'Von euch eingetragen'):p.u?`<a href="${E(p.u)}" target="_blank" rel="noopener">Quelle</a>`:`Laut Suchmaschine auf der Seite von ${E(s.n)}`}, ${p.d?'Stand '+E(p.d.split('-').reverse().join('.')):'Datum unbekannt, bitte im Laden prüfen'}</span>`:'Noch kein Preis.'}</p>
  <div class="row" style="margin-top:10px">${hier?`<span class="hier">${ico('check')}Auf der Liste für hier</span>`:it?`<button data-a="buy" data-v="${E(s.id)}">Hier kaufen</button>`:''}${q.ed===s.id?'':`<button class="txt" data-a="edprice" data-v="${E(s.id)}">Preis ändern</button>`}${p?.own?`<button class="txt" data-a="delprice" data-v="${E(s.id)}">Eigenen Preis löschen</button>`:''}</div>
  ${q.ed===s.id?`<div class="row" style="flex-wrap:nowrap;margin-top:10px;align-items:end"><label class="f sm">CHF<input id="pp-${E(s.id)}" inputmode="decimal" value="${p?.own?p.p:''}"></label><label class="f sm">Menge (${g.u})<input id="pq-${E(s.id)}" inputmode="decimal" value="${p?p.q:g.pack}"></label><button data-a="saveprice" data-v="${E(s.id)}">Speichern</button></div>`:''}</div>`}).join('')}</div></div><div class="df"><button data-a="have">Haben wir schon</button><button class="go" data-a="close">Fertig</button></div>`},
pick(q){const c=sorted(q.k),m=timeFor(conf(),q.k);return`<div class="dh"><div><h2>Gericht aussuchen</h2><p>${DAY[+q.k[0]]}, ${MEAL[q.k[1]]}, ${c.length} passende Gerichte${m?`, zuerst die bis ${m} Minuten`:''}</p></div><button class="ic" data-a="close" aria-label="Schliessen">×</button></div><div class="db"><input id="q" value="${E(ui.q)}" placeholder="Suchen, z. B. Reis oder Tofu" aria-label="Gericht suchen"><div id="hits">${hits(c)}</div></div>`}};
// Einplanen aus dem Kochbuch: angepasste Gerichte als Mahlzeit, alles andere als „Dazu" mit den Zutaten auf der Einkaufsliste
const DT=d=>{const t=monday(ui.off);t.setDate(t.getDate()+d);return DAY[((d%7)+7)%7]+(d>6?` (${t.getDate()}.${t.getMonth()+1}.)`:'')};
const restNote=(k,pl,ps,set)=>{const dv=derive(pl,ps,set),l=[];for(const x of reste(dv,shop(need(dv),set))){const n=`<b>${E(ING[x.id].n)}</b>`,i=x.uses.findIndex(u=>u[0]===k);if(i<0)continue;const sp=x.uses.slice(i+1).filter(u=>u[0]!==k);
  if(i>0)l.push(`${n}: zuerst die offene Packung von ${DAY[x.d]} brauchen.`);if(sp.length)l.push(`${n}: Rest für ${DAY[+sp[0][0][0]]} aufheben.`);else if(x.left)l.push(`${n}: etwa ${amt(x.id,x.left)} bleiben übrig, bis ${DT(x.bis)} aufbrauchen${FROST.has(x.id)?' oder gleich einfrieren':''}.`)}
  return l.length?`<div><h3>Reste</h3><p class="note sm" style="margin-top:8px">${l.join('<br>')}</p></div>`:''};
const chf=v=>money(Math.round(v*20)/20);
const restBtn=(dv,items)=>{const R=reste(dv,items),u=R.filter(x=>x.left),w=u.reduce((s,x)=>s+x.wert,0),of=wegL().filter(([,d])=>tagNr(d)<7).length;return`<button class="pref" data-a="resteauf">${ico('box')}<span><b>Reste aufbrauchen</b><br><span class="mut sm">${u.length?`${u.length===1?'1 Rest bleibt':u.length+' Reste bleiben'} übrig, etwa ${chf(w)}`:'Alle frischen Packungen werden aufgebraucht'}${of?`, ${of} mit Ablaufdatum`:''}</span></span>${ico('next')}</button>`};
const pers=z=>z===1?'1 Person':z+' Personen';
const ini=(p,c='')=>`<span class="av ${c}" style="--t:${colorOf(p.id)}">${E([...(p.name||'?')][0].toUpperCase())}</span>`;
const werChips=k=>{const da=daAm(k),g=gastAt(k),w=`${DAY[+k[0]]} ${MEAL[k[1]]}`;return`<div class="chips wer">${allP().map(p=>`<button data-a="tmit" data-v="${k+E(p.id)}" aria-pressed="${da.includes(p.id)}">${ini(p)}${E(p.name)}</button>`).join('')}</div><div class="row sp gz"><span>Gäste</span><span class="stp"><button class="ic" data-a="tgast" data-v="-${k}" aria-label="${w}: ein Gast weniger" ${g?'':'disabled'}>−</button><b aria-live="polite">${g}</b><button class="ic" data-a="tgast" data-v="+${k}" aria-label="${w}: ein Gast mehr" ${g<8?'':'disabled'}>+</button></span></div>`};
const anders=id=>{const w=week(),p=S.people[id];return p&&((w.out||[]).includes(id)||ALLK.some(k=>daAm(k).includes(id)!==att({...p,id},k)))};
const prefBtn=(ps,set)=>{const n=cooks().length,az=['f','m','a'].map(m=>[m,cooks().filter(k=>k[1]===m).length]).filter(x=>x[1]).map(([m,z])=>`${MEAL[m]} ${z}×`).join(', ');
  return`<div class="duoB"><button class="pref" data-a="wer">${ico('leute')}<span><b>Wer isst wann?</b><br><span class="mut sm">${n?az:'Noch niemand'}</span></span></button><button class="pref" data-a="prefs">${ico('tune')}<span><b>Gerichte und Budget</b><br><span class="mut sm">${[STIL[set.stil],...set.ziel.map(z=>ZIELE[z][0])].filter(Boolean).join(', ')}</span></span></button></div>`};
const STIL={einfach:'Meist einfach',gemischt:'Gemischt',bunt:'Gern ausgefallen'};
const NOTE=[[2,'Liebling'],[1,'Gut'],[-1,'Nicht mehr']];
const noteT=rid=>{const n=noten()[rid]||{},w=z=>allP().filter(p=>n[p.id]===z);return[[2,'Liebling von '],[-1,'Nicht mehr für ']].map(([z,t])=>w(z).length?t+names(w(z)):'').filter(Boolean).join('. ')};
const noteBox=(rid,ps)=>{const n=noten()[rid]||{};return`<div id="note"><h3>Wie schmeckt es euch?</h3>${ps.map(p=>`<div class="nr"><span>${ini(p,'k')}${E(p.name)}</span><div class="ns" role="group" aria-label="${E(p.name)}">${NOTE.map(([z,t])=>`<button data-a="note" data-v="${E([z,rid,p.id].join(' '))}" aria-pressed="${n[p.id]===z}">${t}</button>`).join('')}</div></div>`).join('')}<p class="mut sm">Lieblinge kommen öfter in den Plan. Bei „Nicht mehr“ schlägt die App das Gericht nicht mehr vor, wenn diese Person mitisst.</p></div>`};
const planBox=(id,own)=>{const ks=slotKeys(people()).filter(k=>!own.length||own.some(r=>!!r.f===(k[1]==='f')));if(!ks.length)return'';const o=ks.map(k=>`<option value="${k}">${DAY[+k[0]]}, ${MEAL[k[1]]}</option>`).join('');
  return`<div class="grp"><h3>In den Wochenplan</h3><p class="sm">${own.length?`Für jede Person angepasst, mit Mengen und Allergien: <b>${own.map(r=>E(r.n)).join('</b> oder <b>')}</b>.`:'Dieses Rezept kommt zusätzlich zum Gericht dazu, mit den Mengen von unten. Die Zutaten landen auf der Einkaufsliste. Profile und Allergien prüft die App hier nicht.'}</p><label class="f sm" style="margin-top:10px">${wName()}<select id="kbday">${o}</select></label><div class="row" style="margin-top:10px">${own.length?own.map(r=>`<button class="go" data-a="kbplan" data-v="${r.id}">${own.length>1?E(r.n):'Einplanen'}</button>`).join(''):'<button class="go" data-a="kbdazu">Dazu einplanen</button>'}</div></div>`};
const dazuT=s=>s?.dazu?.length?list(s.dazu.map(d=>E(d.n))):'';
const hits=c=>{const t=ui.q.trim().toLowerCase(),h=c.filter(x=>(x.r.n+' '+zTags(x).join(' ')+' '+CARB[x.r.carb]+' '+x.r.cui+' '+x.groups.map(g=>ING[g.o].n)+' '+x.base.map(b=>ING[b[0]].n)).toLowerCase().includes(t));return h.map(x=>`<button class="pick" data-a="choose" data-v="${x.r.id}"><span><b>${E(x.r.n)}</b><br><span class="mut sm">${how(x)}${noteT(x.r.id)?`<br><b>${noteT(x.r.id)}</b>`:''}${zTags(x).length?`<br>${zTags(x).join(', ')}`:''}</span></span><span class="sm" style="flex:none">${x.r.t} Min.</span></button>`).join('')||'<p>Dazu passt kein Gericht.</p>'};
function drawDlg(){const e=$('dlg'),y=e.scrollTop,a=document.activeElement,id=e.contains(a)&&a.id,ds=e.contains(a)&&a.dataset?{...a.dataset}:null,ps=id==='q'?a.selectionStart:null;const t=$('toast');if(e.contains(t))document.body.append(t);
  e.innerHTML=D[ui.dlg.t](ui.dlg);if(ds?.a&&!t.hidden)e.append(t);e.scrollTop=y;
  const f=id?$(id):ds?.a?[...e.querySelectorAll('[data-a]')].find(b=>b.dataset.a===ds.a&&b.dataset.v===ds.v&&b.dataset.g===ds.g):null;f?.focus({preventScroll:true});if(ps!==null&&f)f.setSelectionRange(ps,ps)}
function openDlg(q){ui.dlg=q;const e=$('dlg');drawDlg();if(!e.open)e.showModal();e.scrollTop=0}
$('dlg').addEventListener('close',()=>{const t=$('toast');if($('dlg').contains(t))document.body.append(t);ui.dlg=null});
$('dlg').addEventListener('click',e=>{if(e.target===$('dlg'))$('dlg').close()});

/* ---------- Aktionen ---------- */
const copyP=p=>p?JSON.parse(JSON.stringify(p)):{slots:{}};
function change(msg,fn){const w=wk(),old=copyP(plan()),had=!!plan(),n=copyP(plan());const r=fn(n)||n;write('plans',w,r);if(msg)toast(msg,()=>write('plans',w,had?old:null))}
async function copy(t){try{await navigator.clipboard.writeText(t);toast('Kopiert. Jetzt zum Beispiel in WhatsApp einfügen.')}catch{toast('Kopieren hat hier nicht geklappt.')}}
// Setzt Ausnahmen [[k,id,1|0],…] und passt den bestehenden Plan gleich an
function anSet(L){const w=week(),an={...w.an};let out=w.out||[];const set=(k,id,v)=>an[k]={...an[k],[id]:v};
  for(const id of new Set(L.filter(x=>x[2]).map(x=>x[1])))if(out.includes(id)){ALLK.forEach(k=>set(k,id,0));out=out.filter(x=>x!==id)}
  L.forEach(x=>set(...x));setWeek({an,out});
  const pl=plan();if(pl&&L.some(([k,id])=>pl.slots[k]?.out?.includes(id))){const n=copyP(pl);for(const[k,id]of L)if(n.slots[k]?.out)n.slots[k].out=n.slots[k].out.filter(x=>x!==id);savePlan(n)}luecken()}
// Neue Mahlzeiten und Gerichte, die für die Anwesenden nicht mehr gehen, bekommen gleich ein passendes Gericht
function luecken(){const pl=plan(),ps=people(),st=conf().stores;if(!pl||!st.length)return;const dv=derive(pl,ps,conf());let p=pl,n=0;for(const k of slotKeys(ps))if(!p.slots[k]?.r||!dv[k]?.groups&&!p.slots[k].lock){p=generate(p,ps,planSet(),k);n++}if(n)savePlan(p)}
const alleK=ks=>{const id=ui.wp,an=ks.every(k=>daAm(k).includes(id));anSet(ks.map(k=>[k,id,an?0:1]))};
const uid=()=>'i'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const A={
undo(){const f=undo;$('toast').hidden=true;f?.()},hush(){$('toast').hidden=true},close(){$('dlg').close()},
solo(){if(!ready)offline()},
wk(v){ui.off+=+v;render()},go(v){location.hash=v},
gen(){const ps=people(),set=conf();if(!allP().length)return toast('Lege zuerst ein Profil an.');if(!set.stores.length)return toast('Wähle zuerst ein Geschäft.');if(!slotKeys(ps).length)return toast('Wähle zuerst, wann ihr kocht.');if(ui.dlg)$('dlg').close();change('Woche geplant',()=>generate(plan(),ps,planSet(1)))},
swap(k){change('Gericht getauscht',()=>generate(plan(),people(),planSet(),k))},
lock(k){change('',n=>{if(n.slots[k])n.slots[k].lock=!n.slots[k].lock})},
open(k,b){openDlg({t:'meal',k});if(b?.dataset?.s)$(b.dataset.s)?.scrollIntoView({block:'start'})},pick(k){ui.q='';openDlg({t:'pick',k})},
choose(v){const k=ui.dlg.k;change('Gericht gewählt',n=>{n.slots[k]={...(n.slots[k]||{out:[]}),r:v}});openDlg({t:'meal',k})},
take(v){const k=ui.dlg.k,id=v.slice(1);change('',n=>{const s=n.slots[k]||(n.slots[k]={r:null}),z=s.mit?.[id]||0,neu=v[0]==='+'?(z?z+.5:1):z<=1?0:z-.5;s.mit={...s.mit,[id]:Math.min(4,neu)};if(!neu)delete s.mit[id]})},
person(v){const p=S.people[v];openDlg({t:'person',id:p?v:null,p:{name:'',diet:'alles',size:'M',at:Date.now(),...JSON.parse(JSON.stringify(p||{})),likes:[...(p?.likes||[])],ziel:[...(p?.ziel||[])],avoid:[...(p?.avoid||[])],no:[...(p?.no||[])],meals:p?.meals?JSON.parse(JSON.stringify(p.meals)):{f:[],m:[],a:[...(p?.days||[0,1,2,3,4,5,6])]}}});if(!p)$('pn').focus()},
mday(v){const m=ui.dlg.p.meals,d=+v[0],k=v[1];m[k]=m[k].includes(d)?m[k].filter(x=>x!==d):[...m[k],d].sort();drawDlg()},
mall(k){const m=ui.dlg.p.meals;m[k]=m[k].length===7?[]:[0,1,2,3,4,5,6];drawDlg()},
price(v){openDlg({t:'price',id:v})},
resteauf(){openDlg({t:'reste'})},restean(){setC({reste:conf().reste===false})},
wegdazu(){const i=$('wz').value,d=$('wd').value,c=conf();if(!i||!d)return toast('Bitte Zutat und Datum wählen.');if(d<iso(new Date()))return toast('Dieses Datum ist schon vorbei.');setC({weg:{...c.weg,[i]:d},have:[...new Set([...c.have,i])]});toast(`${ING[i].n} eingetragen. „Neu mischen“ plant es ein.`)},
wegweg(i){const c=conf(),weg={...c.weg};delete weg[i];setC({weg,have:c.have.filter(x=>x!==i)});toast(`${ING[i].n} entfernt`,()=>setC({weg:c.weg,have:c.have}))},
restsuch(v){const[id,d,bis]=v.split('_'),jetzt=iso(new Date()),ks=slotKeys(people()).filter(k=>{const t=monday(ui.off);t.setDate(t.getDate()+ +k[0]);return k[1]!=='f'&&+k[0]>+d&&+k[0]<=+bis&&!plan().slots[k]?.lock&&iso(t)>=jetzt}),k=ks.find(k=>choices(k,plan(),people(),conf()).some(x=>x.base.some(b=>b[0]===id)||x.groups.some(g=>g.o===id)));if(!k)return toast('In den Tagen danach passt kein Gericht. Am besten einfrieren oder gleich mehr davon kochen.');ui.q=ING[id].n;openDlg({t:'pick',k})},
prefs(v){openDlg({t:'prefs'});if(v==='budget')$('budget').focus()},
note(v){const[z,r,p]=v.split(' '),k=`n_${r}_${p}`.replace(/[^A-Za-z0-9_-]/g,'-');write('app',k,S.app[k]?.n===+z?null:{n:+z,r,p,at:Date.now()})},
reset(){openDlg({t:'reset'})},
resetja(){const w=wk(),L=[['plans',w,S.plans[w]],['app','w'+w,S.app['w'+w]],...Object.entries(S.checks).filter(([k])=>k.startsWith(w+'_')).map(([k,v])=>['checks',k,v]),...Object.entries(S.extras).filter(([,e])=>e.kb?.startsWith(w+'_')).map(([k,v])=>['extras',k,v])].filter(x=>x[2]);
  $('dlg').close();L.forEach(([c,k])=>write(c,k,null));toast('Woche zurückgesetzt. Eure Profile sind noch da.',()=>L.forEach(([c,k,v])=>write(c,k,v)))},
wer(){ui.wk=null;openDlg({t:'wer'})},
wp(v){ui.wp=v;ui.wk=null;drawDlg()},wk1(v){ui.wk=ui.wk===v?null:v;drawDlg()},
tmit(v){const k=v.slice(0,2),id=v.slice(2);anSet([[k,id,daAm(k).includes(id)?0:1]])},
spalte(m){alleK(DAY.map((_,i)=>i+m))},zeile(d){alleK(['f','m','a'].map(m=>d+m))},ganz(v){anSet(ALLK.map(k=>[k,ui.wp,+v]))},
ueblich(){const w=week(),p={...S.people[ui.wp],id:ui.wp};anSet(ALLK.map(k=>[k,p.id,att(p,k)?1:0]))},
tgast(v){const k=v.slice(1);setWeek({gt:{...week().gt,[k]:Math.min(8,Math.max(0,gastAt(k)+(v[0]==='+'?1:-1)))}});luecken()},
wievor(){const alt=S.app['w'+iso(monday(ui.off-1))];write('app','w'+wk(),JSON.parse(JSON.stringify(alt)));luecken();toast('Von der Vorwoche übernommen')},
kcat(v){ui.kc=v;ui.kn=30;render()},
buy(v){const c=conf();setC({item:{...c.item,[ui.dlg.id]:v}})},edprice(v){ui.dlg.ed=v;drawDlg();$('pp-'+v).focus()},
have(){const v=ui.dlg.id;$('dlg').close();setC({have:[...new Set([...conf().have,v])]});toast(`${ING[v].n} ist schon da`,()=>setC({have:conf().have.filter(x=>x!==v)}))},
saveprice(v){const c=conf(),k=v+'_'+ui.dlg.id,p=+$('pp-'+v).value.replace(',','.'),q=+$('pq-'+v).value.replace(',','.');if(!(p>0&&q>0))return toast('Bitte Preis und Menge eintragen.');setC({prices:{...c.prices,[k]:{p,q,d:iso(new Date()),own:true}}});ui.dlg.ed=null;drawDlg();toast('Preis gespeichert')},
delprice(v){const c=conf(),x={...c.prices};delete x[v+'_'+ui.dlg.id];setC({prices:x})},
async copycode(){const o={v:1,people:S.people,plans:S.plans,extras:S.extras,app:S.app};copy('FT1:'+btoa(unescape(encodeURIComponent(JSON.stringify(o)))))},
loadcode(){try{const o=JSON.parse(decodeURIComponent(escape(atob($('code').value.trim().replace(/^FT1:/,'')))));if(o.v!==1||!o.people)throw 0;for(const c of['people','plans','extras','app'])for(const[id,x]of Object.entries(o[c]||{}))if(x&&typeof x==='object'&&/^[\w-]{1,60}$/.test(id))write(c,id,x);$('code').value='';toast('Familienplan übernommen')}catch{toast('Dieser Code ist nicht vollständig.')}},
tog(v,b){const p=ui.dlg.p,g=b.dataset.g;if(g==='diet'||g==='size')p[g]=v;else{const x=v;p[g]=p[g].includes(x)?p[g].filter(y=>y!==x):[...p[g],x]}drawDlg()},
addno(){const v=$('pno').value;if(v){ui.dlg.p.no.push(v);drawDlg()}},delno(v){ui.dlg.p.no=ui.dlg.p.no.filter(x=>x!==v);drawDlg()},
savep(){const q=ui.dlg;q.p.name=q.p.name.trim();if(!q.p.name){toast('Bitte einen Namen eintragen.');return $('pn').focus()}const id=q.id||uid();$('dlg').close();write('people',id,q.p)},
delp(){const id=ui.dlg.id,o=S.people[id];$('dlg').close();write('people',id,null);toast(`${o.name} gelöscht`,()=>write('people',id,o))},
ziel(v){const c=conf(),z=c.ziel.includes(v)?c.ziel.filter(x=>x!==v):[...c.ziel,v];setC({ziel:z});if(plan())toast('Tippe auf „Neu mischen“, damit der Plan dazu passt.')},
store(v){const c=conf();setC({stores:c.stores.includes(v)?c.stores.filter(x=>x!==v):[...c.stores,v]})},
unhave(v){setC({have:conf().have.filter(x=>x!==v)})},
kb(v){openDlg({t:'kb',id:v})},kbmore(){ui.kn+=60;$('kh').innerHTML=kbHits()},
kbplan(v){const k=$('kbday').value,r=REC.find(r=>r.id===v),x=solve(r,eaters(people(),k,plan()?.slots?.[k]),{},conf().maxVar);if(!x||x.fail)return toast(x?`${why({...x,r}).replace(/<[^>]+>/g,'')}`:'Dann isst niemand mit.');
  change('Gericht eingeplant',n=>{n.slots[k]={...(n.slots[k]||{out:[]}),r:v}});openDlg({t:'meal',k})},
kbdazu(){const k=$('kbday').value,id=ui.dlg.id,b=KOCHBUCH.find(x=>x[0]===id),tag=wk()+'_'+k+'_'+id;if((plan()?.slots?.[k]?.dazu||[]).some(d=>d.id===id))return toast('Ist für dann schon eingeplant.');
  change('',n=>{const s=n.slots[k]||(n.slots[k]={r:null});s.dazu=[...(s.dazu||[]),{id,n:b[1]}]});
  b[5].filter(t=>!t.startsWith('# ')&&!/^(etwas |wenig |[½¼⅛¾\d.,–]+ (EL|TL|Prisen?|dl|l|ml) )?(heisses |warmes |kaltes )?(Salz|Pfeffer|Wasser|Salz und Pfeffer)([,( ].*)?$/i.test(t)).forEach((t,i)=>write('extras',uid(),{t:t.slice(0,120),kb:tag,at:Date.now()+i,done:false}));
  $('dlg').close();toast(`${b[1]} ist eingeplant, die Zutaten stehen auf der Einkaufsliste.`)},
kbweg(id){const k=ui.dlg.k,tag=wk()+'_'+k+'_'+id;for(const[i,e]of Object.entries(S.extras))if(e.kb===tag)write('extras',i,null);change('',n=>{const s=n.slots[k];s.dazu=(s.dazu||[]).filter(d=>d.id!==id);if(!s.dazu.length)delete s.dazu});toast('Entfernt, auch von der Einkaufsliste.')},
kbadd(v){const k=KOCHBUCH.find(x=>x[0]===ui.dlg.id);write('extras',uid(),{t:k[5][+v].slice(0,120),at:Date.now(),done:false});toast('Steht auf der Einkaufsliste unter „Ausserdem“.')},
bon(){const l=stores(conf()).map(s=>s.id);openDlg({t:'bon',s:['migros','coop'].find(x=>l.includes(x))||l[0]})},bonback(){ui.dlg.rows=null;drawDlg()},
bonread(){const rows=parseBon($('bt').value);if(!rows.length)return toast('Darin habe ich keine Artikel mit Preis gefunden.');bonRows(rows)},
bonsave(){const c=conf(),q=ui.dlg,s=q.s,prices={...c.prices},bon={...c.bon};let n=0,o=0;for(const r of q.rows){if(!r.id)continue;const p=+String(r.p).replace(',','.'),m=+String(r.q||'').replace(',','.');if(!(p>0&&m>0)){o++;continue}bon[r.n.toLowerCase()]=[r.id,m];const k=s+'_'+r.id,a=prices[k];if(a?.own&&a.d>r.d)continue;prices[k]={p,q:m,d:r.d,n:r.n,own:true,bon:true};n++}
  if(o)return toast(`Bei ${o} ${o===1?'Artikel fehlt':'Artikeln fehlt'} Preis oder Packungsgrösse.`);if(!n)return toast('Es ist keine Zutat ausgewählt.');$('dlg').close();setC({prices,bon});toast(`${n} ${n===1?'Preis':'Preise'} übernommen`,()=>setC({prices:c.prices||{},bon:c.bon||{}}))},
exadd(v){const i=KATALOG.items.find(x=>x[3]===v);if(!i)return;ui.ex='';write('extras',uid(),{t:i[0]+(i[1]?', '+i[1]:''),p:i[2],d:KATALOG.stand,at:Date.now()});$('ex').value='';$('sugg').innerHTML='';$('ex').focus()},
async copylink(){if(navigator.share){try{return await navigator.share({title:'Familientopf',url:famLink()})}catch(e){if(e.name==='AbortError')return}}copy(famLink())},
usekey(){const m=linkKey($('fl').value.trim());if(!m)return toast('Bitte den ganzen Familienlink einfügen.');location.hash=(m.includes('-')?'':'f=')+m;location.reload()},
exdel(v){const o=S.extras[v];write('extras',v,null);toast('Eintrag gelöscht',()=>write('extras',v,o))},
copyplan(){const set=conf(),dv=derive(plan(),people(),set);copy(wName()+'\n'+slotKeys(people()).map(k=>{const x=dv[k];return`${DAY[+k[0]]}${' '+MEAL[k[1]]}: ${x.groups?x.r.n+' ('+x.groups.map(g=>ING[g.o].n+': '+g.ps.map(p=>p.name).join(', ')).join('; ')+')':'frei'}`}).join('\n'))},
copylist(){const set=conf(),it=shop(need(derive(plan(),people(),set)),set).filter(i=>!S.checks[wk()+'_'+i.id]),ss=[...stores(set),null];copy([...ss.map(s=>{const l=it.filter(i=>(i.s?.id||null)===(s?.id||null));return l.length?(s?.n||'Einkauf')+'\n'+l.map(i=>`- ${ING[i.id].n}: ${amt(i.id,i.a)}`).join('\n'):''}),Object.values(S.extras).some(e=>!e.done)?'Ausserdem\n'+Object.values(S.extras).filter(e=>!e.done).map(e=>'- '+e.t).join('\n'):''].filter(Boolean).join('\n\n'))}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled&&(ready||['hush','solo'].includes(b.dataset.a)))A[b.dataset.a](b.dataset.v,b)});
const bonRows=rows=>{const m=conf().bon||{};ui.dlg.rows=rows.map(r=>{const k=m[r.n.toLowerCase()],id=k?k[0]:guessIng(r.n);return{...r,d:r.d||iso(new Date()),id,q:r.kg?1000:k?k[1]:packSize(r.n,id)}}).sort((a,b)=>!a.id-!b.id);drawDlg();$('dlg').scrollTop=0};
const C={stil(v,e){setC({stil:e.value})},bons(v,e){ui.dlg.s=e.value},bonz(v,e){const r=ui.dlg.rows[v];r.id=e.value;if(!r.q)r.q=packSize(r.n,r.id);drawDlg()},bonp(v,e){ui.dlg.rows[v].p=e.value},bonq(v,e){ui.dlg.rows[v].q=e.value},
async bonf(v,e){const f=e.files[0];if(!f)return;const b=new Uint8Array(await f.arrayBuffer());let t;try{t=new TextDecoder('utf-8',{fatal:true}).decode(b)}catch{t=new TextDecoder('windows-1252').decode(b)}const rows=parseBon(t);if(!rows.length)return toast('In dieser Datei habe ich keine Artikel mit Preis gefunden.');bonRows(rows)},
check(v,e){write('checks',wk()+'_'+v,e.checked?{on:true}:null)},exchk(v,e){write('extras',v,{...S.extras[v],done:e.checked})},
zeit(v,e){const c=conf(),z={...c.zeit};if(e.value==='')delete z[v];else z[v]=+e.value;const n={...c,zeit:z,noten:noten()},ps=people();setC({zeit:z});
  // Gerichte ab heute, die jetzt zu lange dauern, gleich ersetzen; „Behalten“ bleibt unberührt
  const pl=plan();if(!pl)return;const now=iso(new Date());let p=pl,c2=0;
  for(const k of slotKeys(ps)){const s=pl.slots[k],r=s?.r&&REC.find(r=>r.id===s.r),m=timeFor(n,k),dt=monday(ui.off);dt.setDate(dt.getDate()+ +k[0]);
    if(!r||s.lock||!m||r.t<=m||iso(dt)<now||(v.length===2?k!==v:k[1]!==v))continue;const q=generate(p,ps,n,k);if(q.slots[k].r!==s.r){p=q;c2++}}
  if(c2)change(c2===1?'Ein Gericht passend zur Zeit getauscht':c2+' Gerichte passend zur Zeit getauscht',()=>p)},
aisle(v,e){const c=conf(),item={...c.item};for(const i in item)if(ING[i]?.a===v)delete item[i];setC({aisle:{...c.aisle,[v]:e.value},item})},
set(v,e){setC({[v]:['maxTime','maxVar','budget'].includes(v)?Math.max(0,+e.value||0):e.value})}};
document.addEventListener('change',e=>{const c=e.target.dataset?.c;if(c&&ready)C[c](e.target.dataset.v,e.target);if(e.target.id==='ct')ui.ctype=e.target.value});
document.addEventListener('input',e=>{const t=e.target;if(t.id==='ex'){ui.ex=t.value;$('sugg').innerHTML=sugg(t.value)}if(t.id==='kq'){ui.kb=t.value;ui.kn=30;$('kh').innerHTML=kbHits()}if(t.id==='cn')ui.custom=t.value;if(t.id==='pn')ui.dlg.p.name=t.value;if(t.id==='q'){ui.q=t.value;$('hits').innerHTML=hits(sorted(ui.dlg.k))}});
document.addEventListener('submit',e=>{e.preventDefault();if(!ready)return;const f=e.target.dataset.f;
  if(f==='extra'){const t=ui.ex.trim();if(!t)return;ui.ex='';$('ex').value='';$('sugg').innerHTML='';write('extras',uid(),{t,at:Date.now(),done:false})}
  if(f==='store'){const n=ui.custom.trim();if(!n)return;const id=uid(),c=conf();ui.custom='';$('cn').value='';setC({custom:[...c.custom,{id,n,t:$('ct').value}],stores:[...c.stores,id]})}});
const route=()=>{const h=location.hash.slice(1);ui.view=V[h]?h:'woche';render()};
addEventListener('hashchange',route);
const hot=window.claude?.hot,init=d=>{if(d?.ui)Object.assign(ui,d.ui);route();boot()};
hot?.snapshot?.(()=>({ui}));
if(hot?.ready)hot.ready(init);else init(hot?.data);
}
