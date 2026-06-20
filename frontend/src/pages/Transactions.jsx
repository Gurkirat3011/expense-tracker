import { useEffect, useState, useCallback } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';

const INCOME_CATS  = ['Salary','Freelance','Business','Investment','Other'];
const EXPENSE_CATS = ['Food','Shopping','Transport','Bills','Entertainment','Health','Education','Other'];
const fmt = (n) => `₹${Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;

const EMPTY = { title:'', amount:'', type:'expense', category:'Food', date: new Date().toISOString().split('T')[0], notes:'' };

function Modal({ tx, onClose, onSaved }) {
  const [form, setForm] = useState(tx || EMPTY);
  const [saving, setSaving] = useState(false);
  const cats = form.type === 'income' ? INCOME_CATS : EXPENSE_CATS;

  useEffect(() => {
    if (!cats.includes(form.category)) setForm(f => ({...f, category: cats[0]}));
  }, [form.type]);

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (tx?._id) await api.put(`/transactions/${tx._id}`, form);
      else         await api.post('/transactions', form);
      toast.success(tx?._id ? 'Updated!' : 'Added!');
      onSaved();
    } catch(err) {
      toast.error(err.response?.data?.message || 'Error');
    } finally { setSaving(false); }
  };

  const f = (k) => ({ value: form[k], onChange: e => setForm({...form, [k]: e.target.value}) });

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={e => e.target===e.currentTarget && onClose()}>
      <div className="bg-white dark:bg-gray-900 rounded-2xl w-full max-w-md shadow-xl animate-slide-up">
        <div className="p-5 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center">
          <h2 className="font-semibold">{tx?._id ? 'Edit' : 'Add'} Transaction</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl">×</button>
        </div>
        <form onSubmit={save} className="p-5 space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1.5">Title</label>
            <input required placeholder="e.g. Grocery shopping" className="input" {...f('title')}/>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1.5">Amount (₹)</label>
              <input type="number" required min="0" step="0.01" placeholder="0.00" className="input" {...f('amount')}/>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Date</label>
              <input type="date" required className="input" {...f('date')}/>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1.5">Type</label>
              <select className="input" {...f('type')}>
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Category</label>
              <select className="input" {...f('category')}>
                {cats.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1.5">Notes</label>
            <textarea rows={2} placeholder="Optional notes…" className="input resize-none" {...f('notes')}/>
          </div>
          <div className="flex gap-3 pt-1">
            <button type="button" onClick={onClose} className="btn-ghost flex-1 text-sm">Cancel</button>
            <button type="submit" disabled={saving} className="btn-primary flex-1 text-sm disabled:opacity-50">
              {saving ? 'Saving…' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Transactions() {
  const [txs,     setTxs]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal,   setModal]   = useState(null);  // null | 'add' | transaction object
  const [filters, setFilters] = useState({ search:'', type:'', category:'', startDate:'', endDate:'', sortBy:'date', order:'desc' });

  const load = useCallback(async () => {
    setLoading(true);
    const params = Object.fromEntries(Object.entries(filters).filter(([,v]) => v));
    try {
      const { data } = await api.get('/transactions', { params });
      setTxs(data.data);
    } finally { setLoading(false); }
  }, [filters]);

  useEffect(() => { load(); }, [load]);

  const del = async (id) => {
    if (!confirm('Delete this transaction?')) return;
    try {
      await api.delete(`/transactions/${id}`);
      toast.success('Deleted');
      load();
    } catch { toast.error('Error'); }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Transactions</h1>
          <p className="text-gray-500 text-sm">{txs.length} records</p>
        </div>
        <button onClick={() => setModal('add')} className="btn-primary text-sm">+ Add</button>
      </div>

      {/* Filters */}
      <div className="card grid grid-cols-2 md:grid-cols-4 gap-3">
        <input placeholder="Search…" className="input" value={filters.search}
          onChange={e => setFilters({...filters, search:e.target.value})}/>
        <select className="input" value={filters.type} onChange={e => setFilters({...filters, type:e.target.value})}>
          <option value="">All types</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>
        <input type="date" className="input" value={filters.startDate}
          onChange={e => setFilters({...filters, startDate:e.target.value})}/>
        <input type="date" className="input" value={filters.endDate}
          onChange={e => setFilters({...filters, endDate:e.target.value})}/>
      </div>

      {/* List */}
      <div className="card overflow-hidden p-0">
        {loading ? (
          <div className="p-5 space-y-3">{[1,2,3,4,5].map(i => <div key={i} className="skeleton h-14 rounded-xl"/>)}</div>
        ) : txs.length === 0 ? (
          <p className="text-center text-gray-400 py-16">No transactions found</p>
        ) : (
          <div className="divide-y divide-gray-50 dark:divide-gray-800">
            {txs.map(t => (
              <div key={t._id} className="flex items-center gap-3 px-5 py-3.5 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-base flex-shrink-0">
                  {t.type==='income' ? '💚' : '🔴'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm">{t.title}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className={t.type==='income' ? 'badge-income' : 'badge-expense'}>{t.type}</span>
                    <span className="text-xs text-gray-400">{t.category} · {new Date(t.date).toLocaleDateString()}</span>
                  </div>
                </div>
                <span className={`font-semibold text-sm ${t.type==='income' ? 'text-emerald-500' : 'text-rose-500'}`}>
                  {t.type==='income' ? '+' : '-'}{fmt(t.amount)}
                </span>
                <div className="flex gap-2 ml-2">
                  <button onClick={() => setModal(t)} className="text-gray-400 hover:text-primary p-1.5 rounded-lg hover:bg-primary/10 transition-all text-sm">✏️</button>
                  <button onClick={() => del(t._id)}  className="text-gray-400 hover:text-rose-500 p-1.5 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-all text-sm">🗑</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {modal && (
        <Modal
          tx={modal === 'add' ? null : modal}
          onClose={() => setModal(null)}
          onSaved={() => { setModal(null); load(); }}
        />
      )}
    </div>
  );
}
