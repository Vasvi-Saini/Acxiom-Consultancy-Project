import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Link, Navigate, useNavigate } from "react-router-dom";

// Simple CSS fallback if Tailwind not configured
const container = "max-w-4xl mx-auto p-6";
const card = "bg-white rounded-lg shadow p-6 mb-6";
const input = "w-full border rounded px-3 py-2 mb-3";
const btn = "inline-block px-4 py-2 rounded shadow";

// ----- Utilities -----
const saveUsers = (users) => localStorage.setItem("ems_users", JSON.stringify(users));
const loadUsers = () => JSON.parse(localStorage.getItem("ems_users") || "[]");
const saveSession = (s) => localStorage.setItem("ems_session", JSON.stringify(s));
const loadSession = () => JSON.parse(localStorage.getItem("ems_session") || "null");

// initialize demo admin if not exists
if (!loadUsers().find(u => u.email === 'admin@example.com')) {
  const demo = [
    { id: 1, name: 'Admin Demo', email: 'admin@example.com', password: 'admin123', role: 'admin' }
  ];
  const existing = loadUsers();
  saveUsers([...existing, ...demo]);
}

// ----- Protected Route -----
function Protected({ children, role }) {
  const session = loadSession();
  if (!session) return <Navigate to="/login" replace />;
  if (role && session.role !== role) return <Navigate to="/unauthorized" replace />;
  return children;
}

// ----- Components -----
function Navbar() {
  const session = loadSession();
  const navLink = (to, label) => (
    <Link to={to} className="mr-3 underline">{label}</Link>
  );
  return (
    <nav className="bg-slate-800 text-white p-3 mb-6">
      <div className="container mx-auto flex justify-between">
        <div>
          <Link to="/" className="font-bold mr-4">EMS</Link>
          {navLink('/flowchart','Flow Chart')}
          {session && session.role === 'admin' && navLink('/maintenance','Maintenance')}
          {navLink('/reports','Reports')}
          {navLink('/transactions','Transactions')}
        </div>
        <div>
          {!session ? (
            <>
              <Link to="/login" className="mr-2">Login</Link>
              <Link to="/signup" className="mr-2">Signup</Link>
            </>
          ) : (
            <Link to="/profile">{session.name} ({session.role})</Link>
          )}
        </div>
      </div>
    </nav>
  );
}

function Home() {
  return (
    <div className={container}>
      <div className={card}>
        <h1 className="text-xl font-bold mb-2">Event Management System - Starter</h1>
        <p>This app implements the assignment rules (client-side demo). Use the navbar to navigate.</p>
        <ul className="mt-4 list-disc list-inside">
          <li>Passwords hidden when typing</li>
          <li>Radio buttons (single-select), checkbox behaviour</li>
          <li>Session simulated via localStorage</li>
          <li>Admin-only Maintenance page</li>
        </ul>
      </div>
    </div>
  );
}

function FlowChart() {
  return (
    <div className={container}>
      <div className={card}>
        <h2 className="font-bold mb-2">Flow Chart</h2>
        <p>The flow should mirror the diagram your teacher provided. This page is a placeholder — add your flowchart image or embed SVG here.</p>
      </div>
    </div>
  );
}

function Unauthorized() {
  return (
    <div className={container}>
      <div className={card}>
        <h2 className="font-bold">Unauthorized</h2>
        <p>You do not have access to this page.</p>
      </div>
    </div>
  );
}

