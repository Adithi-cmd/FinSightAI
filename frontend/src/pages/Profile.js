import React, { useState } from 'react';
import toast from 'react-hot-toast';
import API from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { FiSave, FiLock } from 'react-icons/fi';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [profile, setProfile] = useState({ name:user?.name||'', currency:user?.currency||'₹', theme:user?.theme||'light' });
  const [pw, setPw] = useState({ currentPassword:'', newPassword:'', confirmPassword:'' });
  const [saving, setSaving] = useState(false);
  const [changingPw, setChangingPw] = useState(false);

  const handleProfile = async (e) => {
    e.preventDefault(); setSaving(true);
    try { const {data}=await API.put('/auth/profile',profile); updateUser(data.user); toast.success('Profile updated!'); }
    catch(err) { toast.error(err.response?.data?.message||'Error'); } finally { setSaving(false); }
  };

  const handlePw = async (e) => {
    e.preventDefault();
    if (pw.newPassword!==pw.confirmPassword) return toast.error('Passwords do not match');
    if (pw.newPassword.length<6) return toast.error('Min 6 characters');
    setChangingPw(true);
    try { await API.put('/auth/password',{currentPassword:pw.currentPassword,newPassword:pw.newPassword}); toast.success('Password changed!'); setPw({currentPassword:'',newPassword:'',confirmPassword:''}); }
    catch(err) { toast.error(err.response?.data?.message||'Error'); } finally { setChangingPw(false); }
  };

  return (
    <div className="fade-in" style={{maxWidth:600}}>
      <h1 style={{fontSize:'1.5rem',fontWeight:700,marginBottom:24}}>Profile Settings</h1>
      <div className="card" style={{marginBottom:16}}>
        <div className="card-header"><h3 className="card-title">Personal Info</h3></div>
        <form onSubmit={handleProfile}>
          <div className="form-group"><label className="form-label">Full Name</label><input className="form-control" value={profile.name} onChange={e=>setProfile({...profile,name:e.target.value})} required/></div>
          <div className="form-group"><label className="form-label">Email</label><input className="form-control" value={user?.email||''} disabled style={{opacity:0.6}}/></div>
          <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
            <div className="form-group"><label className="form-label">Currency</label>
              <select className="form-control" value={profile.currency} onChange={e=>setProfile({...profile,currency:e.target.value})}>
                <option value="₹">₹ Rupee</option><option value="$">$ Dollar</option><option value="€">€ Euro</option><option value="£">£ Pound</option>
              </select>
            </div>
            <div className="form-group"><label className="form-label">Theme</label>
              <select className="form-control" value={profile.theme} onChange={e=>setProfile({...profile,theme:e.target.value})}>
                <option value="light">Light</option><option value="dark">Dark</option>
              </select>
            </div>
          </div>
          <button type="submit" className="btn btn-primary" disabled={saving}><FiSave size={14}/> {saving?'Saving...':'Save Changes'}</button>
        </form>
      </div>
      <div className="card">
        <div className="card-header"><h3 className="card-title">Change Password</h3></div>
        <form onSubmit={handlePw}>
          <div className="form-group"><label className="form-label">Current Password</label><input className="form-control" type="password" value={pw.currentPassword} onChange={e=>setPw({...pw,currentPassword:e.target.value})} required/></div>
          <div className="form-group"><label className="form-label">New Password</label><input className="form-control" type="password" placeholder="Min 6 characters" value={pw.newPassword} onChange={e=>setPw({...pw,newPassword:e.target.value})} required/></div>
          <div className="form-group"><label className="form-label">Confirm New Password</label><input className="form-control" type="password" value={pw.confirmPassword} onChange={e=>setPw({...pw,confirmPassword:e.target.value})} required/></div>
          <button type="submit" className="btn btn-primary" disabled={changingPw}><FiLock size={14}/> {changingPw?'Changing...':'Change Password'}</button>
        </form>
      </div>
    </div>
  );
}
