import { useEffect, useState } from 'react';
import { Pie, Bar, Line } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, PointElement, LineElement, Title } from 'chart.js';
import api from '../utils/api';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, PointElement, LineElement, Title);

const COLORS = ['#6366f1','#f43f5e','#10b981','#f59e0b','#3b82f6','#8b5cf6','#ec4899','#14b8a6'];

export default function Analytics() {
  const [summary, setSummary] = useState(null);
  const [monthly, setMonthly] = useState([]);
  const [weekly,  setWeekly]  = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/transactions/summary'),
      api.get('/transactions/chart/monthly'),
      api.get('/transactions/chart/weekly'),
    ]).then(([s, m, w]) => {
      setSummary(s.data.data);
      setMonthly(m.data.data);
      setWeekly(w.data.data);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      {[1,2,3].map(i => <div key={i} className="card skeleton h-72"/>)}
    </div>
  );

  // Pie chart
  const pieData = {
    labels: summary?.categoryBreakdown?.map(c => c._id) || [],
    datasets: [{ data: summary?.categoryBreakdown?.map(c => c.total) || [], backgroundColor: COLORS, borderWidth: 0 }]
  };

  // Monthly bar
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const incomeMap = {}, expenseMap = {};
  monthly.forEach(d => {
    const key = `${d._id.year}-${d._id.month}`;
    if (d._id.type === 'income')  incomeMap[key]  = (incomeMap[key]  || 0) + d.total;
    else                          expenseMap[key]  = (expenseMap[key] || 0) + d.total;
  });
  const allKeys = [...new Set([...Object.keys(incomeMap), ...Object.keys(expenseMap)])].sort().slice(-6);
  const barData = {
    labels: allKeys.map(k => { const [y,m] = k.split('-'); return `${months[m-1]} ${y}`; }),
    datasets: [
      { label:'Income',  data: allKeys.map(k => incomeMap[k]  || 0), backgroundColor:'#10b981', borderRadius:6 },
      { label:'Expense', data: allKeys.map(k => expenseMap[k] || 0), backgroundColor:'#f43f5e', borderRadius:6 },
    ]
  };

  // Weekly line
  const lineData = {
    labels: weekly.map(d => d._id),
    datasets: [{ label:'Daily Spending', data: weekly.map(d => d.total), borderColor:'#6366f1', backgroundColor:'rgba(99,102,241,0.1)', tension:0.4, fill:true, pointRadius:4 }]
  };

  const chartOpts = (title) => ({
    responsive: true,
    plugins: { legend:{ position:'bottom' }, title:{ display:true, text:title, font:{ size:14, weight:'600' } } }
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold">Analytics</h1>
        <p className="text-gray-500 text-sm">Visual breakdown of your finances</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="card">
          <Pie data={pieData} options={chartOpts('Expenses by Category')}/>
        </div>
        <div className="card">
          <Bar data={barData} options={chartOpts('Monthly Income vs Expense')}/>
        </div>
        <div className="card md:col-span-2">
          <Line data={lineData} options={chartOpts('Weekly Spending Trend (last 7 days)')}/>
        </div>
      </div>
    </div>
  );
}
