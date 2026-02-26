"use client";
import { useState, useEffect, useCallback } from "react";

type Business = { id: string; name: string; trade: string; email: string; phone: string };
type Client = { id: string; business_id: string; name: string; email: string; phone: string; address: string; notes: string };
type LineItem = { description: string; qty: number; unit_price: number; unit: string };
type Quote = {
  id: string; business_id: string; client_id: string; title: string; status: string;
  line_items: LineItem[]; subtotal: number; tax_rate: number; total: number;
  notes: string; valid_days: number; sent_at: string; decided_at: string;
  lost_reason: string; follow_ups: number; created_at: string;
  clients?: { name: string; email: string; phone: string };
};
type Analytics = {
  totalQuotes: number; winRate: number; revenueWon: number; revenueLost: number;
  avgQuote: number; winByBracket: { label: string; total: number; won: number; winRate: number }[];
  lossReasons: Record<string, number>; avgFollowUpsWon: number; avgFollowUpsLost: number;
  avgResponseDays: number; sweetSpot: { label: string; winRate: number } | null;
};

const TRADES = ['plumbing', 'electrical', 'painting', 'hvac', 'general', 'roofing', 'landscaping', 'carpentry'];
const STATUSES = ['draft', 'sent', 'won', 'lost', 'expired'];
const LOSS_REASONS = ['price', 'timing', 'competitor', 'no_response', 'other'];

const api = async (path: string, opts?: RequestInit) => {
  const r = await fetch(`/api/${path}`, { ...opts, headers: { 'Content-Type': 'application/json', ...opts?.headers } });
  return r.json();
};

