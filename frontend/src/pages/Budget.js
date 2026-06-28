import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import API from '../utils/api';
import { formatCurrency, EXPENSE_CATEGORIES, getCurrentMonthYear, MONTHS } from '../utils/helpers';
import { useAuth } from '../context/AuthContext';

export default function Budget() {
  const { user } = useAuth();
  const currency = user?.currency||'₹';
  const { month, year } = getCurrentMonthYear();
  const [selMonth, setSelMonth] = useState(month);
  const [limits, setLimits] = useState({});
  const [spending, setSpending] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    API.get(`/budget?month=${selMonth}&year=${year}`).then(({data}) => {
      setLimits(data.data.budget?.limits||{});
      setSpending(data.data.spending||{});
    }).finally(()=>setLoading(false));
  }, [selMonth, year]);

  const handleSave = async () => {
    try { await API.post('/budget',{month:selMonth,year,limits}); toast.success('Budget saved!'); }
    catch { toast.error('Failed to save'); }
  };

  const totalBudget = Object.values(limits).reduce((s,v)=>s+Number(v||0),0);
  const totalSpent = Object.values(spending).reduce((s,v)=>s+v,0);

  return (
    <div className="fade-in">
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:24}}>
        <h1 style={{fontSize:'1.5rem',fontWeight:700}}>Budget Planner</h1>
        <div style={{display:'flex',gap:10,alignItems:'center'}}>
          <select className="form-control" style={{width:'auto'}} value={selMonth} onChange={e=>setSelMonth(Number(e.target.value))}>
            {MONTHS.map((m,i)=><option key={m} value={i}>{m} {year}</option>)}
          </select>
          <button onClick={handleSave} className="btn btn-primary">Save Budget</button>
        </div>
      </div>
      <div className="stat-grid" style={{marginBottom:24}}>
        <div className="stat-card"><div className="label">Total Budget</div><div className="value">{formatCurrency(totalBudget,currency)}</div></div>
        <div className="stat-card"><div className="label">Total Spent</div><div className="value" style={{color:totalSpent>totalBudget?'var(--red)':'var(--text-primary)'}}>{formatCurrency(totalSpent,currency)}</div></div>
        <div className="stat-card"><div className="label">Remaining</div><div className="value" style={{color:(totalBudget-totalSpent)<0?'var(--red)':'var(--green)'}}>{formatCurrency(totalBudget-totalSpent,currency)}</div></div>
      </div>
      {loading ? <p style={{textAlign:'center',color:'var(--text-muted)'}}>Loading...</p> : (
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(300px,1fr))',gap:16}}>
          {EXPENSE_CATEGORIES.map(cat=>{
            const limit = Number(limits[cat]||0);
            const spent = spending[cat]||0;
            const pct = limit>0 ? Math.min((spent/limit)*100,100) : 0;
            const over = limit>0 && spent>limit;
            const warn = !over && pct>80;
            const color = over?'var(--red)':warn?'var(--yellow)':'var(--green)';
            return (
              <div className="card" key={cat}>
                <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:12}}>
                  <span style={{fontWeight:600,fontSize:'0.9rem'}}>{cat}</span>
                  {over&&<span className="badge badge-red">Over!</span>}
                  {warn&&<span className="badge badge-yellow">Almost full</span>}
                </div>
                <div className="form-group" style={{marginBottom:12}}>
                  <label className="form-label">Limit ({currency})</label>
                  <input className="form-control" type="number" min="0" placeholder="0" value={limits[cat]||''} onChange={e=>setLimits({...limits,[cat]:e.target.value})}/>
                </div>
                <div style={{display:'flex',justifyContent:'space-between',fontSize:'0.8rem',marginBottom:6}}>
                  <span>Spent: <strong style={{color}}>{formatCurrency(spent,currency)}</strong></span>
                  <span style={{color:'var(--text-muted)'}}>of {formatCurrency(limit,currency)}</span>
                </div>
                <div className="progress-bar"><div className="progress-fill" style={{width:`${pct}%`,background:color}}/></div>
                {limit>0&&<div style={{fontSize:'0.72rem',color:'var(--text-muted)',marginTop:4}}>{pct.toFixed(0)}% used</div>}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
