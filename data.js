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
`.trim().split('\n').map(l=>{const[id,n,u,pack,pn,price,kcal,tags,a,sp]=l.split('|');
return[id,{id,n,u,pack:+pack,pn,price:+price,kcal:+kcal,tags:tags?tags.split(' '):[],a,sp:!!sp}]}));
// Einlagen: Menge je normale Portion, Zeichnung, Zubereitung
const PRO={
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
hartkaese:[35,'cubes','#f7d774','Fein reiben und unter die eigene Portion rühren.']};
// Ersatz, der gleich für alle in den Topf kommt; null = einfach weglassen
const SUB={spaghetti:['gfpasta'],penne:['gfpasta'],mie:['reisnudeln'],sojasauce:['tamari','kokosamin'],sahne:['reiscuisine'],milch:['reisdrink'],zwiebel:[null],knoblauch:[null],bruehe:[null],lauch:['karotte',null],hoernli:['gfpasta'],erbsen:[...['karotte','zucchini']],bohnen:['brokkoli','zucchini'],randen:['karotte','gurke'],zitrone:[null]};
const VEG=['karotte','zucchini','brokkoli','paprika','tomaten'];
function mkRec([id,n,t,carb,cui,base,opts,ex,steps,core]){const p=s=>s?s.split(' ').map(x=>{const[a,b]=x.split(':');return[a,+b]}):[];
return{id,n,t,carb,cui,base:p(base),opts:opts.split(' '),ex:p(ex),steps,core}}
// Rezepte: gemeinsame Basis je Portion, Einlagen zur Wahl, Extras am Tisch
const REC=[
['reispfanne','Bunte Reispfanne',25,'reis','Asiatisch','reis:75 paprika:80 karotte:60 brokkoli:80 zwiebel:30 sojasauce:12','huhn tofu ei garnelen','',['Reis kochen.','Gemüse klein schneiden und bei grosser Hitze 6 Minuten braten.','Reis und Sojasauce dazugeben und 2 Minuten mitbraten.']],
['kokoscurry','Kokos-Curry mit Reis',30,'reis','Asiatisch','reis:75 kokosmilch:120 karotte:70 paprika:70 zucchini:70 zwiebel:30','huhn kichererbsen lachs tofu','',['Reis kochen.','Gemüse anbraten und 1–2 TL Currypulver kurz mitrösten.','Kokosmilch angiessen, 12 Minuten köcheln lassen und salzen.'],'kokosmilch'],
['burritobowl','Burrito-Bowl',30,'reis','Mexikanisch','reis:75 mais:60 tomaten:90 paprika:60 salat:35','hack kidney huhn veghack','reibekaese:25 avocado:50',['Reis kochen.','Tomaten, Peperoni und Salat klein schneiden, Mais abtropfen lassen.','Alles in Schalen auf dem Reis anrichten.']],
['spaghetti','Spaghetti mit Tomatensauce',30,'nudeln','Italienisch','spaghetti:100 passata:140 karotte:40 zwiebel:35 knoblauch:3','hack linsen thunfisch veghack','hartkaese:15',['Zwiebel, Knoblauch und Rüebli fein würfeln und anbraten.','Passierte Tomaten zugeben und 15 Minuten köcheln lassen.','Spaghetti kochen, Sauce auf Töpfe verteilen.'],'passata'],
['brokkolipasta','Brokkoli-Rahm-Nudeln',25,'nudeln','Italienisch','penne:100 brokkoli:150 sahne:70 zwiebel:25 bruehe:3','huhn lachs wbohnen raeuchertofu','hartkaese:15',['Nudeln kochen, Brokkoli die letzten 5 Minuten mitkochen.','Zwiebel anbraten, Halbrahm und Bouillon zugeben und kurz einkochen.','Nudeln und Brokkoli in der Sauce schwenken.'],'brokkoli'],
['ofenkartoffel','Ofenkartoffeln mit Gurkensalat',50,'kartoffel','Klassisch','kartoffeln:300 gurke:130 salat:30','lachs huhn feta kidney','quark:70',['Kartoffeln halbieren, ölen, salzen und bei 200 °C 40 Minuten backen.','Gurke hobeln, mit Essig, Öl und Salz anmachen.','Zusammen mit dem Salat anrichten.'],'gurke'],
['blech','Kartoffel-Gemüse vom Blech',45,'kartoffel','Klassisch','kartoffeln:250 karotte:90 zucchini:90 paprika:60','wurst vegwurst halloumi huhn kichererbsen','quark:50',['Alles in Stücke schneiden, mit Öl, Salz und Rosmarin mischen.','Bei 200 °C 35 Minuten backen und einmal wenden.']],
['wraps','Wraps zum Selberfüllen',20,'brot','Mexikanisch','wraps:2 salat:40 tomaten:80 mais:50 gurke:50','huhn kidney hack falafel','reibekaese:25 joghurt:40',['Gemüse klein schneiden und in Schälchen stellen.','Wraps kurz in der trockenen Pfanne erwärmen.','Jeder füllt seinen Wrap selbst.']],
['chili','Chili mit Reis',40,'reis','Mexikanisch','reis:65 passata:130 mais:60 paprika:70 zwiebel:35 knoblauch:3','hack kidney veghack huhn','joghurt:40',['Zwiebel, Knoblauch und Peperoni anbraten.','Passierte Tomaten und Mais zugeben, mit Kreuzkümmel und Paprikapulver 20 Minuten köcheln.','Reis kochen. Chili auf Töpfe verteilen, Schärfe erst am Tisch.'],'passata'],
['couscous','Orientalischer Couscous',20,'couscous','Orientalisch','couscous:75 gurke:80 tomaten:90 paprika:60 zitrone:15','kichererbsen huhn feta halloumi','joghurt:40',['Couscous mit kochendem Wasser übergiessen und 5 Minuten quellen lassen.','Gemüse fein würfeln und untermischen.','Mit Zitrone, Öl und Salz abschmecken.']],
['bratnudeln','Gebratene Nudeln',20,'nudeln','Asiatisch','mie:85 karotte:70 kraut:80 paprika:60 sojasauce:14','huhn tofu ei garnelen','erdnuesse:12',['Nudeln nach Packung einweichen.','Gemüse in feine Streifen schneiden und scharf anbraten.','Nudeln und Sojasauce zugeben und kurz mitbraten.']],
['linsensuppe','Rote Linsensuppe',30,'suppe','Orientalisch','linsen:70 karotte:80 kartoffeln:100 zwiebel:30 bruehe:5','wurst vegwurst raeuchertofu feta huhn','brot:60',['Zwiebel, Rüebli und Kartoffeln würfeln und anbraten.','Linsen, Bouillon und reichlich Wasser zugeben, 20 Minuten kochen.','Nach Wunsch pürieren und salzen.'],'karotte'],
['kartoffelsuppe','Kartoffelsuppe',35,'suppe','Klassisch','kartoffeln:250 karotte:70 lauch:50 bruehe:5','wurst raeuchertofu lachs vegwurst','brot:60',['Gemüse würfeln und anschwitzen.','Mit Wasser bedecken, Bouillon zugeben, 20 Minuten kochen.','Grob pürieren und mit Muskat abschmecken.']],
['gnocchi','Gnocchi-Pfanne mit Spinat',20,'kartoffel','Italienisch','gnocchi:200 tomaten:110 spinat:100 knoblauch:3','mozzarella huhn wbohnen lachs','hartkaese:15',['Gnocchi in Öl 8 Minuten goldbraun braten.','Tomaten halbieren und mit Knoblauch und Spinat zugeben.','5 Minuten schmoren lassen.'],'spinat'],
['suessbowl','Süsskartoffel-Bowl',40,'reis','Orientalisch','reis:50 suesskartoffel:180 gurke:70 salat:35','huhn feta falafel lachs kichererbsen','joghurt:40 avocado:50',['Süsskartoffeln würfeln, ölen und bei 200 °C 25 Minuten backen.','Reis kochen, Gurke und Salat schneiden.','Alles in Schalen anrichten.'],'suesskartoffel'],
['pueree','Kartoffelpüree mit Erbsen & Rüebli',35,'kartoffel','Klassisch','kartoffeln:280 milch:50 erbsen:80 karotte:80','fischstaebchen hack ei veghack wurst','',['Kartoffeln schälen und 20 Minuten kochen.','Erbsen und Rüebli in wenig Wasser 10 Minuten dünsten.','Kartoffeln mit warmer Milch stampfen und salzen.']],
['ratatouille','Ratatouille mit Reis',40,'reis','Mediterran','reis:65 aubergine:90 zucchini:90 paprika:70 passata:90 zwiebel:30','huhn feta wbohnen lachs','',['Gemüse würfeln und portionsweise anbraten.','Passierte Tomaten und Kräuter zugeben, 20 Minuten schmoren.','Reis kochen.'],'aubergine'],
['zitronenpasta','Zucchetti-Zitronen-Nudeln',20,'nudeln','Mediterran','spaghetti:100 zucchini:160 zitrone:20 knoblauch:3','garnelen feta huhn wbohnen','hartkaese:15',['Spaghetti kochen, eine Tasse Kochwasser aufheben.','Zucchetti raspeln und mit Knoblauch braten.','Mit Zitronensaft, Kochwasser und Nudeln schwenken.'],'zucchini'],
['fladen','Gefülltes Fladenbrot',25,'brot','Orientalisch','fladenbrot:125 kraut:70 gurke:60 tomaten:70','huhn falafel halloumi hack','joghurt:50',['Kabis fein hobeln und mit Salz und Essig kneten.','Gurke und Tomaten schneiden.','Brot vierteln, aufschneiden und im Ofen erwärmen.']],
['pilzrahm','Pilzrahm-Nudeln',25,'nudeln','Klassisch','penne:100 champignon:130 sahne:70 zwiebel:30 bruehe:3','schwein raeuchertofu huhn wbohnen','',['Nudeln kochen.','Pilze und Zwiebel kräftig anbraten.','Halbrahm und Bouillon zugeben, 5 Minuten einkochen und mischen.'],'champignon'],
['shakshuka','Tomaten-Peperoni-Pfanne mit Brot',30,'brot','Orientalisch','passata:150 paprika:130 zwiebel:40 knoblauch:3 brot:100','ei feta kichererbsen hack','',['Zwiebel, Knoblauch und Peperoni 8 Minuten braten.','Passierte Tomaten und Kreuzkümmel zugeben, 12 Minuten köcheln.','Mit Brot servieren.'],'paprika'],
['reisnudelsalat','Reisnudel-Salat',20,'nudeln','Asiatisch','reisnudeln:75 karotte:70 gurke:90 paprika:60 sojasauce:12 zitrone:15','huhn tofu garnelen ei','erdnuesse:15',['Reisnudeln nach Packung garen und kalt abspülen.','Gemüse in feine Streifen schneiden.','Mit Sojasauce, Zitrone und einer Prise Zucker anmachen.']],
['bratkartoffeln','Bratkartoffeln mit Gurkensalat',35,'kartoffel','Klassisch','kartoffeln:300 zwiebel:40 gurke:120','ei speck raeuchertofu wurst','quark:60',['Kartoffeln vorkochen und in Scheiben schneiden.','In Öl 12 Minuten goldbraun braten, Zwiebeln spät zugeben.','Gurke hobeln und mit Essig und Öl anmachen.'],'gurke'],
['paprikareis','Gefüllte Peperoni mit Reis',50,'reis','Mediterran','paprika:240 reis:60 passata:110 zwiebel:30','hack veghack feta kidney','',['Reis halb gar kochen und mit gebratenen Zwiebeln mischen.','Einlage unterrühren und Peperoni damit füllen, für jede Sorte eigene Peperoni.','In passierten Tomaten bei 190 °C 35 Minuten backen.'],'paprika'],
['auflauf','Nudelauflauf mit Gemüse',45,'nudeln','Italienisch','penne:90 brokkoli:90 passata:120 sahne:40','mozzarella huhn wbohnen thunfisch','reibekaese:25',['Nudeln bissfest kochen, Brokkoli kurz mitkochen.','Passierte Tomaten und Halbrahm mischen und würzen.','Auf kleine Formen verteilen und bei 200 °C 20 Minuten backen.']],
['polenta','Polenta mit Schmortomaten',30,'polenta','Italienisch','polenta:70 tomaten:170 zucchini:90 bruehe:4','mozzarella huhn wbohnen garnelen','hartkaese:15',['Polenta in die vierfache Menge heisses Wasser mit Bouillon rühren und 10 Minuten quellen lassen.','Tomaten und Zucchetti 12 Minuten schmoren.'],'tomaten'],
['risotto','Erbsen-Risotto',35,'reis','Italienisch','risotto:80 erbsen:90 zwiebel:30 bruehe:5 zitrone:10','hartkaese lachs huhn wbohnen','',['Zwiebel und Reis glasig dünsten.','Nach und nach heisse Bouillon zugeben und 18 Minuten rühren.','Erbsen die letzten 4 Minuten mitgaren.'],'erbsen'],
['pizza','Blechpizza mit eigenen Ecken',30,'brot','Italienisch','pizzateig:150 passata:60 paprika:50 zwiebel:15','salami mozzarella thunfisch kichererbsen huhn','reibekaese:35',['Teig ausrollen und mit passierten Tomaten bestreichen.','Mit Peperoni und Zwiebel belegen, dann jede Ecke nach Wunsch.','Bei 230 °C 14 Minuten backen.'],'passata']
].map(mkRec);
const DIETS={alles:['Isst alles',[]],pesc:['Pescetarisch',['fleisch']],veg:['Vegetarisch',['fleisch','fisch']],vegan:['Vegan',['fleisch','fisch','milch','ei']]};
const AVOID={ei:'Eier',milch:'Milchprodukte',gluten:'Gluten',nuss:'Nüsse',soja:'Soja',fisch:'Fisch & Meeresfrüchte',meer:'Nur Garnelen',schwein:'Schwein',rind:'Rind',sesam:'Sesam',sellerie:'Sellerie',huelsen:'Hülsenfrüchte',pilze:'Pilze',zwiebel:'Zwiebeln & Knoblauch',tomate:'Tomaten',paprika:'Peperoni'};
const LIKES={fleisch:'Fleisch',huhn:'Poulet',rind:'Rind',schwein:'Schwein',fisch:'Fisch',tofu:'Tofu',ei:'Eier',kaese:'Käse',huelsen:'Bohnen & Linsen',reis:'Reis',nudeln:'Nudeln',kartoffel:'Kartoffeln',brot:'Brot, Wraps & Pizza',suppe:'Suppen'};
// Typ: d Discounter, s Supermarkt, b Bio, m Markt, a Asia-/Orientladen
// Zahl: nur Reihenfolge, solange Preise fehlen
const TYPES={d:['Discounter',1],s:['Supermarkt',2],b:['Biomarkt',4],m:['Wochenmarkt',3]};
const STORES=[['migros','Migros','s'],['coop','Coop','s'],['aldich','Aldi Suisse','d'],['lidlch','Lidl','d'],['denner','Denner','d'],['volg','Volg','s'],['alnach','Alnatura','b'],['marktch','Wochenmarkt','m']].map(([id,n,t])=>({id,n,t}));
