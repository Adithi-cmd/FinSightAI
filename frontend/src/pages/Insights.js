import React, { useEffect, useState } from 'react';
import API from '../utils/api';
import { formatCurrency } from '../utils/helpers';
import { useAuth } from '../context/AuthContext';
import { FiRefreshCw } from 'react-icons/fi';

export default function Insights() {
  const { user } = useAuth();
  const currency = user?.currency||'₹';
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchInsights = async () => {
    setLoading(true);
    try { const {data:res} = await API.get('/insights'); setData(res.data); }
    catch(err) { console.error(err); } finally { setLoading(false); }
  };

  useEffect(() => { fetchInsights(); }, []);

  return (
    <div className="fade-in">
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:24}}>
        <div><h1 style={{fontSize:'1.5rem',fontWeight:700}}>💡 AI Financial Insights</h1><p style={{color:'var(--text-secondary)',fontSize:'0.875rem'}}>Smart analysis of your spending</p></div>
        <button onClick={fetchInsights} className="btn btn-secondary" disabled={loading}><FiRefreshCw size={14}/> Refresh</button>
      </div>
      {loading ? <div style={{textAlign:'center',padding:60,color:'var(--text-muted)'}}>Analyzing your finances...</div> : data ? (
        <>
          <div className="stat-grid" style={{marginBottom:24}}>
            <div className="stat-card"><div className="label">This Month Income</div><div className="value" style={{color:'var(--green)'}}>{formatCurrency(data.summary.totalIncome,currency)}</div></div>
            <div className="stat-card"><div className="label">This Month Expenses</div><div className="value" style={{color:'var(--red)'}}>{formatCurrency(data.summary.totalExpense,currency)}</div></div>
            <div className="stat-card"><div className="label">Savings</div><div className="value" style={{color:data.summary.savings>=0?'var(--green)':'var(--red)'}}>{formatCurrency(data.summary.savings,currency)}</div></div>
            <div className="stat-card"><div className="label">Savings Rate</div><div className="value" style={{color:Number(data.summary.savingsRate)>=20?'var(--green)':'var(--yellow)'}}>{data.summary.savingsRate}%</div></div>
          </div>
          <div className="card">
            <div className="card-header"><h3 className="card-title">Personalized Insights</h3><span style={{fontSize:'0.75rem',color:'var(--text-muted)'}}>{data.insights.length} insights</span></div>
            {data.insights.length ? data.insights.map((ins,i)=>(
              <div key={i} className={`insight-card ${ins.type}`}>
                <span style={{fontSize:'1.25rem'}}>{ins.icon}</span>
                <p style={{fontSize:'0.875rem',lineHeight:1.5}}>{ins.text}</p>
              </div>
            )) : <div className="empty-state"><div className="icon">✨</div><p>Add more transactions to generate insights</p></div>}
          </div>
        </>
      ) : null}
    </div>
  );
}
