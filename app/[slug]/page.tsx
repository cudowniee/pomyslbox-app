
import { notFound } from 'next/navigation';

async function getCompany(slug: string){
  const base = process.env.NEXT_PUBLIC_BASE_URL || '';
  const res = await fetch(`${base}/api/v1/companies/${slug}`, { cache: 'no-store' });
  if(!res.ok) return null;
  return res.json();
}

export default async function CompanyPage({ params }: { params: { slug: string }}){
  const data = await getCompany(params.slug);
  if(!data) notFound();
  return (
    <section className="card">
      <h1>{data.name}</h1>
      <p className="small">Slug: {data.slug}</p>
      <p className="small">Widoczność: {data.visibility}</p>
      <a className="btn" href={`/`}>← Strona główna</a>
    </section>
  );
}
