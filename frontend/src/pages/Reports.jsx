import { useEffect, useState } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';

const fmt = (n) => `₹${Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

export default function Reports() {
  const now = new Date();
  const [month,   setMonth]   = useState(now.getMonth() + 1);
  const [year,    setYear]    = useState(now.getFullYear());
  const [report,  setReport]  = useState(null);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/reports/monthly', { params:{ month, year } });
      setReport(data.data);
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [month, year]);

  const downloadPDF = async () => {
    try {
      const res = await api.get('/reports/download/pdf', { params:{ month, year }, responseType:'blob' });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a'); a.href=url; a.download=`report-${year}-${month}.pdf`; a.click();
      URL.revokeObjectURL(url);
    } catch { toast.error('Download failed'); }
  };

  const downloadCSV = async () => {
    try {
      const res = await api.get('/reports/download/csv', { responseType:'blob' });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a'); a.href=url; a.download='transactions.csv'; a.click();
      URL.revokeObjectURL(url);
    } catch { toast.error('Download failed'); }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold">Reports</h1>
          <p className="text-gray-500 text-sm">Monthly financial summaries</p>
        </div>
        <div className="flex gap-2">
          <button onClick={downloadPDF} className="btn-ghost text-sm">📄 PDF</button>
          <button onClick={downloadCSV} className="btn-ghost text-sm">📊 CSV</button>
        </div>
      </div>

      <div className="card flex gap-4">
        <select className="input" value={month} onChange={e => setMonth(Number(e.target.value))}>
          {MONTHS.map((m,i) => <option key={i+1} value={i+1}>{m}</option>)}
        </select>
        <select className="input" value={year} onChange={e => setYear(Number(e.target.value))}>
          {[2023,2024,2025,2026].map(y => <option key={y}>{y}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1,2,3].map(i => <div key={i} className="card skeleton h-24"/>)}
        </div>
      ) : report && (
        <>
          <div className="grid grid-cols-3 gap-4">
            {[
              { label:'Income',  value: fmt(report.income),              color:'text-emerald-500' },
              { label:'Expense', value: fmt(report.expense),             color:'text-rose-500'    },
              { label:'Balance', value: fmt(report.income-report.expense), color:'text-primary'   },
            ].map(c => (
              <div key={c.label} className="card text-center">
                <p className="text-xs text-gray-400 mb-1">{c.label}</p>
                <p className={`text-xl font-bold ${c.color}`}>{c.value}</p>
              </div>
            ))}
          </div>

          {/* Category breakdown */}
          {Object.keys(report.byCategory).length > 0 && (
            <div className="card">
              <h2 className="font-semibold mb-4">Category Breakdown</h2>
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-gray-400 border-b border-gray-100 dark:border-gray-800">
                    <th className="text-left pb-2">Category</th>
                    <th className="text-right pb-2">Income</th>
                    <th className="text-right pb-2">Expense</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50 dark:divide-gray-800">
                  {Object.entries(report.byCategory).map(([cat, vals]) => (
                    <tr key={cat}>
                      <td className="py-2.5">{cat}</td>
                      <td className="text-right text-emerald-500">{vals.income ? fmt(vals.income) : '—'}</td>
                      <td className="text-right text-rose-500">{vals.expense ? fmt(vals.expense) : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* All transactions */}
          <div className="card">
            <h2 className="font-semibold mb-4">All Transactions — {MONTHS[month-1]} {year}</h2>
            {report.transactions.length === 0 ? (
              <p className="text-gray-400 text-center py-8">No transactions this month</p>
            ) : (
              <div className="space-y-2">
                {report.transactions.map(t => (
                  <div key={t._id} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800/50">
                    <div className="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-sm flex-shrink-0">
                      {t.type==='income' ? '💚' : '🔴'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{t.title}</p>
                      <p className="text-xs text-gray-400">{t.category} · {new Date(t.date).toLocaleDateString()}</p>
                    </div>
                    <span className={`text-sm font-semibold ${t.type==='income' ? 'text-emerald-500' : 'text-rose-500'}`}>
                      {t.type==='income' ? '+' : '-'}{fmt(t.amount)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
