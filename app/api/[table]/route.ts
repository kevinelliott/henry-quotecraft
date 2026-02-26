import { NextRequest, NextResponse } from 'next/server';
import { getServiceClient } from '@/lib/supabase';

const TABLES = ['businesses', 'clients', 'templates', 'follow_ups'];

export async function GET(req: NextRequest, { params }: { params: Promise<{ table: string }> }) {
  const { table } = await params;
  if (!TABLES.includes(table)) return NextResponse.json({ error: 'invalid table' }, { status: 400 });
  const sb = getServiceClient();
  const businessId = req.nextUrl.searchParams.get('business_id');
  let query = sb.from(table).select('*').order('created_at', { ascending: false });
  if (businessId && table !== 'businesses') query = query.eq('business_id', businessId);
  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ table: string }> }) {
  const { table } = await params;
  if (!TABLES.includes(table)) return NextResponse.json({ error: 'invalid table' }, { status: 400 });
  const sb = getServiceClient();
  const body = await req.json();
  const { data, error } = await sb.from(table).insert(body).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ table: string }> }) {
  const { table } = await params;
  if (!TABLES.includes(table)) return NextResponse.json({ error: 'invalid table' }, { status: 400 });
  const sb = getServiceClient();
  const body = await req.json();
  const { id, ...updates } = body;
  const { data, error } = await sb.from(table).update(updates).eq('id', id).select().single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ table: string }> }) {
  const { table } = await params;
  if (!TABLES.includes(table)) return NextResponse.json({ error: 'invalid table' }, { status: 400 });
  const sb = getServiceClient();
  const id = req.nextUrl.searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 });
  const { error } = await sb.from(table).delete().eq('id', id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
