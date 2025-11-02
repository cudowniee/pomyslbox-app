
'use client';
import { useState } from 'react';

export default function LoginPage(){
  const [email, setEmail] = useState('owner@firmaab.se');
  const [password, setPassword] = useState('p@ssword123');
  const [msg, setMsg] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent){
    e.preventDefault();
    setMsg('Loguję...');
    const res = await fetch('/api/v1/auth/login', {
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if(!res.ok){ setMsg('Błąd: ' + (data.error || res.status)); return; }
    localStorage.setItem('token', data.access_token);
    setMsg('Zalogowano. Token zapisany.');
  }

  return (
    <form onSubmit={onSubmit} className="card" style={{maxWidth:520, margin:'0 auto'}}>
      <h1>Zaloguj się</h1>
      <label>E-mail</label>
      <input type="email" value={email} onChange={e=>setEmail(e.target.value)} required />
      <label>Hasło</label>
      <input type="password" value={password} onChange={e=>setPassword(e.target.value)} required />
      <p><button>Zaloguj</button></p>
      {msg && <p className="small">{msg}</p>}
    </form>
  );
}
