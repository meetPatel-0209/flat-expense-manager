import { createContext,useContext,useEffect,useState,useCallback } from 'react';
import { LIVE,loadPublic,loadAdmin,write,sample } from './api';
const Ctx=createContext<any>(null);export const useStore=()=>useContext(Ctx);
export function Provider({children}:any){
 const now=new Date();
 const [data,setData]=useState<any>(null),[err,setErr]=useState(''),[key,setKey]=useState(sessionStorage.getItem('adminKey')||'');
 const [period,setPeriod]=useState({y:now.getFullYear(),m:now.getMonth()+1}),[toasts,setToasts]=useState<any[]>([]);
 const toast=(msg:string,bad=false)=>{const id=Math.random();setToasts(t=>[...t,{id,msg,bad}]);setTimeout(()=>setToasts(t=>t.filter(x=>x.id!==id)),3800)};
 const parseKey=(k:string)=>{try{const p=JSON.parse(k);return p&&typeof p==='object'?p:null}catch{return null}};
 const reload=useCallback(async()=>{setErr('');try{if(!LIVE)setData((d:any)=>d||sample());else{const creds=key?parseKey(key):null;setData(await(creds?loadAdmin(creds):loadPublic()))}}catch(e:any){setErr(e.message||'Could not load data from Google Sheets')}},[key]);
 useEffect(()=>{reload()},[key]);
 const login=async(id:string,pw:string)=>{const c={id,key:pw};if(LIVE)setData(await loadAdmin(c));else if(id!=='Admin'||pw!=='meetpatel')throw new Error('Wrong admin ID or password.');const v=LIVE?JSON.stringify(c):'demo';sessionStorage.setItem('adminKey',v);setKey(v)};
 const logout=()=>{sessionStorage.removeItem('adminKey');setKey('')};
 const save=async(op:string,entity:string,rec:any)=>{try{
  if(!LIVE)setData((d:any)=>{const l=d[entity],id=rec.id||Math.random().toString(36).slice(2,10);
   return{...d,[entity]:op==='add'?[...l,{...rec,id}]:op==='update'?l.map((x:any)=>x.id===rec.id?{...x,...rec}:x):l.filter((x:any)=>x.id!==rec.id)}});
  else{await write(JSON.parse(key),op,entity,rec);await reload()}
  toast(op==='delete'?'Deleted':LIVE?'Saved to Google Sheets':'Saved in demo only. Not stored anywhere.')}
  catch(e:any){toast(e.message||'Save failed',true);throw e}};
 return <Ctx.Provider value={{data,err,reload,live:LIVE,isAdmin:!!key,login,logout,save,period,setPeriod,toasts,toast}}>{children}</Ctx.Provider>;
}
