
'use client';
import { useState } from 'react';

export default function SignupPage(){
  const [companyName, setCompanyName] = useState('Firma AB');
  const [email, setEmail] = useState('owner@firmaab.se');
  const [password, setPassword] = useState('p@ssword123');
  const [msg, setMsg] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent){
    e.preventDefault();
    setMsg('Wysyłam...');
    try {
      const res = await fetch('/api/v1/auth/register', {
        method: 'POST',
        headers: { 'Content-Type':'application/json' },
        body: JSON.stringify({ companyName, email, password })
      });
      const data = await res.json();
      if(!res.ok){ setMsg('Błąd: ' + (data.error || res.status)); return; }
      setMsg('Gotowe! Firma: ' + data.company.slug + '. Wejdź na /' + data.company.slug);
    } catch (e:any){
      setMsg('Błąd sieci: ' + e.message);
    }
  }

  return (
    <form onSubmit={onSubmit} className="card" style={{maxWidth:520, margin:'0 auto'}}>
      <h1>Załóż konto firmy</h1>
      <label>Nazwa firmy</label>
      <input value={companyName} onChange={e=>setCompanyName(e.target.value)} required />
      <label>E-mail</label>
      <input type="email" value={email} onChange={e=>setEmail(e.target.value)} required />
      <label>Hasło administratora</label>
      <input type="password" value={password} onChange={e=>setPassword(e.target.value)} required />
      <p><button>Utwórz</button></p>
      {msg && <p className="small">{msg}</p>}
    </form>
  );
}
