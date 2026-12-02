export const CATS=['Rent','Electricity','WiFi','Gas','Grocery','Milk','Water','Cleaning','Maintenance','Other'];
export const MONTHS=['January','February','March','April','May','June','July','August','September','October','November','December'];
export const COLORS=['#0F6B5C','#B9770E','#3F7CAC','#B3402F','#7A5C99','#5E8C3A','#C25B8A','#6B7B74','#D08C60','#2F4858'];
export const pad=(n:number)=>String(n).padStart(2,'0');
export const today=()=>new Date().toLocaleDateString('en-CA',{timeZone:'Asia/Kolkata'});
// All money math is done in integer paise to avoid floating-point drift.
export const paise=(v:any)=>Math.round((Number(v)||0)*100);
export const inr=(p:number)=>'₹'+(p/100).toLocaleString('en-IN',{minimumFractionDigits:p%100?2:0,maximumFractionDigits:2});
const sum=(a:any[],f:(x:any)=>any)=>a.reduce((s,x)=>s+paise(f(x)),0);
const pk=(p:any)=>+p.payment_year*12+ +p.payment_month;
const ek=(e:any)=>{const[a,b]=String(e.expense_date).split('-');return +a*12+ +b};
export function summary(d:any,y:number,m:number){
 const k=y*12+m,ms=`${y}-${pad(m)}-01`,me=`${y}-${pad(m)}-31`;
 const active=d.members.filter((x:any)=>(x.joining_date||'')<=me&&(!x.leaving_date||x.leaving_date>=ms));
 const payments=d.payments.filter((p:any)=>pk(p)===k),exp=d.expenses.filter((e:any)=>ek(e)===k);
 const expected=sum(active,x=>x.monthly_rent),collected=sum(payments,p=>p.amount),spent=sum(exp,e=>e.amount);
 const open0=paise(d.settings?.opening_balance);
 const opening=open0+sum(d.payments.filter((p:any)=>pk(p)<k),p=>p.amount)-sum(d.expenses.filter((e:any)=>ek(e)<k),e=>e.amount);
 const cats=CATS.map(c=>{const v=sum(exp.filter((e:any)=>e.category===c),e=>e.amount);return{name:c,value:v,pct:spent?Math.round(v/spent*1000)/10:0}}).filter(c=>c.value>0);
 const rows=active.map((m:any)=>{const paid=sum(payments.filter((p:any)=>p.member_id===m.id),p=>p.amount),rent=paise(m.monthly_rent);
  return{m,rent,paid,pending:Math.max(0,rent-paid),status:paid>=rent&&rent>0?'paid':paid>0?'partial':'unpaid'}});
 const trend=[5,4,3,2,1,0].map(i=>{const kk=k-i,yy=Math.floor((kk-1)/12),mm=kk-yy*12;
  const c=sum(d.payments.filter((p:any)=>pk(p)===kk),p=>p.amount),s=sum(d.expenses.filter((e:any)=>ek(e)===kk),e=>e.amount);
  const bal=open0+sum(d.payments.filter((p:any)=>pk(p)<=kk),p=>p.amount)-sum(d.expenses.filter((e:any)=>ek(e)<=kk),e=>e.amount);
  return{label:MONTHS[mm-1].slice(0,3)+' '+String(yy).slice(2),Collected:c/100,Expenses:s/100,Balance:bal/100,c,s,bal}});
 return{active,rows,payments,exp,expected,collected,pending:Math.max(0,expected-collected),spent,opening,balance:opening+collected-spent,cats,trend};
}

// Month-end settlement: direct reimbursement of own-pocket expenses (rent is separate, no fair-share split).
export function settlement(d:any,y:number,m:number){
 const s=summary(d,y,m),own:any={};
 s.active.forEach((x:any)=>{own[x.name]=0});
 s.exp.forEach((e:any)=>{if(own[e.paid_by]!==undefined)own[e.paid_by]+=paise(e.amount)});
 const rows=s.rows.map((r:any)=>({name:r.m.name,rent:r.paid,own:own[r.m.name],share:0,net:own[r.m.name]}));
 const get=rows.reduce((t:number,r:any)=>t+r.net,0);
 return{rows,total:s.spent,common:s.spent-get,get,pay:0};
}