function Signup() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState('user'); // user | vendor | admin (admin should be restricted but included for demo)
  const [error, setError] = useState('');

  const submit = (e) => {
    e.preventDefault();
    // validations
    if (!name || !email || !password) { setError('All fields mandatory'); return; }
    const users = loadUsers();
    if (users.find(u => u.email === email)) { setError('User already exists'); return; }
    const id = Date.now();
    const newUser = { id, name, email, password, role };
    saveUsers([...users, newUser]);
    saveSession({ id, name, email, role });
    navigate('/');
  }

  return (
    <div className={container}>
      <div className={card}>
        <h2 className="font-bold mb-3">Signup</h2>
        {error && <p className="text-red-600">{error}</p>}
        <form onSubmit={submit}>
          <input className={input} placeholder="Full name" value={name} onChange={e=>setName(e.target.value)} />
          <input className={input} placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
          <input type="password" className={input} placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} />

          <div className="mb-3">
            <label className="mr-3">Role (choose one):</label>
            <label className="mr-2"><input type="radio" name="role" checked={role==='user'} onChange={()=>setRole('user')} /> User</label>
            <label className="mr-2"><input type="radio" name="role" checked={role==='vendor'} onChange={()=>setRole('vendor')} /> Vendor</label>
            <label className="mr-2"><input type="radio" name="role" checked={role==='admin'} onChange={()=>setRole('admin')} /> Admin</label>
          </div>

          <button className={`${btn} bg-blue-600 text-white`} type="submit">Signup & Login</button>
        </form>
      </div>
    </div>
  );
}

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState('');

  const submit = (e) => {
    e.preventDefault();
    if (!email || !password) { setError('Please fill both fields'); return; }
    const user = loadUsers().find(u => u.email === email && u.password === password);
    if (!user) { setError('Invalid credentials'); return; }
    saveSession({ id: user.id, name: user.name, email: user.email, role: user.role });
    if (!remember) {
      // session-only: will clear on refresh? This simple demo keeps it persistent; optionally clear later.
    }
    navigate('/');
  }

  return (
    <div className={container}>
      <div className={card}>
        <h2 className="font-bold mb-3">Login</h2>
        {error && <p className="text-red-600">{error}</p>}
        <form onSubmit={submit}>
          <input className={input} placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
          <input type="password" className={input} placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} />

          <div className="mb-3">
            <label><input type="checkbox" checked={remember} onChange={e=>setRemember(e.target.checked)} /> Remember me</label>
          </div>

          <button className={`${btn} bg-green-600 text-white`} type="submit">Login</button>
        </form>
      </div>
    </div>
  );
}

function Profile() {
  const navigate = useNavigate();
  const [session, setSession] = useState(loadSession());

  const logout = () => { localStorage.removeItem('ems_session'); setSession(null); navigate('/'); }

  if (!session) return <Navigate to="/login" replace />;

  return (
    <div className={container}>
      <div className={card}>
        <h2 className="font-bold">Profile</h2>
        <p><strong>Name:</strong> {session.name}</p>
        <p><strong>Email:</strong> {session.email}</p>
        <p><strong>Role:</strong> {session.role}</p>
        <div className="mt-4">
          <button className={`${btn} bg-red-600 text-white`} onClick={logout}>Logout</button>
        </div>
      </div>
    </div>
  );
}

