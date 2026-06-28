import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import API from '../utils/api';
import { formatCurrency, formatDate } from '../utils/helpers';
import { useAuth } from '../context/AuthContext';
import { FiPlus, FiEdit2, FiTrash2 } from 'react-icons/fi';

const GCATS = ['Electronics','Travel','Education','Emergency Fund','Vehicle','House','Other'];
const COLORS = ['#6366f1','#10b981','#f59e0b','#ef4444','#3b82f6','#8b5cf6','#ec4899'];
const empty = { title:'', targetAmount:'', savedAmount:'0', targetDate:'', category:'Other', color:'#6366f1' };

export default function Goals() {
  const { user } = useAuth();
  const currency = user?.currency||'₹';
  const [goals, setGoals] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState(empty);
  const [addAmt, setAddAmt] = useState({});

  useEffect(() => { API.get('/goals').then(({data})=>setGoals(data.data)); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editItem) { const {data}=await API.put(`/goals/${editItem._id}`,form); setGoals(p=>p.map(g=>g._id===editItem._id?data.data:g)); toast.success('Updated'); }
      else { const {data}=await API.post('/goals',form); setGoals(p=>[...p,data.data]); toast.success('Goal created!'); }
      setShowModal(false); setEditItem(null);
    } catch(err) { toast.error(err.response?.data?.message||'Error'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete?')) return;
    await API.delete(`/goals/${id}`); setGoals(p=>p.filter(g=>g._id!==id)); toast.success('Deleted');
  };

  const handleAdd = async (goal) => {
    const amt = Number(addAmt[goal._id]);
    if (!amt||amt<=0) return;
    const newSaved = Math.min(goal.savedAmount+amt, goal.targetAmount);
    const {data} = await API.put(`/goals/${goal._id}`,{savedAmount:newSaved});
    setGoals(p=>p.map(g=>g._id===goal._id?data.data:g));
    setAddAmt({...addAmt,[goal._id]:''});
    if (newSaved>=goal.targetAmount) toast.success('🎉 Goal completed!'); else toast.success('Savings added!');
  };

  return (
    <div className="fade-in">
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:24}}>
        <h1 style={{fontSize:'1.5rem',fontWeight:700}}>Savings Goals</h1>
        <button onClick={()=>{setEditItem(null);setForm(empty);setShowModal(true);}} className="btn btn-primary"><FiPlus size={16}/> New Goal</button>
      </div>
      {goals.length ? (
        <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(300px,1fr))',gap:16}}>
          {goals.map(g=>{
            const pct=Math.min((g.savedAmount/g.targetAmount)*100,100);
            const daysLeft=Math.ceil((new Date(g.targetDate)-new Date())/(1000*60*60*24));
            return (
              <div className="card" key={g._id} style={{borderTop:`4px solid ${g.color||'#6366f1'}`}}>
                <div style={{display:'flex',justifyContent:'space-between',marginBottom:12}}>
                  <div><h3 style={{fontWeight:600,marginBottom:4}}>{g.title}</h3><span className="badge badge-purple">{g.category}</span></div>
                  <div style={{display:'flex',gap:4}}>
                    <button onClick={()=>{setEditItem(g);setForm({...g,targetDate:new Date(g.targetDate).toISOString().split('T')[0]});setShowModal(true);}} className="btn btn-icon btn-secondary"><FiEdit2 size={13}/></button>
                    <button onClick={()=>handleDelete(g._id)} style={{background:'var(--red-light)',color:'var(--red)',border:'none',cursor:'pointer',padding:7,borderRadius:6}}><FiTrash2 size={13}/></button>
                  </div>
                </div>
                <div style={{display:'flex',justifyContent:'space-between',marginBottom:8}}>
                  <span style={{fontSize:'1.4rem',fontWeight:700,color:g.color||'var(--accent)'}}>{formatCurrency(g.savedAmount,currency)}</span>
                  <span style={{fontSize:'0.825rem',color:'var(--text-muted)'}}>of {formatCurrency(g.targetAmount,currency)}</span>
                </div>
                <div className="progress-bar" style={{marginBottom:6}}><div className="progress-fill" style={{width:`${pct}%`,background:g.isCompleted?'var(--green)':g.color||'var(--accent)'}}/></div>
                <div style={{display:'flex',justifyContent:'space-between',fontSize:'0.78rem',color:'var(--text-muted)',marginBottom:12}}>
                  <span>{pct.toFixed(0)}% achieved</span>
                  <span>{g.isCompleted?'✅ Done!':daysLeft>0?`${daysLeft} days left`:'⚠️ Overdue'}</span>
                </div>
                {!g.isCompleted&&<div style={{display:'flex',gap:8}}>
                  <input className="form-control" type="number" min="1" placeholder={`Add ${currency}...`} value={addAmt[g._id]||''} onChange={e=>setAddAmt({...addAmt,[g._id]:e.target.value})} style={{flex:1}}/>
                  <button className="btn btn-primary btn-sm" onClick={()=>handleAdd(g)}>Add</button>
                </div>}
                <div style={{fontSize:'0.72rem',color:'var(--text-muted)',marginTop:8}}>Target: {formatDate(g.targetDate)}</div>
              </div>
            );
          })}
        </div>
      ) : <div className="card"><div className="empty-state"><div className="icon">🎯</div><p>No goals yet.</p><button onClick={()=>setShowModal(true)} className="btn btn-primary" style={{marginTop:12}}><FiPlus size={16}/> Create Goal</button></div></div>}

      {showModal&&(
        <div className="modal-overlay" onClick={()=>setShowModal(false)}>
          <div className="modal" onClick={e=>e.stopPropagation()}>
            <div className="modal-header"><h3 className="modal-title">{editItem?'Edit':'New'} Goal</h3><button className="modal-close" onClick={()=>setShowModal(false)}>✕</button></div>
            <form onSubmit={handleSubmit}>
              <div className="form-group"><label className="form-label">Title</label><input className="form-control" placeholder="e.g. Buy laptop" value={form.title} onChange={e=>setForm({...form,title:e.target.value})} required/></div>
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
                <div className="form-group"><label className="form-label">Target Amount</label><input className="form-control" type="number" min="1" value={form.targetAmount} onChange={e=>setForm({...form,targetAmount:e.target.value})} required/></div>
                <div className="form-group"><label className="form-label">Already Saved</label><input className="form-control" type="number" min="0" value={form.savedAmount} onChange={e=>setForm({...form,savedAmount:e.target.value})}/></div>
              </div>
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
                <div className="form-group"><label className="form-label">Category</label><select className="form-control" value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>{GCATS.map(c=><option key={c}>{c}</option>)}</select></div>
                <div className="form-group"><label className="form-label">Target Date</label><input className="form-control" type="date" value={form.targetDate} onChange={e=>setForm({...form,targetDate:e.target.value})} required/></div>
              </div>
              <div className="form-group"><label className="form-label">Color</label>
                <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>{COLORS.map(c=><div key={c} onClick={()=>setForm({...form,color:c})} style={{width:28,height:28,borderRadius:'50%',background:c,cursor:'pointer',border:form.color===c?'3px solid var(--text-primary)':'3px solid transparent'}}/>)}</div>
              </div>
              <div className="modal-footer"><button type="button" className="btn btn-secondary" onClick={()=>setShowModal(false)}>Cancel</button><button type="submit" className="btn btn-primary">{editItem?'Update':'Create'}</button></div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
