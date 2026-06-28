import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, CartesianGrid, Legend } from 'recharts';
import API from '../utils/api';
import { formatCurrency, MONTHS, CATEGORY_COLORS, getCurrentMonthYear } from '../utils/helpers';
import { useAuth } from '../context/AuthContext';

export default function Analytics() {
  const { user } = useAuth();
  const currency = user?.currency||'₹';
  const { month, year } = getCurrentMonthYear();
  const [selMonth, setSelMonth] = useState(month);
  const [selYear, setSelYear] = useState(year);
  const [monthly, setMonthly] = useState([]);
  const [cats, setCats] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      API.get(`/expenses/summary/monthly?year=${selYear}`),
      API.get(`/income/summary/monthly?year=${selYear}`),
      API.get(`/expenses/summary/category?month=${selMonth}&year=${selYear}`)
    ]).then(([exp,inc,cat])=>{
      setMonthly(Array.from({length:12},(_,i)=>({
        name:MONTHS[i],
        Income:inc.data.data.find(e=>e._id.month===i+1)?.total||0,
        Expenses:exp.data.data.find(e=>e._id.month===i+1)?.total||0,
        Savings:Math.max(0,(inc.data.data.find(e=>e._id.month===i+1)?.total||0)-(exp.data.data.find(e=>e._id.month===i+1)?.total||0))
      })));
      setCats(cat.data.data.categoryWise.map(c=>({name:c._id,value:c.total,count:c.count})));
    }).finally(()=>setLoading(false));
  }, [selYear, selMonth]);

  if (loading) return <div style={{padding:40,textAlign:'center',color:'var(--text-muted)'}}>Loading...</div>;

  return (
    <div className="fade-in">
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:24}}>
        <h1 style={{fontSize:'1.5rem',fontWeight:700}}>Analytics</h1>
        <div style={{display:'flex',gap:8}}>
          <select className="form-control" style={{width:'auto'}} value={selMonth} onChange={e=>setSelMonth(Number(e.target.value))}>{MONTHS.map((m,i)=><option key={m} value={i}>{m}</option>)}</select>
          <select className="form-control" style={{width:'auto'}} value={selYear} onChange={e=>setSelYear(Number(e.target.value))}>{[year-1,year,year+1].map(y=><option key={y}>{y}</option>)}</select>
        </div>
      </div>
      <div className="card" style={{marginBottom:16}}>
        <div className="card-header"><h3 className="card-title">Monthly Breakdown {selYear}</h3></div>
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={monthly}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)"/>
            <XAxis dataKey="name" tick={{fontSize:11,fill:'var(--text-secondary)'}}/>
            <YAxis tick={{fontSize:11,fill:'var(--text-secondary)'}} tickFormatter={v=>`${currency}${(v/1000).toFixed(0)}k`}/>
            <Tooltip formatter={v=>formatCurrency(v,currency)} contentStyle={{background:'var(--bg-card)',border:'1px solid var(--border)',borderRadius:8}}/>
            <Legend/>
            <Bar dataKey="Income" fill="#10b981" radius={[4,4,0,0]}/>
            <Bar dataKey="Expenses" fill="#ef4444" radius={[4,4,0,0]}/>
            <Bar dataKey="Savings" fill="#6366f1" radius={[4,4,0,0]}/>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:16,marginBottom:16}}>
        <div className="card">
          <div className="card-header"><h3 className="card-title">Category — {MONTHS[selMonth]}</h3></div>
          {cats.length ? <ResponsiveContainer width="100%" height={260}>
            <PieChart><Pie data={cats} cx="50%" cy="50%" outerRadius={90} dataKey="value" label={({name,percent})=>`${name} ${(percent*100).toFixed(0)}%`} labelLine={false} fontSize={11}>
              {cats.map(e=><Cell key={e.name} fill={CATEGORY_COLORS[e.name]||'#64748b'}/>)}
            </Pie><Tooltip formatter={v=>formatCurrency(v,currency)}/></PieChart>
          </ResponsiveContainer> : <div className="empty-state"><div className="icon">📊</div><p>No data</p></div>}
        </div>
        <div className="card">
          <div className="card-header"><h3 className="card-title">Savings Trend {selYear}</h3></div>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={monthly}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)"/>
              <XAxis dataKey="name" tick={{fontSize:11,fill:'var(--text-secondary)'}}/>
              <YAxis tick={{fontSize:11,fill:'var(--text-secondary)'}} tickFormatter={v=>`${currency}${(v/1000).toFixed(0)}k`}/>
              <Tooltip formatter={v=>formatCurrency(v,currency)} contentStyle={{background:'var(--bg-card)',border:'1px solid var(--border)',borderRadius:8}}/>
              <Line type="monotone" dataKey="Savings" stroke="#6366f1" strokeWidth={2.5} dot={{r:4,fill:'#6366f1'}}/>
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
      {cats.length>0&&<div className="card">
        <div className="card-header"><h3 className="card-title">Category Details — {MONTHS[selMonth]} {selYear}</h3></div>
        <div className="table-wrapper"><table><thead><tr><th>Category</th><th>Count</th><th style={{textAlign:'right'}}>Total</th><th style={{textAlign:'right'}}>Avg</th></tr></thead>
        <tbody>{cats.map(c=><tr key={c.name}><td style={{fontWeight:500}}>{c.name}</td><td>{c.count}</td><td style={{textAlign:'right',fontWeight:600}}>{formatCurrency(c.value,currency)}</td><td style={{textAlign:'right',color:'var(--text-muted)'}}>{formatCurrency(c.value/c.count,currency)}</td></tr>)}</tbody></table></div>
      </div>}
    </div>
  );
}
