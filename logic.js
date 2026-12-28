// Reine Rechenlogik: keine Oberfläche, keine Speicherung
const SIZE={S:.65,M:1,L:1.35};
const DEF={stores:[],custom:[],aisle:{},item:{},mode:'billig',maxTime:0,zeit:{},ziel:[],maxVar:3,budget:0,have:[],prices:{}};
const blocks=p=>new Set([...(DIETS[p.diet]||DIETS.alles)[1],...(p.avoid||[])]);
const okIng=(p,id)=>{if((p.no||[]).includes(id))return false;const b=blocks(p);return!ING[id].tags.some(t=>b.has(t))};
const okAll=(ps,id)=>ps.every(p=>okIng(p,id));
function pref(p,o,used){const t=ING[o].tags,l=p.likes||[];return(t.some(x=>l.includes(x))?2:0)+(p.diet==='alles'&&(t.includes('fleisch')||t.includes('fisch'))?.6:0)-.5*(used[o]||0)+goalPref(p,o)}
// Eine gemeinsame Basis finden und die wenigsten Extra-Pfannen, mit denen alle etwas bekommen
function solve(r,ps,used={},maxVar=3){
  if(!ps.length)return null;
  const base=[],swaps=[],ids=new Set(r.base.map(b=>b[0]));
  for(const[id,amt]of r.base){
    if(okAll(ps,id)){base.push([id,amt]);continue}
    const why=ps.filter(p=>!okIng(p,id)).map(p=>p.name);
    if(id===r.core)return{fail:id,why};
    const cand=SUB[id]||(ING[id].a==='G'&&!ING[id].tags.includes('kartoffel')&&ING[id].u==='g'?VEG.filter(v=>!ids.has(v)):[]);
    const to=cand.find(c=>c===null||okAll(ps,c));
    if(to===undefined)return{fail:id,why};
    if(to){base.push([to,amt]);ids.add(to)}
    swaps.push({from:id,to,why});
  }
  const can=ps.map(p=>r.opts.filter(o=>okIng(p,o)));
  const no=can.findIndex(c=>!c.length);if(no>=0)return{fail:'opts',why:[ps[no].name]};
  const n=r.opts.length,pr=ps.map((p,i)=>Object.fromEntries(can[i].map(o=>[o,pref(p,o,used)])));let best=null;
  for(let m=1;m<1<<n;m++){
    const set=r.opts.filter((_,i)=>m>>i&1);let s=0,pick=[];
    for(let i=0;i<ps.length;i++){const c=can[i].filter(o=>set.includes(o));if(!c.length){pick=null;break}
      let bo=c[0],bs=-99;for(const o of c){const v=pr[i][o];if(v>bs){bs=v;bo=o}}pick.push(bo);s+=bs}
    if(!pick)continue;const k=new Set(pick).size;if(k<set.length)continue;
    s-=(k-1)*1+(k>maxVar?100*(k-maxVar):0);
    if(!best||s>best.s)best={s,pick};
  }
  const groups=[];ps.forEach((p,i)=>{const o=best.pick[i];let g=groups.find(g=>g.o===o);if(!g)groups.push(g={o,ps:[]});g.ps.push(p)});
  const extras=r.ex.map(([id,amt])=>({id,amt,ps:ps.filter(p=>okIng(p,id)),not:ps.filter(p=>!okIng(p,id))})).filter(e=>e.ps.length);
  const carbLike=ps.filter(p=>(p.likes||[]).includes(r.carb)).length;
  const x={r,base,swaps,groups,extras,ps,score:(best.s+carbLike*1.2)/ps.length};x.hit=1;if(ps.some(p=>goalsOf(p).length)){x.hit=hitShare(x);x.score+=6*x.hit}return x;
}
const sum=ps=>ps.reduce((a,p)=>a+(SIZE[p.size]||1),0);
// Portion nach Ziel: bei Protein mehr Einlage, bei wenig Kalorien oder Kohlenhydraten weniger Sättigungsbeilage und mehr Gemüse
const STARCH=new Set('reis risotto spaghetti penne gfpasta mie reisnudeln gnocchi couscous polenta kartoffeln suesskartoffel wraps fladenbrot brot pizzateig hoernli spaetzli lasagne gerste bulgur quinoa roesti blaetterteig haferflocken cornflakes'.split(' '));
const baseF=(p,id)=>{const z=goalsOf(p);return STARCH.has(id)?(z.includes('carb')?.35:z.includes('leicht')?.7:z.includes('protein')?.8:1):VEG.includes(id)&&(z.includes('carb')||z.includes('leicht'))?1.3:1};
const optF=p=>{const z=goalsOf(p);return z.includes('protein')?1.5:z.includes('carb')?1.25:1};
const oilF=p=>goalsOf(p).includes('leicht')?.5:1;
const size=p=>SIZE[p.size]||1;
const baseA=(x,id,a)=>a*x.ps.reduce((s,p)=>s+size(p)*baseF(p,id),0),optA=g=>PRO[g.o][0]*g.ps.reduce((s,p)=>s+size(p)*optF(p),0);
function amounts(x){const m={};const add=(id,a)=>m[id]=(m[id]||0)+a;
  x.base.forEach(([id,a])=>add(id,baseA(x,id,a)));x.groups.forEach(g=>add(g.o,optA(g)));x.extras.forEach(e=>add(e.id,e.amt*sum(e.ps)));return m}
