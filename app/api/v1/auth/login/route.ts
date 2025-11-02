
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';

const BodySchema = z.object({ email: z.string().email(), password: z.string() });

export async function POST(req: NextRequest) {
  const url = process.env.SUPABASE_URL!;
  const anon = process.env.SUPABASE_ANON_KEY!;
  const sb = createClient(url, anon, { auth: { persistSession: false } });

  try {
    const body = await req.json();
    const { email, password } = BodySchema.parse(body);
    const { data, error } = await sb.auth.signInWithPassword({ email, password });
    if (error || !data.session) return NextResponse.json({ error: error?.message || 'Unauthorized' }, { status: 401 });
    return NextResponse.json({ access_token: data.session.access_token, user: { id: data.user.id, email: data.user.email } });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Invalid request' }, { status: 400 });
  }
}
