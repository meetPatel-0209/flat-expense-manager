import { pad } from './utils';
const URL=(import.meta as any).env.VITE_GOOGLE_SHEETS_API_URL as string;
export const LIVE=!!URL;
async function parse(r:Response){const j=await r.json();if(!j.ok)throw new Error(j.error||'Request failed');return j.data}
const post=(b:any)=>fetch(URL,{method:'POST',headers:{'Content-Type':'text/plain'},body:JSON.stringify(b)}).then(parse); // text/plain avoids a CORS preflight on Apps Script
export const loadPublic=()=>fetch(URL+'?action=public').then(parse);
export const loadAdmin=(c:any)=>post({action:'adminAll',...c});
export const write=(c:any,op:string,entity:string,record:any)=>post({action:op,entity,record,...c});
export function sample(){
 const names=['Meet','Utsav','Chirag','Kittu','Vivek','Dipesh','Rushang','Sidharth','Harsh','Darshan','Shyam'];
 const n=new Date(),y=n.getFullYear(),mo=n.getMonth()+1;let id=0;
 const members=names.map((x,i)=>({id:'m'+(i+1),name:x,monthly_rent:6500,joining_date:'2026-12-01',leaving_date:'',is_active:true}));
 const payments:any[]=[],expenses:any[]=[];
 [0,1,2].forEach(off=>{const t=y*12+mo-1-off,yy=Math.floor(t/12),mm=t%12+1;
  members.forEach((m,i)=>{if(off===0&&i>8)return;payments.push({id:'p'+id++,member_id:m.id,amount:off===0&&i===8?3000:6500,payment_date:`${yy}-${pad(mm)}-0${1+i%5}`,payment_month:mm,payment_year:yy,payment_method:i%2?'UPI':'Cash',notes:''})});
  [['Rent',60000,'Landlord rent'],['Electricity',4200,'Electricity bill'],['WiFi',1180,'Broadband'],['Gas',1050,'Cylinder'],['Grocery',5400,'Monthly grocery'],['Milk',2900,'Milk'],['Water',800,'Water tanker'],['Cleaning',1500,'Maid'],['Maintenance',2000,'Plumber']]
   .forEach(([c,a,t]:any,j)=>expenses.push({id:'e'+id++,title:t,category:c,amount:a,paid_by:c==='Rent'?'Common fund':names[j%11],payment_mode:'UPI',split_among:'',expense_date:`${yy}-${pad(mm)}-${pad(3+j*2)}`,notes:'',bill_url:''}));
 });
 return{members,payments,expenses,settings:{monthly_rent:6500,opening_balance:5000}};
}
