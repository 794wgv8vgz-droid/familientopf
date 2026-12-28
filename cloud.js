// Gemeinsame Daten über Supabase, gleiche Schnittstelle wie die Claude-Datenbank (collection/onSnapshot, doc/set/delete).
// Änderungen landen zuerst auf dem Gerät und werden gesendet, sobald Internet da ist.
// Familienlink: vier Wörter (#apfel-velo-wolke-tanne) oder die lange Form (#f=…)
const linkKey=t=>(/#([a-z]+(?:-[a-z]+){3})\s*$/.exec(t)||/(?:f=|^)([0-9a-f]{40})\s*$/.exec(t)||/^([a-z]+(?:-[a-z]+){3})$/.exec(t)||[])[1]||null;
const cloudKey=()=>{const m=linkKey(location.hash);try{if(m)localStorage.setItem('ft-key',m);return m||localStorage.getItem('ft-key')}catch{return m}};
function cloudDb(key,onState){
  const LS='ft-cloud-'+key.slice(0,8),cols=['people','plans','checks','extras','app'],subs={};
  let st={rev:0,docs:{},out:{}},busy=null,again=false,loaded=false;
  try{const o=JSON.parse(localStorage.getItem(LS));if(o?.docs){st=o;loaded=true}}catch{}
  const save=()=>{try{localStorage.setItem(LS,JSON.stringify(st))}catch{}};
  const rpc=async(fn,b)=>{const h={apikey:CLOUD.key,'content-type':'application/json'};if(CLOUD.key.startsWith('eyJ'))h.authorization='Bearer '+CLOUD.key;
    const r=await fetch(`${CLOUD.url}/rest/v1/rpc/${fn}`,{method:'POST',headers:h,body:JSON.stringify(b),signal:AbortSignal.timeout(12000)});
    if(!r.ok)throw Object.assign(new Error('HTTP '+r.status),{status:r.status});return r.json()};
  const emit=c=>{if(!loaded)return;const all={...st.docs,...st.out},docs=Object.entries(all).filter(([p,v])=>v&&p.startsWith(c+'/')).map(([p,v])=>({id:p.slice(c.length+1),data:()=>v}));(subs[c]||[]).forEach(f=>f({docs,metadata:{fromCache:false}}))};
  async function round(){
    for(const p of Object.keys(st.out)){const v=st.out[p],[c,...i]=p.split('/');
      try{await rpc('ft_set',{p_key:key,p_col:c,p_id:i.join('/'),p_data:v})}
      catch(e){if([401,403].includes(e.status))return onState('ungueltig');if(!(e.status>=400&&e.status<500)||[408,429].includes(e.status))throw e;if(st.out[p]===v)delete st.out[p];onState('abgelehnt');continue}   // vom Server abgelehnt: nicht endlos wiederholen
      if(v)st.docs[p]=v;else delete st.docs[p];if(st.out[p]===v)delete st.out[p]}
    const d=await rpc('ft_get',{p_key:key,p_since:st.rev});
    if(!d)return onState('ungueltig');
    const hit=new Set(loaded?[]:cols);loaded=true;
    for(const[c,i,v]of d.docs){if(v)st.docs[c+'/'+i]=v;else delete st.docs[c+'/'+i];hit.add(c)}
    st.rev=d.rev;save();hit.forEach(emit);onState('ok')}
  const sync=()=>{if(busy){again=true;return busy}
    return busy=round().catch(()=>{save();onState('offline')}).finally(()=>{busy=null;if(again){again=false;sync()}})};
  const put=(p,v)=>{st.out[p]=v;save();sync();return Promise.resolve()};
  setInterval(()=>{if(document.visibilityState==='visible')sync()},4000);
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')sync()});addEventListener('online',sync);
  setTimeout(()=>{cols.forEach(emit);sync()},0);
  return{key,collection:c=>({onSnapshot:f=>{(subs[c]=subs[c]||[]).push(f)}}),doc:p=>({set:v=>put(p,v),delete:()=>put(p,null)})}}
