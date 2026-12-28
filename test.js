const fs=require('fs');eval(fs.readFileSync('data.js','utf8').replace(/^const /gm,'var ')+fs.readFileSync('recipes4.js','utf8').replace(/^const /gm,'var ')+fs.readFileSync('recipes5.js','utf8').replace(/^const /gm,'var ')+fs.readFileSync('stil.js','utf8').replace(/^const /gm,'var ')+fs.readFileSync('prices.js','utf8').replace(/^const /gm,'var ')+fs.readFileSync('naehrwerte.js','utf8').replace(/^const /gm,'var ')+fs.readFileSync('logic.js','utf8').replace(/^const /gm,'var '));
for(const r of REC){for(const[a,am]of[...r.base,...r.ex])if(!ING[a])throw r.id+a;for(const o of r.opts)if(!PRO[o]||!ING[o])throw r.id+o;if(r.core&&!r.base.some(b=>b[0]==r.core))throw'core '+r.id}
const rnd=a=>a[Math.random()*a.length|0];let bad=0,fail=0,N=300,empty=0,sl=0;
for(let i=0;i<N;i++){const ps=[...Array(1+Math.random()*6|0)].map((_,j)=>({id:'p'+j,name:'P'+j,diet:rnd(Object.keys(DIETS)),size:rnd(['S','M','L']),avoid:Object.keys(AVOID).filter(()=>Math.random()<.08),likes:Object.keys(LIKES).filter(()=>Math.random()<.3),no:Object.keys(ING).filter(()=>Math.random()<.01)}));
 const set={...DEF,maxVar:rnd([1,2,3,9]),stores:['lidlch','coop','marktch']};
 for(const r of REC){const x=solve(r,ps,{},set.maxVar);if(x.fail)continue;if(x.groups.flatMap(g=>g.ps).length!=ps.length)bad++;
  for(const p of ps){const eat=[...x.base.filter(b=>isst(x,p,b[0])).map(b=>b[0]),x.groups.find(g=>g.ps.includes(p)).o,...x.extras.filter(e=>e.ps.includes(p)).map(e=>e.id)];if(eat.some(id=>!okIng(p,id)))bad++;if(p.diet=='vegan'&&eat.some(id=>/huhn|hack$|milch$|ei$|sahne|kaese|feta|lachs/.test(id)&&!/kokosmilch|veghack/.test(id))){bad++;console.log(eat)}}}}
console.log({bad});
const fam=[{id:'a',name:'Ich',diet:'alles',size:'M',likes:['fleisch'],avoid:[]},{id:'b',name:'Mama',diet:'veg',size:'M',likes:[],avoid:[]},{id:'c',name:'Bruder',diet:'alles',size:'M',likes:[],avoid:['ei']},{id:'d',name:'Schwester',diet:'veg',size:'M',likes:[],avoid:[]}];
const set={...DEF,stores:['migros','coop','aldich','lidlch','denner']};console.time('gen');const p=generate(null,fam,set);console.timeEnd('gen');const dv=derive(p,fam,set);
for(const k in dv)console.log(k,dv[k].r.n,dv[k].groups.map(g=>g.o+':'+g.ps.map(p=>p.name)).join(' | '),fam.map(q=>kcal(dv[k],q)).join());
const s=shop(need(dv),set);console.log(s.reduce((a,i)=>a+i.c,0),s.length);
fam[0].meals={f:[0,1],m:[0],a:[0,1,2]};console.log(slotKeys(fam).join());{const q=generate(null,fam,set),d=derive(q,fam,set);console.log(d['0f'].r.n,d['0f'].ps.length,d['0m'].r.n,d['0m'].ps.length,d['0a'].ps.length)}
console.log('vegan+gf',choices('0a',null,[{id:'x',name:'x',diet:'vegan',avoid:['gluten','soja','nuss']}],set).length, 'fam',choices('0a',null,fam,set).length);

