// Täglich: Aktionen von Denner und Lidl aus den öffentlichen Aktionsseiten in aktionen.js schreiben.
// Nur Rabatte mit altem und neuem Preis und bekannter Gültigkeit, ohne Mindestmenge, Kundenkarte oder regionale Einschränkung.
import {readFileSync,writeFileSync,existsSync} from 'node:fs';
const UA={'user-agent':'Mozilla/5.0 (compatible; Familientopf price check)'};
const get=async u=>{for(let i=0;i<3;i++){try{const r=await fetch(u,{headers:UA,signal:AbortSignal.timeout(25000)});if(r.ok)return await r.text();if([403,404,429].includes(r.status))return''}catch{}await new Promise(r=>setTimeout(r,1500*(i+1)))}return''};
const NAMED={auml:'ä',ouml:'ö',uuml:'ü',Auml:'Ä',Ouml:'Ö',Uuml:'Ü',eacute:'é',egrave:'è',agrave:'à',amp:'&',quot:'"',nbsp:' ',ndash:'–',rsquo:'’',lt:'<',gt:'>'};
const ent=s=>s.replace(/&#x([0-9a-f]+);/gi,(_,h)=>String.fromCodePoint(parseInt(h,16))).replace(/&#(\d+);/g,(_,d)=>String.fromCodePoint(+d)).replace(/&(\w+);/g,(m,n)=>NAMED[n]??m);
const txt=s=>ent(s.replace(/<[^>]+>/g,' ')).replace(/\s+/g,' ').trim();
const chf=t=>{const m=/(\d+|–|-)\.(\d\d|–|-)/.exec(t||'');return m?(+m[1]||0)+(+m[2]||0)/100:0};
const iso=(t,m,j)=>`${j}-${String(m).padStart(2,'0')}-${String(t).padStart(2,'0')}`,plus=(d,n)=>{const x=new Date(d+'T12:00:00Z');x.setUTCDate(x.getUTCDate()+n);return x.toISOString().slice(0,10)};
// Welche Zutat ist gemeint? Lieber eine Aktion auslassen als eine falsche zuordnen
const NEIN=/panier|chips|nugget|knusper|chnusper|suppe|saft|drink|sauce|gewürz|pizza |kuchen|torte|gipfel|croissant|muffin|pastete|terrine|vegan|salat(?!gurke|herz)\b|antipast|am stück|mariniert|geräuch|gefüllt|snack|cordon|tartar|carpaccio|mus\b|berliner/i;
const REGEL=[['risotto',/risotto-?reis|carnaroli|arborio/],['reis',/\b(langkorn|basmati|jasmin|parboiled)?-?reis\b/],['spaghetti',/\bspaghetti\b/,/dinkel|carbonara|bolog/],['penne',/\bpenne\b/],['hoernli',/hörnli/],['lasagne',/lasagne-?blätter/],['gnocchi',/gnocchi/],['couscous',/couscous/],['bulgur',/bulgur/],['quinoa',/quinoa/],['polenta',/polenta/],
['suesskartoffel',/süsskartoffel/],['kartoffeln',/kartoffeln/],['brot',/\bruchbrot/],['pizzateig',/pizzateig/],['paprika',/peperoni/,/salami/],['zucchini',/zucchetti|zucchini/],['karotte',/karotten|rüebli/],['brokkoli',/bro[ck]{1,2}oli/],['tomaten',/tomaten/,/passiert|gehackt|getrock|pelati|mark|püree|dose/],['gurke',/\b(salat)?gurken?\b/,/essig/],['zwiebel',/^(?!.*(röst|frühl)).*zwiebeln/],['knoblauch',/^(\S+ )?knoblauch$/],['lauch',/\b(stangen)?lauch\b/],['aubergine',/aubergine/],['champignon',/champignon/],['spinat',/blattspinat/],['erbsen',/\berbsen\b/],['kraut',/weisskohl|weisskabis|kabis weiss/],['avocado',/avocado/],['zitrone',/zitronen?\b/],['blumenkohl',/blumenkohl/],['kuerbis',/kürbis/,/kern/],['randen',/\branden\b/],['bohnen',/grüne bohnen|buschbohnen/],['rosenkohl',/rosenkohl/],['banane',/bananen/],['apfel',/\b(äpfel|apfel)\b/],['orange',/\borangen\b/],['fenchel',/\bfenchel\b/,/tee/],
['passata',/passierte tomaten|passata/],['kokosmilch',/kokos(nuss)?milch/],['bruehe',/gemüse-?bouillon/],['sojasauce',/sojasauce/],['sahne',/halbrahm/,/saurer/],['milch',/^(\S+ ){0,3}vollmilch\b/,/schoko|pulver/],['hartkaese',/gruyère|greyerzer|hartkäse|sbrinz/],['reibekaese',/reibkäse/],['quark',/magerquark/],['joghurt',/natur-?e?joghurt|joghurt nature?\b/],['erdnussbutter',/erdnussbutter/],['erdnuesse',/^(\S+ )?erdnüsse/],['feta',/\bfeta\b/],['halloumi',/halloumi/],['mozzarella',/mozzarella/],['butter',/^(\S+ ){0,2}(koch)?butter$/],['ei',/\beier\b/,/teigwaren|spätzli|schoko/],['kaesescheiben',/(gouda|edamer|emmentaler|käse).{0,3}-?scheiben/,/raclette/],['fondue',/fondue.*moitié/],
['huhn',/poulet-?(brust|brüstli)/],['hack',/rinds?-?hackfleisch/],['schwein',/schweins-?(plätzli|steaks?\b|nierstück ?-?plätzli)/],['wurst',/bratwurst|bratwürste/,/kalb/],['speck',/speckwürfel/],['salami',/\bsalami\b/],['schinken',/hinterschinken|edelschinken|modelschinken/],['cervelat',/cervela/],['rind',/rindsgeschnetzel/],['schenkel',/poulet-?(unter|ober)?(schenkel|schlegel)/],['lachs',/lachsfilet/],['raeucherlachs',/räucherlachs|rauchlachs/],['thunfisch',/\b(thon|thunfisch)\b/],['fischstaebchen',/fisch-?(stäbchen|sticks)/],['garnelen',/crevetten/],['dorsch',/kabeljau|dorsch/],
['raeuchertofu',/(räucher|geräuchert).*tofu|tofu.*(räucher|geräuchert)/],['tofu',/\btofu\b/],['falafel',/falafel/],['hummus',/hummus/],['kichererbsen',/kichererbsen/],['kidney',/kidney/],['linsen',/rote linsen/],['roesti',/rösti/],['spaetzli',/spätzli/],['blaetterteig',/^(\S+ )?blätterteig$/],['kuchenteig',/kuchenteig/],['pesto',/pesto/,/rosso/],['haferflocken',/haferflock/],['cornflakes',/corn-?flakes/],['beeren',/beeren(mix|mischung)/],['konfi',/konfitüre/],['haferdrink',/haferdrink/],['mehl',/weissmehl/],['apfelmus',/apfelmus/],['tortelloni',/tortelloni.*ricotta/],['salat',/kopfsalat|eisbergsalat|salatherzen|lattich/]];
const TROTZ={salat:1,gurke:1,raeuchertofu:1,raeucherlachs:1,sojasauce:1,kuchenteig:1,haferdrink:1,apfelmus:1,pizzateig:1,suesskartoffel:1};
export const zutat=n=>{const t=n.toLowerCase();for(const[id,ja,nein]of REGEL)if(ja.test(t)){if(nein?.test(t)||!TROTZ[id]&&NEIN.test(t+' '))return null;return id}return null};
const F={kg:1000,g:1,l:1000,liter:1000,cl:10,dl:100,ml:1};
// Menge in der Einheit der Zutat; „per 100 g“ ist kein Packungspreis und wird ausgelassen
export function menge(t,ing){t=t.toLowerCase().replace(/(\d),(\d)/g,'$1.$2');if(/(per|pro) 100 ?g(?! ?=)(?! 100)/.test(t)&&/ca\.|stück|per 100/.test(t))return 0;
  if(ing.u==='Stück'){const m=/(\d+) ?(stück|stk|er\b|er pack)/.exec(t);return m?+m[1]:0}
  let m=/(\d+) ?x ?([\d.]+) ?(kg|g|liter|l|cl|dl|ml)\b/.exec(t);if(m)return m[1]*m[2]*F[m[3]];
  m=/([\d.]+) ?(kg|g|liter|l|cl|dl|ml)\b(?! ?=)/.exec(t);if(m)return m[1]*F[m[2]];
  if(/(per|pro) kg\b/.test(t))return 1000;if(/(per|pro) stück|er pack/.test(t))return ing.a==='G'?ing.pack:0;return 0}
export function dennerAktionen(h,start){h=h.replace(/<script[\s\S]*?<\/script>/g,'');const out=[];let von=start?.von,bis=start?.bis;
  for(const m of h.matchAll(/(?:>|^)\s*(?:Bis (\d+)\.(\d+)\.(\d{4})|(\d+)\.(\d+)\.(?:\d{4})?\s*–\s*(\d+)\.(\d+)\.(\d{4}))( in Aktion)?|<h2|class="product-item stretch-link([\s\S]*?)(?=class="product-item stretch-link|<h2|$)/g)){
    if(m[0]==='<h2'){von=start?.von;bis=start?.bis;continue}if(m[10]===undefined){if(m[9])continue;if(m[1]){bis=iso(m[1],m[2],m[3]);von=null}else{bis=iso(m[6],m[7],m[8]);von=iso(m[4],m[5],+m[5]>+m[7]?m[8]-1:m[8])}continue}
    const c=m[10],g=r=>txt(r.exec(c)?.[1]||''),n=g(/product-item__title[^>]*>([\s\S]*?)<\/h3>/),sub=g(/product-item__subline[^>]*>([\s\S]*?)<\/div>/),p=chf(g(/price-tag__final-price[^>]*>([\s\S]*?)<\/span>/)),alt=chf(g(/price-tag__instead[^>]*>([\s\S]*?)<\/span>/)),u=/href="(\/de\/[^"?]*)/.exec(c)?.[1];
    if(/ab \d+ /.test(g(/price-tag__discount[^>]*>([\s\S]*?)<\/div>/))||!(p>0&&alt>p))continue;
    const e=/(\d+)\.(\d+)\.\s*–\s*(\d+)\.(\d+)\.(\d{4}) in Aktion/.exec(txt(c)),v=e?iso(e[1],e[2],+e[2]>+e[4]?e[5]-1:e[5]):von,b=e?iso(e[3],e[4],e[5]):bis;if(!b)continue;
    out.push({s:'denner',n,t:sub,p,alt,von:v||undefined,bis:b,u:'https://www.denner.ch'+u})}
  return out}