function Maintenance() {
  // Admin only screen. Implement create/edit/delete of items (maintenance records)
  const [items, setItems] = useState(JSON.parse(localStorage.getItem('ems_maintenance')||'[]'));
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');

  const add = () => {
    if (!title) return alert('Title required');
    const rec = { id: Date.now(), title, desc };
    const ns = [...items, rec];
    setItems(ns); localStorage.setItem('ems_maintenance', JSON.stringify(ns));
    setTitle(''); setDesc('');
  }
  const remove = (id) => { const ns = items.filter(i=>i.id!==id); setItems(ns); localStorage.setItem('ems_maintenance', JSON.stringify(ns)); }

  return (
    <div className={container}>
      <div className={card}>
        <h2 className="font-bold mb-3">Maintenance Menu (Admin only)</h2>
        <p>Only admin users should access this page. You can add maintenance records (demo-only).</p>
        <input className={input} placeholder="Title" value={title} onChange={e=>setTitle(e.target.value)} />
        <textarea className={input} placeholder="Description" value={desc} onChange={e=>setDesc(e.target.value)} />
        <button className={`${btn} bg-blue-600 text-white`} onClick={add}>Add</button>

        <div className="mt-4">
          <h3 className="font-semibold">Existing</h3>
          {items.length===0 && <p>No records.</p>}
          {items.map(it => (
            <div key={it.id} className="p-2 border rounded mb-2">
              <div className="flex justify-between">
                <div>
                  <div className="font-bold">{it.title}</div>
                  <div>{it.desc}</div>
                </div>
                <div>
                  <button className={`${btn} bg-red-500 text-white`} onClick={()=>remove(it.id)}>Delete</button>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}

function Reports() {
  // Demo: show users list and maintenance counts
  const users = loadUsers();
  const maintenance = JSON.parse(localStorage.getItem('ems_maintenance')||'[]');
  return (
    <div className={container}>
      <div className={card}>
        <h2 className="font-bold">Reports</h2>
        <p>Total users: {users.length}</p>
        <p>Maintenance records: {maintenance.length}</p>
        <h3 className="mt-3 font-semibold">Users</h3>
        <ul className="list-disc list-inside">
          {users.map(u=> <li key={u.id}>{u.name} &lt;{u.email}&gt; - {u.role}</li>)}
        </ul>
      </div>
    </div>
  );
}

function Transactions() {
  // Demo: keep small transaction logs
  const [txns, setTxns] = useState(JSON.parse(localStorage.getItem('ems_txns')||'[]'));
  const [desc, setDesc] = useState('');
  const add = () => { if (!desc) return; const t = { id: Date.now(), desc, date: new Date().toLocaleString() }; const ns=[...txns,t]; setTxns(ns); localStorage.setItem('ems_txns', JSON.stringify(ns)); setDesc(''); }
  return (
    <div className={container}>
      <div className={card}>
        <h2 className="font-bold">Transactions</h2>
        <input className={input} placeholder="Txn description" value={desc} onChange={e=>setDesc(e.target.value)} />
        <button className={`${btn} bg-blue-600 text-white`} onClick={add}>Add Transaction</button>
        <div className="mt-4">
          {txns.length===0 && <p>No transactions</p>}
          {txns.map(t=> (
            <div key={t.id} className="border p-2 rounded mb-2">{t.date} - {t.desc}</div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Membership() {
  // Add and Update membership - with radio (6 months/1 year/2 years)
  const [members, setMembers] = useState(JSON.parse(localStorage.getItem('ems_members')||'[]'));
  const [name, setName] = useState('');
  const [duration, setDuration] = useState('6');
  const add = () => {
    if (!name) return alert('All fields mandatory');
    const rec = { id: Date.now(), name, duration }; // duration in months
    const ns = [...members, rec]; setMembers(ns); localStorage.setItem('ems_members', JSON.stringify(ns));
    setName(''); setDuration('6');
  }
  const extend = (id) => {
    const ns = members.map(m=> m.id===id ? {...m, duration: String(Number(m.duration)+6)} : m);
    setMembers(ns); localStorage.setItem('ems_members', JSON.stringify(ns));
  }
  const cancel = (id) => { const ns = members.filter(m=>m.id!==id); setMembers(ns); localStorage.setItem('ems_members', JSON.stringify(ns)); }

  return (
    <div className={container}>
      <div className={card}>
        <h2 className="font-bold">Add Membership</h2>
        <p>All fields mandatory. Default is 6 months selected.</p>
        <input className={input} placeholder="Member name" value={name} onChange={e=>setName(e.target.value)} />
        <div className="mb-3">
          <label className="mr-3">Select duration:</label>
          <label className="mr-2"><input type="radio" name="dur" checked={duration==='6'} onChange={()=>setDuration('6')} /> 6 months</label>
          <label className="mr-2"><input type="radio" name="dur" checked={duration==='12'} onChange={()=>setDuration('12')} /> 1 year</label>
          <label className="mr-2"><input type="radio" name="dur" checked={duration==='24'} onChange={()=>setDuration('24')} /> 2 years</label>
        </div>
        <button className={`${btn} bg-blue-600 text-white`} onClick={add}>Add Membership</button>

        <div className="mt-4">
          <h3 className="font-semibold">Existing members</h3>
          {members.length===0 && <p>No members</p>}
          {members.map(m=> (
            <div key={m.id} className="border p-2 rounded mb-2 flex justify-between">
              <div>{m.name} - {m.duration} months</div>
              <div>
                <button className={`${btn} mr-2 bg-green-600 text-white`} onClick={()=>extend(m.id)}>Extend 6 months</button>
                <button className={`${btn} bg-red-600 text-white`} onClick={()=>cancel(m.id)}>Cancel</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ----- App -----
export default function App(){
  // ensure session state reactivity by listening to storage events
  const [tick, setTick] = useState(0);
  useEffect(()=>{
    const handler = ()=> setTick(t=>t+1);
    window.addEventListener('storage', handler);
    return ()=> window.removeEventListener('storage', handler);
  },[]);
 
  return (
    <Router>
      <div className="min-h-screen bg-slate-100">
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/flowchart" element={<FlowChart />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/login" element={<Login />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/unauthorized" element={<Unauthorized />} />

          <Route path="/maintenance" element={<Protected role={'admin'}><Maintenance /></Protected>} />

          <Route path="/reports" element={
            <Protected><Reports /></Protected>
          } />

          <Route path="/transactions" element={
            <Protected><Transactions /></Protected>
          } />

          <Route path="/membership" element={<Protected><Membership /></Protected>} />

          <Route path="*" element={<div className={container}><div className={card}><h2>Not found</h2></div></div>} />
        </Routes>
      </div>
    </Router>
  );
}