// Nährwerte einer Portion [kcal, Protein, Kohlenhydrate, Fett]; Hauptgerichte mit 10 ml Öl
function nutr(x,p){const t=x.r.f?[0,0,0,0]:[90*oilF(p),0,0,10*oilF(p)],add=(id,a)=>{const f=ING[id].u==='Stück'?a:a/100;for(let i=0;i<4;i++)t[i]+=NW[id][i]*f};
  x.base.forEach(([id,a])=>add(id,a*baseF(p,id)));const g=x.groups.find(g=>g.ps.includes(p));add(g.o,PRO[g.o][0]*optF(p));x.extras.forEach(e=>{if(e.ps.includes(p))add(e.id,e.amt)});return t.map(v=>v*(SIZE[p.size]||1))}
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
const eaters=(people,k,slot)=>people.filter(p=>att(p,k)&&!(slot?.out||[]).includes(p.id));
const slotKeys=people=>[0,1,2,3,4,5,6].flatMap(d=>['f','m','a'].map(m=>d+m)).filter(k=>people.some(p=>att(p,k)));
function derive(plan,people,set){const used={},out={};
  for(const k of slotKeys(people)){const s=plan?.slots?.[k],ps=eaters(people,k,s),r=s&&REC.find(r=>r.id===s.r);
    if(!r||!ps.length){out[k]={ps,empty:true};continue}
    const x=solve(r,ps,used,set.maxVar);if(x.fail){out[k]={ps,r,...x};continue}
    x.groups.forEach(g=>used[g.o]=(used[g.o]||0)+1);out[k]=x}
  return out}
