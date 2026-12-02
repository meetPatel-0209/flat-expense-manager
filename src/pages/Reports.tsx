import { FileDown } from 'lucide-react';import jsPDF from 'jspdf';import autoTable from 'jspdf-autotable';
import { useStore } from '../store';import { summary,settlement,inr,paise,MONTHS } from '../utils';import { Head,Empty } from '../ui';
export default function Reports(){
 const {data,period}=useStore(),s=summary(data,period.y,period.m),title=`${MONTHS[period.m-1]} ${period.y}`;
 const exps=[...s.exp].sort((a:any,b:any)=>String(a.expense_date||'').localeCompare(String(b.expense_date||'')));
 const rs=(p:number)=>'Rs. '+(p/100).toLocaleString('en-IN',{minimumFractionDigits:2}); // jsPDF's built-in fonts cannot print the ₹ glyph
 function pdf(){const d=new jsPDF();d.setFontSize(18);d.text('Flat Expense Manager',14,18);d.setFontSize(11);d.text(`Monthly report: ${title}`,14,26);
  autoTable(d,{startY:32,head:[['Summary','Amount']],body:[['Total expected rent',rs(s.expected)],['Actual rent collected',rs(s.collected)],['Pending rent',rs(s.pending)],['Total expenses',rs(s.spent)],['Opening balance',rs(s.opening)],['Current balance',rs(s.balance)]]});
  autoTable(d,{startY:(d as any).lastAutoTable.finalY+8,head:[['Category','Amount','Share']],body:s.cats.map((c:any)=>[c.name,rs(c.value),c.pct+'%'])});
  autoTable(d,{startY:(d as any).lastAutoTable.finalY+8,head:[['Date','Title','Category','Paid by','Amount']],body:exps.map((e:any)=>[e.expense_date,e.title,e.category,e.paid_by||'',rs(paise(e.amount))])});
  const st=settlement(data,period.y,period.m);autoTable(d,{startY:(d as any).lastAutoTable.finalY+8,head:[['Settlement: member','Rent paid','Own pocket','Result']],body:st.rows.map((x:any)=>[x.name,rs(x.rent),rs(x.own),x.net>0?'Gets '+rs(x.net):'No reimbursement'])});
  d.save(`flat-expenses-${period.y}-${String(period.m).padStart(2,'0')}.pdf`)}
 const Row=({l,v}:any)=><div className="flex justify-between py-2 border-t border-line first:border-0"><span className="text-mute">{l}</span><span className="num font-medium">{v}</span></div>;
 return <div><Head title={`Report for ${title}`}><button className="btn btn-p w-full sm:w-auto" onClick={pdf}><FileDown size={16}/>Download PDF report</button></Head>
  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
   <section className="card p-4 text-sm"><h2 className="font-bold mb-2">Monthly summary</h2><Row l="Expected rent" v={inr(s.expected)}/><Row l="Rent collected" v={inr(s.collected)}/><Row l="Pending rent" v={inr(s.pending)}/><Row l="Total expenses" v={inr(s.spent)}/><Row l="Opening balance" v={inr(s.opening)}/><Row l="Current balance" v={inr(s.balance)}/></section>
   <section className="card p-4 text-sm"><h2 className="font-bold mb-2">Category breakdown</h2>{s.cats.length?s.cats.map((c:any)=><Row key={c.name} l={`${c.name} (${c.pct}%)`} v={inr(c.value)}/>):<Empty text="No expenses this month."/>}</section></div>
  <section className="card overflow-x-auto mb-4"><h2 className="font-bold p-4 pb-2">Collection and expense history</h2><table className="w-full text-sm"><thead><tr>{['Month','Collected','Expenses','Balance'].map(h=><th key={h} className="th">{h}</th>)}</tr></thead><tbody>
   {s.trend.map((t:any)=><tr key={t.label}><td className="td">{t.label}</td><td className="td num">{inr(t.c)}</td><td className="td num">{inr(t.s)}</td><td className="td num">{inr(t.bal)}</td></tr>)}</tbody></table></section>
  <section className="card overflow-hidden"><h2 className="font-bold p-4 pb-2">Expense history for {title}</h2>{exps.length?<>
   <div className="md:hidden divide-y divide-line">{exps.map((e:any)=><div key={e.id} className="px-4 py-3 flex items-center justify-between gap-2"><div className="min-w-0"><p className="text-sm font-medium truncate">{e.title}</p><p className="text-xs text-mute">{e.expense_date} · {e.category}</p></div><span className="num text-sm font-semibold shrink-0">{inr(paise(e.amount))}</span></div>)}</div>
   <div className="hidden md:block overflow-x-auto"><table className="w-full text-sm"><tbody>{exps.map((e:any)=><tr key={e.id}><td className="td">{e.expense_date}</td><td className="td">{e.title}</td><td className="td">{e.category}</td><td className="td num text-right">{inr(paise(e.amount))}</td></tr>)}</tbody></table></div></>
   :<Empty text="No expenses this month."/>}</section></div>}
