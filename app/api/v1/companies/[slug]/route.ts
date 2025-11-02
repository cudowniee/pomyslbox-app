
import { NextRequest, NextResponse } from 'next/server';
import { supabaseFromToken, getBearer } from '@/lib/supabaseFromBearer';

export async function GET(req: NextRequest, { params }: { params: { slug: string } }) {
  const token = getBearer(req);
  const sb = supabaseFromToken(token);

  const { data, error } = await sb
    .from('companies')
    .select('id, name, slug, description, logo_url, theme_color, visibility, created_at')
    .eq('slug', params.slug)
    .maybeSingle();

  if (error || !data) return NextResponse.json({ error: error?.message || 'Not found' }, { status: 404 });

  return NextResponse.json({
    id: data.id,
    name: data.name,
    slug: data.slug,
    description: data.description,
    logoUrl: data.logo_url,
    themeColor: data.theme_color,
    visibility: data.visibility,
    createdAt: data.created_at,
  });
}