console.log('Rezepte',REC.length,'doppelt',REC.length-new Set(REC.map(r=>r.id)).size,'Zutaten',Object.keys(ING).length);

// Kochzeit: Vorgabe wird eingehalten, wo es passende Gerichte gibt; ein Wochentag geht vor
{const z={...set,zeit:{a:30,'2a':15,f:10}};let n=0,x=0;for(let i=0;i<20;i++){const q=generate(null,fam,z);for(const k in q.slots){const m=timeFor(z,k),r=REC.find(r=>r.id===q.slots[k].r);n++;if(m&&r.t>m&&choices(k,null,fam,z).some(c=>c.r.t<=m))x++}}console.log('Kochzeit',n,'Gerichte, zu lang:',x);if(x)process.exit(1)}
// Nährwertziele: wie viele der geplanten Gerichte erfüllen sie?
for(const i in ING)if(!NW[i]||NW[i].slice(0,4).some(v=>!(v>=0)))throw'Nährwert '+i;
for(const z of[[],['protein'],['leicht'],['carb'],['protein','leicht']]){const f2=fam.map(p=>({...p,famZiel:z}));let n=0,h=0,ids=new Set(),kc=0,pr=0;for(let i=0;i<12;i++){const d=derive(generate(null,f2,set),f2,set);for(const k in d)if(k[1]==='a'&&d[k].groups){n++;ids.add(d[k].r.id);h+=hitsAll({...d[k]})?1:0;const q=nutr(d[k],d[k].ps[0]);kc+=q[0];pr+=q[1]}}console.log('Ziel',z.join('+')||'keins','Treffer',h+'/'+n,'verschiedene',ids.size,'Ø',Math.round(kc/n),'kcal',Math.round(pr/n),'g Protein')}
if(bad)process.exit(1);
// Kassenbon: CSV mit Kopfzeile, eingefügter Text, Gewichtsware, Aktion, Störzeilen
{const a=parseBon('Datum;Zeit;Filiale;Kassennummer;Transaktionsnummer;Artikel;Menge;Aktion;Umsatz\n24.12.2026;10:01;MM Bern;1;2;M-Budget Penne 1kg;2;0.00;2.40\n24.12.2026;10:01;MM Bern;1;2;Bananen;0.456;0.00;1.35\n20.12.2026;10:01;MM Bern;1;2;M-Budget Penne 1kg;1;0.00;1.10\n24.12.2026;10:01;MM Bern;1;2;Pouletbrust;1;2.00;6.50'),b=parseBon('Datum 23.12.2026\nNaturaplan Bio Tofu 260g 1 3.65 3.65\nRispentomaten 0.512 3.90 2.00\nPrix Garantie Feta 2 6.10\nTotal CHF 11.75\nSuperpunkte 12');
const eq=(x,y)=>{if(JSON.stringify(x)!==JSON.stringify(y)){console.log('Bon falsch',JSON.stringify(x),JSON.stringify(y));process.exit(1)}};
eq(a.map(r=>[r.n,r.p,r.d,!!r.ak,r.kg]),[['M-Budget Penne 1kg',1.2,'2026-12-24',false,false],['Bananen',2.96,'2026-12-24',false,true],['Pouletbrust',6.5,'2026-12-24',true,false]]);
eq(b.map(r=>[r.n,r.p,r.d,r.kg]),[['Naturaplan Bio Tofu 260g',3.65,'2026-12-23',false],['Rispentomaten',3.9,'2026-12-23',true],['Prix Garantie Feta',3.05,'2026-12-23',false]]);
eq([guessIng('M-Budget Penne 1kg'),packSize('M-Budget Penne 1kg','penne'),guessIng('Kichererbsen'),guessIng('Eier 10 Stück'),packSize('Eier 10 Stück','ei'),packSize('Feta','feta'),guessIng('Zahnpasta')],['penne',1000,'kichererbsen','ei',10,'','']);
for(const[i]of GUESS)if(!ING[i])throw'GUESS '+i;console.log('Kassenbon ok')}

