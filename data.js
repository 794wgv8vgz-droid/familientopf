// Zutaten: id|Name|Einheit|Packungsgrösse|Packungsname|(frei)|kcal je 100 g/ml (oder je Stück)|Merkmale|Abteilung|1 = selten beim Discounter
const AISLES={G:'Obst & Gemüse',F:'Fleisch & Fisch',K:'Kühlregal',B:'Brot & Backwaren',V:'Vorrat & Konserven',T:'Tiefkühl'};
const ING=Object.fromEntries(`
reis|Reis|g|1000|Packung|0|350|reis|V
risotto|Risottoreis|g|500|Packung|0|350|reis|V
spaghetti|Spaghetti|g|500|Packung|0|355|nudeln gluten|V
penne|Penne|g|500|Packung|0|355|nudeln gluten|V
gfpasta|Glutenfreie Nudeln|g|500|Packung|0|355|nudeln|V
mie|Mie-Nudeln ohne Ei|g|250|Packung|0|350|nudeln gluten|V
reisnudeln|Reisnudeln|g|250|Packung|0|355|nudeln|V|1
gnocchi|Gnocchi|g|500|Packung|0|165|kartoffel gluten ei|K
couscous|Couscous|g|500|Packung|0|360|gluten|V
polenta|Polenta|g|500|Packung|0|350||V|1
kartoffeln|Kartoffeln|g|2000|Beutel|0|76|kartoffel|G
suesskartoffel|Süsskartoffeln|g|350|Stück|0|86||G
wraps|Weizenwraps|Stück|6|Packung|0|190|brot gluten|B
fladenbrot|Fladenbrot|g|500|Stück|0|260|brot gluten sesam|B
brot|Ruchbrot|g|500|Laib|0|240|brot gluten|B
pizzateig|Pizzateig|g|400|Packung|0|265|brot gluten|K
paprika|Peperoni|g|170|Stück|0|31|paprika|G
zucchini|Zucchetti|g|250|Stück|0|17||G
karotte|Rüebli|g|1000|Beutel|0|36||G
brokkoli|Brokkoli|g|500|Stück|0|34||G
tomaten|Tomaten|g|500|Schale|0|18|tomate|G
gurke|Gurke|g|400|Stück|0|12||G
zwiebel|Zwiebeln|g|1000|Netz|0|40|zwiebel|G
knoblauch|Knoblauch|g|50|Knolle|0|140|zwiebel|G
lauch|Lauch|g|250|Stange|0|31|zwiebel|G
aubergine|Aubergine|g|300|Stück|0|25||G
champignon|Champignons|g|250|Schale|0|22|pilze|G
spinat|Blattspinat|g|500|Packung|0|23||T
erbsen|Erbsen|g|750|Beutel|0|80|huelsen|T
kraut|Weisskabis|g|1000|Kopf|0|25||G
salat|Salat|g|200|Kopf|0|15||G
avocado|Avocado|g|150|Stück|0|190||G
zitrone|Zitrone|g|100|Stück|0|30|zitrus|G
passata|Passierte Tomaten|g|500|Packung|0|30|tomate|V
mais|Mais|g|285|Dose|0|85||V
kokosmilch|Kokosmilch|ml|400|Dose|0|180|kokos|V
sojasauce|Sojasauce|ml|150|Flasche|0|60|soja gluten|V
tamari|Tamari, glutenfrei|ml|150|Flasche|0|60|soja|V|1
kokosamin|Kokos-Würzsauce (Aminos)|ml|250|Flasche|0|90|kokos|V|1
bruehe|Gemüsebouillon|g|120|Glas|0|200|sellerie|V
sahne|Halbrahm|ml|200|Becher|0|160|milch|K
reiscuisine|Reis-Kochcreme|ml|200|Packung|0|140||V|1
milch|Milch|ml|1000|Packung|0|64|milch|K
reisdrink|Reisdrink|ml|1000|Packung|0|50||V
hartkaese|Hartkäse|g|150|Stück|0|390|milch kaese|K
reibekaese|Reibkäse|g|200|Beutel|0|360|milch kaese|K
quark|Magerquark für Kräuterquark|g|200|Becher|0|70|milch|K
joghurt|Naturejoghurt|g|500|Becher|0|65|milch|K
erdnuesse|Erdnüsse|g|200|Dose|0|600|nuss|V
huhn|Pouletbrust|g|400|Packung|0|108|fleisch huhn|F
hack|Rindshackfleisch|g|400|Packung|0|210|fleisch rind|F
schwein|Schweinsplätzli|g|400|Packung|0|110|fleisch schwein|F
wurst|Schweinsbratwurst|g|400|Packung|0|290|fleisch schwein|F
speck|Speckwürfel|g|200|Packung|0|280|fleisch schwein|K
salami|Salami|g|100|Packung|0|370|fleisch schwein|K
lachs|Lachsfilet|g|250|Packung|0|200|fisch|T
thunfisch|Thunfisch|g|130|Dose|0|115|fisch|V
fischstaebchen|Fischstäbchen|g|450|Packung|0|200|fisch gluten|T
garnelen|Garnelen|g|225|Packung|0|85|fisch meer|T
tofu|Tofu|g|200|Packung|0|130|soja tofu|K
raeuchertofu|Räuchertofu|g|200|Packung|0|160|soja tofu|K
veghack|Veganes Hack|g|275|Packung|0|180|soja gluten|K
vegwurst|Vegane Bratwurst|g|200|Packung|0|200|soja gluten|K
falafel|Falafel|g|200|Packung|0|230|huelsen gluten sesam|K
kichererbsen|Kichererbsen|g|265|Dose|0|125|huelsen|V
kidney|Kidneybohnen|g|255|Dose|0|105|huelsen|V
wbohnen|Weisse Bohnen|g|250|Dose|0|100|huelsen|V
linsen|Rote Linsen|g|500|Packung|0|330|huelsen|V
ei|Eier|Stück|10|Packung|0|85|ei|K
feta|Feta|g|200|Packung|0|265|milch kaese|K
halloumi|Halloumi|g|200|Packung|0|320|milch kaese|K
mozzarella|Mozzarella|g|125|Beutel|0|250|milch kaese|K
hoernli|Hörnli|g|500|Packung|0|355|nudeln gluten|V
spaetzli|Spätzli|g|500|Packung|0|170|nudeln gluten ei milch|K
lasagne|Lasagneblätter|g|500|Packung|0|355|nudeln gluten ei|V
gerste|Rollgerste|g|500|Packung|0|345|gluten|V
bulgur|Bulgur|g|500|Packung|0|350|gluten|V
quinoa|Quinoa|g|500|Packung|0|365||V
roesti|Rösti|g|500|Beutel|0|110|kartoffel|V
blaetterteig|Blätterteig|g|320|Rolle|0|390|gluten milch|K
apfel|Äpfel|g|1000|Beutel|0|54||G
blumenkohl|Blumenkohl|g|800|Stück|0|25||G
kuerbis|Kürbis|g|1000|Stück|0|35||G
randen|Gekochte Randen|g|500|Packung|0|43||G
bohnen|Grüne Bohnen|g|600|Beutel|0|31|huelsen|T
ananas|Ananas|g|340|Dose|0|60||V
pesto|Basilikumpesto|g|190|Glas|0|450|milch kaese nuss|V
erdnussbutter|Erdnussbutter|g|350|Glas|0|610|nuss|V
rosenkohl|Rosenkohl|g|500|Beutel|0|43||T
mango|Mangostücke|g|750|Beutel|0|60||T
edamame|Edamame, geschält|g|500|Beutel|0|120|soja huelsen|T
haferflocken|Haferflocken|g|500|Packung|0|370|gluten|V
cornflakes|Cornflakes|g|500|Packung|0|375|gluten|V
banane|Bananen|g|1000|Bund|0|89||G
beeren|Beerenmischung|g|500|Beutel|0|45||T
konfi|Konfitüre|g|350|Glas|0|250||V
sojajoghurt|Soja-Joghurtalternative|g|500|Becher|0|55|soja|K
kokosjoghurt|Kokos-Joghurtalternative|g|350|Becher|0|110|kokos|K
haferdrink|Haferdrink|ml|1000|Packung|0|45|gluten|V
kaesescheiben|Käsescheiben|g|200|Packung|0|350|milch kaese|K
schinken|Hinterschinken|g|150|Packung|0|110|fleisch schwein|K
hummus|Hummus|g|200|Becher|0|260|huelsen sesam|K
cervelat|Cervelat|g|200|Packung|0|270|fleisch schwein rind|F
dorsch|Dorschfilet|g|400|Packung|0|80|fisch|T
mehl|Weissmehl|g|1000|Packung|0|345|gluten|V
paniermehl|Paniermehl|g|400|Packung|0|360|gluten|V
butter|Butter|g|250|Stück|0|745|milch|K
rind|Rindsgeschnetzeltes|g|300|Packung|0|125|fleisch rind|F
schenkel|Pouletschenkel|g|800|Packung|0|140|fleisch huhn|F
raeucherlachs|Rauchlachs|g|200|Packung|0|180|fisch|K
fondue|Fondue moitié-moitié|g|800|Packung|0|250|milch kaese|K
tortelloni|Tortelloni mit Ricotta und Spinat|g|250|Packung|0|220|nudeln gluten ei milch kaese|K
kuchenteig|Kuchenteig|g|300|Rolle|0|390|gluten milch|K
broetchen|Hamburgerbrötchen|g|300|Packung|0|270|brot gluten sesam|B
apfelmus|Apfelmus|g|700|Glas|0|65||V
fenchel|Fenchel|g|750|Beutel|0|25||G
orange|Orangen|g|1000|Netz|0|45|zitrus|G
`.trim().split('\n').map(l=>{const[id,n,u,pack,pn,price,kcal,tags,a,sp]=l.split('|');
return[id,{id,n,u,pack:+pack,pn,price:+price,kcal:+kcal,tags:tags?tags.split(' '):[],a,sp:!!sp}]}));
// Einlagen: Menge je normale Portion, Zeichnung, Zubereitung
const PRO={
rind:[130,'strips','#8a4a2c','Bei starker Hitze portionenweise 2–3 Minuten braten, dann würzen.'],
schenkel:[250,'fillet','#d9953f','Würzen und im Ofen bei 200 °C etwa 45 Minuten braten, bis das Fleisch am Knochen nicht mehr rosa ist.'],
raeucherlachs:[60,'disc','#f58f6c','Erst kurz vor dem Essen darauflegen oder mitbacken.'],
fondue:[200,'cup','#f6d873','Unter ständigem Rühren langsam schmelzen, nicht stark kochen. Fertiges Fondue enthält meist Wein.'],
edamame:[110,'balls','#9ccc65','In Salzwasser 4–5 Minuten kochen.'],
joghurt:[180,'cup','#ffffff','Direkt vor dem Essen dazugeben.'],
sojajoghurt:[180,'cup','#f6ecd3','Direkt vor dem Essen dazugeben.'],
kokosjoghurt:[150,'cup','#fdfdf8','Direkt vor dem Essen dazugeben.'],
milch:[200,'cup','#ffffff','Im eigenen Schälchen oder Topf dazugeben.'],
haferdrink:[200,'cup','#eddcba','Im eigenen Schälchen oder Topf dazugeben.'],
reisdrink:[200,'cup','#f7f3e6','Im eigenen Schälchen oder Topf dazugeben.'],
kaesescheiben:[45,'disc','#f7d25a','Auf das eigene Brot legen.'],
schinken:[45,'disc','#f0a09a','Auf das eigene Brot legen.'],
hummus:[50,'cup','#e2c48d','Auf das eigene Brot streichen.'],
cervelat:[100,'sausage','#c9705a','Einschneiden und rundum 6–8 Minuten braten.'],
dorsch:[130,'fillet','#f7efe2','Auftauen, würzen und auf jeder Seite 3–4 Minuten braten, bis er innen gar ist.'],
huhn:[130,'strips','#e2a04a','In Streifen schneiden, würzen und in etwas Öl 6–8 Minuten braten, bis es innen nicht mehr rosa ist.'],
hack:[120,'balls','#7d4526','In heissem Öl 6–8 Minuten krümelig und ganz durchbraten, mit Salz, Pfeffer und Paprikapulver würzen.'],
schwein:[130,'strips','#c98a5a','In Streifen schneiden, würzen und 5–6 Minuten durchbraten.'],
wurst:[120,'sausage','#a5522d','Rundum 10–12 Minuten braten, bis sie ganz durch sind.'],
speck:[50,'balls','#c2544a','Ohne Öl 5 Minuten knusprig braten.'],
salami:[35,'disc','#b8352c','Einfach auf den eigenen Teil legen und mitbacken.'],
lachs:[125,'fillet','#f58f6c','Auftauen, würzen und auf jeder Seite 3–4 Minuten braten, bis er innen gar ist.'],
thunfisch:[75,'balls','#c99a86','Abtropfen lassen und erst am Schluss unterheben.'],
fischstaebchen:[135,'sticks','#dd9a35','Nach Packung im Ofen oder in der Pfanne goldbraun backen.'],
garnelen:[110,'balls','#f79a80','Auftauen, 3–4 Minuten braten, bis sie rosa und fest sind.'],
tofu:[110,'cubes','#ecd6a0','Trocken tupfen, würfeln und 8 Minuten rundum knusprig braten.'],
raeuchertofu:[90,'cubes','#b97a41','Würfeln und 5 Minuten knusprig braten.'],
veghack:[100,'balls','#94603c','5–6 Minuten krümelig braten und wie Hackfleisch würzen.'],
vegwurst:[100,'sausage','#c8743a','8 Minuten rundum braten.'],
falafel:[110,'balls','#97763a','Nach Packung im Ofen oder in der Pfanne erwärmen.'],
kichererbsen:[120,'balls','#e6bd67','Abspülen und 5 Minuten mit Paprikapulver anrösten.'],
kidney:[110,'balls','#8c2f35','Abspülen und 5 Minuten miterwärmen.'],
wbohnen:[115,'balls','#f4e8c8','Abspülen und 5 Minuten mit etwas Kräutern erwärmen.'],
linsen:[55,'balls','#e27b3b','In der doppelten Menge Wasser 10–12 Minuten weich kochen.'],
ei:[2,'egg','#ffc02e','Als Spiegelei braten, bis das Eiweiss gestockt ist.'],
feta:[70,'cubes','#fffdf4','Zerbröseln und kurz vor dem Essen darübergeben.'],
halloumi:[90,'cubes','#f2cf84','In Scheiben 2–3 Minuten je Seite goldbraun braten.'],
mozzarella:[65,'disc','#fffdf6','In Scheiben schneiden und auf dem heissen Essen schmelzen lassen.'],
hartkaese:[35,'cubes','#f7d774','Fein reiben und unter die eigene Portion rühren.'],
reibekaese:[45,'cubes','#f7d25a','Über den eigenen Teil streuen und schmelzen lassen.'],
quark:[150,'cup','#ffffff','Direkt vor dem Essen dazugeben.'],
avocado:[70,'cubes','#a9c46c','In Würfel schneiden und kurz vor dem Essen dazugeben.']};
// Ersatz, der gleich für alle in den Topf kommt; null = einfach weglassen
const SUB={spaghetti:['gfpasta'],penne:['gfpasta'],mie:['reisnudeln'],sojasauce:['tamari','kokosamin'],sahne:['reiscuisine'],milch:['reisdrink'],zwiebel:[null],knoblauch:[null],bruehe:[null],lauch:['karotte',null],hoernli:['gfpasta'],erbsen:[...['karotte','zucchini']],bohnen:['brokkoli','zucchini'],randen:['karotte','gurke'],zitrone:[null],butter:[null],paniermehl:[null]};
const VEG=['karotte','zucchini','brokkoli','paprika','tomaten'];
function mkRec([id,n,t,carb,cui,base,opts,ex,steps,core]){const p=s=>s?s.split(' ').map(x=>{const[a,b]=x.split(':');return[a,+b]}):[];
return{id,n,t,carb,cui,base:p(base),opts:opts.split(' '),ex:p(ex),steps,core}}
// Gerichte stehen in recipes4.js und recipes5.js
const REC=[];
const DIETS={alles:['Isst alles',[]],pesc:['Pescetarisch',['fleisch']],veg:['Vegetarisch',['fleisch','fisch']],vegan:['Vegan',['fleisch','fisch','milch','ei']]};
const AVOID={ei:'Eier',milch:'Milchprodukte',gluten:'Gluten',nuss:'Nüsse',soja:'Soja',fisch:'Fisch & Meeresfrüchte',meer:'Nur Garnelen',schwein:'Schwein',rind:'Rind',sesam:'Sesam',sellerie:'Sellerie',huelsen:'Hülsenfrüchte',pilze:'Pilze',zwiebel:'Zwiebeln & Knoblauch',tomate:'Tomaten',paprika:'Peperoni'};
const LIKES={fleisch:'Fleisch',huhn:'Poulet',rind:'Rind',schwein:'Schwein',fisch:'Fisch',tofu:'Tofu',ei:'Eier',kaese:'Käse',huelsen:'Bohnen & Linsen',reis:'Reis',nudeln:'Nudeln',kartoffel:'Kartoffeln',brot:'Brot, Wraps & Pizza',suppe:'Suppen'};
// Typ: d Discounter, s Supermarkt, b Bio, m Markt, a Asia-/Orientladen
// Zahl: nur Reihenfolge, solange Preise fehlen
const TYPES={d:['Discounter',1],s:['Supermarkt',2],b:['Biomarkt',4],m:['Wochenmarkt',3]};
const STORES=[['migros','Migros','s'],['coop','Coop','s'],['aldich','Aldi Suisse','d'],['lidlch','Lidl','d'],['denner','Denner','d'],['volg','Volg','s'],['alnach','Alnatura','b'],['marktch','Wochenmarkt','m']].map(([id,n,t])=>({id,n,t}));
