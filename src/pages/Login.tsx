import { useState } from 'react';import { useNavigate,Link } from 'react-router-dom';import { useStore } from '../store';
export default function Login(){
 const {login,live}=useStore(),nav=useNavigate(),[id,setId]=useState(''),[k,setK]=useState(''),[err,setErr]=useState(''),[busy,setBusy]=useState(false);
 return <div className="min-h-screen grid place-items-center p-4"><form className="card p-6 w-full max-w-sm space-y-4" onSubmit={async e=>{e.preventDefault();setBusy(true);setErr('');try{await login(id.trim(),k.trim());nav('/admin/dashboard')}catch(x:any){setErr(x.message||'Login failed')}setBusy(false)}}>
  <h1 className="text-2xl font-bold">Admin login</h1>
  {!live&&<p className="text-xs text-mute">Demo mode: no Google Sheet is connected, changes are kept in memory only.</p>}
  <label className="block text-sm"><span className="text-mute">Admin ID</span><input className="inp" autoComplete="username" autoCapitalize="none" autoCorrect="off" spellCheck={false} value={id} onChange={e=>setId(e.target.value)} required autoFocus/></label>
  <label className="block text-sm"><span className="text-mute">Password</span><input type="password" autoComplete="current-password" autoCapitalize="none" autoCorrect="off" spellCheck={false} className="inp" value={k} onChange={e=>setK(e.target.value)} required/></label>
  {err&&<p className="text-sm" style={{color:'var(--bad)'}}>{err}</p>}
  <button className="btn btn-p w-full" disabled={busy}>{busy?'Checking…':'Log in'}</button>
  <Link to="/dashboard" className="block text-center text-sm text-mute underline">Back to public dashboard</Link></form></div>}
