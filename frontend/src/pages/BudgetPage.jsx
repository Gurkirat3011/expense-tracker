import { useEffect, useState } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';

const fmt = (n) => `₹${Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;

export default function BudgetPage() {
  const now = new Date();
  const [month,  setMonth]  = useState(now.getMonth() + 1);
  const [year,   setYear]   = useState(now.getFullYear());
  const [budget, setBudget] = useState(null);
  const [input,  setInput]  = useState('');
  const [saving, setSaving] = useState(false);

  const load = () => api.get('/budget', { params:{ month, year } }).then(r => {
    setBudget(r.data.data);
    setInput(r.data.data.budget?.monthlyBudget || '');
  });

  useEffect(() => { load(); }, [month, year]);

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/budget', { monthlyBudget: Number(input), month, year });
      toast.success('Budget saved!');
      load();
    } catch(err) {
      toast.error(err.response?.data?.message || 'Error');
    } finally { setSaving(false); }
  };

  const pct     = budget?.percent || 0;
  const barColor = pct >= 100 ? 'bg-rose-500' : pct >= 80 ? 'bg-amber-500' : 'bg-emerald-500';

  return (
    <div className="space-y-5 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold">Budget Manager</h1>
        <p className="text-gray-500 text-sm">Set and track your monthly spending limit</p>
      </div>

      {/* Month picker */}
      <div className="card flex gap-4">
        <select className="input" value={month} onChange={e => setMonth(Number(e.target.value))}>
          {['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'].map((m,i) =>
            <option key={i+1} value={i+1}>{m}</option>
          )}
        </select>
        <select className="input" value={year} onChange={e => setYear(Number(e.target.value))}>
          {[2023,2024,2025,2026].map(y => <option key={y}>{y}</option>)}
        </select>
      </div>

      {/* Set budget */}
      <form onSubmit={save} className="card flex gap-3">
        <input type="number" min="0" step="100" placeholder="Set budget amount (₹)" className="input flex-1"
          value={input} onChange={e => setInput(e.target.value)}/>
        <button type="submit" disabled={saving} className="btn-primary text-sm whitespace-nowrap disabled:opacity-50">
          {saving ? 'Saving…' : 'Set Budget'}
        </button>
      </form>

      {/* Budget status */}
      {budget?.budget && (
        <div className="card space-y-4">
          {budget.warning && (
            <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 rounded-xl p-4 flex gap-3 items-start">
              <span className="text-xl">⚠️</span>
              <div>
                <p className="font-semibold text-amber-700 dark:text-amber-400">Budget Warning</p>
                <p className="text-sm text-amber-600 dark:text-amber-500">You've used {pct}% of your monthly budget.</p>
              </div>
            </div>
          )}
          <div className="flex justify-between text-sm">
            <span className="text-gray-500">Spent this month</span>
            <span className="font-semibold">{fmt(budget.totalSpent)} / {fmt(budget.budget.monthlyBudget)}</span>
          </div>
          <div className="h-3 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
            <div className={`h-full ${barColor} rounded-full transition-all duration-700`} style={{ width:`${Math.min(pct,100)}%` }}/>
          </div>
          <div className="flex justify-between text-xs text-gray-400">
            <span>{pct}% used</span>
            <span>{fmt(Math.max(0, budget.budget.monthlyBudget - budget.totalSpent))} remaining</span>
          </div>
        </div>
      )}
    </div>
  );
}
