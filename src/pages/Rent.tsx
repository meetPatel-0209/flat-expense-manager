import { useState } from 'react'; import { useSearchParams } from 'react-router-dom'; import { Plus, Pencil, Trash2 } from 'lucide-react';
import { useStore } from '../store'; import { summary, inr, pad, paise, today, MONTHS } from '../utils'; import { FormModal, Confirm, Empty, Head, Status } from '../ui';
export default function Rent() {
    const { data, period, save } = useStore(), [sp] = useSearchParams(), s = summary(data, period.y, period.m);
    const [f, setF] = useState<any>(sp.get('new') ? {} : null), [del, setDel] = useState<any>(null);
    const name = (id: string) => data.members.find((m: any) => m.id === id)?.name || 'Unknown';
    const fields = [{ k: 'member_id', label: 'Member', opts: data.members.map((m: any) => [m.id, m.name]) }, { k: 'amount', label: 'Amount (₹)', type: 'number', min: 0.01 }, { k: 'payment_date', label: 'Payment date', type: 'date' }, { k: 'month', label: 'Rent for month', type: 'month' }, { k: 'payment_method', label: 'Method', opts: ['Cash', 'UPI', 'Bank transfer'].map(x => [x, x]) }, { k: 'notes', label: 'Notes', req: false }];
    const submit = (v: any) => { const [y, m] = v.month.split('-'), { month, ...r } = v; return save(v.id ? 'update' : 'add', 'payments', { ...r, amount: +v.amount, payment_year: +y, payment_month: +m }) };
    const init = (p: any) => ({ member_id: data.members[0]?.id, payment_date: today(), payment_method: 'UPI', month: `${period.y}-${pad(period.m)}`, ...p, ...(p.id ? { month: `${p.payment_year}-${pad(p.payment_month)}` } : {}) });
    return <div><Head title="Rent collection"><button className="btn btn-p w-full sm:w-auto" onClick={() => setF({})}><Plus size={16} />Record payment</button></Head>
        <div className="card overflow-hidden mb-5">{s.rows.length ? <>
            <div className="md:hidden divide-y divide-line">{s.rows.map((r: any) => <div key={r.m.id} className="p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2"><span className="font-medium text-sm">{r.m.name}</span><Status s={r.status} /></div>
                <div className="grid grid-cols-3 gap-2 text-xs"><div><p className="text-mute">Expected</p><p className="num font-medium">{inr(r.rent)}</p></div><div><p className="text-mute">Paid</p><p className="num font-medium">{inr(r.paid)}</p></div><div><p className="text-mute">Pending</p><p className="num font-medium">{inr(r.pending)}</p></div></div>
                <button className="btn w-full !min-h-[36px]" onClick={() => setF({ member_id: r.m.id, amount: r.pending / 100 || '' })}>Record payment</button>
            </div>)}<div className="p-3.5 bg-bg/50 grid grid-cols-3 gap-2 text-xs font-bold"><div><p className="text-mute font-normal">Total expected</p><p className="num">{inr(s.expected)}</p></div><div><p className="text-mute font-normal">Total paid</p><p className="num">{inr(s.collected)}</p></div><div><p className="text-mute font-normal">Total pending</p><p className="num">{inr(s.pending)}</p></div></div></div>
            <div className="hidden md:block overflow-x-auto"><table className="w-full text-sm"><thead><tr>{['Member', 'Expected', 'Paid', 'Pending', 'Status', ''].map(h => <th key={h} className="th">{h}</th>)}</tr></thead><tbody>
                {s.rows.map((r: any) => <tr key={r.m.id}><td className="td">{r.m.name}</td><td className="td num">{inr(r.rent)}</td><td className="td num">{inr(r.paid)}</td><td className="td num">{inr(r.pending)}</td><td className="td"><Status s={r.status} /></td>
                    <td className="td text-right"><button className="btn" onClick={() => setF({ member_id: r.m.id, amount: r.pending / 100 || '' })}>Record</button></td></tr>)}
                <tr className="font-bold"><td className="td">Total</td><td className="td num">{inr(s.expected)}</td><td className="td num">{inr(s.collected)}</td><td className="td num">{inr(s.pending)}</td><td className="td" colSpan={2} /></tr></tbody></table></div></>
            : <Empty text="No active members in this month." />}</div>
        <h2 className="font-bold mb-2">Payments for this month</h2>
        <div className="card overflow-hidden">{s.payments.length ? <>
            <div className="md:hidden divide-y divide-line">{s.payments.map((p: any) => <div key={p.id} className="p-3.5 flex items-center justify-between gap-2">
                <div className="min-w-0"><p className="font-medium text-sm truncate">{name(p.member_id)}</p><p className="text-xs text-mute">{p.payment_date} · {p.payment_method}</p></div>
                <div className="flex items-center gap-1.5 shrink-0"><span className="num font-bold text-sm mr-1">{inr(paise(p.amount))}</span><button className="btn !px-2.5 !min-h-[34px]" aria-label="Edit" onClick={() => setF(p)}><Pencil size={14} /></button><button className="btn !px-2.5 !min-h-[34px]" aria-label="Delete" onClick={() => setDel(p)}><Trash2 size={14} /></button></div>
            </div>)}</div>
            <div className="hidden md:block overflow-x-auto"><table className="w-full text-sm"><tbody>{s.payments.map((p: any) => <tr key={p.id}><td className="td">{p.payment_date}</td><td className="td">{name(p.member_id)}</td><td className="td">{p.payment_method}</td><td className="td num font-medium">{inr(paise(p.amount))}</td>
                <td className="td text-right"><button className="btn !px-2" aria-label="Edit" onClick={() => setF(p)}><Pencil size={14} /></button> <button className="btn !px-2" aria-label="Delete" onClick={() => setDel(p)}><Trash2 size={14} /></button></td></tr>)}</tbody></table></div></>
            : <Empty text="No payments recorded for this month. Members stay unpaid until you add one." />}</div>
        {f && <FormModal title={f.id ? 'Edit payment' : 'Record rent payment'} fields={fields} init={init(f)} onClose={() => setF(null)} onSave={submit} />}
        {del && <Confirm text={`The ${inr(paise(del.amount))} payment from ${name(del.member_id)} will be removed.`} onClose={() => setDel(null)} onYes={() => save('delete', 'payments', { id: del.id })} />}</div>
}
