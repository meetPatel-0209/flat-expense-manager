import { useMemo, useState } from 'react'; import { useSearchParams } from 'react-router-dom'; import { Plus, Pencil, Trash2, ExternalLink } from 'lucide-react';
import { useStore } from '../store'; import { CATS, inr, pad, paise, today } from '../utils'; import { FormModal, Confirm, Empty, Head } from '../ui';
export default function Expenses() {
    const { data, period, save } = useStore(), [sp] = useSearchParams();
    const [q, setQ] = useState(''), [cat, setCat] = useState(''), [by, setBy] = useState(''), [from, setFrom] = useState(''), [to, setTo] = useState(''), [sort, setSort] = useState('date_desc');
    const [edit, setEdit] = useState<any>(sp.get('new') ? {} : null), [del, setDel] = useState<any>(null);
    const rows = useMemo(() => {
        const pre = `${period.y}-${pad(period.m)}`;
        const r = data.expenses.filter((e: any) => {
            const inR = from || to ? (!from || e.expense_date >= from) && (!to || e.expense_date <= to) : String(e.expense_date).startsWith(pre);
            return inR && (!cat || e.category === cat) && (!by || e.paid_by === by) && (!q || `${e.title || ''} ${e.notes || ''}`.toLowerCase().includes(q.toLowerCase()))
        });
        const f: any = { date_desc: (a: any, b: any) => String(b.expense_date || '').localeCompare(String(a.expense_date || '')), date_asc: (a: any, b: any) => String(a.expense_date || '').localeCompare(String(b.expense_date || '')), amt_desc: (a: any, b: any) => Number(b.amount || 0) - Number(a.amount || 0), amt_asc: (a: any, b: any) => Number(a.amount || 0) - Number(b.amount || 0) };
        return r.sort(f[sort])
    }, [data, period, q, cat, by, from, to, sort]);
    const total = rows.reduce((s: number, e: any) => s + paise(e.amount), 0), names = data.members.map((m: any) => [m.name, m.name]), payers = [['Common fund', 'Common fund (paid from collected rent)'], ...names];
    const fields = [{ k: 'title', label: 'Expense title' }, { k: 'category', label: 'Category', opts: CATS.map(c => [c, c]) }, { k: 'amount', label: 'Amount (₹)', type: 'number', min: 0.01 }, { k: 'paid_by', label: 'Paid by', opts: payers }, { k: 'payment_mode', label: 'Payment mode', opts: ['UPI', 'Cash', 'Bank transfer'].map(x => [x, x]) }, { k: 'expense_date', label: 'Date', type: 'date' }, { k: 'split_among', label: 'Split between', ph: 'Blank = everyone, or names like Aarav, Rohan', req: false }, { k: 'notes', label: 'Notes / details', ph: 'Any extra details', req: false }, { k: 'bill_url', label: 'Bill or receipt URL', type: 'url', ph: 'https://...', req: false }];
    return <div><Head title="Expenses"><button className="btn btn-p w-full sm:w-auto" onClick={() => setEdit({})}><Plus size={16} />Add expense</button></Head>
        <div className="card p-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2 mb-4">
            <input className="inp !mt-0 sm:col-span-2" placeholder="Search title or notes" value={q} onChange={e => setQ(e.target.value)} />
            <select className="inp !mt-0" value={cat} onChange={e => setCat(e.target.value)}><option value="">All categories</option>{CATS.map(c => <option key={c}>{c}</option>)}</select>
            <select className="inp !mt-0" value={by} onChange={e => setBy(e.target.value)}><option value="">Anyone paid</option>{payers.map((n: any) => <option key={n[0]}>{n[0]}</option>)}</select>
            <input aria-label="From date" type="date" className="inp !mt-0" value={from} onChange={e => setFrom(e.target.value)} /><input aria-label="To date" type="date" className="inp !mt-0" value={to} onChange={e => setTo(e.target.value)} />
            <select className="inp !mt-0 sm:col-span-2" value={sort} onChange={e => setSort(e.target.value)}><option value="date_desc">Newest first</option><option value="date_asc">Oldest first</option><option value="amt_desc">Highest amount</option><option value="amt_asc">Lowest amount</option></select>
            <p className="sm:col-span-2 lg:col-span-4 text-xs sm:text-sm text-mute self-center">{from || to ? 'Showing the date range above.' : 'Showing the month selected at the top.'} {rows.length} expenses, {inr(total)}</p></div>
        <div className="card overflow-hidden">{rows.length ? <>
            <div className="md:hidden divide-y divide-line">{rows.map((e: any) => <div key={e.id} className="p-3.5 space-y-2">
                <div className="flex items-start justify-between gap-2"><div className="min-w-0"><p className="font-medium text-sm truncate">{e.title}</p><p className="text-xs text-mute">{e.expense_date} · {e.category} · {e.paid_by}</p></div><span className="num font-bold text-sm shrink-0">{inr(paise(e.amount))}</span></div>
                <div className="flex items-center justify-end gap-1.5">{e.bill_url && <a className="btn !px-2.5 !min-h-[34px]" href={e.bill_url} target="_blank" rel="noreferrer" aria-label="View bill"><ExternalLink size={14} /></a>}<button className="btn !px-2.5 !min-h-[34px]" aria-label="Edit" onClick={() => setEdit(e)}><Pencil size={14} /></button><button className="btn !px-2.5 !min-h-[34px]" aria-label="Delete" onClick={() => setDel(e)}><Trash2 size={14} /></button></div>
            </div>)}</div>
            <div className="hidden md:block overflow-x-auto"><table className="w-full text-sm"><thead><tr>{['Date', 'Title', 'Category', 'Paid by', 'Amount', ''].map(h => <th key={h} className="th">{h}</th>)}</tr></thead><tbody>
                {rows.map((e: any) => <tr key={e.id}><td className="td">{e.expense_date}</td><td className="td">{e.title}</td><td className="td">{e.category}</td><td className="td">{e.paid_by}</td><td className="td num font-medium">{inr(paise(e.amount))}</td>
                    <td className="td text-right">{e.bill_url && <a className="btn !px-2" href={e.bill_url} target="_blank" rel="noreferrer" aria-label="View bill"><ExternalLink size={14} /></a>} <button className="btn !px-2" aria-label="Edit" onClick={() => setEdit(e)}><Pencil size={14} /></button> <button className="btn !px-2" aria-label="Delete" onClick={() => setDel(e)}><Trash2 size={14} /></button></td></tr>)}</tbody></table></div></>
            : <Empty text="No expenses match. Add one or change the filters." />}</div>
        {edit && <FormModal title={edit.id ? 'Edit expense' : 'Add expense'} fields={fields} onClose={() => setEdit(null)} init={{ category: 'Grocery', payment_mode: 'UPI', paid_by: data.members[0]?.name || 'Common fund', expense_date: today(), ...edit }} onSave={(v: any) => save(v.id ? 'update' : 'add', 'expenses', { ...v, amount: +v.amount })} />}
        {del && <Confirm text={`“${del.title}” (${inr(paise(del.amount))}) will be removed.`} onClose={() => setDel(null)} onYes={() => save('delete', 'expenses', { id: del.id })} />}</div>
}
