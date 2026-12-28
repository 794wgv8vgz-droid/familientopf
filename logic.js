// Reine Rechenlogik: keine Oberfläche, keine Speicherung
const SIZE={S:.65,M:1,L:1.35};
const DEF={stores:[],custom:[],aisle:{},item:{},mode:'billig',maxTime:0,zeit:{},ziel:[],maxVar:3,budget:0,stil:'einfach',have:[],prices:{}};
const blocks=p=>new Set([...(DIETS[p.diet]||DIETS.alles)[1],...(p.avoid||[])]);
const okIng=(p,id)=>{if((p.no||[]).includes(id))return false;const b=blocks(p);return!ING[id].tags.some(t=>b.has(t))};
const okAll=(ps,id)=>ps.every(p=>okIng(p,id));
function pref(p,o,used){const t=ING[o].tags,l=p.likes||[];return(t.some(x=>l.includes(x))?2:0)+(p.diet==='alles'&&(t.includes('fleisch')||t.includes('fisch'))?.6:0)-.5*(used[o]||0)+goalPref(p,o)}
// Hier ist der Ersatz praktisch gleichwertig
const GLEICH=new Set('spaghetti penne hoernli mie sojasauce sahne milch butter paniermehl bruehe zitrone'.split(' '));
// Eine gemeinsame Basis finden und die wenigsten Extra-Pfannen, mit denen alle etwas bekommen
// Gemüse, das nur einzelne nicht essen, bleibt für die anderen drin und wird separat gemacht. In Suppen und Eintöpfen geht das nur mit Zwiebeln und Knoblauch
const einTopf=r=>r.carb==='suppe'||/suppe|eintopf|curry|topf\b|gumbo|gulasch|chili|dal\b/i.test(r.n);
const separat=(r,id)=>id==='zwiebel'||id==='knoblauch'||ING[id].a==='G'&&!ING[id].tags.includes('kartoffel')&&id!=='zitrone'&&!einTopf(r);
// Wovon ein Gericht lebt: was im Namen steht oder mindestens 30 % des Gemüses ausmacht. Fehlt das jemandem, passt das Gericht nicht
const IMNAMEN={champignon:/pilz|champign|stroganoff/i,tomaten:/tomat|pizza|shakshuka|caprese/i,passata:/tomat|bolognes|rag[uù]|pizza/i,paprika:/peperoni|fajita|ratatouille/i,karotte:/rüebli/i,kraut:/kabis|kohl|coleslaw/i,zwiebel:/zwiebel/i,lauch:/lauch/i};
const wichtig=(r,id)=>{const w=r.wi??={};if(id in w)return w[id];const st=ING[id].n.toLowerCase().split(/[ ,(]/)[0].slice(0,6);if((IMNAMEN[id]||{test:t=>t.toLowerCase().includes(st)}).test(r.n))return w[id]=true;
  if(id==='zwiebel'||id==='knoblauch'||ING[id].a!=='G'||ING[id].tags.includes('kartoffel'))return w[id]=false;const g=r.base.filter(([i])=>ING[i].a==='G'&&!ING[i].tags.includes('kartoffel')&&i!=='zwiebel'&&i!=='knoblauch'),s=g.reduce((t,b)=>t+b[1],0);return w[id]=g.find(b=>b[0]===id)?.[1]/s>=.3};
// p.opt = von Hand gewählte Einlage dieser Person, tau = getauschte Zutaten der gemeinsamen Basis {alt:neu}
function solve(r,ps,used={},maxVar=3,tau={}){
  if(!ps.length)return null;
  const ohne={};let verlust=0;const base=[],swaps=[],ids=new Set(r.base.map(b=>b[0]));
  for(const[id,amt]of r.base){
    const tz=tau?.[id];if(tz&&ING[tz]&&!ids.has(tz)&&okAll(ps,tz)){base.push([tz,amt]);ids.add(tz);swaps.push({from:id,to:tz,why:[]});continue}
    if(okAll(ps,id)){base.push([id,amt]);continue}
    const why=ps.filter(p=>!okIng(p,id)).map(p=>p.name);
    if(id===r.core)return{fail:id,why};
    if(wichtig(r,id)&&!GLEICH.has(id))verlust+=1;
    if(why.length*2<=ps.length&&separat(r,id)){ohne[id]=ps.filter(p=>!okIng(p,id)).map(p=>p.id);base.push([id,amt]);verlust+=id==='zwiebel'||id==='knoblauch'?.02:.08*why.length;continue}
    // Im Teig ersetzt Apfelmus das Ei (60 g je Ei), sonst gibt es dafür keinen Ersatz
    const teig=id==='ei'&&ids.has('mehl');const cand=teig?['apfelmus']:SUB[id]||(ING[id].a==='G'&&!ING[id].tags.includes('kartoffel')&&ING[id].u==='g'?VEG.filter(v=>!ids.has(v)):[]);
    const to=cand.find(c=>c===null||okAll(ps,c));
    if(to===undefined)return{fail:id,why};
    if(to){base.push([to,teig?amt*60:amt]);ids.add(to)}
    if(!GLEICH.has(id))verlust+=id==='zwiebel'||id==='knoblauch'?.06:.3;swaps.push({from:id,to,why});
  }
  const fest=ps.map(p=>p.opt&&PRO[p.opt]&&okIng(p,p.opt)?p.opt:null),can=ps.map((p,i)=>fest[i]?[fest[i]]:r.opts.filter(o=>okIng(p,o)));
  const no=can.findIndex(c=>!c.length);if(no>=0)return{fail:'opts',why:[ps[no].name]};
  const n=r.opts.length,pr=ps.map((p,i)=>Object.fromEntries(can[i].map(o=>[o,pref(p,o,used)])));let best=null;
  for(let m=1;m<1<<n;m++){
    const set=r.opts.filter((_,i)=>m>>i&1);let s=0,pick=[];
    for(let i=0;i<ps.length;i++){if(fest[i]){pick.push(fest[i]);continue}const c=can[i].filter(o=>set.includes(o));if(!c.length){pick=null;break}
      let bo=c[0],bs=-99;for(const o of c){const v=pr[i][o];if(v>bs){bs=v;bo=o}}pick.push(bo);s+=bs}
    if(!pick)continue;const k=new Set(pick).size;if(!fest.some(Boolean)&&k<set.length)continue;
    s-=(k-1)*1+(k>maxVar?100*(k-maxVar):0);
    if(!best||s>best.s)best={s,pick};
  }
  const groups=[];ps.forEach((p,i)=>{const o=best.pick[i];let g=groups.find(g=>g.o===o);if(!g)groups.push(g={o,ps:[]});g.ps.push(p)});
  const extras=r.ex.map(([id,amt])=>({id,amt,ps:ps.filter(p=>okIng(p,id)),not:ps.filter(p=>!okIng(p,id))})).filter(e=>e.ps.length);
  const carbLike=ps.filter(p=>(p.likes||[]).includes(r.carb)).length;
  const x={r,base,swaps,ohne,verlust,groups,extras,ps,score:(best.s+carbLike*1.2)/ps.length-Math.min(verlust,1)*8};x.hit=1;if(ps.some(p=>goalsOf(p).length)){x.hit=hitShare(x);x.score+=6*x.hit}return x;
}
// por = Portionen für diese Person: 1 beim Essen, dazu was sie für morgen mitnimmt
const size=p=>(SIZE[p.size]||1)*(p.por??1);
const sum=ps=>ps.reduce((a,p)=>a+size(p),0);
// Portion nach Ziel: bei Protein mehr Einlage, bei wenig Kalorien oder Kohlenhydraten weniger Sättigungsbeilage und mehr Gemüse
const STARCH=new Set('reis risotto spaghetti penne gfpasta mie reisnudeln gnocchi couscous polenta kartoffeln suesskartoffel wraps fladenbrot brot pizzateig hoernli spaetzli lasagne gerste bulgur quinoa roesti blaetterteig kuchenteig mehl broetchen tortelloni haferflocken cornflakes'.split(' '));
const baseF=(p,id)=>{const z=goalsOf(p);return STARCH.has(id)?(z.includes('carb')?.35:z.includes('leicht')?.7:z.includes('protein')?.8:1):VEG.includes(id)&&(z.includes('carb')||z.includes('leicht'))?1.3:1};
const optF=p=>{const z=goalsOf(p);return z.includes('protein')?1.5:z.includes('carb')?1.25:1};
const oilF=p=>goalsOf(p).includes('leicht')?.5:1;
const isst=(x,p,id)=>!x.ohne?.[id]?.includes(p.id),baseA=(x,id,a)=>a*x.ps.reduce((s,p)=>s+(isst(x,p,id)?size(p)*baseF(p,id):0),0),optA=g=>PRO[g.o][0]*g.ps.reduce((s,p)=>s+size(p)*optF(p),0);
function amounts(x){const m={};const add=(id,a)=>m[id]=(m[id]||0)+a;
  x.base.forEach(([id,a])=>add(id,baseA(x,id,a)));x.groups.forEach(g=>add(g.o,optA(g)));x.extras.forEach(e=>add(e.id,e.amt*sum(e.ps)));return m}
// Nährwerte einer Portion [kcal, Protein, Kohlenhydrate, Fett]; Hauptgerichte mit 10 ml Öl
function nutr(x,p){const t=x.r.f?[0,0,0,0]:[90*oilF(p),0,0,10*oilF(p)],add=(id,a)=>{const f=ING[id].u==='Stück'?a:a/100;for(let i=0;i<4;i++)t[i]+=NW[id][i]*f};
  x.base.forEach(([id,a])=>isst(x,p,id)&&add(id,a*baseF(p,id)));const g=x.groups.find(g=>g.ps.includes(p));add(g.o,PRO[g.o][0]*optF(p));x.extras.forEach(e=>{if(e.ps.includes(p))add(e.id,e.amt)});return t.map(v=>v*(SIZE[p.size]||1))}
const kcal=(x,p)=>Math.round(nutr(x,p)[0]/10)*10;
// Ziele: Protein ab 20 % der Energie (Schwelle für „proteinreich“ im Lebensmittelrecht); die anderen Grenzen sind unsere, je normale Portion
const ZIELE={protein:['Proteinreich','mindestens 20 % der Kalorien aus Protein'],leicht:['Kalorienarm','höchstens 550 kcal, beim Frühstück 350'],carb:['Wenig Kohlenhydrate','höchstens 45 g, beim Frühstück 30 g']};
const goalsOf=p=>[...new Set([...(p.ziel||[]),...(p.famZiel||[])])];
function hits1(x,p,z){const n=nutr(x,p),s=SIZE[p.size]||1;return z==='protein'?n[1]*4>=n[0]*.2:z==='leicht'?n[0]/s<=(x.r.f?350:550):n[2]/s<=(x.r.f?30:45)}
const hitsAll=x=>x.ps.every(p=>goalsOf(p).every(z=>hits1(x,p,z)));
const hitShare=x=>{const q=x.ps.flatMap(p=>goalsOf(p).map(z=>hits1(x,p,z)));return q.length?q.filter(Boolean).length/q.length:1};
function goalPref(p,o){let v=0;const f=ING[o].u==='Stück'?PRO[o][0]:PRO[o][0]/100,[k,e,c]=NW[o].slice(0,3).map(n=>n*f);for(const z of goalsOf(p))v+=z==='protein'?e/8:z==='leicht'?-k/120:-c/12;return v}
// Wer isst wann: meals = {f:[Tage], m:[Tage], a:[Tage]}; ältere Profile hatten nur days
const att=(p,k)=>(p.meals?p.meals[k[1]]||[]:k[1]==='a'?p.days||[0,1,2,3,4,5,6]:[]).includes(+k[0]);
const recsFor=k=>REC.filter(r=>!!r.f===(k[1]==='f'));
const eaters=(people,k,slot)=>people.flatMap(p=>{const da=att(p,k)&&!(slot?.out||[]).includes(p.id),m=slot?.mit?.[p.id]||0;const o=slot?.opt?.[p.id],q=o?{...p,opt:o}:p;return m?[{...q,por:da+m,nimmt:m,da}]:da?[q]:[]});
const slotKeys=people=>[0,1,2,3,4,5,6].flatMap(d=>['f','m','a'].map(m=>d+m)).filter(k=>people.some(p=>att(p,k)));
function derive(plan,people,set){const used={},out={};
  for(const k of slotKeys(people)){const s=plan?.slots?.[k],ps=eaters(people,k,s),r=s&&REC.find(r=>r.id===s.r);
    if(!r||!ps.length){out[k]={ps,empty:true,...(s?.eigen&&ps.length?{eigen:s.eigen}:{})};continue}
    let x=solve(r,ps,used,set.maxVar,s.tau);if(x.fail){out[k]={ps,r,...x};continue}
    // Abwechslung bei den Einlagen nur, wenn die Nährwertziele dabei gleich gut erreicht werden
    if(x.hit<1){const y=solve(r,ps,{},set.maxVar,s.tau);if(y.hit>x.hit+.001)x=y}
    x.groups.forEach(g=>used[g.o]=(used[g.o]||0)+1);out[k]=x}
  return out}
// Vorrat: was aus früheren Wochen noch da ist, [{id,a,bis}], bis = letzter guter Tag, 0 = Montag dieser Woche. Wird tageweise zuerst gebraucht
function ausVorrat(dv,vor,have=[]){const L=(vor||[]).filter(v=>v.bis>=0&&!have.includes(v.id)).map(v=>({...v})),t={};
  if(L.length)for(const k of Object.keys(dv).sort((a,b)=>a[0]-b[0]||MT[a[1]]-MT[b[1]])){if(!dv[k].groups)continue;const a=amounts(dv[k]);for(const v of L)if(a[v.id]&&+k[0]<=v.bis&&v.a>0){const n=Math.min(v.a,a[v.id]-(t[k]?.[v.id]||0));v.a-=n;(t[k]??={})[v.id]=(t[k][v.id]||0)+n}}
  return{t,L}}
// Was gekauft werden muss: Bedarf minus Vorrat
const ERST=Symbol('erster Tag');
function need(dv,set){const e={},m={[ERST]:e},{t}=ausVorrat(dv,set?.vorrat,set?.have);for(const k in dv)if(dv[k].groups){const a=amounts(dv[k]);for(const id in a){const n=a[id]-(t[k]?.[id]||0);if(n>a[id]*.02){m[id]=(m[id]||0)+n;e[id]=Math.min(e[id]??6,+k[0])}}}return m}
// Belegter Preis je Laden: eigener Eintrag vor hinterlegtem Preis; q = Packungsgrösse in der Einheit der Zutat
const normalPreis=(id,s,set)=>s&&((set.prices||{})[s.id+'_'+id]||PRICES[id]?.[s.id])||null;
// Aktion, wenn sie pro Menge günstiger ist und spätestens am Tag gilt, an dem die Zutat zum ersten Mal gebraucht wird (erst = 0 Montag). set.aktion = {laden_zutat:[{p,q,alt,n,v,bis,...}]}
const priceOf=(id,s,set,erst=6)=>{let b=normalPreis(id,s,set);const L=s&&set.aktion?.[s.id+'_'+id];if(L)for(const a of L)if(a.v<=erst&&(!b||a.p/a.q<b.p/b.q))b={...a,ak:true};return b};
const packs=(id,a,q)=>Math.max(1,Math.ceil(a/(q||ING[id].pack)-.04));
const costAt=(id,a,s,set,e)=>{const p=priceOf(id,s,set,e);return p?packs(id,a,p.q)*p.p:null};
const stores=set=>[...STORES,...set.custom].filter(s=>set.stores.includes(s.id));
const carries=(s,i)=>s.t==='m'?i.a==='G':!(s.t==='d'&&i.sp);
function shop(m,set){const ss=stores(set),items=Object.keys(m).filter(id=>!set.have.includes(id)).map(id=>({id,a:m[id],e:m[ERST]?.[id]??6}));
  const n=s=>items.filter(i=>priceOf(i.id,s,set)).length*100+items.filter(i=>carries(s,ING[i.id])).length;
  const order=ss.map(s=>[s,set.mode==='wenig'?-n(s):TYPES[s.t][1]]).sort((a,b)=>a[1]-b[1]).map(x=>x[0]);
  for(const it of items){const i=ING[it.id],can=order.filter(s=>carries(s,i)||priceOf(it.id,s,set)),pr=can.filter(s=>priceOf(it.id,s,set));
    // günstigster Laden mit belegtem Preis, bezahlt werden ganze Packungen
    const cheap=set.mode==='wenig'?can[0]:pr.sort((a,b)=>costAt(it.id,it.a,a,set,it.e)-costAt(it.id,it.a,b,set,it.e))[0];
    it.s=ss.find(s=>s.id===set.item[it.id])||can.find(s=>s.id===set.aisle[i.a])||cheap||can[0]||order.find(s=>s.t!=='m')||order[0]||null;
    it.price=priceOf(it.id,it.s,set,it.e);it.n=packs(it.id,it.a,it.price?.q);it.maybe=!!it.s&&!it.price&&!carries(it.s,i);it.c=it.price?it.n*it.price.p:0}
  return items}
// Zeit zum Kochen: für diesen Wochentag, sonst für diese Mahlzeit, 0 = egal
const timeFor=(set,k)=>{const z=set.zeit||{};return z[k]??z[k[1]]??set.maxTime??0};
// So viele Tage nach dem Öffnen oder Anschneiden soll etwas aufgebraucht sein (unsere vorsichtigen Richtwerte, gekühlt). Was hier fehlt, hält länger als die Woche.
const HALT={sahne:3,milch:3,reiscuisine:3,reisdrink:4,haferdrink:4,joghurt:4,sojajoghurt:4,kokosjoghurt:4,quark:3,kokosmilch:3,passata:4,mais:3,ananas:3,kichererbsen:3,kidney:3,wbohnen:3,thunfisch:1,
salat:3,gurke:4,tomaten:5,brokkoli:4,champignon:3,zucchini:5,paprika:5,aubergine:4,lauch:5,avocado:1,blumenkohl:4,kuerbis:5,randen:4,fenchel:5,
huhn:1,hack:1,rind:1,schwein:1,schenkel:1,wurst:1,cervelat:2,speck:3,schinken:3,salami:5,raeucherlachs:2,tofu:3,raeuchertofu:3,veghack:2,vegwurst:2,falafel:3,hummus:3,
feta:4,mozzarella:2,halloumi:4,reibekaese:5,kaesescheiben:5,fondue:2,tortelloni:2,gnocchi:2,spaetzli:3,pizzateig:1,blaetterteig:1,kuchenteig:1,broetchen:3,brot:4,fladenbrot:2,wraps:4};
// Alles andere: ungefähre Haltbarkeit in Tagen ab dem Anbrechen (unsere vorsichtigen Richtwerte)
const LANG={kartoffeln:21,suesskartoffel:14,karotte:14,zwiebel:28,knoblauch:28,kraut:14,zitrone:14,apfel:21,banane:5,orange:14,ei:14,butter:21,hartkaese:21,apfelmus:7,pesto:7};
const haelt=id=>HALT[id]??LANG[id]??({T:60,V:180,K:7,G:7}[ING[id].a]||3);
// Was am Ende der Woche übrig ist: gekaufte Packungen minus Verbrauch, plus nicht gebrauchter Vorrat. Tage danach auf die neue Woche umgerechnet
function restVorrat(dv,items,vor,have){const{t,L}=ausVorrat(dv,vor,have),out=[...L.filter(v=>v.a>0),...(vor||[]).filter(v=>v.bis<0)];
  for(const it of items){const Q=it.price?.q||ING[it.id].pack,B=it.n*Q;let s=0,p=0,d=6;for(const k of Object.keys(dv).sort((a,b)=>a[0]-b[0]||MT[a[1]]-MT[b[1]])){if(!dv[k].groups)continue;const n=(amounts(dv[k])[it.id]||0)-(t[k]?.[it.id]||0);if(n<=0)continue;s+=n;const c=Math.ceil(s/Q-.04);if(c>p){p=c;d=+k[0]}}
    const r=B-s;if(r>Q*.12)out.push({id:it.id,a:r,bis:d+haelt(it.id)})}
  // älter als eine Woche über der Zeit wird vergessen
  return out.map(v=>({...v,bis:v.bis-7})).filter(v=>v.bis>=-7&&(ING[v.id].u!=='Stück'||v.a>=.75))}
const FROST=new Set('huhn hack rind schwein schenkel wurst speck brot broetchen fladenbrot wraps blaetterteig kuchenteig pizzateig reibekaese spaetzli gnocchi tortelloni'.split(' '));
const MT={f:0,m:1,a:2};
// Verfolgt offene Packungen durch die Woche: wann geöffnet, wann der Rest gebraucht wird, was am Ende übrig ist
function reste(dv,items,vor){const{t:VT}=ausVorrat(dv,vor),q={},pr={};for(const i of items){q[i.id]=i.price?.q||ING[i.id].pack;pr[i.id]=i.price?.p||0}
  const L={};for(const k of Object.keys(dv).sort((a,b)=>a[0]-b[0]||MT[a[1]]-MT[b[1]])){if(!dv[k].groups)continue;const a=amounts(dv[k]);
    for(const id in a){const h=HALT[id],Q=q[id];if(!h||!Q)continue;const d=+k[0],o=(L[id]??=[]);let n=a[id]-(VT[k]?.[id]||0),c=o.at(-1);if(n<=0)continue;
      if(c&&c.left>0&&d-c.d<=h){const t=Math.min(n,c.left);c.left-=t;n-=t;c.uses.push([k,t])}
      // kleine Rundungen wie beim Einkauf: 4 % mehr als eine Packung zählt nicht als neue Packung
      if(n>Q*.04){const p=Math.ceil(n/Q-.04);o.push({d,k,left:Math.max(0,p*Q-n),uses:[[k,n]]})}}}
  const out=[];for(const id in L)for(const c of L[id]){const f=c.left/q[id];if(f>.12)out.push({id,k:c.k,d:c.d,bis:c.d+HALT[id],left:c.left,wert:f*pr[id],uses:c.uses});else if(c.uses.length>1)out.push({id,k:c.k,d:c.d,bis:c.d+HALT[id],left:0,wert:0,uses:c.uses})}
  return out.sort((a,b)=>b.wert-a.wert)}
// Erster Tag, an dem eine Zutat mit Ablaufdatum gebraucht wird, sofern rechtzeitig
const wegAm=(dv,id,bis)=>Object.keys(dv).find(k=>+k[0]<=bis&&dv[k].groups&&amounts(dv[k])[id]);
const restWert=(dv,items,vor)=>reste(dv,items,vor).reduce((s,x)=>s+(x.left?x.wert||.5:0),0);
function choices(k,plan,people,set){const ps=eaters(people,k,{...plan?.slots?.[k],opt:null});return recsFor(k).map(r=>solve(r,ps,{},set.maxVar)).filter(x=>x&&!x.fail)}
// Bewertungen set.noten[gericht][person]: 2 Liebling, 1 gut, -1 nicht mehr. Ein „nicht mehr" von jemandem, der mitisst, zählt für alle
const haupt=x=>x.groups.reduce((a,g)=>g.ps.length>a.ps.length?g:a).o;
const noteFor=(x,n)=>{const v=x.ps.map(p=>n?.[x.r.id]?.[p.id]||0);return v.includes(-1)?-1:v.reduce((a,b)=>a+b,0)/(v.length||1)};
// Ausgewogene Woche: Ein zweites Mal ist erwünscht (Reste brauchen), ab dem dritten Mal wird es zunehmend teurer. Gleiches direkt hintereinander zählt extra
const STUFE=[0,.3,2,4.5,8,12];
const teile=x=>x.teile??=[...x.base.map(b=>b[0]).filter(i=>ING[i].a==='G'&&!ING[i].tags.includes('kartoffel')&&!['zwiebel','knoblauch','zitrone'].includes(i)).map(i=>['g'+i,1]),['c'+(x.r.carb==='suesskartoffel'?'kartoffel':x.r.carb),1.1],...x.groups.map(g=>['o'+g.o,.35+.65*g.ps.length/x.ps.length])];
const gleich=(x,d,z)=>{let s=0;for(const[t,w]of teile(x)){const e=z[t];if(e)s+=w*(STUFE[Math.min(e.n,5)]+(e.d.some(t=>Math.abs(d-t)<=1)?1.3:0))}return s};
const zaehl=(x,d,z)=>{for(const[t]of teile(x)){const e=z[t]??={n:0,d:[]};e.n++;e.d.push(d)}};
function generate(old,people,set,only){let best=null;const keys=slotKeys(people),feas={},spar=set.reste!==false,war=set.war||[],weg=Object.entries(set.weg||{}),hat=x=>x.hat??=amounts(x);
  keys.forEach(k=>{const c0=choices(k,old,people,set),c1=c0.filter(x=>noteFor(x,set.noten)>=0),c2=c1.length?c1:c0,c3=c2.filter(x=>x.verlust<.9),c=c3.length>=8?c3:c2;const m=timeFor(set,k),q=m?c.filter(x=>x.r.t<=m):c,f=Math.min(...c.map(x=>x.r.t));const t=q.length?q:c.filter(x=>x.r.t===f);const top=Math.max(...t.map(x=>x.hit));feas[k]=t.filter(x=>x.hit>=top-.21);
    // bei sehr wenigen Treffern die nächstbesten dazu, damit nicht jeden Tag dasselbe kommt
    if(feas[k].length<8)feas[k]=[...t].sort((a,b)=>b.hit-a.hit||b.score-a.score).slice(0,8)});
  // Packungsgrösse und Preis der frischen Zutaten, damit angebrochene Packungen bevorzugt gebraucht werden
  const PK={};if(spar)for(const i of shop(Object.fromEntries(Object.keys(HALT).map(id=>[id,1])),{...set,have:[]}))PK[i.id]=[i.price?.q||ING[i.id].pack,i.price?.p||1];
  const fr=x=>x.fr??=Object.entries(amounts(x)).filter(([id])=>PK[id]);
  // Stil: „einfach" plant bekannte Gerichte und an einem Abend der Woche etwas Besonderes
  const as=keys.filter(k=>k[1]!=='f'),frei=as.length>3?as[Math.random()*as.length|0]:null,st=(r,k)=>{const s=r.stil||0;return set.stil==='bunt'?s*.2:set.stil==='gemischt'?-s*.6:!only&&k===frei?(s?1:-3):s===2?-7:s?-2:0};
  // was schon feststeht, zählt von Anfang an mit, auch spätere Tage
  const fest=keys.filter(k=>k[1]!=='f'&&old?.slots?.[k]&&(only?k!==only:old.slots[k].lock)).map(k=>{const o=old.slots[k],r=REC.find(r=>r.id===o.r),x=r&&solve(r,eaters(people,k,o),{},set.maxVar,o.tau);return x&&!x.fail?[x,+k[0]]:null}).filter(Boolean);
  const start=Date.now();for(let t=0;t<(only?(spar?12:1):set.budget?160:spar?80:40);t++){if(t>=20&&Date.now()-start>1200)break;// auf langsamen Handys früher fertig
    const muss=new Map(weg),auf={},ak=new Set(set.akIds||[]),da=new Map((set.vorrat||[]).filter(v=>v.bis>=0&&!HALT[v.id]&&LANG[v.id]).map(v=>[v.id,v.bis])),brauch=(x,d,tun)=>{let v=0;for(const[id,a]of fr(x)){const[Q,p]=PK[id],o=auf[id],da=o&&d-o.d<=HALT[id]?o.left:0,g=Math.min(a,da),n=a-g,neu=n>Q*.04?Math.ceil(n/Q-.04)*Q-n:0;v+=g/Q*p;if(tun){if(g)o.left-=g;if(neu||n>Q*.04)auf[id]={d,left:neu}}}return v};const slots={},taken=new Set();let score=0,last=null,cu={},z={},lieb=0;// höchstens drei Lieblinge pro Woche bevorzugen, damit es abwechslungsreich bleibt
    
    // Vorrat aus der letzten Woche: Angebrochenes wird bevorzugt, muss aber nicht vorkommen
    if(spar)for(const v of set.vorrat||[])if(v.bis>=0&&HALT[v.id])auf[v.id]={d:v.bis-HALT[v.id],left:v.a};
    const keep=k=>old?.slots?.[k]&&(only?k!==only:old.slots[k].lock);
    fest.forEach(([x,d])=>zaehl(x,d,z));keys.forEach(k=>{if(keep(k))taken.add(old.slots[k].r)});if(only&&old?.slots?.[only])taken.add(old.slots[only].r);
    for(const k of keys){const o=old?.slots?.[k];
      if(keep(k)){slots[k]={...o};last=REC.find(r=>r.id===o.r);if(last){const x=solve(last,eaters(people,k,o),{},set.maxVar,o.tau);if(x&&!x.fail&&spar)brauch(x,+k[0],1)}continue}
      const d0=+k[0];let b=null,bs=-1e9;for(const x of feas[k]){const n0=noteFor(x,set.noten),no=n0>=1&&lieb>=3?0:n0,v=x.score+(no>=1&&st(x.r,k)<0?0:st(x.r,k))+no*3+Math.random()*2-(x.r.f?x.r.t/12:0)-(taken.has(x.r.id)?20:0)-(last&&last.carb===x.r.carb?2.5:0)-(cu[x.r.cui]||0)*.5-(k[1]==='f'?0:gleich(x,d0,z))+(spar?Math.min(2.5,brauch(x,d0)):0)+(da.size?Math.min(1.2,[...da].filter(([i,b])=>d0<=b&&hat(x)[i]).length*.6):0)+(ak.size?Math.min(1.2,[...ak].filter(i=>hat(x)[i]).length*.4):0)-(war.includes(x.r.id)?5:0)+(muss.size?[...muss].filter(([i,b])=>d0<=b&&hat(x)[i]).length*6:0);if(v>bs){bs=v;b=x}}
      slots[k]={r:b?b.r.id:null,out:o?.out||[],...(o?.mit?{mit:o.mit}:{}),...(o?.dazu?{dazu:o.dazu}:{})};if(b){for(const i of[...da.keys()])if(hat(b)[i])da.delete(i);for(const[i,z]of muss)if(d0<=z&&hat(b)[i])muss.delete(i);if(spar)brauch(b,d0,1);score+=bs;if(noteFor(b,set.noten)>=1)lieb++;taken.add(b.r.id);last=b.r;if(k[1]!=='f')zaehl(b,d0,z);cu[b.r.cui]=(cu[b.r.cui]||0)+1}}
    const p={slots,...(only&&old?.ok?{ok:true}:{}),...(only&&old?.teil?{teil:true}:{})};if(set.budget||spar||weg.length){const dv=derive(p,people,set),it=shop(need(dv,set),set);if(set.budget)score-=Math.max(0,it.reduce((a,i)=>a+i.c,0)-set.budget)*2.5;if(spar)score-=restWert(dv,it,set.vorrat)*1.5;score-=weg.filter(([i,b])=>!wegAm(dv,i,b)).length*12}
    if(!best||score>best.score)best={p,score}}
  return best.p}

// Kassenbon lesen: CSV mit Kopfzeile (Cumulus) oder eingefügter Text. Ergebnis: [{n,p,d,ak,kg}], je Artikel der neuste Eintrag
function parseBon(text){const L=String(text).replace(/^\uFEFF/,'').split(/\r?\n/).map(l=>l.trim()).filter(Boolean),out=[],num=s=>{s=String(s??'').replace(/['’\s]|CHF/gi,'');if(!/^-?\d+([.,]\d+)?-?$/.test(s))return NaN;return parseFloat(s.replace(',','.'))};
  const day=s=>{let m=/(\d{1,2})\.(\d{1,2})\.(\d{4}|\d{2})\b/.exec(s||'');if(m)return`${m[3].length===2?'20'+m[3]:m[3]}-${m[2].padStart(2,'0')}-${m[1].padStart(2,'0')}`;m=/\d{4}-\d\d-\d\d/.exec(s||'');return m?m[0]:''};
  const put=(n,qty,sum,d,ak)=>{n=n.replace(/\s+/g,' ').trim();if(!/[a-zäöü]{3}/i.test(n)||/^(total|summe|zwischentotal|rabatt|cumulus|superpunkte|mwst|rundung|bar|twint|karte|visa|mastercard|bon|rückgeld)\b/i.test(n))return;const kg=qty>0&&qty%1!==0,p=Math.round(sum/(qty>0?qty:1)*100)/100;if(p>0)out.push({n,p,d,ak,kg})};
  const h=L.findIndex(l=>/artikel/i.test(l)&&/[;,\t]/.test(l)&&/umsatz|betrag|preis|total/i.test(l));
  if(h>=0){const sep=[';','\t',','].sort((a,b)=>L[h].split(b).length-L[h].split(a).length)[0],cut=l=>{const o=[];let c='',q=false;for(const x of l)if(x==='"')q=!q;else if(x===sep&&!q){o.push(c);c=''}else c+=x;o.push(c);return o.map(x=>x.trim())};
    const H=cut(L[h]).map(x=>x.toLowerCase()),ix=re=>H.findIndex(x=>re.test(x)),a=ix(/^artikel(?!.*(nr|nummer))/),m=ix(/menge|anzahl/),u=ix(/umsatz|betrag|total/)>=0?ix(/umsatz|betrag|total/):ix(/preis/),k=ix(/^(aktion|rabatt)/),d=ix(/datum/);
    if(a>=0)for(const l of L.slice(h+1)){const c=cut(l);if(c.length!==H.length)continue;const q=m>=0?num(c[m]):1;put(c[a],q,num(c[u]),day(c[d]),k>=0&&Math.abs(num(c[k]))>0)}
  }else{let d='';for(const l of L){const t=day(l);if(t&&!/[a-z]{4}.*\d+[.,]\d\d\s*$/i.test(l.replace(/datum/i,''))){d=t;continue}
    const m=/^(.*?[^\d\s.,-][^\s]*)((?:\s+-?\d+(?:[.,]\d+)?)+)(?:\s+[A-Z0-9])?$/.exec(l.replace(/CHF/g,''));if(!m)continue;const z=m[2].trim().split(/\s+/).map(num);
    if(!/[.,]\d\d(\s|$)/.test(m[2])||z.some(x=>x<0))continue;
    if(z.length===1)put(m[1],1,z[0],d);else if(z.length===2)put(m[1],z[0],z[1],d);else put(m[1],z[0]%1?z[0]:1,z[0]%1?z[0]*z[1]:z[1],d,z.length>3)}}
  const by={};for(const r of out){const k=r.n.toLowerCase();if(!by[k]||r.d>=by[k].d)by[k]=r}return Object.values(by)}
const GUESS=[['reisnudeln',/reisnud/],['reisdrink',/reisdrink|rice drink/],['risotto',/risotto/],['gfpasta',/(gluten|aha).*(penne|spagh|nudel|pasta)/],['spaghetti',/spaghetti/],['penne',/penne/],['hoernli',/h[öo]rnli/],['gnocchi',/gnocchi/],['spaetzli',/sp[äa]tzli/],['lasagne',/lasagne ?(bl|teig)/],['couscous',/couscous/],['polenta',/polenta/],['suesskartoffel',/s[üu]ss?kartoffel/],['roesti',/r[öo]sti/],['kartoffeln',/^(?!.*(chips|stock|salat)).*kartoffel/],['wraps',/wrap|tortilla/],['fladenbrot',/fladenbrot|pita/],['brot',/ruchbrot/],['pizzateig',/pizzateig/],['blaetterteig',/bl[äa]tterteig/],['paprika',/peperoni(?!.*pizza)/],['zucchini',/zucc?hetti|zucchini/],['karotte',/r[üu]ebli|karotte/],['brokkoli',/bro[ck]+oli/],['passata',/passata|passiert/],['tomaten',/^(?!.*(sauce|pelati|p[üu]ree|getrock)).*tomate/],['gurke',/^(?!.*(essig|gew[üu]rz)).*gurke/],['zwiebel',/^(?!.*(bund|r[öo]st)).*zwiebel/],['knoblauch',/knoblauch(?!.*brot)/],['lauch',/^lauch|\blauch/],['aubergine',/aubergine/],['champignon',/champignon/],['spinat',/spinat/],['erbsen',/^(?!.*kicher).*erbsen/],['kraut',/weiss?kabis|weisskohl/],['salat',/kopfsalat|eisberg|lattich/],['avocado',/avocado/],['zitrone',/^zitrone|\bzitronen?$/],['mais',/maisk[öo]rner/],['kokosmilch',/kokos(nuss)?milch/],['tamari',/tamari/],['sojasauce',/soja ?sauce/],['sojajoghurt',/soja.*(jog|yog)/],['bruehe',/bouillon/],['sahne',/halbrahm/],['haferdrink',/hafer ?drink|oat drink/],['milch',/^(?!.*(schok|kokos|reis|butter|kondens)).*(voll|drink)?milch\b/],['reibekaese',/reibk[äa]se/],['kaesescheiben',/k[äa]sescheiben/],['quark',/magerquark/],['joghurt',/jog?h?urt.*nat/],['erdnussbutter',/erdnussbutter|peanut butter/],['erdnuesse',/erdn[üu]sse/],['huhn',/pouletbr/],['hack',/(rind|hack).*(hack|rind)/],['wurst',/^(?!.*veg).*bratwurst/],['speck',/speckw/],['salami',/salami/],['lachs',/lachsfilet/],['thunfisch',/^thon|\bthon\b|thunfisch/],['fischstaebchen',/fischst[äa]bchen/],['garnelen',/crevetten/],['raeuchertofu',/r[äa]uchertofu|tofu ger/],['tofu',/tofu/],['falafel',/falafel/],['kichererbsen',/kichererbsen/],['kidney',/kidney/],['linsen',/linsen.*rot|rote? linsen/],['ei',/\beier\b|freilandei/],['feta',/\bfeta\b/],['halloumi',/hall?oumi/],['mozzarella',/mozzarella/],['bulgur',/bulgur/],['quinoa',/quinoa/],['apfel',/^[äa]pfel|\b[äa]pfel\b/],['blumenkohl',/blumenkohl/],['kuerbis',/k[üu]rbis/],['randen',/randen/],['bohnen',/gr[üu]ne bohnen/],['ananas',/ananas/],['pesto',/pesto/],['rosenkohl',/rosenkohl/],['mango',/mango/],['edamame',/edamame/],['haferflocken',/haferflocken/],['cornflakes',/cornflakes/],['banane',/banane/],['beeren',/beerenmisch/],['konfi',/konfit[üu]re/],['schinken',/hinterschinken/],['hummus',/hummus/],['cervelat',/cervela/],['dorsch',/dorsch/]];
const guessIng=n=>{const t=n.toLowerCase();return(GUESS.find(([,re])=>re.test(t))||[''])[0]};
// Packungsgrösse nur, wenn sie im Artikelnamen steht
function packSize(n,id){const g=ING[id];if(!g)return'';const t=n.toLowerCase().replace(/,/g,'.');if(g.u==='Stück'){const m=/(\d+)\s*(stk|stück|st\b|er\b)/.exec(t)||/\b(\d+)\s*x/.exec(t);return m?+m[1]:''}
  const m=/(?:(\d+)\s*x\s*)?(\d+(?:\.\d+)?)\s*(kg|g|ml|cl|dl|l)\b/.exec(t);if(!m)return'';const f={kg:1000,g:1,ml:1,cl:10,dl:100,l:1000}[m[3]];if((g.u==='g')!==/g$/.test(m[3]))return'';return Math.round((+m[1]||1)*m[2]*f)}

// Vorschläge zum Tauschen einzelner Komponenten: zuerst was zum Gericht vorgesehen ist, dann was in ähnlichen Gerichten vorkommt
function einlagen(r,p){const ok=o=>okIng(p,o),n={};for(const x of REC)if(!!x.f===!!r.f)for(const o of x.opts)n[o]=(n[o]||0)+(x.carb===r.carb?10:1);
  return{gut:r.opts.filter(ok).sort((a,b)=>pref(p,b,{})-pref(p,a,{})),mehr:Object.keys(n).filter(o=>!r.opts.includes(o)&&ok(o)).sort((a,b)=>n[b]-n[a])}}
const TAUSCH=['reis bulgur quinoa couscous polenta gerste risotto spaghetti penne hoernli gfpasta','kartoffeln suesskartoffel'].map(s=>s.split(' '));
function basisTausch(id,ids,ps){const g=TAUSCH.find(g=>g.includes(id))||(VEG.includes(id)?VEG:[]);return g.filter(i=>i!==id&&ING[i]&&!ids.includes(i)&&okAll(ps,i))}
