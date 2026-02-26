import { NextRequest, NextResponse } from 'next/server';
import { getServiceClient } from '@/lib/supabase';

export async function GET(req: NextRequest) {
  const sb = getServiceClient();
  const businessId = req.nextUrl.searchParams.get('business_id');
  if (!businessId) return NextResponse.json({ error: 'business_id required' }, { status: 400 });

  const { data: quotes, error } = await sb
    .from('quotes')
    .select('*')
    .eq('business_id', businessId);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // Win rate
  const decided = quotes.filter((q: any) => q.status === 'won' || q.status === 'lost');
  const won = decided.filter((q: any) => q.status === 'won');
  const winRate = decided.length > 0 ? (won.length / decided.length * 100) : 0;

  // Revenue won
  const revenueWon = won.reduce((s: number, q: any) => s + parseFloat(q.total || '0'), 0);

  // Revenue lost
  const lost = decided.filter((q: any) => q.status === 'lost');
  const revenueLost = lost.reduce((s: number, q: any) => s + parseFloat(q.total || '0'), 0);

  // Average quote value
  const allWithTotal = quotes.filter((q: any) => parseFloat(q.total || '0') > 0);
  const avgQuote = allWithTotal.length > 0
    ? allWithTotal.reduce((s: number, q: any) => s + parseFloat(q.total), 0) / allWithTotal.length
    : 0;

  // Win rate by price bracket
  const brackets = [
    { label: 'Under $500', min: 0, max: 500 },
    { label: '$500-$2K', min: 500, max: 2000 },
    { label: '$2K-$5K', min: 2000, max: 5000 },
    { label: '$5K-$10K', min: 5000, max: 10000 },
    { label: 'Over $10K', min: 10000, max: Infinity },
  ];

  const winByBracket = brackets.map(b => {
    const inBracket = decided.filter((q: any) => {
      const t = parseFloat(q.total || '0');
      return t >= b.min && t < b.max;
    });
    const wonInBracket = inBracket.filter((q: any) => q.status === 'won');
    return {
      label: b.label,
      total: inBracket.length,
      won: wonInBracket.length,
      winRate: inBracket.length > 0 ? (wonInBracket.length / inBracket.length * 100) : 0,
    };
  });

  // Loss reasons breakdown
  const lossReasons: Record<string, number> = {};
  lost.forEach((q: any) => {
    const reason = q.lost_reason || 'unknown';
    lossReasons[reason] = (lossReasons[reason] || 0) + 1;
  });

  // Follow-up effectiveness: avg follow-ups for won vs lost
  const avgFollowUpsWon = won.length > 0
    ? won.reduce((s: number, q: any) => s + (q.follow_ups || 0), 0) / won.length
    : 0;
  const avgFollowUpsLost = lost.length > 0
    ? lost.reduce((s: number, q: any) => s + (q.follow_ups || 0), 0) / lost.length
    : 0;

  // Response time: avg days from created to decided for won quotes
  const responseTimes = won
    .filter((q: any) => q.decided_at && q.sent_at)
    .map((q: any) => (new Date(q.decided_at).getTime() - new Date(q.sent_at).getTime()) / 86400000);
  const avgResponseDays = responseTimes.length > 0
    ? responseTimes.reduce((a: number, b: number) => a + b, 0) / responseTimes.length
    : 0;

  // Sweet spot: price range with highest win rate (min 2 quotes)
  const sweetSpot = winByBracket
    .filter(b => b.total >= 2)
    .sort((a, b) => b.winRate - a.winRate)[0] || null;

  return NextResponse.json({
    totalQuotes: quotes.length,
    winRate: Math.round(winRate),
    revenueWon: Math.round(revenueWon),
    revenueLost: Math.round(revenueLost),
    avgQuote: Math.round(avgQuote),
    winByBracket,
    lossReasons,
    avgFollowUpsWon: Math.round(avgFollowUpsWon * 10) / 10,
    avgFollowUpsLost: Math.round(avgFollowUpsLost * 10) / 10,
    avgResponseDays: Math.round(avgResponseDays * 10) / 10,
    sweetSpot,
  });
}
