export const today=()=>dateKey(new Date());
export const dateKey=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');
export const asDate=s=>new Date(s+'T12:00:00');
export function addDays(s,n){const d=asDate(s);d.setDate(d.getDate()+n);return dateKey(d)}
export function weekStart(s){const d=asDate(s);return addDays(s,-((d.getDay()+6)%7))}
export function period(s,p){const d=asDate(s),y=d.getFullYear(),m=d.getMonth();if(p==='Weekly'){const a=weekStart(s);return [a,addDays(a,6)]}if(p==='Monthly')return [dateKey(new Date(y,m,1)),dateKey(new Date(y,m+1,0))];if(p==='Yearly')return [y+'-01-01',y+'-12-31'];return ['0001-01-01','9999-12-31']}
export function move(s,p,n){const d=asDate(s);if(p==='Weekly')return addDays(s,n*7);if(p==='Monthly')return dateKey(new Date(d.getFullYear(),d.getMonth()+n,1));return dateKey(new Date(d.getFullYear()+n,0,1))}
export const actual=(rows,a='0001-01-01',b='9999-12-31')=>rows.filter(x=>x.kind==='actual'&&x.date>=a&&x.date<=b);
export function stats(rows,a,b){const x=actual(rows,a,b);return {minutes:x.reduce((s,r)=>s+r.minutes,0),days:new Set(x.map(r=>r.date)).size,rows:x}}
export function progress(b){if(b.total_pages&&b.current_page!=null)return Math.min(100,Math.round(100*b.current_page/b.total_pages));if(b.total_chapters&&/^\d+$/.test(b.current_chapter))return Math.min(100,Math.round(100*Number(b.current_chapter)/b.total_chapters));return null}
export function duration(n){return (n>=60?Math.floor(n/60)+'h ':'')+(n%60||n<60?n%60+'m':'').trim()}
export function groups(rows,key){const m=new Map();for(const r of rows){const k=key(r);m.set(k,(m.get(k)||0)+r.minutes)}return [...m].sort((a,b)=>b[1]-a[1])}
export function completion(plan,s){if(!plan)return null;const rates=[];if(plan.target_days)rates.push(s.days/plan.target_days);if(plan.target_minutes)rates.push(s.minutes/plan.target_minutes);return rates.length?Math.round(100*Math.min(...rates)):null}
