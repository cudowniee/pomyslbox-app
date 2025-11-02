
import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabaseAdmin';
import { z } from 'zod';
import { slugify } from '@/lib/slugify';

const BodySchema = z.object({
  companyName: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { companyName, email, password } = BodySchema.parse(body);

    const { data: signUp, error: signUpErr } = await supabaseAdmin.auth.admin.createUser({
      email, password, email_confirm: true,
    });
    if (signUpErr || !signUp?.user) {
      return NextResponse.json({ error: signUpErr?.message || 'Sign up failed' }, { status: 400 });
    }
    const userId = signUp.user.id;

    const base = slugify(companyName) || 'firma';
    let slug = base;
    for (let i = 2; i < 999; i++) {
      const { data: exists } = await supabaseAdmin.from('companies').select('id').eq('slug', slug).maybeSingle();
      if (!exists) break;
      slug = `${base}-${i}`;
    }

    const { data: company, error: compErr } = await supabaseAdmin
      .from('companies')
      .insert({ name: companyName, slug, owner_user_id: userId, visibility: 'public' })
      .select('*').single();
    if (compErr) return NextResponse.json({ error: compErr.message }, { status: 400 });

    const { error: memberErr } = await supabaseAdmin.from('company_members').insert({
      company_id: company.id, user_id: userId, role: 'owner',
    });
    if (memberErr) return NextResponse.json({ error: memberErr.message }, { status: 400 });

    return NextResponse.json({ company: { id: company.id, name: company.name, slug: company.slug }, ownerUserId: userId }, { status: 201 });
  } catch (e: any) {
    return NextResponse.json({ error: e?.message || 'Invalid request' }, { status: 400 });
  }
}
