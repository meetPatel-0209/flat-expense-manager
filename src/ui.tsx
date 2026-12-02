import { useState } from 'react';import { X } from 'lucide-react';
export const Modal=({title,onClose,children}:any)=>(<div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 sm:p-4" onClick={onClose}>
 <div className="card w-full sm:max-w-md max-h-[92dvh] overflow-y-auto p-4 sm:p-5 rounded-t-2xl sm:rounded-lg rounded-b-none sm:rounded-b-lg" onClick={e=>e.stopPropagation()}>
 <div className="flex items-center justify-between mb-4"><h3 className="text-lg font-bold">{title}</h3><button type="button" onClick={onClose} aria-label="Close" className="p-2 -mr-2 rounded-md hover:bg-bg"><X size={18}/></button></div>{children}</div></div>);
export function FormModal({title,fields,init,onClose,onSave}:any){
 const [v,setV]=useState<any>({...init}),[busy,setBusy]=useState(false);
 return <Modal title={title} onClose={onClose}><form className="space-y-3" onSubmit={async e=>{e.preventDefault();setBusy(true);try{await onSave(v);onClose()}catch{}setBusy(false)}}>
  {fields.map((f:any)=><label key={f.k} className="block text-sm"><span className="text-mute">{f.label}{f.req===false&&<span className="ml-1 text-xs opacity-75">(Optional)</span>}</span>
   {f.opts?<select className="inp" value={v[f.k]??''} required={f.req!==false} onChange={e=>setV({...v,[f.k]:e.target.value})}>{f.opts.map((o:any)=><option key={o[0]} value={o[0]}>{o[1]}</option>)}</select>
   :<input className="inp" type={f.type||'text'} placeholder={f.ph||''} step={f.type==='number'?'0.01':undefined} min={f.type==='number'?(f.min??0):undefined} required={f.req!==false} value={v[f.k]??''} onChange={e=>setV({...v,[f.k]:e.target.value})}/>}</label>)}
  <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2"><button type="button" className="btn w-full sm:w-auto" onClick={onClose}>Cancel</button><button className="btn btn-p w-full sm:w-auto" disabled={busy}>{busy?'Saving…':'Save'}</button></div></form></Modal>;
}
export function Confirm({text,onYes,onClose}:any){const[b,setB]=useState(false);
 return <Modal title="Delete this record?" onClose={onClose}><p className="text-sm text-mute mb-4">{text}</p><div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2"><button className="btn w-full sm:w-auto" onClick={onClose}>Keep it</button>
 <button className="btn btn-p w-full sm:w-auto" style={{background:'var(--bad)',borderColor:'var(--bad)'}} disabled={b} onClick={async()=>{setB(true);try{await onYes();onClose()}catch{setB(false)}}}>Delete</button></div></Modal>}
export const Empty=({text}:any)=><div className="p-6 sm:p-8 text-center text-sm text-mute">{text}</div>;
export const Skeleton=()=><div className="animate-pulse space-y-4"><div className="h-36 rounded-xl bg-line"/><div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">{[...Array(5)].map((_,i)=><div key={i} className="h-20 rounded-lg bg-line"/>)}</div></div>;
const tone:any={paid:'var(--acc)',partial:'var(--warn)',unpaid:'var(--bad)'};
export const Status=({s}:any)=><span className="chip" style={{color:tone[s],borderColor:tone[s]}}>{s==='paid'?'Paid':s==='partial'?'Partly paid':'Unpaid'}</span>;
export const Head=({title,children}:any)=><div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4"><h1 className="text-xl sm:text-2xl font-bold">{title}</h1><div className="flex flex-wrap gap-2">{children}</div></div>;
