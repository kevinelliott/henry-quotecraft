import { NextRequest, NextResponse } from 'next/server';
import { getServiceClient } from '@/lib/supabase';

export async function GET(req: NextRequest) {
  const sb = getServiceClient();
  const businessId = req.nextUrl.searchParams.get('business_id');
  if (!businessId) return NextResponse.json({ error: 'business_id required' }, { status: 400 });

  const { data, error } = await sb
    .from('quotes')
    .select('*, clients(name, email, phone)')
    .eq('business_id', businessId)
    .order('created_at', { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function POST(req: NextRequest) {
  const sb = getServiceClient();
  const body = await req.json();

  // Calculate totals
  const lineItems = body.line_items || [];
  const subtotal = lineItems.reduce((s: number, i: any) => s + (i.qty * i.unit_price), 0);
  const taxRate = body.tax_rate || 0;
  const total = subtotal * (1 + taxRate / 100);

  const { data, error } = await sb.from('quotes').insert({
    ...body,
    subtotal: subtotal.toFixed(2),
    total: total.toFixed(2),
  }).select().single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function PATCH(req: NextRequest) {
  const sb = getServiceClient();
  const body = await req.json();
  const { id, ...updates } = body;

  if (updates.line_items) {
    const subtotal = updates.line_items.reduce((s: number, i: any) => s + (i.qty * i.unit_price), 0);
    const taxRate = updates.tax_rate ?? 0;
    updates.subtotal = subtotal.toFixed(2);
    updates.total = (subtotal * (1 + taxRate / 100)).toFixed(2);
  }

  if (updates.status === 'won' || updates.status === 'lost') {
    updates.decided_at = new Date().toISOString();
  }
  if (updates.status === 'sent' && !updates.sent_at) {
    updates.sent_at = new Date().toISOString();
  }

  const { data, error } = await sb.from('quotes').update(updates).eq('id', id).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}
