// Liest das Sortiment von Aldi Suisse über die Kategorieseiten: Name, Menge, Preis, Link.
import {mkdirSync,writeFileSync} from 'node:fs';
const B='https://www.aldi-suisse.ch',SKIP=/\/(aktionen|alkohol-tabakwaren|gourmet|neu-im-sortiment|gesundheit-koerperpflege-baby|haushalt-wohnen|tier[^/]*|grillen)\//;
const get=async u=>{for(let i=0;i<3;i++){try{const r=await fetch(u,{headers:{'user-agent':'Mozilla/5.0 (compatible; Familientopf price check)'},signal:AbortSignal.timeout(25000)});if(r.ok)return await r.text();if(r.status===403||r.status===404)return''}catch{}await new Promise(r=>setTimeout(r,1500*(i+1)))}return''};
export function parse(h){const m=h.match(/<script[^>]*__NUXT_DATA__[^>]*>([\s\S]*?)<\/script>/);if(!m)return{items:[],total:0};
  const d=JSON.parse(m[1]),g=(x,k)=>Number.isInteger(x?.[k])&&x[k]>=0?d[x[k]]:null,items=[];let total=0;
  for(const x of d){if(!x||typeof x!=='object'||Array.isArray(x))continue;
    if('totalCount'in x&&'limit'in x)total=Math.max(total,g(x,'totalCount')||0);
    if('sellingSize'in x&&'price'in x&&'sku'in x){const p=g(x,'price'),t=p&&g(p,'amountRelevantDisplay'),v=t&&+String(t).replace(/[^\d.]/g,'');
      if(v>0)items.push({n:[g(x,'brandName'),g(x,'name')].filter(Boolean).join(' '),s:g(x,'sellingSize')||'',p:v,sku:g(x,'sku'),u:`${B}/de/produkt/${g(x,'urlSlugText')}-${g(x,'sku')}`})}}
  return{items,total}}
export async function catalog(log=()=>{}){
  const home=await get(B+'/de'),cats=[...new Set(home.match(/\/de\/produkte\/[^"\\ ]*\/k\/\d+/g)||[])].map(u=>B+u).filter(u=>!SKIP.test(u)),all=new Map(),q=[...cats];
  const work=async()=>{while(q.length){const u=q.shift(),r=parse(await get(u));const cat=u.split('/').slice(5,-2).join('/');
    for(const i of r.items){const o=all.get(i.sku);if(!o||cat.length>o.c.length)all.set(i.sku,{...i,c:cat})}
    if(!u.includes('?'))for(let p=2;(p-1)*60<r.total&&p<12;p++)q.push(`${u}?page=${p}`)}};
  await Promise.all([1,2,3,4,5].map(work));log(`${cats.length} Kategorien, ${all.size} Produkte`);return[...all.values()]}
