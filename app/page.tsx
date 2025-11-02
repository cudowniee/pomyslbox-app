
export default function HomePage(){
  return (
    <section className="card">
      <h1>Twoje pudełko na pomysły</h1>
      <p className="small">Demo z prawdziwym API po podłączeniu Supabase.</p>
      <p>
        <a className="btn primary" href="/signup">Załóż firmę</a>
        <a className="btn" href="/demo-company" style={{marginLeft:12}}>Zobacz przykład</a>
      </p>
    </section>
  );
}
