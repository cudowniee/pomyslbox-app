
import { NextRequest, NextResponse } from 'next/server';
import { supabaseFromToken, getBearer } from '@/lib/supabaseFromBearer';
import { z } from 'zod';

const CreateSchema = z.object({
  title: z.string().min(2),
  content: z.string().optional().default(''),
  tags: z.array(z.string()).optional(),
});

export async function GET(req: NextRequest, { params }: { params: { slug: string } }) {
  const token = getBearer(req);
  const sb = supabaseFromToken(token);
  const url = new URL(req.url);
  const limit = Math.min(parseInt(url.searchParams.get('limit') || '20', 10), 100);
  const status = url.searchParams.get('status') || undefined;
  const sort = url.searchParams.get('sort') || 'new';

  const { data: company } = await sb.from('companies').select('id').eq('slug', params.slug).maybeSingle();
  if (!company) return NextResponse.json({ items: [] });

  let q = sb.from('ideas')
    .select('id, title, content, status, votes_count, author_user_id, created_at, updated_at')
    .eq('company_id', company.id);

  if (status) q = q.eq('status', status);
  if (sort === 'top') q = q.order('votes_count', { ascending: false }).order('created_at', { ascending: false });
  else q = q.order('created_at', { ascending: false });

  const { data, error } = await q.limit(limit);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  return NextResponse.json({
    items: (data || []).map(i => ({
      id: i.id, title: i.title, content: i.content, status: i.status,
      votesCount: i.votes_count, authorUserId: i.author_user_id,
      createdAt: i.created_at, updatedAt: i.updated_at,
    })),
    nextCursor: null,
  });
}

export async function POST(req: NextRequest, { params }: { params: { slug: string } }) {
  const token = getBearer(req);
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const sb = supabaseFromToken(token);

  try {
    const body = await req.json();
    const { title, content } = CreateSchema.parse(body);
    const { data: userRes, error: userErr } = await sb.auth.getUser();
    if (userErr || !userRes.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const userId = userRes.user.id;

    const { data: company, error: compErr } = await sb.from('companies').select('id').eq('slug', params.slug).maybeSingle();
    if (compErr || !company) return NextResponse.json({ error: 'Company not found' }, { status: 404 });

    const { data: idea, error: ideaErr } = await sb
      .from('ideas')
      .insert({ company_id: company.id, title, content, author_user_id: userId })
      .select('id, title, content, status, votes_count, author_user_id, created_at, updated_at')
      .single();
    if (ideaErr) return NextResponse.json({ error: ideaErr.message }, { status: 400 });

    return NextResponse.json({
      id: idea.id, title: idea.title, content: idea.content, status: idea.status,
      votesCount: idea.votes_count, authorUserId: idea.author_user_id,
      createdAt: idea.created_at, updatedAt: idea.updated_at,
    }, { status: 201 });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Invalid request' }, { status: 400 });
  }
}
