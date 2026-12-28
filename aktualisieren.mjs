// Wöchentlich: Preise von Aldi, Lidl und Denner in prices.js und das Aldi-Sortiment in katalog.js erneuern. Nur gelesene Preise, nichts wird geschätzt.
import {readFileSync,writeFileSync} from 'node:fs';
import {catalog} from './aldi.mjs';
import {lidlSeiten,denner} from './laeden.mjs';
const all=await catalog(console.log);
if(all.length<1000){console.error('Zu wenige Produkte gelesen, es wird nichts geändert.');process.exit(1)}
const day=new Date().toISOString().slice(0,10),by=new Map(all.map(i=>[i.u.split('-').pop(),i]));
const src=readFileSync('prices.js','utf8'),head=src.slice(0,src.indexOf('const PRICES'));
const P=new Function(src.replace('const PRICES','var PRICES')+';return PRICES')();
const F={kg:1000,g:1,l:1000,cl:10,dl:100,ml:1};let neu=0,weg=[],anders=[];
for(const[id,s]of Object.entries(P)){const a=s.aldich;if(!a)continue;const i=by.get(a.u.split('-').pop());
  if(!i){weg.push(id);continue}                                     // nicht mehr gelistet: alter Preis bleibt mit altem Datum
  const m=/^([\d.,]+)\s*(kg|g|l|cl|dl|ml)$/i.exec(i.s.trim()),g=m&&+m[1].replace(',','.')*F[m[2].toLowerCase()];
  if(g&&a.g&&Math.abs(g-a.g)>1){anders.push(id);continue}           // andere Packungsgrösse: von Hand prüfen
  if(g)a.g=g;if(a.p!==i.p)neu++;a.p=i.p;a.d=day}
// Lidl und Denner: nur übernehmen, wenn die Packungsangabe gleich geblieben ist
const nr=u=>u.split(/[~/]/).pop();
for(const[s,liste]of[['lidlch',await lidlSeiten(Object.values(P).map(x=>x.lidlch?.u).filter(Boolean),console.log)],['denner',await denner(console.log)]]){const m=new Map(liste.map(i=>[nr(i.u),i]));
  for(const[id,x]of Object.entries(P)){const a=x[s];if(!a)continue;const i=m.get(nr(a.u));if(!i){weg.push(s+' '+id);continue}if(a.z!==i.s){anders.push(s+' '+id);continue}if(a.p!==i.p)neu++;a.p=i.p;a.d=day}}
writeFileSync('prices.js',head+'const PRICES={\n'+Object.entries(P).map(([k,v])=>`${k}:${JSON.stringify(v)}`).join(',\n')+'\n};\n');
const items=all.map(x=>[x.n.replace('ALL SEASONS ALL SEASONS','ALL SEASONS').replace('BIO BIO-','BIO-'),x.s,x.p,x.u.split('/produkt/')[1]]).sort((a,b)=>a[0].localeCompare(b[0],'de'));
writeFileSync('katalog.js','const KATALOG='+JSON.stringify({stand:day,items}).replace(/</g,'\\u003c')+';\n');
console.log(`${neu} Preise geändert. Nicht mehr gelistet: ${weg.join(', ')||'keine'}. Andere Packung: ${anders.join(', ')||'keine'}.`);
