const fs=require('fs');eval(fs.readFileSync('data.js','utf8').replace(/^const /gm,'var ')+fs.readFileSync('recipes2.js','utf8').replace(/^const /gm,'var ')+fs.readFileSync('recipes3.js','utf8').replace(/^const /gm,'var ')+fs.readFileSync('prices.js','utf8').replace(/^const /gm,'var ')+fs.readFileSync('naehrwerte.js','utf8').replace(/^const /gm,'var ')+fs.readFileSync('logic.js','utf8').replace(/^const /gm,'var '));
for(const r of REC){for(const[a,am]of[...r.base,...r.ex])if(!ING[a])throw r.id+a;for(const o of r.opts)if(!PRO[o]||!ING[o])throw r.id+o;if(r.core&&!r.base.some(b=>b[0]==r.core))throw'core '+r.id}
const rnd=a=>a[Math.random()*a.length|0];let bad=0,fail=0,N=300,empty=0,sl=0;
for(let i=0;i<N;i++){const ps=[...Array(1+Math.random()*6|0)].map((_,j)=>({id:'p'+j,name:'P'+j,diet:rnd(Object.keys(DIETS)),size:rnd(['S','M','L']),avoid:Object.keys(AVOID).filter(()=>Math.random()<.08),likes:Object.keys(LIKES).filter(()=>Math.random()<.3),no:Object.keys(ING).filter(()=>Math.random()<.01)}));
 const set={...DEF,maxVar:rnd([1,2,3,9]),stores:['lidlch','coop','marktch']};
 for(const r of REC){const x=solve(r,ps,{},set.maxVar);if(x.fail)continue;if(x.groups.flatMap(g=>g.ps).length!=ps.length)bad++;
  for(const p of ps){const eat=[...x.base.map(b=>b[0]),x.groups.find(g=>g.ps.includes(p)).o,...x.extras.filter(e=>e.ps.includes(p)).map(e=>e.id)];if(eat.some(id=>!okIng(p,id)))bad++;if(p.diet=='vegan'&&eat.some(id=>/huhn|hack$|milch$|ei$|sahne|kaese|feta|lachs/.test(id)&&!/kokosmilch|veghack/.test(id))){bad++;console.log(eat)}}}}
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
