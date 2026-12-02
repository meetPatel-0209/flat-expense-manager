import { useMemo } from 'react';import { Link } from 'react-router-dom';
import { PieChart,Pie,Cell,Tooltip,ResponsiveContainer,BarChart,Bar,XAxis,YAxis,Legend,CartesianGrid } from 'recharts';
import { Plus,Wallet,Users,FileText } from 'lucide-react';
import { useStore } from '../store';import { summary,inr,COLORS,MONTHS } from '../utils';import { Empty } from '../ui';
const tip=(v:any)=>inr(Math.round(v*100));
export default function Dashboard({admin}:any){
 const {data,period}=useStore(),s=useMemo(()=>summary(data,period.y,period.m),[data,period]);
 const pct=s.expected?Math.min(100,Math.round(s.collected/s.expected*100)):0;
 const name=(id:string)=>data.members.find((m:any)=>m.id===id)?.name||'a member';
 const tx=[...s.payments.map((p:any)=>({d:p.payment_date,t:admin?`Rent from ${name(p.member_id)}`:'Rent payment',a:p.amount,in:true})),
  ...s.exp.map((e:any)=>({d:e.expense_date,t:e.title,a:e.amount,in:false}))].sort((a,b)=>String(b.d).localeCompare(String(a.d))).slice(0,8);
 const cards:any[]=[['Members',String(s.active.length)],['Expected rent',inr(s.expected)],['Rent collected',inr(s.collected)],['Pending rent',inr(s.pending)],['Expenses',inr(s.spent)]];
 return <div className="space-y-4 sm:space-y-5">
  <section className="rounded-xl bg-hero text-heroink p-4 sm:p-5 lg:p-7 grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
   <div><p className="text-xs sm:text-sm opacity-70">Balance after {MONTHS[period.m-1]} {period.y}</p><p className="num text-3xl sm:text-5xl lg:text-6xl font-bold mt-1 break-words">{inr(s.balance)}</p>
    <p className="text-xs sm:text-sm opacity-70 mt-2">Opening {inr(s.opening)} + collected {inr(s.collected)} − spent {inr(s.spent)}</p></div>
   <div className="self-end"><div className="flex justify-between text-xs sm:text-sm mb-2"><span>Rent collected</span><span className="num">{pct}% of {inr(s.expected)}</span></div>
    {admin?<div className="flex gap-1.5 flex-wrap">{s.rows.map((r:any)=><span key={r.m.id} title={`${r.m.name}: ${r.status}`} className="w-8 h-8 rounded grid place-items-center text-xs font-semibold" style={{background:r.status==='paid'?'var(--acc)':r.status==='partial'?'var(--warn)':'transparent',color:r.status==='unpaid'?'inherit':'var(--onacc)',border:'1px solid rgba(255,255,255,.35)'}}>{r.m.name[0]}</span>)}</div>
    :<div className="h-3 rounded bg-white/15"><div className="h-3 rounded" style={{width:pct+'%',background:'var(--acc)'}}/></div>}</div>
  </section>
  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-3">{cards.map(([l,v])=><div key={l} className="card p-3 sm:p-4"><p className="text-xs text-mute">{l}</p><p className="num text-lg sm:text-xl font-bold mt-1">{v}</p></div>)}</div>
  {admin&&<div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2"><Link className="btn btn-p" to="/admin/expenses?new=1"><Plus size={16}/>Add expense</Link><Link className="btn" to="/admin/rent?new=1"><Wallet size={16}/>Record rent</Link><Link className="btn" to="/admin/settlement"><Wallet size={16}/>Settlement</Link><Link className="btn" to="/admin/members"><Users size={16}/>Members</Link><Link className="btn col-span-2 sm:col-span-1" to="/admin/reports"><FileText size={16}/>View reports</Link></div>}
  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
   <section className="card p-4"><h2 className="font-bold mb-2">Spending by category</h2>
    {s.cats.length?<><div className="h-52 sm:h-56"><ResponsiveContainer><PieChart><Pie data={s.cats.map((c:any)=>({...c,value:c.value/100}))} dataKey="value" nameKey="name" innerRadius={45} outerRadius={80}>{s.cats.map((_:any,i:number)=><Cell key={i} fill={COLORS[i%10]}/>)}</Pie><Tooltip formatter={tip}/></PieChart></ResponsiveContainer></div>
    <ul className="text-sm grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5">{s.cats.map((c:any,i:number)=><li key={c.name} className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{background:COLORS[i%10]}}/><span className="truncate">{c.name}</span><span className="ml-auto text-mute num">{c.pct}%</span></li>)}</ul></>:<Empty text="No expenses recorded for this month."/>}</section>
   <section className="card p-4"><h2 className="font-bold mb-2">Last 6 months</h2><div className="h-64 sm:h-72"><ResponsiveContainer><BarChart data={s.trend}><CartesianGrid strokeDasharray="3 3" stroke="var(--line)"/><XAxis dataKey="label" tick={{fontSize:11,fill:'var(--mute)'}}/><YAxis tick={{fontSize:11,fill:'var(--mute)'}} width={44}/><Tooltip formatter={tip}/><Legend wrapperStyle={{fontSize:12}}/>
    <Bar dataKey="Collected" fill="#0F6B5C"/><Bar dataKey="Expenses" fill="#B9770E"/><Bar dataKey="Balance" fill="#3F7CAC"/></BarChart></ResponsiveContainer></div></section>
  </div>
  <section className="card"><h2 className="font-bold p-4 pb-2">Recent transactions</h2>
   {tx.length?<><div className="md:hidden divide-y divide-line">{tx.map((t,i)=><div key={i} className="px-4 py-3 flex items-center justify-between gap-3"><div className="min-w-0"><p className="text-sm font-medium truncate">{t.t}</p><p className="text-xs text-mute">{t.d}</p></div><span className="num text-sm font-semibold shrink-0" style={{color:t.in?'var(--acc)':'var(--ink)'}}>{t.in?'+':'−'}{inr(Math.round(t.a*100))}</span></div>)}</div>
   <div className="hidden md:block overflow-x-auto"><table className="w-full text-sm"><tbody>{tx.map((t,i)=><tr key={i}><td className="td text-mute">{t.d}</td><td className="td">{t.t}</td><td className="td text-right num font-medium" style={{color:t.in?'var(--acc)':'var(--ink)'}}>{t.in?'+':'−'}{inr(Math.round(t.a*100))}</td></tr>)}</tbody></table></div></>:<Empty text="Nothing recorded for this month yet."/>}</section>
 </div>}
