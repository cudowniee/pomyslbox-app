
import { NextRequest, NextResponse } from 'next/server';
import { supabaseFromToken, getBearer } from '@/lib/supabaseFromBearer';

export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const token = getBearer(req);
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const sb = supabaseFromToken(token);

  const { data: userRes } = await sb.auth.getUser();
  const userId = userRes?.user?.id;
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { error: voteErr } = await sb.from('idea_votes').insert({ idea_id: params.id, user_id: userId });
  if (voteErr) return NextResponse.json({ error: voteErr.message }, { status: 409 });

  await sb.rpc('increment_votes', { p_idea_id: params.id }).catch(() => {});
  return new Response(null, { status: 204 });
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const token = getBearer(req);
  if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  const sb = supabaseFromToken(token);

  const { data: userRes } = await sb.auth.getUser();
  const userId = userRes?.user?.id;
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { error: delErr } = await sb.from('idea_votes').delete().eq('idea_id', params.id).eq('user_id', userId);
  if (delErr) return NextResponse.json({ error: delErr.message }, { status: 400 });

  await sb.rpc('decrement_votes', { p_idea_id: params.id }).catch(() => {});
  return new Response(null, { status: 204 });
}