// Kochbuch: jedes Gericht im Plan hat ein Rezept, nichts mehr auf Englisch, genug Auswahl beim Frühstück
{eval(fs.readFileSync('kochbuch.js','utf8').replace(/^const /gm,'var '));const ks=new Set(KOCHBUCH.map(k=>k[0]));for(const r of REC)if(!ks.has(KB_ID[r.id]))throw'ohne Rezept '+r.id;
const en=KOCHBUCH.filter(k=>/(?<!\p{L})(the|and|with|until|cups?|tbsp|tsp|minutes|hours?|servings?)(?!\p{L})/iu.test([k[1],...k[4],...k[5],...k[6]].join(' ')));if(en.length||KOCHBUCH.length!==446)throw'englisch '+en.map(k=>k[0]);
for(const r of REC)for(const s of r.steps)for(const[w,i]of[['Mehl','mehl'],['Butter','butter'],['Rahm','sahne'],['Milch','milch'],['Paniermehl','paniermehl'],['Eier','ei'],['Sojasauce','sojasauce']])if(r.id.startsWith('kn')||w==='Mehl'||w==='Butter')if(new RegExp('(?<!\\p{L})'+w+'(?!\\p{L})','u').test(s)&&![...r.base,...r.ex].some(b=>b[0]===i)&&!r.opts.includes(i))throw w+' fehlt in den Zutaten: '+r.id;
console.log('Kochbuch ok, Frühstück',REC.filter(r=>r.f).length)}
// Reste: Abgleich mit Hand gerechnet; Planen mit Resten wirft weniger weg; Ablaufdatum wird eingehalten
{const one=[{id:'a',name:'A',diet:'alles',size:'M',likes:[],avoid:[]}],mk=(a,d)=>({r:{},base:[['sahne',a]],groups:[{o:'ei',ps:one}],extras:[],ps:one}),it=[{id:'sahne',a:1,price:{q:200,p:2}},{id:'ei',a:1}];
const a=reste({'0a':mk(50),'2a':mk(100)},it),b=reste({'0a':mk(50),'5a':mk(100)},it);
if(a.length!==1||a[0].left!==50||a[0].bis!==3||Math.abs(a[0].wert-.5)>1e-9||a[0].uses.length!==2)throw'Reste a '+JSON.stringify(a);if(b.filter(x=>x.left).length!==2)throw'Reste b';
const w=z=>{let s=0;for(let i=0;i<8;i++){const d=derive(generate(null,fam,{...set,reste:z}),fam,set);s+=restWert(d,shop(need(d),set))}return s/8},ohne=w(false),mit=w(true);console.log('Reste CHF ohne/mit',ohne.toFixed(1),mit.toFixed(1));if(mit>ohne*.7)throw'Reste werden nicht vermieden';
let ok=0;for(let i=0;i<10;i++){const d=derive(generate(null,fam,{...set,weg:{lauch:2,kokosmilch:4}}),fam,set);if(wegAm(d,'lauch',2)&&wegAm(d,'kokosmilch',4))ok++}console.log('Ablaufdatum eingehalten',ok+'/10');if(ok<10)throw'Ablaufdatum'}
// Fehlende Preise dürfen kein Gericht ausschliessen, auch nicht in einem Laden ganz ohne Preise
{const z=l=>choices('0a',null,fam,{...DEF,stores:l}).length,v=['migros','volg','alnach','marktch'].map(s=>z([s]));if(new Set([...v,z(['migros','coop','aldich','lidlch','denner'])]).size!==1)throw'Preis filtert '+v;
const ids=new Set();for(let i=0;i<12;i++)for(const s of Object.values(generate(null,fam,{...DEF,stores:['alnach']}).slots))ids.add(s.r);const it=shop({schenkel:500,reis:300},{...DEF,stores:['alnach']});if(it.length!==2||it.some(i=>!i.s))throw'Einkauf ohne Preis';
console.log('Ohne Preise: Auswahl',v.join(),'verschiedene in 12 Wochen',ids.size);if(ids.size<40)throw'zu wenig Auswahl ohne Preise'}
// Stil: meist einfach heisst höchstens rund ein ausgefallenes Gericht pro Woche
{for(const[z,min,max]of[['einfach',0,1.3],['bunt',2,7]]){let n=0,e=0;for(let i=0;i<15;i++)for(const s of Object.values(generate(null,fam,{...set,stil:z}).slots)){const r=REC.find(r=>r.id===s.r);if(r.f)continue;n+=r.stil===2;e+=r.stil===0}console.log('Stil',z,'ausgefallen je Woche',(n/15).toFixed(1),'einfach',(e/15).toFixed(1));if(n/15>max||n/15<min)throw'Stil '+z}}
// Bewertungen: „nicht mehr" kommt nie, Lieblinge kommen deutlich öfter
{const alle=REC.filter(r=>!r.f),lieb=alle.filter((r,i)=>i%25===0).map(r=>r.id),nie=alle.filter((r,i)=>i%2===1).map(r=>r.id),zahl=noten=>{let L=0,N=0;for(let i=0;i<10;i++)for(const s of Object.values(generate(null,fam,{...set,noten}).slots)){L+=lieb.includes(s.r);N+=nie.includes(s.r)}return[L,N]};
const id=fam[0].id,ohne=zahl({}),mit=zahl(Object.fromEntries([...lieb.map(r=>[r,Object.fromEntries(fam.map(p=>[p.id,2]))]),...nie.filter(r=>!lieb.includes(r)).map(r=>[r,{[id]:-1}])]));const n2=nie.filter(r=>lieb.includes(r)).length;
console.log('Bewertung Lieblinge/Nicht mehr ohne',ohne.join('/'),'mit',mit.join('/'),'doppelt',n2);let F=0;for(let i=0;i<10;i++)for(const[k,s]of Object.entries(generate(null,fam,{...set,noten:Object.fromEntries(nie.map(r=>[r,{[id]:-1}]))}).slots))F+=att(fam[0],k)&&nie.includes(s.r);if(F||mit[0]<=ohne[0]*1.5||mit[0]>70)throw'Bewertung '+F}
// Einzelne Einlage ändern: gilt nur für diese Person, Verbotenes wird nie genommen, Basis lässt sich tauschen
{let n=0,z=0;for(const r of REC){const e=fam.map(p=>einlagen(r,p)),i=e.findIndex(x=>x.gut.length+x.mehr.length>1);if(i<0)continue;const a=solve(r,fam,{},9);if(a.fail)continue;const alle=[...e[i].gut,...e[i].mehr];for(const o of alle.slice(0,6)){const x=solve(r,fam.map((p,j)=>j===i?{...p,opt:o}:p),{},9);if(x.fail||x.groups.find(g=>g.ps.some(p=>p.id===fam[i].id)).o!==o||x.groups.flatMap(g=>g.ps).length!==fam.length)throw'Einlage '+r.id+' '+o;n++}
const v=fam.findIndex(p=>p.diet!=='alles');if(v>=0){const x=solve(r,fam.map((p,j)=>j===v?{...p,opt:'huhn'}:p),{},9);if(x.groups.find(g=>g.o==='huhn')?.ps.some(p=>p.id===fam[v].id))throw'verboten '+r.id}
for(const[id]of a.base){const t=basisTausch(id,a.base.map(b=>b[0]),fam)[0];if(!t)continue;const x=solve(r,fam,{},9,{[id]:t});if(r.base.some(b=>b[0]===id)&&(x.fail||!x.base.some(b=>b[0]===t)))throw'Tausch '+r.id+id;z++}}console.log('Komponenten geprüft',n,'Basis',z)}
// Abneigungen einer Person: nichts planen, das davon lebt, und Kleines nur für diese Person weglassen
{const al=[0,1,2,3,4,5,6],P=(id,diet,avoid=[])=>({id,name:id,diet,size:'M',likes:[],avoid,no:[],ziel:[],famZiel:['protein'],meals:{f:[],m:al,a:al}}),F=[P('a','alles'),P('b','alles'),P('c','alles'),P('j','veg',['tomate','paprika','pilze','zwiebel','sellerie'])],se={...DEF,stores:['migros','coop']};
let n=0,t=0,z=0;const h={};for(let i=0;i<5;i++){const d=derive(generate(null,F,se),F,se);for(const k in d){const x=d[k];n++;if(!x.groups)throw'leer '+k;if(x.verlust>=.9)throw'Kern fehlt: '+x.r.n;if(/champignon|pilz|tomate|peperoni|zwiebel/i.test(x.r.n))throw'Name: '+x.r.n;t+=x.swaps.some(w=>w.from!=='bruehe');z+=x.hit>=.79;for(const[id]of x.base)if(!okIng(F[3],id)&&!x.ohne[id]?.includes('j'))throw'bekommt '+id;const e=haupt(x);h[e]=(h[e]||0)+1}}
const c=choices('0a',null,F,se).find(x=>x.ohne.zwiebel),am=amounts(c),b=c.base.find(b=>b[0]==='zwiebel')[1];if(Math.abs(am.zwiebel-b*3)>.1)throw'Menge separat';
console.log('Abneigungen: Mahlzeiten',n,'ersetzt',t,'Ziel erreicht',z,'häufigste Einlage',Math.max(...Object.values(h)));if(t>n*.25||z<n*.9||Math.max(...Object.values(h))>n*.4)throw'Abneigungen'}