function need(dv){const m={};for(const k in dv)if(dv[k].groups){const a=amounts(dv[k]);for(const id in a)m[id]=(m[id]||0)+a[id]}return m}
// Belegter Preis je Laden: eigener Eintrag vor hinterlegtem Preis; q = Packungsgrösse in der Einheit der Zutat
const priceOf=(id,s,set)=>s&&((set.prices||{})[s.id+'_'+id]||PRICES[id]?.[s.id])||null;
const packs=(id,a,q)=>Math.max(1,Math.ceil(a/(q||ING[id].pack)-.04));
const costAt=(id,a,s,set)=>{const p=priceOf(id,s,set);return p?packs(id,a,p.q)*p.p:null};
const stores=set=>[...STORES,...set.custom].filter(s=>set.stores.includes(s.id));
const carries=(s,i)=>s.t==='m'?i.a==='G':!(s.t==='d'&&i.sp);
function shop(m,set){const ss=stores(set),items=Object.keys(m).filter(id=>!set.have.includes(id)).map(id=>({id,a:m[id]}));
  const n=s=>items.filter(i=>priceOf(i.id,s,set)).length*100+items.filter(i=>carries(s,ING[i.id])).length;
  const order=ss.map(s=>[s,set.mode==='wenig'?-n(s):TYPES[s.t][1]]).sort((a,b)=>a[1]-b[1]).map(x=>x[0]);
  for(const it of items){const i=ING[it.id],can=order.filter(s=>carries(s,i)||priceOf(it.id,s,set)),pr=can.filter(s=>priceOf(it.id,s,set));
    // günstigster Laden mit belegtem Preis, bezahlt werden ganze Packungen
    const cheap=set.mode==='wenig'?can[0]:pr.sort((a,b)=>costAt(it.id,it.a,a,set)-costAt(it.id,it.a,b,set))[0];
    it.s=ss.find(s=>s.id===set.item[it.id])||can.find(s=>s.id===set.aisle[i.a])||cheap||can[0]||order.find(s=>s.t!=='m')||order[0]||null;
    it.price=priceOf(it.id,it.s,set);it.n=packs(it.id,it.a,it.price?.q);it.maybe=!!it.s&&!it.price&&!carries(it.s,i);it.c=it.price?it.n*it.price.p:0}
  return items}
// Zeit zum Kochen: für diesen Wochentag, sonst für diese Mahlzeit, 0 = egal
const timeFor=(set,k)=>{const z=set.zeit||{};return z[k]??z[k[1]]??set.maxTime??0};
function choices(k,plan,people,set){const ps=eaters(people,k,plan?.slots?.[k]);return recsFor(k).map(r=>solve(r,ps,{},set.maxVar)).filter(x=>x&&!x.fail)}
function generate(old,people,set,only){let best=null;const keys=slotKeys(people),feas={};
  keys.forEach(k=>{const c=choices(k,old,people,set);const m=timeFor(set,k),q=m?c.filter(x=>x.r.t<=m):c,f=Math.min(...c.map(x=>x.r.t));const t=q.length?q:c.filter(x=>x.r.t===f);const top=Math.max(...t.map(x=>x.hit));feas[k]=t.filter(x=>x.hit>=top-.001);
    // bei sehr wenigen Treffern die nächstbesten dazu, damit nicht jeden Tag dasselbe kommt
    if(feas[k].length<8)feas[k]=[...t].sort((a,b)=>b.hit-a.hit||b.score-a.score).slice(0,8)});
  for(let t=0;t<(only?1:40);t++){const slots={},taken=new Set();let score=0,last=null,cu={};
    const keep=k=>old?.slots?.[k]&&(only?k!==only:old.slots[k].lock);
    keys.forEach(k=>{if(keep(k))taken.add(old.slots[k].r)});if(only&&old?.slots?.[only])taken.add(old.slots[only].r);
    for(const k of keys){const o=old?.slots?.[k];
      if(keep(k)){slots[k]={...o};last=REC.find(r=>r.id===o.r);continue}
      let b=null,bs=-1e9;for(const x of feas[k]){const v=x.score+Math.random()*2-(taken.has(x.r.id)?20:0)-(last&&last.carb===x.r.carb?2.5:0)-(cu[x.r.cui]||0)*.5;if(v>bs){bs=v;b=x}}
      slots[k]={r:b?b.r.id:null,out:o?.out||[]};if(b){score+=bs;taken.add(b.r.id);last=b.r;cu[b.r.cui]=(cu[b.r.cui]||0)+1}}
    const p={slots};if(set.budget){const c=shop(need(derive(p,people,set)),set).reduce((a,i)=>a+i.c,0);score-=Math.max(0,c-set.budget)*.6}
    if(!best||score>best.score)best={p,score}}
  return best.p}
