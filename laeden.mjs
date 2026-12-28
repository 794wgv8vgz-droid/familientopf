// Liest die öffentlichen Sortimentsseiten von Lidl (Sitemap) und Denner (verlinkte Produktseiten). Beachtet robots.txt: keine Adressen mit "?".
const UA={'user-agent':'Mozilla/5.0 (compatible; Familientopf price check)'},wait=ms=>new Promise(r=>setTimeout(r,ms));
let stop=0;
const get=async u=>{for(let i=0;i<3;i++){try{const r=await fetch(u,{headers:UA,signal:AbortSignal.timeout(25000)});if(r.ok)return await r.text();if(r.status===403||r.status===429){stop++;await wait(5000)}else if(r.status===404)return''}catch{}await wait(1500*(i+1))}return''};
const dec=s=>s.replace(/&#x([0-9a-f]+);/gi,(_,h)=>String.fromCodePoint(parseInt(h,16))).replace(/&#(\d+);/g,(_,d)=>String.fromCodePoint(+d)).replace(/&amp;/g,'&').replace(/&quot;/g,'"').replace(/&nbsp;/g,' ').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim();
const pool=async(q,n,f)=>{const work=async()=>{while(q.length&&stop<15){await f(q.shift());await wait(150)}};await Promise.all(Array.from({length:n},work))};
export function parseLidl(h,u){const n=/<h1[^>]*>([\s\S]*?)<\/h1>/.exec(h),b=/data-role="priceBox"[\s\S]*?pricefield__footer">([^<]*)</.exec(h);if(!n||!b)return null;
  const p=/itemprop="price" content="([\d.]+)"/.exec(b[0]),old=/pricefield__old-price">([\d.]+)</.exec(b[0]);if(!p||!(+p[1]>0))return null;
  return{n:dec(n[1]),s:dec(b[1]).replace(/^pro\s*/,''),p:old?+old[1]:+p[1],a:old?+p[1]:undefined,u}}
export async function lidl(log=()=>{}){stop=0;const sm=await get('https://sortiment.lidl.ch/sitemaps/de.xml'),q=[...new Set([...sm.matchAll(/<loc>([^<]*\/catalog\/product\/view\/id\/\d+)/g)].map(m=>m[1]))],out=[],N=q.length;
  await pool(q,6,async u=>{const x=parseLidl(await get(u),u);if(x)out.push(x)});log(`Lidl: ${N} Seiten, ${out.length} mit Preis${stop>=15?', abgebrochen: gesperrt':''}`);return out}
export async function lidlSeiten(q,log=()=>{}){stop=0;q=[...new Set(q)];const N=q.length,out=[];await pool(q,6,async u=>{const x=parseLidl(await get(u),u);if(x)out.push({...x,s:x.s.split(' | ')[0]})});log(`Lidl: ${out.length} von ${N} Produkten gelesen`);return out}
const statt=t=>{const m=/(\d+)\.(\d\d|–)/.exec(t);return m?+m[1]+(m[2]==='–'?0:m[2]/100):0};
export function parseDenner(h,u){const out=[];for(const c of h.split(/class="product-item stretch-link/).slice(1)){const a=/href="(\/de\/[^"?]*~p[\w-]+)/.exec(c),n=/product-item__title[^>]*>([^<]*)<\/h3>/.exec(c),p=/price-tag__final-price[^>]*>([\d.]+)/.exec(c),s=/product-item__subline[^>]*>([\s\S]*?)<\/div>/.exec(c),t=/price-tag__[\w-]*(?:instead|old|regular|original|strike)[\w-]*[^>]*>([\s\S]*?)<\/span>/.exec(c);
  const alt=t?statt(dec(t[1])):0;
  if(a&&n&&p)out.push({n:dec(n[1]),s:s?dec(s[1]):'',p:alt||+p[1],a:alt?+p[1]:undefined,u:'https://www.denner.ch'+a[1]})}return out}
export async function denner(log=()=>{},max=1200){stop=0;const B='https://www.denner.ch',start=['/de/aktionen/aktuelle-aktionen','/de/aktionen/aktionen-ab-donnerstag','/de/entdecken','/de/entdecken/produkte-highlights','/de/entdecken/produkte-highlights/notvorrat','/de/entdecken/ip-suisse-produkte','/de/entdecken/fruechte-und-gemuese'],seen=new Set(start),q=[...start],out=new Map();let n=0;
  const one=async p=>{if(n++>max)return;const h=await get(B+p);for(const i of parseDenner(h))out.set(i.u.split('~').pop(),i);
    for(const m of h.matchAll(/href="(\/de\/(?:aktionen|entdecken|aktionen-und-sortiment)[^"?#]*)(?:\?[^"]*)?"/g))if(!seen.has(m[1])&&!/weinshop|zigarren|tabak|spirituosen|parfum/.test(m[1])){seen.add(m[1]);q.push(m[1])}};
  while(q.length&&n<max&&stop<15)await pool(q.splice(0,60),6,one);log(`Denner: ${n} Seiten, ${out.size} Produkte${stop>=15?', abgebrochen: gesperrt':''}`);return[...out.values()]}
