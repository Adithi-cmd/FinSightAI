import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import API from '../utils/api';
import { formatCurrency, formatDate } from '../utils/helpers';
import { useAuth } from '../context/AuthContext';
import { FiPlus, FiEdit2, FiTrash2, FiBell } from 'react-icons/fi';

const CATS = ['Streaming','Music','Fitness','Internet','Mobile','Software','Other'];
const CYCLES = ['Monthly','Quarterly','Yearly'];
const empty = { name:'', amount:'', billingCycle:'Monthly', nextBillingDate:'', category:'Streaming' };

export default function Subscriptions() {
  const { user } = useAuth();
  const currency = user?.currency||'₹';
  const [subs, setSubs] = useState([]);
  const [upcoming, setUpcoming] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState(empty);

  useEffect(() => { API.get('/subscriptions').then(({data})=>{setSubs(data.data);setUpcoming(data.upcoming||[]);}); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editItem) { const {data}=await API.put(`/subscriptions/${editItem._id}`,form); setSubs(p=>p.map(s=>s._id===editItem._id?data.data:s)); toast.success('Updated'); }
      else { const {data}=await API.post('/subscriptions',form); setSubs(p=>[...p,data.data]); toast.success('Added'); }
      setShowModal(false); setEditItem(null);
    } catch(err) { toast.error(err.response?.data?.message||'Error'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete?')) return;
    await API.delete(`/subscriptions/${id}`); setSubs(p=>p.filter(s=>s._id!==id)); toast.success('Deleted');
  };

  const monthlyTotal = subs.reduce((sum,s)=>{
    if(s.billingCycle==='Monthly') return sum+s.amount;
    if(s.billingCycle==='Quarterly') return sum+s.amount/3;
    if(s.billingCycle==='Yearly') return sum+s.amount/12;
    return sum;
  },0);

  return (
    <div className="fade-in">
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:24}}>
        <div><h1 style={{fontSize:'1.5rem',fontWeight:700}}>Subscriptions</h1><p style={{color:'var(--text-secondary)',fontSize:'0.875rem'}}>Monthly cost: <strong style={{color:'var(--red)'}}>{formatCurrency(monthlyTotal,currency)}</strong></p></div>
        <button onClick={()=>{setEditItem(null);setForm(empty);setShowModal(true);}} className="btn btn-primary"><FiPlus size={16}/> Add</button>
      </div>
      {upcoming.length>0&&(
        <div style={{background:'var(--yellow-light)',border:'1px solid #fde68a',borderRadius:'var(--radius)',padding:'14px 16px',marginBottom:16,display:'flex',gap:10,alignItems:'center'}}>
          <FiBell color="var(--yellow)" size={18}/>
          <span style={{fontSize:'0.875rem'}}><strong>Due in 7 days: </strong>{upcoming.map(s=>`${s.name} (${formatCurrency(s.amount,currency)})`).join(', ')}</span>
        </div>
      )}
      {subs.length ? (
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(260px,1fr))',gap:16}}>
          {subs.map(s=>{
            const daysLeft=Math.ceil((new Date(s.nextBillingDate)-new Date())/(1000*60*60*24));
            const isDue=daysLeft<=7&&daysLeft>=0;
            return (
              <div className="card" key={s._id} style={{borderLeft:`4px solid ${s.color||'#8b5cf6'}`}}>
                <div style={{display:'flex',justifyContent:'space-between',marginBottom:12}}>
                  <div><h3 style={{fontWeight:600,marginBottom:4}}>{s.name}</h3><span className="badge badge-purple">{s.category}</span>{isDue&&<span className="badge badge-yellow" style={{marginLeft:6}}>Due soon!</span>}</div>
                  <div style={{display:'flex',gap:4}}>
                    <button onClick={()=>{setEditItem(s);setForm({...s,nextBillingDate:new Date(s.nextBillingDate).toISOString().split('T')[0]});setShowModal(true);}} className="btn btn-icon btn-secondary"><FiEdit2 size={13}/></button>
                    <button onClick={()=>handleDelete(s._id)} style={{background:'var(--red-light)',color:'var(--red)',border:'none',cursor:'pointer',padding:7,borderRadius:6}}><FiTrash2 size={13}/></button>
                  </div>
                </div>
                <div style={{fontSize:'1.5rem',fontWeight:700,marginBottom:2}}>{formatCurrency(s.amount,currency)}</div>
                <div style={{fontSize:'0.78rem',color:'var(--text-muted)',marginBottom:8}}>{s.billingCycle}</div>
                <div style={{fontSize:'0.8rem',color:'var(--text-secondary)'}}>Next: <strong style={{color:isDue?'var(--yellow)':'var(--text-primary)'}}>{formatDate(s.nextBillingDate)}</strong></div>
              </div>
            );
          })}
        </div>
      ) : <div className="card"><div className="empty-state"><div className="icon">🔄</div><p>No subscriptions yet.</p></div></div>}

      {showModal&&(
        <div className="modal-overlay" onClick={()=>setShowModal(false)}>
          <div className="modal" onClick={e=>e.stopPropagation()}>
            <div className="modal-header"><h3 className="modal-title">{editItem?'Edit':'Add'} Subscription</h3><button className="modal-close" onClick={()=>setShowModal(false)}>✕</button></div>
            <form onSubmit={handleSubmit}>
              <div className="form-group"><label className="form-label">Service Name</label><input className="form-control" placeholder="e.g. Netflix" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required/></div>
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
                <div className="form-group"><label className="form-label">Amount</label><input className="form-control" type="number" min="0" value={form.amount} onChange={e=>setForm({...form,amount:e.target.value})} required/></div>
                <div className="form-group"><label className="form-label">Billing Cycle</label><select className="form-control" value={form.billingCycle} onChange={e=>setForm({...form,billingCycle:e.target.value})}>{CYCLES.map(c=><option key={c}>{c}</option>)}</select></div>
              </div>
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
                <div className="form-group"><label className="form-label">Category</label><select className="form-control" value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>{CATS.map(c=><option key={c}>{c}</option>)}</select></div>
                <div className="form-group"><label className="form-label">Next Billing Date</label><input className="form-control" type="date" value={form.nextBillingDate} onChange={e=>setForm({...form,nextBillingDate:e.target.value})} required/></div>
              </div>
              <div className="modal-footer"><button type="button" className="btn btn-secondary" onClick={()=>setShowModal(false)}>Cancel</button><button type="submit" className="btn btn-primary">{editItem?'Update':'Add'}</button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