// Ausgewogene Woche: nichts öfter als nötig, Reste trotzdem brauchen
{const al=[0,1,2,3,4,5,6],F=['a','b','c'].map(id=>({id,name:id,diet:id==='c'?'veg':'alles',size:'M',likes:[],avoid:[],no:[],ziel:[],famZiel:['protein'],meals:{f:[],m:[0,1,2,3,4],a:al}})),se={...DEF,stores:['migros','coop']};let zu=0,n=0,rw=0;const W=6;
for(let w=0;w<W;w++){const d=derive(generate(null,F,se),F,se),z={};for(const k in d){if(!d[k].groups)throw'leer';for(const[t]of teile(d[k]))z[t]=(z[t]||0)+1}n+=Object.keys(z).filter(t=>t[0]==='g').length;zu+=Object.values(z).filter(v=>v>4).length;rw+=restWert(d,shop(need(d),se))}
console.log('Ausgewogen: Gemüsesorten',(n/W).toFixed(1),'öfter als 4-mal',zu,'Reste CHF',(rw/W).toFixed(1));if(zu>1||n/W<6.5||rw/W>32)throw'Ausgewogen'}

// Vorrat: 5 kg Kartoffeln gekauft, 3 kg gebraucht, nächste Woche sind 2 kg da und kosten nichts mehr
{const X=(id,n)=>({r:{},base:[[id,n]],ps:[{size:'M'}],groups:[],extras:[]}),f=amounts(X('reis',100)).reis/100,mk=(id,n)=>X(id,n/f),se={...DEF,stores:['denner'],prices:{denner_kartoffeln:{p:6,q:5000}}};
const d1={'0a':mk('kartoffeln',2000),'4a':mk('kartoffeln',1000)},i1=shop(need(d1,se),se),V=restVorrat(d1,i1,[],[]);if(i1[0].c!==6||V.length!==1||Math.abs(V[0].a-2000)>1||V[0].bis!==14)throw'Vorrat 1 '+JSON.stringify([i1,V]);
const s2={...se,vorrat:V},d2={'1a':mk('kartoffeln',1500)},n2=need(d2,s2);if(n2.kartoffeln)throw'Vorrat 2';const V2=restVorrat(d2,shop(n2,s2),V,[]);if(Math.abs(V2[0].a-500)>1||V2[0].bis!==7)throw'Vorrat 3 '+JSON.stringify(V2);
const n3=need({'1a':mk('kartoffeln',800)},{...se,vorrat:V2});if(Math.abs(n3.kartoffeln-300)>1)throw'Vorrat 4';
const alt=[{id:'sahne',a:100,bis:1}],n4=need({'0a':mk('sahne',50),'3a':mk('sahne',80)},{...se,vorrat:alt});if(Math.abs(n4.sahne-80)>1)throw'Vorrat 5';
const leer=restVorrat({},[],V2,[]);if(leer[0].bis!==0||restVorrat({},[],restVorrat({},[],leer,[]),[]).length)throw'Vorrat 6';
const g=generate(null,fam,{...set,vorrat:[{id:'karotte',a:600,bis:5},{id:'feta',a:100,bis:2}]});if(!Object.values(g.slots).some(s=>s.r))throw'Vorrat 7';console.log('Vorrat ok')}
// Aktionen: zählen nur, wenn günstiger, rechtzeitig und im gewählten Laden; Zuordnung und Mengen aus echten Texten
{const X=n=>({r:{},base:[['kartoffeln',n]],ps:[{size:'M'}],groups:[],extras:[]}),se={...DEF,stores:['denner'],prices:{denner_kartoffeln:{p:4,q:2500}}},ak=(p,q,v)=>({...se,aktion:{denner_kartoffeln:[{id:'kartoffeln',p,q,v,bis:'2099-01-01'}]}}),c=(d,s)=>shop(need(d,s),s)[0];
if(c({'0a':X(1000)},se).c!==4||c({'0a':X(1000)},ak(3,2500,0)).c!==3||c({'0a':X(1000)},ak(3,2500,3)).c!==4||c({'4a':X(1000)},ak(3,2500,3)).c!==3||c({'0a':X(1000)},ak(3,1000,0)).c!==4||c({'0a':X(1000)},{...ak(1,2500,0),stores:['migros']}).price?.ak)throw'Aktion Preis';
import('./aktionen.mjs').then(m=>{const Z=[['IP-SUISSE Kartoffeln','kartoffeln'],['Süsskartoffeln','suesskartoffel'],['Pringles Chips Paprika',null],['Denner Schweinsnierstück',null],['FISHER\'S CHOICE ASC Pangasius-Knusperli XXL',null],['Salatgurke','gurke'],['Eisbergsalat','salat'],['Apfel Berliner 10er',null],['NAUTICA Bio Räucherlachs','raeucherlachs'],['Orangen blond','orange'],['FERRERO Kinder Riegel',null],['QUALITÉ SUISSE Naturjoghurt 3,5%','joghurt'],['Hirz Joghurt',null],['Bio Tofu geräuchert','raeuchertofu']];
for(const[n,id]of Z)if(m.zutat(n)!==id)throw'Zuordnung '+n+' '+m.zutat(n);const M=[['festkochend, 2,5 kg','kartoffeln',2500],['geschnitten, 2 x 150 g','schinken',300],['Spanien, per kg','orange',1000],['Spanien, per Stück','gurke',400],['am Stück, ca. 900 g, per 100 g','schwein',0],['Pro 500 g 100 g = 0.40','tomaten',500]];for(const[t,i,q]of M)if(m.menge(t,ING[i])!==q)throw'Menge '+t+' '+m.menge(t,ING[i]);
const h='<h2>A</h2><div>24.12.–30.12.2026</div><div class="product-item stretch-link x"><a href="/de/aktionen/k~p1?v=2"><h3 class="product-item__title">Kartoffeln</h3></a><div class="product-item__subline">2,5 kg</div><span class="price-tag__final-price">–.99</span><span class="price-tag__instead">statt 4.–</span></div><h2>B</h2>',a=m.dennerAktionen(h);if(a.length!==1||a[0].p!==.99||a[0].alt!==4||a[0].von!=='2026-12-24'||a[0].bis!=='2026-12-30')throw'Denner '+JSON.stringify(a);console.log('Aktionen ok')}).catch(e=>{console.error(e);process.exit(1)})}
