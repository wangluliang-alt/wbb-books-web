// One server row per preference: concurrent edits to unrelated settings never overwrite one another.
import {defaults,normalize} from './appearance.f9c048cd91d50a75.js';
export function createPreferenceStore({api,onChange,onStatus,storage=globalThis.localStorage,delay=350}){
 let uid=null,p=normalize(defaults),pending={},timer=null,inFlight=null,generation=0,status='';
 const cacheKey=()=>uid?'wbb-books-preferences-v1:'+uid:null;
 const cache=()=>{try{if(uid)storage.setItem(cacheKey(),JSON.stringify({preferences:p,pending}))}catch{}};
 const emit=()=>{onChange(p);cache()};
 const say=s=>{status=s;onStatus(s)};
 async function flush(){clearTimeout(timer);timer=null;if(!uid||!Object.keys(pending).length)return true;if(inFlight)return inFlight;const account=uid,gen=generation,batch={...pending};
  inFlight=(async()=>{try{const {error}=await api.from('books_preferences').upsert(Object.entries(batch).map(([key,value])=>({user_id:account,key,value})),{onConflict:'user_id,key'});if(error)throw error;if(gen===generation){for(const [key,value] of Object.entries(batch))if(pending[key]===value)delete pending[key];cache();say(Object.keys(pending).length?'Saving preferences…':'Preferences synced')}return true}catch(e){if(gen===generation){cache();say('Preferences saved locally · sync pending')}return false}finally{inFlight=null;if(gen===generation&&Object.keys(pending).length&&Object.entries(pending).some(([k,v])=>batch[k]!==v))schedule()}})();return inFlight}
 function schedule(){clearTimeout(timer);timer=setTimeout(flush,delay)}
 function set(patch){const next=normalize({...p,...patch});for(const k of Object.keys(patch))if(k in defaults&&next[k]!==p[k])pending[k]=next[k];p=next;emit();if(Object.keys(pending).length){say('Saving preferences…');schedule()}}
 async function refresh(){if(!uid)return;const account=uid,gen=generation;try{if(inFlight)await inFlight;const {data,error}=await api.from('books_preferences').select('key,value').eq('user_id',account);if(error)throw error;if(gen!==generation)return;const server=Object.fromEntries((data||[]).map(({key,value})=>[key,value]));p=normalize({...defaults,...server,...pending});emit();if(Object.keys(pending).length)await flush();else say('Preferences synced')}catch(e){if(gen===generation)say('Preferences saved locally · sync pending')}}
 async function activate(account){generation++;clearTimeout(timer);uid=account;pending={};p=normalize(defaults);let cached=null;try{cached=JSON.parse(storage.getItem(cacheKey())||'null')}catch{}if(cached){p=normalize(cached.preferences);const v=normalize({...defaults,...cached.pending});for(const k of Object.keys(cached.pending||{}))if(k in defaults)pending[k]=v[k]}
  else{try{const legacy=Number(storage.getItem('wbb-books-note-font'));if(legacy>=14&&legacy<=40){p.readingSize=legacy;pending.readingSize=legacy}}catch{}}emit();await refresh()}
 async function deactivate(){await flush();generation++;clearTimeout(timer);uid=null;pending={};p=normalize(defaults);onChange(p);say('')}
 return {activate,refresh,set,flush,deactivate,get:()=>p,status:()=>status};
}
