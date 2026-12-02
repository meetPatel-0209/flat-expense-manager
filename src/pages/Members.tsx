import { useState } from 'react';import { Plus,Pencil,History } from 'lucide-react';
import { useStore } from '../store';import { inr,paise,today,MONTHS } from '../utils';import { FormModal,Modal,Empty,Head } from '../ui';
export default function Members(){
 const {data,save}=useStore(),[f,setF]=useState<any>(null),[h,setH]=useState<any>(null);
 const fields=[{k:'name',label:'Name'},{k:'monthly_rent',label:'Monthly rent (₹)',type:'number'},{k:'joining_date',label:'Joining date',type:'date'},{k:'leaving_date',label:'Leaving date',type:'date',req:false},{k:'is_active',label:'Status',opts:[['true','Active'],['false','Inactive']]}];
 const hist=h?data.payments.filter((p:any)=>p.member_id===h.id).sort((a:any,b:any)=>String(b.payment_date||'').localeCompare(String(a.payment_date||''))):[];
 return <div><Head title="Members"><button className="btn btn-p w-full sm:w-auto" onClick={()=>setF({})}><Plus size={16}/>Add member</button></Head>
  <div className="card overflow-hidden">{data.members.length?<>
   <div className="md:hidden divide-y divide-line">{data.members.map((m:any)=><div key={m.id} className="p-3.5 space-y-2">
    <div className="flex items-center justify-between gap-2"><span className="font-medium text-sm">{m.name}</span><button className="chip" style={{color:m.is_active?'var(--acc)':'var(--mute)',borderColor:'currentColor'}} onClick={()=>save('update','members',{id:m.id,is_active:!m.is_active})}>{m.is_active?'Active':'Inactive'}</button></div>
    <div className="flex items-center justify-between text-xs text-mute"><span>Rent: <strong className="num text-ink">{inr(paise(m.monthly_rent))}</strong></span><span>Joined: {m.joining_date||'-'}{m.leaving_date?` · Left: ${m.leaving_date}`:''}</span></div>
    <div className="flex justify-end gap-1.5"><button className="btn !px-2.5 !min-h-[34px]" aria-label="Payment history" onClick={()=>setH(m)}><History size={14}/>History</button><button className="btn !px-2.5 !min-h-[34px]" aria-label="Edit" onClick={()=>setF(m)}><Pencil size={14}/>Edit</button></div>
   </div>)}</div>
   <div className="hidden md:block overflow-x-auto"><table className="w-full text-sm"><thead><tr>{['Name','Rent','Joined','Left','Status',''].map(x=><th key={x} className="th">{x}</th>)}</tr></thead><tbody>
   {data.members.map((m:any)=><tr key={m.id}><td className="td">{m.name}</td><td className="td num">{inr(paise(m.monthly_rent))}</td><td className="td">{m.joining_date||'-'}</td><td className="td">{m.leaving_date||'-'}</td>
    <td className="td"><button className="chip" style={{color:m.is_active?'var(--acc)':'var(--mute)',borderColor:'currentColor'}} onClick={()=>save('update','members',{id:m.id,is_active:!m.is_active})} title="Click to switch">{m.is_active?'Active':'Inactive'}</button></td>
    <td className="td text-right"><button className="btn !px-2" aria-label="Payment history" onClick={()=>setH(m)}><History size={14}/></button> <button className="btn !px-2" aria-label="Edit" onClick={()=>setF(m)}><Pencil size={14}/></button></td></tr>)}</tbody></table></div></>
   :<Empty text="No members yet. Add your first flatmate."/>}</div>
  <p className="text-xs text-mute mt-2">Members are never deleted because their payments are part of your records. Mark them inactive and set a leaving date instead.</p>
  {f&&<FormModal title={f.id?'Edit member':'Add member'} fields={fields} init={{monthly_rent:data.settings?.monthly_rent||6500,joining_date:today(),is_active:'true',...f,...(f.id?{is_active:String(f.is_active)}:{})}} onClose={()=>setF(null)} onSave={(v:any)=>save(v.id?'update':'add','members',{...v,monthly_rent:+v.monthly_rent,is_active:String(v.is_active)==='true'})}/>}
  {h&&<Modal title={`${h.name}: payment history`} onClose={()=>setH(null)}>{hist.length?<><ul className="text-sm divide-y divide-line">{hist.map((p:any)=><li key={p.id} className="py-2 flex justify-between"><span>{p.payment_date}<span className="text-mute"> for {MONTHS[p.payment_month-1]} {p.payment_year}</span></span><span className="num font-medium">{inr(paise(p.amount))}</span></li>)}</ul>
   <p className="text-sm font-bold mt-3">Total paid: {inr(hist.reduce((s:number,p:any)=>s+paise(p.amount),0))}</p></>:<Empty text="No payments yet."/>}</Modal>}</div>}
