import { Copy } from 'lucide-react';
import { useStore } from '../store';import { settlement,inr,MONTHS } from '../utils';import { Head,Empty } from '../ui';
export default function Settlement(){
 const {data,period,toast}=useStore(),r=settlement(data,period.y,period.m),title=`${MONTHS[period.m-1]} ${period.y}`;
 const act=(n:number)=>n>0?`Gets ${inr(n)} back`:'No reimbursement';
 const text=`Month-end settlement, ${title}\nTotal expenses: ${inr(r.total)}\nTo pay back: ${inr(r.get)}\n`+r.rows.map((x:any)=>`${x.name}: ${act(x.net)}`).join('\n');
 const copy=()=>navigator.clipboard.writeText(text).then(()=>toast('Summary copied. Paste it in your group chat.'),()=>toast('Could not copy',true));
 return <div><Head title={`Settlement for ${title}`}><button className="btn btn-p w-full sm:w-auto" onClick={copy}><Copy size={16}/>Copy group summary</button></Head>
  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3 mb-4">{[['Total expenses',r.total],['Paid from common fund',r.common],['To pay back',r.get]].map(([l,v]:any)=><div key={l} className="card p-3.5 sm:p-4"><p className="text-xs text-mute">{l}</p><p className="num text-lg sm:text-xl font-bold mt-1">{inr(v)}</p></div>)}</div>
  <div className="card overflow-hidden">{r.rows.length?<>
   <div className="md:hidden divide-y divide-line">{r.rows.map((x:any)=><div key={x.name} className="p-3.5 flex items-center justify-between gap-3">
    <div className="min-w-0"><p className="font-medium text-sm truncate">{x.name}</p><p className="text-xs text-mute">Rent: {inr(x.rent)} · Own: {inr(x.own)}</p></div>
    <span className="text-xs sm:text-sm font-semibold shrink-0" style={{color:x.net>0?'var(--acc)':'var(--mute)'}}>{act(x.net)}</span>
   </div>)}</div>
   <div className="hidden md:block overflow-x-auto"><table className="w-full text-sm"><thead><tr>{['Member','Rent paid','Paid from own pocket','Result'].map(h=><th key={h} className="th">{h}</th>)}</tr></thead><tbody>
   {r.rows.map((x:any)=><tr key={x.name}><td className="td">{x.name}</td><td className="td num">{inr(x.rent)}</td><td className="td num">{inr(x.own)}</td>
    <td className="td font-semibold" style={{color:x.net>0?'var(--acc)':'var(--mute)'}}>{act(x.net)}</td></tr>)}</tbody></table></div></>
   :<Empty text="No active members this month."/>}</div>
  <p className="text-xs text-mute mt-3 max-w-2xl">Rent is separate. Whatever expense a member paid from their own pocket is returned to them in full at month end. Expenses marked "Common fund" were paid from the collected rent, so no reimbursement is needed.</p></div>}
