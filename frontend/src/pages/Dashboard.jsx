import { useEffect, useState } from 'react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

const progressPercent = (expense, income) => {
  if (!income) return 0;
  return Math.min(Math.round((expense / income) * 100), 100);
};

const fmt = (n) => `₹${Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;

function StatCard({ label, value, icon, color, sub }) {
  return (
    <div className="card flex items-start justify-between animate-slide-up">
      <div>
        <p className="text-sm text-gray-500 mb-1">{label}</p>
        <p className={`text-2xl font-bold ${color}`}>{value}</p>
        {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
      </div>
      <div className="text-3xl">{icon}</div>
    </div>
  );
}

function Skeleton() {
  return <div className="card skeleton h-28"/>;
}

export default function Dashboard() {
  const { user } = useAuth();
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/transactions/summary').then(r => setData(r.data.data)).finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Good day, {user?.name?.split(' ')[0]} 👋</h1>
        <p className="text-gray-500 text-sm mt-0.5">Here's your financial overview</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {loading ? [1,2,3,4].map(i => <Skeleton key={i}/>) : <>
          <StatCard label="Total Balance"  value={fmt(data.balance)}      icon="💰" color="text-gray-900 dark:text-white"     sub="All time"/>
          <StatCard label="Total Income"   value={fmt(data.totalIncome)}  icon="📈" color="text-emerald-500" sub="All time"/>
          <StatCard label="Total Expenses" value={fmt(data.totalExpense)} icon="📉" color="text-rose-500"    sub="All time"/>
          <StatCard label="This Month Exp" value={fmt(data.monthExpense)} icon="🗓" color="text-indigo-500"  sub={`Income: ${fmt(data.monthIncome)}`}/>
        </>}
      </div>

      {/* Category breakdown */}
      {!loading && data.categoryBreakdown?.length > 0 && (
        <div className="card">
          <h2 className="font-semibold mb-4">Expenses by Category</h2>
          <div className="space-y-3">
            {data.categoryBreakdown.slice(0,6).map(c => {
              const max = data.categoryBreakdown[0].total;
              const pct = Math.round((c.total / max) * 100);
              return (
                <div key={c._id}>
                  <div className="flex justify-between text-sm mb-1">
                    <span>{c._id}</span>
                    <span className="font-medium">{fmt(c.total)}</span>
                  </div>
                  <div className="h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                    <div className="h-full bg-primary rounded-full transition-all duration-500" style={{ width:`${pct}%` }}/>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Recent transactions */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold">Recent Transactions</h2>
          <Link to="/transactions" className="text-primary text-sm hover:underline">View all</Link>
        </div>
        {loading ? (
          <div className="space-y-3">{[1,2,3,4,5].map(i => <div key={i} className="skeleton h-12 rounded-xl"/>)}</div>
        ) : data.recent?.length === 0 ? (
          <p className="text-center text-gray-400 py-8">No transactions yet</p>
        ) : (
          <div className="space-y-2">
            {data.recent.map(t => (
              <div key={t._id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-lg flex-shrink-0">
                  {t.type === 'income' ? '💚' : '🔴'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate">{t.title}</p>
                  <p className="text-xs text-gray-400">{t.category} · {new Date(t.date).toLocaleDateString()}</p>
                </div>
                <span className={`font-semibold text-sm ${t.type==='income' ? 'text-emerald-500' : 'text-rose-500'}`}>
                  {t.type==='income' ? '+' : '-'}{fmt(t.amount)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