const tag=s=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Zurich'}).format(new Date(s*1000));
export function lidlAktionen(h){const out=[];for(const m of h.matchAll(/data-grid-data="([^"]*)"/g)){let x;try{x=JSON.parse(ent(m[1]))}catch{continue}const p=x.price||{},n=x.fullTitle||'';
    if(!(p.price>0&&p.oldPrice>p.price)||!x.storeStartDate||!x.storeEndDate||/nur (im|in)/i.test(n)&&!/deutsch/i.test(n))continue;
    out.push({s:'lidlch',n,t:txt(ent(x.keyfacts?.description||'')),p:p.price,alt:p.oldPrice,von:tag(x.storeStartDate),bis:tag(x.storeEndDate),u:'https://www.lidl.ch'+x.canonicalUrl})}return out}
if(process.argv[1]?.endsWith('aktionen.mjs')){
  const ING=new Function(readFileSync('data.js','utf8')+';return ING')(),heute=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Zurich'}).format(new Date());
  const roh=dennerAktionen(await get('https://www.denner.ch/de/aktionen/aktuelle-aktionen')),jetzt=roh.length;
  // „Aktionen ab Donnerstag“ nennt keine Daten: Denner-Wochen laufen von Donnerstag bis Mittwoch
  const wt=(new Date(heute+'T12:00:00Z').getUTCDay()+3)%7,don=plus(heute,7-wt);roh.push(...dennerAktionen(await get('https://www.denner.ch/de/aktionen/aktionen-ab-donnerstag'),{von:don,bis:plus(don,6)}));const den=roh.length;
  const start=await get('https://www.lidl.ch/');for(const p of new Set([...start.matchAll(/href="(\/c\/de-CH\/store\/(?:wochenaktion|super-wochenende)\/a\d+)/g)].map(m=>m[1])))roh.push(...lidlAktionen(await get('https://www.lidl.ch'+p)));
  console.log(`Denner ${jetzt}+${den-jetzt}, Lidl ${roh.length-den} Rabatte gelesen`);
  const alt=existsSync('aktionen.js')?new Function(readFileSync('aktionen.js','utf8')+';return AKTION')().items:[],neu=[];
  for(const a of roh){const id=zutat(a.n);if(!id||!ING[id])continue;const q=menge(a.t,ING[id]);if(!q){console.log('ohne Menge:',a.n,'|',a.t);continue}neu.push({s:a.s,id,p:a.p,alt:a.alt,q,n:a.n,von:a.von,bis:a.bis,u:a.u})}
  // Vergangene bleiben fünf Wochen, damit der Vorrat früherer Wochen gleich gerechnet wird. Kam von einem Laden nichts, bleibt der alte Stand
  const da=new Set(neu.map(a=>a.s)),k=a=>a.s+a.id+a.n+a.bis,m=new Map(alt.filter(a=>a.bis>=plus(heute,-35)&&(a.bis<heute||!da.has(a.s))).map(a=>[k(a),a]));for(const a of neu)m.set(k(a),a);
  const items=[...m.values()].sort((a,b)=>a.bis<b.bis?-1:a.bis>b.bis?1:a.id<b.id?-1:1);
  if(!roh.length){console.error('Nichts gelesen, es wird nichts geändert.');process.exit(1)}
  writeFileSync('aktionen.js','// Aktionen von Denner und Lidl, gelesen von den Aktionsseiten. p Aktionspreis, alt Normalpreis, q Menge, gültig von/bis\nconst AKTION='+JSON.stringify({stand:heute,items},null,0).replace(/</g,'\\u003c').replace(/\},\{/g,'},\n{')+';\n');
  for(const a of items)console.log(a.s,a.id,a.p,'statt',a.alt,a.q,a.von,a.bis,a.n)}