function LandingPage({ onStart }: { onStart: () => void }) {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <div className="max-w-5xl mx-auto px-6 pt-20 pb-16">
        <div className="text-center">
          <div className="inline-block px-4 py-1 rounded-full bg-amber-500/10 text-amber-400 text-sm font-medium mb-6">
            Built for tradespeople, not tech companies
          </div>
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6">
            Stop losing jobs to<br />
            <span className="text-amber-400">bad quotes</span>
          </h1>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-8">
            Create professional estimates in minutes. Track which quotes win.
            Learn your sweet spot. Close more jobs.
          </p>
          <button onClick={onStart} className="px-8 py-4 bg-amber-500 hover:bg-amber-400 text-gray-950 font-bold rounded-xl text-lg transition">
            Start Quoting Free →
          </button>
          <p className="text-gray-500 text-sm mt-3">No credit card. No setup. Just quotes.</p>
        </div>
      </div>

      {/* Intelligence Features */}
      <div className="max-w-5xl mx-auto px-6 py-16">
        <h2 className="text-3xl font-bold text-center mb-12">Not just quotes. <span className="text-amber-400">Intelligence.</span></h2>
        <div className="grid md:grid-cols-3 gap-8">
          <div className="bg-gray-900 rounded-2xl p-8 border border-gray-800">
            <div className="text-4xl mb-4">🎯</div>
            <h3 className="text-xl font-bold mb-3">Win Rate Tracker</h3>
            <p className="text-gray-400">See your close rate by price bracket. Know exactly which jobs you win — and which you&apos;re wasting time on.</p>
          </div>
          <div className="bg-gray-900 rounded-2xl p-8 border border-gray-800">
            <div className="text-4xl mb-4">💡</div>
            <h3 className="text-xl font-bold mb-3">Sweet Spot Finder</h3>
            <p className="text-gray-400">QuoteCraft analyzes your history to find your most profitable price range. Stop guessing, start knowing.</p>
          </div>
          <div className="bg-gray-900 rounded-2xl p-8 border border-gray-800">
            <div className="text-4xl mb-4">📞</div>
            <h3 className="text-xl font-bold mb-3">Follow-Up Coach</h3>
            <p className="text-gray-400">Winners follow up 2.3x more than losers. See how many follow-ups your won quotes needed vs. lost ones.</p>
          </div>
        </div>
      </div>

      {/* Pricing */}
      <div className="max-w-5xl mx-auto px-6 py-16" id="pricing">
        <h2 className="text-3xl font-bold text-center mb-4">Simple pricing. No per-seat garbage.</h2>
        <p className="text-gray-400 text-center mb-12">Your quote software shouldn&apos;t cost more than your tools.</p>
        <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
          <div className="bg-gray-900 rounded-2xl p-8 border border-gray-800">
            <h3 className="text-lg font-bold mb-1">Starter</h3>
            <div className="text-3xl font-bold mb-1">Free</div>
            <p className="text-gray-500 text-sm mb-6">10 quotes/month</p>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>✓ Quote builder</li>
              <li>✓ Client management</li>
              <li>✓ Basic analytics</li>
              <li>✓ 1 template</li>
            </ul>
          </div>
          <div className="bg-gray-900 rounded-2xl p-8 border-2 border-amber-500 relative">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-amber-500 text-gray-950 text-xs font-bold px-3 py-1 rounded-full">POPULAR</div>
            <h3 className="text-lg font-bold mb-1">Pro</h3>
            <div className="text-3xl font-bold mb-1">$15<span className="text-lg text-gray-400">/mo</span></div>
            <p className="text-gray-500 text-sm mb-6">Unlimited quotes</p>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>✓ Everything in Starter</li>
              <li>✓ Win rate analytics</li>
              <li>✓ Sweet spot finder</li>
              <li>✓ Follow-up tracking</li>
              <li>✓ Unlimited templates</li>
              <li>✓ Loss reason analysis</li>
            </ul>
          </div>
          <div className="bg-gray-900 rounded-2xl p-8 border border-gray-800">
            <h3 className="text-lg font-bold mb-1">Business</h3>
            <div className="text-3xl font-bold mb-1">$35<span className="text-lg text-gray-400">/mo</span></div>
            <p className="text-gray-500 text-sm mb-6">Teams + branding</p>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>✓ Everything in Pro</li>
              <li>✓ Custom branding</li>
              <li>✓ Team members</li>
              <li>✓ PDF export</li>
              <li>✓ Email quotes to clients</li>
              <li>✓ Priority support</li>
            </ul>
          </div>
        </div>
        <div className="text-center mt-8">
          <p className="text-gray-500 text-sm">Compare: Jobber $69/mo · ServiceTitan $250+/mo · Housecall Pro $79/mo</p>
        </div>
      </div>

      {/* CTA */}
      <div className="max-w-5xl mx-auto px-6 py-16 text-center">
        <h2 className="text-3xl font-bold mb-4">Your next job is waiting.</h2>
        <p className="text-gray-400 mb-8">Join hundreds of tradespeople who quote smarter.</p>
        <button onClick={onStart} className="px-8 py-4 bg-amber-500 hover:bg-amber-400 text-gray-950 font-bold rounded-xl text-lg transition">
          Start Quoting Free →
        </button>
      </div>

      <footer className="border-t border-gray-800 py-8 text-center text-gray-500 text-sm">
        © 2026 QuoteCraft. Built for the trades.
      </footer>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    draft: 'bg-gray-700 text-gray-300',
    sent: 'bg-blue-500/20 text-blue-400',
    won: 'bg-green-500/20 text-green-400',
    lost: 'bg-red-500/20 text-red-400',
    expired: 'bg-yellow-500/20 text-yellow-400',
  };
  return <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${colors[status] || colors.draft}`}>{status}</span>;
}

function QuoteBuilder({ business, clients, onSave, onCancel, editQuote }: {
  business: Business; clients: Client[];
  onSave: (q: any) => void; onCancel: () => void; editQuote?: Quote;
}) {
  const [title, setTitle] = useState(editQuote?.title || '');
  const [clientId, setClientId] = useState(editQuote?.client_id || '');
  const [items, setItems] = useState<LineItem[]>(editQuote?.line_items || [{ description: '', qty: 1, unit_price: 0, unit: 'each' }]);
  const [taxRate, setTaxRate] = useState(editQuote?.tax_rate || 0);
  const [notes, setNotes] = useState(editQuote?.notes || '');
  const [validDays, setValidDays] = useState(editQuote?.valid_days || 30);

  const subtotal = items.reduce((s, i) => s + i.qty * i.unit_price, 0);
  const total = subtotal * (1 + taxRate / 100);

  const addItem = () => setItems([...items, { description: '', qty: 1, unit_price: 0, unit: 'each' }]);
  const removeItem = (i: number) => setItems(items.filter((_, idx) => idx !== i));
  const updateItem = (i: number, field: string, val: any) => {
    const updated = [...items];
    (updated[i] as any)[field] = val;
    setItems(updated);
  };

  const save = () => onSave({
    ...(editQuote ? { id: editQuote.id } : {}),
    business_id: business.id, client_id: clientId || null, title,
    line_items: items.filter(i => i.description), tax_rate: taxRate,
    notes, valid_days: validDays, status: editQuote?.status || 'draft',
  });

  return (
    <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-bold">{editQuote ? 'Edit Quote' : 'New Quote'}</h3>
        <button onClick={onCancel} className="text-gray-500 hover:text-gray-300">✕</button>
      </div>
      <div className="grid md:grid-cols-2 gap-4 mb-6">
        <div>
          <label className="block text-sm text-gray-400 mb-1">Job Title</label>
          <input value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Kitchen sink repair"
            className="w-full bg-gray-800 rounded-lg px-4 py-2 border border-gray-700 focus:border-amber-500 outline-none" />
        </div>
        <div>
          <label className="block text-sm text-gray-400 mb-1">Client</label>
          <select value={clientId} onChange={e => setClientId(e.target.value)}
            className="w-full bg-gray-800 rounded-lg px-4 py-2 border border-gray-700 focus:border-amber-500 outline-none">
            <option value="">Select client...</option>
            {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
      </div>

      {/* Line Items */}
      <div className="mb-6">
        <label className="block text-sm text-gray-400 mb-2">Line Items</label>
        <div className="space-y-2">
          {items.map((item, i) => (
            <div key={i} className="grid grid-cols-12 gap-2 items-center">
              <input value={item.description} onChange={e => updateItem(i, 'description', e.target.value)}
                placeholder="Description" className="col-span-5 bg-gray-800 rounded-lg px-3 py-2 border border-gray-700 text-sm outline-none focus:border-amber-500" />
              <input type="number" value={item.qty} onChange={e => updateItem(i, 'qty', parseFloat(e.target.value) || 0)}
                className="col-span-2 bg-gray-800 rounded-lg px-3 py-2 border border-gray-700 text-sm text-right outline-none focus:border-amber-500" />
              <select value={item.unit} onChange={e => updateItem(i, 'unit', e.target.value)}
                className="col-span-2 bg-gray-800 rounded-lg px-2 py-2 border border-gray-700 text-sm outline-none focus:border-amber-500">
                <option value="each">each</option><option value="hour">hour</option><option value="sqft">sqft</option>
                <option value="lnft">lnft</option><option value="lot">lot</option>
              </select>
              <input type="number" value={item.unit_price} onChange={e => updateItem(i, 'unit_price', parseFloat(e.target.value) || 0)}
                placeholder="Price" className="col-span-2 bg-gray-800 rounded-lg px-3 py-2 border border-gray-700 text-sm text-right outline-none focus:border-amber-500" />
              <button onClick={() => removeItem(i)} className="col-span-1 text-gray-500 hover:text-red-400 text-center">✕</button>
            </div>
          ))}
        </div>
        <button onClick={addItem} className="mt-2 text-sm text-amber-400 hover:text-amber-300">+ Add line item</button>
      </div>

      <div className="grid md:grid-cols-3 gap-4 mb-6">
        <div>
          <label className="block text-sm text-gray-400 mb-1">Tax Rate %</label>
          <input type="number" value={taxRate} onChange={e => setTaxRate(parseFloat(e.target.value) || 0)}
            className="w-full bg-gray-800 rounded-lg px-4 py-2 border border-gray-700 outline-none focus:border-amber-500" />
        </div>
        <div>
          <label className="block text-sm text-gray-400 mb-1">Valid For (days)</label>
          <input type="number" value={validDays} onChange={e => setValidDays(parseInt(e.target.value) || 30)}
            className="w-full bg-gray-800 rounded-lg px-4 py-2 border border-gray-700 outline-none focus:border-amber-500" />
        </div>
        <div className="flex flex-col justify-end">
          <div className="text-right">
            <div className="text-sm text-gray-400">Subtotal: ${subtotal.toFixed(2)}</div>
            <div className="text-lg font-bold text-amber-400">Total: ${total.toFixed(2)}</div>
          </div>
        </div>
      </div>

      <div className="mb-6">
        <label className="block text-sm text-gray-400 mb-1">Notes</label>
        <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={3} placeholder="Terms, conditions, scope..."
          className="w-full bg-gray-800 rounded-lg px-4 py-2 border border-gray-700 outline-none focus:border-amber-500" />
      </div>

      <div className="flex gap-3">
        <button onClick={save} className="px-6 py-2 bg-amber-500 hover:bg-amber-400 text-gray-950 font-bold rounded-lg transition">
          {editQuote ? 'Update Quote' : 'Create Quote'}
        </button>
        <button onClick={onCancel} className="px-6 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition">Cancel</button>
      </div>
    </div>
  );
}

function AnalyticsDashboard({ analytics }: { analytics: Analytics | null }) {
  if (!analytics) return <div className="text-gray-500">Loading analytics...</div>;

  const reasonLabels: Record<string, string> = {
    price: '💰 Too expensive', timing: '⏰ Bad timing', competitor: '🏃 Lost to competitor',
    no_response: '👻 No response', other: '❓ Other', unknown: '❓ Unknown',
  };

  return (
    <div className="space-y-6">
      {/* Top metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-gray-900 rounded-xl p-5 border border-gray-800">
          <div className="text-sm text-gray-400">Total Quotes</div>
          <div className="text-3xl font-bold">{analytics.totalQuotes}</div>
        </div>
        <div className="bg-gray-900 rounded-xl p-5 border border-gray-800">
          <div className="text-sm text-gray-400">Win Rate</div>
          <div className="text-3xl font-bold text-green-400">{analytics.winRate}%</div>
        </div>
        <div className="bg-gray-900 rounded-xl p-5 border border-gray-800">
          <div className="text-sm text-gray-400">Revenue Won</div>
          <div className="text-3xl font-bold text-amber-400">${analytics.revenueWon.toLocaleString()}</div>
        </div>
        <div className="bg-gray-900 rounded-xl p-5 border border-gray-800">
          <div className="text-sm text-gray-400">Avg Quote</div>
          <div className="text-3xl font-bold">${analytics.avgQuote.toLocaleString()}</div>
        </div>
      </div>

      {/* Sweet Spot */}
      {analytics.sweetSpot && (
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-5">
          <div className="text-amber-400 font-bold text-lg mb-1">🎯 Your Sweet Spot: {analytics.sweetSpot.label}</div>
          <p className="text-gray-300">You win {analytics.sweetSpot.winRate}% of quotes in this range. Focus your marketing here for best ROI.</p>
        </div>
      )}

      {/* Follow-up insight */}
      <div className="bg-gray-900 rounded-xl p-5 border border-gray-800">
        <h4 className="font-bold mb-3">📞 Follow-Up Intelligence</h4>
        <div className="grid md:grid-cols-3 gap-4">
          <div>
            <div className="text-sm text-gray-400">Won quotes avg follow-ups</div>
            <div className="text-2xl font-bold text-green-400">{analytics.avgFollowUpsWon}</div>
          </div>
          <div>
            <div className="text-sm text-gray-400">Lost quotes avg follow-ups</div>
            <div className="text-2xl font-bold text-red-400">{analytics.avgFollowUpsLost}</div>
          </div>
          <div>
            <div className="text-sm text-gray-400">Avg days to close (won)</div>
            <div className="text-2xl font-bold">{analytics.avgResponseDays}</div>
          </div>
        </div>
        {analytics.avgFollowUpsWon > analytics.avgFollowUpsLost && (
          <p className="text-sm text-gray-400 mt-3">💡 Your won quotes had more follow-ups. Persistence pays off.</p>
        )}
      </div>

      {/* Win rate by bracket */}
      <div className="bg-gray-900 rounded-xl p-5 border border-gray-800">
        <h4 className="font-bold mb-3">📊 Win Rate by Price Range</h4>
        <div className="space-y-3">
          {analytics.winByBracket.map(b => (
            <div key={b.label} className="flex items-center gap-3">
              <div className="w-24 text-sm text-gray-400">{b.label}</div>
              <div className="flex-1 bg-gray-800 rounded-full h-6 overflow-hidden">
                <div className="bg-amber-500 h-full rounded-full transition-all" style={{ width: `${b.winRate}%` }} />
              </div>
              <div className="w-20 text-sm text-right">
                {b.total > 0 ? `${Math.round(b.winRate)}% (${b.won}/${b.total})` : '—'}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Loss reasons */}
      {Object.keys(analytics.lossReasons).length > 0 && (
        <div className="bg-gray-900 rounded-xl p-5 border border-gray-800">
          <h4 className="font-bold mb-3">❌ Why You Lose</h4>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {Object.entries(analytics.lossReasons).sort((a, b) => b[1] - a[1]).map(([reason, count]) => (
              <div key={reason} className="bg-gray-800 rounded-lg p-3">
                <div className="text-sm">{reasonLabels[reason] || reason}</div>
                <div className="text-xl font-bold text-red-400">{count}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Revenue lost */}
      <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-5">
        <div className="text-red-400 font-bold">💸 Revenue Left on the Table: ${analytics.revenueLost.toLocaleString()}</div>
        <p className="text-gray-300 text-sm mt-1">Total value of lost quotes. Even converting 10% more would mean ${Math.round(analytics.revenueLost * 0.1).toLocaleString()} more revenue.</p>
      </div>
    </div>
  );
}

export default function Home() {
  const [view, setView] = useState<'landing' | 'app'>('landing');
  const [tab, setTab] = useState<'quotes' | 'clients' | 'analytics'>('quotes');
  const [business, setBusiness] = useState<Business | null>(null);
  const [clients, setClients] = useState<Client[]>([]);
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [showBuilder, setShowBuilder] = useState(false);
  const [editQuote, setEditQuote] = useState<Quote | undefined>();
  const [showSetup, setShowSetup] = useState(false);
  const [setupName, setSetupName] = useState('');
  const [setupTrade, setSetupTrade] = useState('plumbing');
  const [showClientForm, setShowClientForm] = useState(false);
  const [clientForm, setClientForm] = useState({ name: '', email: '', phone: '', address: '', notes: '' });
  const [statusUpdate, setStatusUpdate] = useState<{ quoteId: string; status: string; reason: string } | null>(null);

  const loadData = useCallback(async (biz: Business) => {
    const [q, c] = await Promise.all([
      api(`quotes?business_id=${biz.id}`),
      api(`clients?business_id=${biz.id}`),
    ]);
    setQuotes(q);
    setClients(c);
    if (tab === 'analytics') {
      const a = await api(`analytics?business_id=${biz.id}`);
      setAnalytics(a);
    }
  }, [tab]);

  useEffect(() => {
    if (business) loadData(business);
  }, [business, tab, loadData]);

  const handleStart = async () => {
    const businesses = await api('businesses');
    if (businesses.length > 0) {
      setBusiness(businesses[0]);
      setView('app');
    } else {
      setShowSetup(true);
      setView('app');
    }
  };

  const createBusiness = async () => {
    if (!setupName) return;
    const biz = await api('businesses', { method: 'POST', body: JSON.stringify({ name: setupName, trade: setupTrade }) });
    setBusiness(biz);
    setShowSetup(false);
  };

  const saveQuote = async (q: any) => {
    if (q.id) {
      await api('quotes', { method: 'PATCH', body: JSON.stringify(q) });
    } else {
      await api('quotes', { method: 'POST', body: JSON.stringify(q) });
    }
    setShowBuilder(false);
    setEditQuote(undefined);
    if (business) loadData(business);
  };

  const updateStatus = async () => {
    if (!statusUpdate) return;
    await api('quotes', {
      method: 'PATCH',
      body: JSON.stringify({
        id: statusUpdate.quoteId,
        status: statusUpdate.status,
        lost_reason: statusUpdate.status === 'lost' ? statusUpdate.reason : null,
      }),
    });
    setStatusUpdate(null);
    if (business) loadData(business);
  };

  const addFollowUp = async (quoteId: string) => {
    await api('follow_ups', { method: 'POST', body: JSON.stringify({ quote_id: quoteId, method: 'call', notes: 'Follow-up' }) });
    const q = quotes.find(q => q.id === quoteId);
    if (q) {
      await api('quotes', { method: 'PATCH', body: JSON.stringify({ id: quoteId, follow_ups: (q.follow_ups || 0) + 1 }) });
    }
    if (business) loadData(business);
  };

  const saveClient = async () => {
    if (!clientForm.name || !business) return;
    await api('clients', { method: 'POST', body: JSON.stringify({ ...clientForm, business_id: business.id }) });
    setShowClientForm(false);
    setClientForm({ name: '', email: '', phone: '', address: '', notes: '' });
    loadData(business);
  };

  if (view === 'landing') return <LandingPage onStart={handleStart} />;

  if (showSetup) return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="bg-gray-900 rounded-2xl p-8 border border-gray-800 w-full max-w-md">
        <h2 className="text-2xl font-bold mb-6">Set up your business</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm text-gray-400 mb-1">Business Name</label>
            <input value={setupName} onChange={e => setSetupName(e.target.value)} placeholder="e.g. Mike's Plumbing"
              className="w-full bg-gray-800 rounded-lg px-4 py-2 border border-gray-700 outline-none focus:border-amber-500" />
          </div>
          <div>
            <label className="block text-sm text-gray-400 mb-1">Trade</label>
            <select value={setupTrade} onChange={e => setSetupTrade(e.target.value)}
              className="w-full bg-gray-800 rounded-lg px-4 py-2 border border-gray-700 outline-none focus:border-amber-500">
              {TRADES.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
            </select>
          </div>
          <button onClick={createBusiness} className="w-full px-6 py-3 bg-amber-500 hover:bg-amber-400 text-gray-950 font-bold rounded-lg transition">
            Get Started →
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="border-b border-gray-800 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-bold">QuoteCraft</h1>
            {business && <span className="text-sm text-gray-500">{business.name} · {business.trade}</span>}
          </div>
          <div className="flex gap-1">
            {(['quotes', 'clients', 'analytics'] as const).map(t => (
              <button key={t} onClick={() => setTab(t)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition ${tab === t ? 'bg-amber-500/20 text-amber-400' : 'text-gray-400 hover:text-gray-200'}`}>
                {t === 'quotes' ? '📋 Quotes' : t === 'clients' ? '👥 Clients' : '📊 Analytics'}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8">
        {/* Status update modal */}
        {statusUpdate && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
            <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800 w-full max-w-sm">
              <h3 className="text-lg font-bold mb-4">Update Status → {statusUpdate.status}</h3>
              {statusUpdate.status === 'lost' && (
                <div className="mb-4">
                  <label className="block text-sm text-gray-400 mb-1">Why did you lose this?</label>
                  <select value={statusUpdate.reason} onChange={e => setStatusUpdate({ ...statusUpdate, reason: e.target.value })}
                    className="w-full bg-gray-800 rounded-lg px-4 py-2 border border-gray-700 outline-none">
                    {LOSS_REASONS.map(r => <option key={r} value={r}>{r.replace('_', ' ')}</option>)}
                  </select>
                </div>
              )}
              <div className="flex gap-3">
                <button onClick={updateStatus} className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-gray-950 font-bold rounded-lg text-sm">Confirm</button>
                <button onClick={() => setStatusUpdate(null)} className="px-4 py-2 bg-gray-800 rounded-lg text-sm">Cancel</button>
              </div>
            </div>
          </div>
        )}

        {tab === 'quotes' && (
          <div className="space-y-6">
            {showBuilder ? (
              <QuoteBuilder business={business!} clients={clients} onSave={saveQuote} onCancel={() => { setShowBuilder(false); setEditQuote(undefined); }} editQuote={editQuote} />
            ) : (
              <>
                <div className="flex justify-between items-center">
                  <h2 className="text-2xl font-bold">Quotes</h2>
                  <button onClick={() => setShowBuilder(true)} className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-gray-950 font-bold rounded-lg text-sm transition">
                    + New Quote
                  </button>
                </div>
                {quotes.length === 0 ? (
                  <div className="text-center py-16 text-gray-500">
                    <div className="text-5xl mb-4">📋</div>
                    <p className="text-lg">No quotes yet. Create your first one!</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {quotes.map(q => (
                      <div key={q.id} className="bg-gray-900 rounded-xl p-5 border border-gray-800 flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-1">
                            <span className="font-bold">{q.title}</span>
                            <StatusBadge status={q.status} />
                          </div>
                          <div className="text-sm text-gray-400">
                            {q.clients?.name || 'No client'} · {new Date(q.created_at).toLocaleDateString()}
                            {q.follow_ups > 0 && <span className="ml-2">· {q.follow_ups} follow-up{q.follow_ups > 1 ? 's' : ''}</span>}
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="text-right">
                            <div className="font-bold text-lg">${parseFloat(String(q.total)).toLocaleString(undefined, { minimumFractionDigits: 2 })}</div>
                          </div>
                          <div className="flex gap-1">
                            {q.status === 'draft' && (
                              <button onClick={() => setStatusUpdate({ quoteId: q.id, status: 'sent', reason: '' })}
                                className="px-2 py-1 text-xs bg-blue-500/20 text-blue-400 rounded hover:bg-blue-500/30">Send</button>
                            )}
                            {q.status === 'sent' && (
                              <>
                                <button onClick={() => setStatusUpdate({ quoteId: q.id, status: 'won', reason: '' })}
                                  className="px-2 py-1 text-xs bg-green-500/20 text-green-400 rounded hover:bg-green-500/30">Won</button>
                                <button onClick={() => setStatusUpdate({ quoteId: q.id, status: 'lost', reason: 'price' })}
                                  className="px-2 py-1 text-xs bg-red-500/20 text-red-400 rounded hover:bg-red-500/30">Lost</button>
                                <button onClick={() => addFollowUp(q.id)}
                                  className="px-2 py-1 text-xs bg-gray-700 text-gray-300 rounded hover:bg-gray-600">📞</button>
                              </>
                            )}
                            <button onClick={() => { setEditQuote(q); setShowBuilder(true); }}
                              className="px-2 py-1 text-xs bg-gray-700 text-gray-300 rounded hover:bg-gray-600">Edit</button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {tab === 'clients' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">Clients</h2>
              <button onClick={() => setShowClientForm(true)} className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-gray-950 font-bold rounded-lg text-sm transition">
                + Add Client
              </button>
            </div>
            {showClientForm && (
              <div className="bg-gray-900 rounded-2xl p-6 border border-gray-800">
                <h3 className="text-lg font-bold mb-4">New Client</h3>
                <div className="grid md:grid-cols-2 gap-4 mb-4">
                  <input value={clientForm.name} onChange={e => setClientForm({ ...clientForm, name: e.target.value })} placeholder="Name"
                    className="bg-gray-800 rounded-lg px-4 py-2 border border-gray-700 outline-none focus:border-amber-500" />
                  <input value={clientForm.email} onChange={e => setClientForm({ ...clientForm, email: e.target.value })} placeholder="Email"
                    className="bg-gray-800 rounded-lg px-4 py-2 border border-gray-700 outline-none focus:border-amber-500" />
                  <input value={clientForm.phone} onChange={e => setClientForm({ ...clientForm, phone: e.target.value })} placeholder="Phone"
                    className="bg-gray-800 rounded-lg px-4 py-2 border border-gray-700 outline-none focus:border-amber-500" />
                  <input value={clientForm.address} onChange={e => setClientForm({ ...clientForm, address: e.target.value })} placeholder="Address"
                    className="bg-gray-800 rounded-lg px-4 py-2 border border-gray-700 outline-none focus:border-amber-500" />
                </div>
                <div className="flex gap-3">
                  <button onClick={saveClient} className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-gray-950 font-bold rounded-lg text-sm">Save</button>
                  <button onClick={() => setShowClientForm(false)} className="px-4 py-2 bg-gray-800 rounded-lg text-sm">Cancel</button>
                </div>
              </div>
            )}
            {clients.length === 0 && !showClientForm ? (
              <div className="text-center py-16 text-gray-500">
                <div className="text-5xl mb-4">👥</div>
                <p className="text-lg">No clients yet. Add your first one!</p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-4">
                {clients.map(c => (
                  <div key={c.id} className="bg-gray-900 rounded-xl p-5 border border-gray-800">
                    <div className="font-bold text-lg">{c.name}</div>
                    <div className="text-sm text-gray-400 space-y-1 mt-2">
                      {c.email && <div>📧 {c.email}</div>}
                      {c.phone && <div>📞 {c.phone}</div>}
                      {c.address && <div>📍 {c.address}</div>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'analytics' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold">Analytics</h2>
            {quotes.length < 2 ? (
              <div className="text-center py-16 text-gray-500">
                <div className="text-5xl mb-4">📊</div>
                <p className="text-lg">Create a few quotes to see your analytics.</p>
                <p className="text-sm mt-2">Mark some as won or lost to unlock insights.</p>
              </div>
            ) : (
              <AnalyticsDashboard analytics={analytics} />
            )}
          </div>
        )}
      </main>
    </div>
  );
}
