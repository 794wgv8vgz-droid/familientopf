# Wandelt das gemeinfreie Kochbuch (github.com/ronaldl29/public-domain-recipes, Unlicense) in kochbuch.js um.
# Aufruf: python3 kochbuch-bauen.py <Ordner des geklonten Kochbuchs>
import glob,json,os,re,sys
from titel import T as TITEL
T={'soup':'Suppe','pasta':'Pasta','chicken':'Poulet','beef':'Rind','pork':'Schwein','fish':'Fisch','seafood':'Fisch','dessert':'Dessert','sweet':'Süss','breakfast':'Frühstück','bread':'Brot','drink':'Getränk','drinks':'Getränk','sauce':'Sauce','salad':'Salat','rice':'Reis','potato':'Kartoffeln','quick':'Schnell','italian':'Italienisch','mexican':'Mexikanisch','indian':'Indisch','french':'Französisch','asian':'Asiatisch','swiss':'Schweizerisch','german':'Deutsch','curry':'Curry','snack':'Snack','side':'Beilage','cheese':'Käse','eggs':'Ei','egg':'Ei','baking':'Backen','cookies':'Guetzli','cake':'Kuchen','vegetables':'Gemüse','vegetarian':'Vegetarisch','vegan':'Vegan','lamb':'Lamm','stew':'Eintopf','pancake':'Pancakes','pizza':'Pizza','greek':'Griechisch','spanish':'Spanisch','mediterranean':'Mediterran','spicy':'Scharf'}
cl=lambda s:re.sub(r'\s+',' ',re.sub(r'\[([^\]]*)\]\([^)]*\)',r'\1',re.sub(r'[*_`]{1,3}(?=\S)|(?<=\S)[*_`]{1,3}','',s))).strip()
out=[];used=set()
for f in sorted(glob.glob(sys.argv[1]+'/content/*.md')):
  s=open(f,encoding='utf-8').read();slug=os.path.basename(f)[:-3]
  if slug.startswith('_'): continue
  m=re.match(r'---\n(.*?)\n---\n(.*)',s,re.S)
  if not m: print('übersprungen',slug);continue
  h,b=m[1],m[2];t=re.search(r'^title:\s*(.+)$',h,re.M);g=re.search(r'^tags:\s*\[(.*?)\]',h,re.M|re.S)
  b=re.sub(r'!\[[^\]]*\]\([^)]*\)','',b);tags=[x.strip(' \'"\n').lower() for x in g[1].split(',')] if g else []
  parts=re.split(r'^#{1,6}\s*(.+)$',b,flags=re.M);i=[];d=[];mode='x'
  info=[cl(x) for x in re.findall(r'^\s*[-*]\s*(.+)$',parts[0],re.M) if re.search('time|serving|yield',x,re.I)]
  for k in range(1,len(parts),2):
    n,x=cl(parts[k]),parts[k+1]
    if re.search('ingredient|zutat',n,re.I): mode='i'
    elif re.search('direction|instruction|method|preparation|step|cooking|zubereitung',n,re.I): mode='d'
    elif mode=='i': i.append('# '+n)
    elif mode=='d': d.append('# '+n)
    else: continue
    for l in x.split('\n'):
      l=l.strip()
      if not l or l.startswith('|--'): continue
      l=cl(re.sub(r'^([-*+]|\d+[.)])\s*','',l))
      if l:(i if mode=='i' else d).append(l)
  if not i or not d: print('unvollständig',slug,len(i),len(d));continue
  ti=cl(t[1].strip().strip('"\''))
  used.add(ti);out.append([slug,TITEL.get(ti,ti),ti,sorted({T[x] for x in tags if x in T}),info,i,d])
open('kochbuch.js','w',encoding='utf-8').write('// Public Domain Recipes (publicdomainrecipes.com), gemeinfrei (Unlicense). [Kennung, Titel, Originaltitel, Stichworte, Angaben, Zutaten, Schritte]\nconst KOCHBUCH='+json.dumps(out,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')+';\n')
print(len(out),'Rezepte')
print('Titel ohne Treffer',set(TITEL)-used)
print('nicht übersetzt',' | '.join(x[2] for x in out if x[2] not in TITEL))
