import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import API from '../utils/api';
import { formatCurrency, formatDate, MONTHS, CATEGORY_COLORS } from '../utils/helpers';
import { useAuth } from '../context/AuthContext';
import { FiTrendingUp, FiTrendingDown, FiDollarSign, FiPieChart } from 'react-icons/fi';

export default function Dashboard() {
  const { user } = useAuth();
  const currency = user?.currency || '₹';
  const year = new Date().getFullYear();
  const [data, setData] = useState(null);
  const [monthly, setMonthly] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      API.get('/reports/dashboard'),
      API.get(`/expenses/summary/monthly?year=${year}`),
      API.get(`/income/summary/monthly?year=${year}`)
    ]).then(([dash, exp, inc]) => {
      setData(dash.data.data);
      setMonthly(Array.from({length:12},(_,i) => ({
        name: MONTHS[i],
        Income: inc.data.data.find(e => e._id.month===i+1)?.total||0,
        Expenses: exp.data.data.find(e => e._id.month===i+1)?.total||0,
      })));
    }).finally(() => setLoading(false));
  }, [year]);

  if (loading) return <div style={{padding:40,textAlign:'center',color:'var(--text-muted)'}}>Loading...</div>;

  const pieData = data?.categoryBreakdown?.map(c=>({name:c._id,value:c.total}))||[];
  const stats = [
    {label:'Monthly Income',value:formatCurrency(data?.currentMonthIncome,currency),color:'var(--green)',bg:'var(--green-light)',icon:FiTrendingUp},
    {label:'Monthly Expenses',value:formatCurrency(data?.currentMonthExpense,currency),color:'var(--red)',bg:'var(--red-light)',icon:FiTrendingDown},
    {label:'Balance',value:formatCurrency(data?.balance,currency),color:(data?.balance||0)>=0?'var(--green)':'var(--red)',bg:(data?.balance||0)>=0?'var(--green-light)':'var(--red-light)',icon:FiDollarSign},
    {label:'Savings Rate',value:`${data?.savingsRate||0}%`,color:'var(--accent)',bg:'var(--accent-light)',icon:FiPieChart},
  ];

  return (
    <div className="fade-in">
      <div style={{marginBottom:24}}>
        <h1 style={{fontSize:'1.5rem',fontWeight:700}}>Good {new Date().getHours()<12?'morning':'afternoon'}, {user?.name?.split(' ')[0]} 👋</h1>
        <p style={{color:'var(--text-secondary)',fontSize:'0.875rem',marginTop:4}}>{MONTHS[new Date().getMonth()]} {year} summary</p>
      </div>
      <div className="stat-grid">
        {stats.map(s=>(
          <div className="stat-card" key={s.label}>
            <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:8}}>
              <span className="label">{s.label}</span>
              <div style={{width:34,height:34,borderRadius:8,background:s.bg,display:'flex',alignItems:'center',justifyContent:'center'}}><s.icon size={16} color={s.color}/></div>
            </div>
            <div className="value" style={{color:s.color}}>{s.value}</div>
          </div>
        ))}
      </div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16,marginBottom:16}}>
        <div className="card">
          <div className="card-header"><h3 className="card-title">Income vs Expenses {year}</h3></div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={monthly}>
              <XAxis dataKey="name" tick={{fontSize:11}}/>
              <YAxis tick={{fontSize:11}} tickFormatter={v=>`${currency}${(v/1000).toFixed(0)}k`}/>
              <Tooltip formatter={v=>formatCurrency(v,currency)}/>
              <Bar dataKey="Income" fill="#10b981" radius={[4,4,0,0]}/>
              <Bar dataKey="Expenses" fill="#ef4444" radius={[4,4,0,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="card">
          <div className="card-header"><h3 className="card-title">Expenses by Category</h3></div>
          {pieData.length ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart><Pie data={pieData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({name,percent})=>`${name} ${(percent*100).toFixed(0)}%`} labelLine={false} fontSize={11}>
                {pieData.map(e=><Cell key={e.name} fill={CATEGORY_COLORS[e.name]||'#64748b'}/>)}
              </Pie><Tooltip formatter={v=>formatCurrency(v,currency)}/></PieChart>
            </ResponsiveContainer>
          ) : <div className="empty-state"><div className="icon">📊</div><p>No data yet</p></div>}
        </div>
      </div>
      <div className="card">
        <div className="card-header"><h3 className="card-title">Recent Transactions</h3><Link to="/expenses" style={{color:'var(--accent)',fontSize:'0.8rem',textDecoration:'none'}}>View all →</Link></div>
        {data?.recentTransactions?.length ? (
          <div className="table-wrapper"><table><thead><tr><th>Title</th><th>Category</th><th>Date</th><th style={{textAlign:'right'}}>Amount</th></tr></thead>
          <tbody>{data.recentTransactions.map(t=>(
            <tr key={t._id}><td style={{fontWeight:500}}>{t.title}</td><td><span className="badge badge-purple">{t.category}</span></td><td style={{color:'var(--text-muted)',fontSize:'0.8rem'}}>{formatDate(t.date)}</td><td style={{textAlign:'right',color:'var(--red)',fontWeight:600}}>-{formatCurrency(t.amount,currency)}</td></tr>
          ))}</tbody></table></div>
        ) : <div className="empty-state"><div className="icon">💸</div><p>No transactions yet. <Link to="/expenses" style={{color:'var(--accent)'}}>Add expense</Link></p></div>}
      </div>
    </div>
  );
}
