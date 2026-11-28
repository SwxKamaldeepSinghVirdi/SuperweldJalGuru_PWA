import React, { useEffect, useState } from 'react';
import { Download, Lock, LogOut, Plus, Trash2 } from 'lucide-react';
import type {
  AnalyticsSummary,
  ComicStrip,
  KbVersionEntry,
  KnowledgeBasePayload,
  LeadRecord,
  LeadStatus,
  ProblemItem,
  ProductItem
} from '../types/jalguru';

interface AdminPanelProps {
  onKbUpdated: () => void;
}

type AdminTab = 'leads' | 'kb' | 'analytics';

export const AdminPanel: React.FC<AdminPanelProps> = ({ onKbUpdated }) => {
  const [token, setToken] = useState<string | null>(null);
  const [authStatus, setAuthStatus] = useState<{ configured: boolean; usingEnvPasscode: boolean } | null>(null);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('leads');
  const [leads, setLeads] = useState<LeadRecord[]>([]);
  const [kb, setKb] = useState<KnowledgeBasePayload | null>(null);
  const [versionHistory, setVersionHistory] = useState<KbVersionEntry[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);
  const [aiCallsCount, setAiCallsCount] = useState<number>(0);

  // Lead CRM filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | LeadStatus>('all');
  const [plantFilter, setPlantFilter] = useState<string>('all');
  const [productFilter, setProductFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<'all' | '24h' | '7d'>('all');
  const [selectedLead, setSelectedLead] = useState<LeadRecord | null>(null);

  // KB editor states
  const [kbSubTab, setKbSubTab] = useState<'problems' | 'products' | 'comics' | 'history'>('problems');
  const [editingProblem, setEditingProblem] = useState<ProblemItem | null>(null);
  const [editingProduct, setEditingProduct] = useState<ProductItem | null>(null);
  const [editingComic, setEditingComic] = useState<ComicStrip | null>(null);
  const [kbMessage, setKbMessage] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/admin/status')
      .then((r) => r.json())
      .then((d) => setAuthStatus(d))
      .catch(() => setAuthStatus({ configured: false, usingEnvPasscode: false }));
  }, []);

  async function loadAdminData(authToken: string) {
    const headers = { Authorization: `Bearer ${authToken}` };
    const [leadsRes, kbRes, analyticsRes] = await Promise.all([
      fetch('/api/admin/leads', { headers }),
      fetch('/api/admin/kb', { headers }),
      fetch('/api/admin/analytics', { headers })
    ]);
    if (leadsRes.ok) {
      const d = await leadsRes.json();
      setLeads(d.leads || []);
    }
    if (kbRes.ok) {
      const d = await kbRes.json();
      setKb(d.kb || null);
      setVersionHistory(d.versionHistory || []);
    }
    if (analyticsRes.ok) {
      const d = await analyticsRes.json();
      setAnalytics(d.analytics || null);
      setAiCallsCount(d.aiCallsCount || 0);
    }
  }

  async function handleAuthSubmit(e: React.FormEvent) {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const endpoint = authStatus?.configured ? '/api/admin/login' : '/api/admin/claim';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcodeInput })
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Authentication failed.');
      } else {
        setToken(data.token);
        setAuthStatus((prev) => (prev ? { ...prev, configured: true } : { configured: true, usingEnvPasscode: false }));
        setPasscodeInput('');
        await loadAdminData(data.token);
      }
    } catch {
      setAuthError('Network error during authentication.');
    } finally {
      setAuthLoading(false);
    }
  }

  async function updateLeadStatus(id: string, status: LeadStatus) {
    if (!token) return;
    const res = await fetch(`/api/admin/leads/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
      },
      body: JSON.stringify({ status })
    });
    if (res.ok) {
      const data = await res.json();
      setLeads((prev) => prev.map((l) => (l.id === id ? data.lead : l)));
      if (selectedLead?.id === id) setSelectedLead(data.lead);
    }
  }

  async function deleteLead(id: string) {
    if (!token) return;
    const res = await fetch(`/api/admin/leads/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` }
    });
    if (res.ok) {
      setLeads((prev) => prev.filter((l) => l.id !== id));
      if (selectedLead?.id === id) setSelectedLead(null);
    }
  }

  function exportLeadsCsv() {
    const header = ['Lead ID', 'Created At', 'Status', 'Name', 'Company', 'Phone', 'Email', 'City', 'Plant Type', 'Volume KL', 'Diagnosis', 'Recommended Products'];
    const rows = filteredLeads.map((l) => [
      l.id,
      l.createdAt,
      l.status,
      l.name,
      l.company,
      l.phone,
      l.email,
      l.city,
      l.plantType,
      String(l.tankVolumeKL),
      l.report.primaryDiagnosis,
      l.report.recommendedProducts.map((p) => `${p.productName} (${p.calculatedDoseRange})`).join(' | ')
    ]);
    const csv = [header, ...rows]
      .map((r) => r.map((cell) => `"${String(cell || '').replace(/"/g, '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `jalguru-leads-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function saveProblem(item: ProblemItem) {
    if (!token) return;
    setKbMessage(null);
    const res = await fetch('/api/admin/kb/problem', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(item)
    });
    const data = await res.json();
    if (res.ok) {
      setEditingProblem(null);
      setKbMessage(`Saved "${item.name.en}" to Knowledge Base.`);
      await loadAdminData(token);
      onKbUpdated();
    } else {
      setKbMessage(data.error || 'Could not save problem.');
    }
  }

  async function saveProduct(item: ProductItem) {
    if (!token) return;
    setKbMessage(null);
    const res = await fetch('/api/admin/kb/product', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(item)
    });
    const data = await res.json();
    if (res.ok) {
      setEditingProduct(null);
      setKbMessage(`Saved "${item.name}" to Knowledge Base.`);
      await loadAdminData(token);
      onKbUpdated();
    } else {
      setKbMessage(data.error || 'Could not save product.');
    }
  }

  async function saveComic(item: ComicStrip) {
    if (!token) return;
    setKbMessage(null);
    const res = await fetch('/api/admin/kb/comic', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(item)
    });
    const data = await res.json();
    if (res.ok) {
      setEditingComic(null);
      setKbMessage(`Saved Comic Episode ${item.episodeNumber}.`);
      await loadAdminData(token);
      onKbUpdated();
    } else {
      setKbMessage(data.error || 'Could not save comic.');
    }
  }

  if (!token) {
    return (
      <section className="mx-auto max-w-md px-4 py-16 sm:py-24">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8">
          <div className="flex items-center gap-2.5 text-sky-700 dark:text-sky-400">
            <Lock className="h-5 w-5" aria-hidden="true" />
            <span className="text-xs font-semibold">Superweld Staff Access</span>
          </div>
          <h1 className="mt-2 font-display text-2xl font-bold text-slate-900 dark:text-white">
            {authStatus?.configured ? 'Sign in to Admin Panel' : 'First-Run Admin Setup'}
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            {authStatus?.configured
              ? 'Enter your Superweld staff passcode to manage leads, bilingual knowledge base entries, and analytics.'
              : 'Set an initial admin passcode (min 6 characters) to protect the Lead CRM and Knowledge Base CMS.'}
          </p>

          <form onSubmit={handleAuthSubmit} className="mt-5 space-y-4">
            <div>
              <label htmlFor="admin-passcode" className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {authStatus?.configured ? 'Admin Passcode' : 'Create Admin Passcode'}
              </label>
              <input
                id="admin-passcode"
                type="password"
                required
                minLength={6}
                value={passcodeInput}
                onChange={(e) => setPasscodeInput(e.target.value)}
                placeholder="Enter passcode"
                className="mt-1.5 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm text-slate-900 dark:text-white"
              />
            </div>

            {authError && (
              <p role="alert" className="rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 px-3 py-2 text-xs text-red-700 dark:text-red-300">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full rounded-lg bg-sky-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-800 disabled:opacity-60 cursor-pointer"
            >
              {authLoading
                ? 'Verifying...'
                : authStatus?.configured
                ? 'Sign In'
                : 'Claim & Open Admin Panel'}
            </button>
          </form>
        </div>
      </section>
    );
  }

  const filteredLeads = leads.filter((l) => {
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      l.name.toLowerCase().includes(q) ||
      l.company.toLowerCase().includes(q) ||
      l.city.toLowerCase().includes(q) ||
      l.report.primaryDiagnosis.toLowerCase().includes(q);
    const matchesStatus = statusFilter === 'all' || l.status === statusFilter;
    const matchesPlant = plantFilter === 'all' || l.plantType === plantFilter;
    const matchesProduct =
      productFilter === 'all' ||
      l.report.recommendedProducts.some((p) => p.productId === productFilter);
    let matchesDate = true;
    if (dateFilter !== 'all') {
      const ageMs = Date.now() - new Date(l.createdAt).getTime();
      const limitMs = dateFilter === '24h' ? 24 * 60 * 60 * 1000 : 7 * 24 * 60 * 60 * 1000;
      matchesDate = ageMs <= limitMs;
    }
    return matchesSearch && matchesStatus && matchesPlant && matchesProduct && matchesDate;
  });

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Top Workspace Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <p className="text-xs font-semibold text-sky-700 dark:text-sky-400">Superweld Operations Console</p>
          <h1 className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white">
            Leads CRM, Knowledge Base CMS & Analytics
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-slate-900 p-1">
            {(['leads', 'kb', 'analytics'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`rounded-md px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === tab
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab === 'leads' ? `Leads (${leads.length})` : tab === 'kb' ? 'Knowledge Base' : 'Analytics'}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setToken(null)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* TAB 1: LEADS & CRM */}
      {activeTab === 'leads' && (
        <div className="mt-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search name, company, city..."
                aria-label="Search leads"
                className="w-64 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value as 'all' | LeadStatus)}
                aria-label="Filter leads by status"
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
              >
                <option value="all">All Statuses</option>
                <option value="new">New</option>
                <option value="contacted">Contacted</option>
                <option value="quotation">Quotation</option>
                <option value="won">Won</option>
                <option value="lost">Lost</option>
              </select>
              <select
                value={plantFilter}
                onChange={(e) => setPlantFilter(e.target.value)}
                aria-label="Filter leads by plant type"
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
              >
                <option value="all">All Plant Types</option>
                <option value="domestic_stp">Domestic STP</option>
                <option value="commercial_stp">Commercial STP</option>
                <option value="industrial_etp">Industrial ETP</option>
                <option value="grey_water">Grey Water</option>
              </select>
              <select
                value={productFilter}
                onChange={(e) => setProductFilter(e.target.value)}
                aria-label="Filter leads by recommended product"
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
              >
                <option value="all">All Products</option>
                {(kb?.products || []).map((pr) => (
                  <option key={pr.id} value={pr.id}>
                    {pr.name}
                  </option>
                ))}
              </select>
              <select
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value as 'all' | '24h' | '7d')}
                aria-label="Filter leads by date"
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
              >
                <option value="all">All Dates</option>
                <option value="24h">Last 24 Hours</option>
                <option value="7d">Last 7 Days</option>
              </select>
            </div>

            <button
              type="button"
              onClick={exportLeadsCsv}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Export CSV</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className={`${selectedLead ? 'lg:col-span-7' : 'lg:col-span-12'} overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900`}>
              {filteredLeads.length === 0 ? (
                <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
                  No leads match your current filter.
                </div>
              ) : (
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                      <th className="px-4 py-3 font-semibold">Contact & Facility</th>
                      <th className="px-4 py-3 font-semibold">City</th>
                      <th className="px-4 py-3 font-semibold text-right">KL</th>
                      <th className="px-4 py-3 font-semibold">Diagnosis</th>
                      <th className="px-4 py-3 font-semibold">Status</th>
                      <th className="px-4 py-3 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {filteredLeads.map((lead) => (
                      <tr
                        key={lead.id}
                        className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                      >
                        <td className="px-4 py-3">
                          <button
                            type="button"
                            onClick={() => setSelectedLead(lead)}
                            className="text-left font-semibold text-slate-900 dark:text-white hover:underline cursor-pointer"
                          >
                            {lead.name}
                          </button>
                          <div className="text-slate-500 dark:text-slate-400">{lead.company}</div>
                        </td>
                        <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{lead.city}</td>
                        <td className="px-4 py-3 text-right font-mono-tabular text-slate-700 dark:text-slate-200">
                          {lead.tankVolumeKL}
                        </td>
                        <td className="px-4 py-3 max-w-[200px] truncate text-slate-700 dark:text-slate-300">
                          {lead.report.primaryDiagnosis}
                        </td>
                        <td className="px-4 py-3">
                          <select
                            aria-label={`Status for ${lead.name}`}
                            value={lead.status}
                            onChange={(e) => updateLeadStatus(lead.id, e.target.value as LeadStatus)}
                            className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1 text-xs font-medium text-slate-800 dark:text-slate-100"
                          >
                            <option value="new">New</option>
                            <option value="contacted">Contacted</option>
                            <option value="quotation">Quotation</option>
                            <option value="won">Won</option>
                            <option value="lost">Lost</option>
                          </select>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => deleteLead(lead.id)}
                            aria-label={`Delete lead ${lead.name}`}
                            className="rounded p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            {selectedLead && (
              <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-mono-tabular text-slate-500">{selectedLead.id}</p>
                    <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                      {selectedLead.name} — {selectedLead.company}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      {selectedLead.phone} · {selectedLead.email} · {selectedLead.city}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedLead(null)}
                    className="text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                  >
                    Close
                  </button>
                </div>

                <div className="border-t border-slate-100 dark:border-slate-800 pt-3 text-xs space-y-2">
                  <p>
                    <strong>Plant:</strong> {selectedLead.plantType.replace('_', ' ')} ({selectedLead.tankVolumeKL} KL)
                  </p>
                  {selectedLead.descriptionText && (
                    <p>
                      <strong>Description:</strong> {selectedLead.descriptionText}
                    </p>
                  )}
                  <p>
                    <strong>Diagnosis:</strong> {selectedLead.report.primaryDiagnosis}
                  </p>
                  <p>
                    <strong>Products Suggested:</strong>{' '}
                    {selectedLead.report.recommendedProducts
                      .map((p) => `${p.productName} [${p.calculatedDoseRange}]`)
                      .join(', ') || 'Routed to technical team'}
                  </p>
                </div>

                {selectedLead.photoThumbnails.length > 0 && (
                  <div className="grid grid-cols-3 gap-2 pt-2">
                    {selectedLead.photoThumbnails.map((src, idx) => (
                      <img key={idx} src={src} alt={`Lead upload ${idx + 1}`} className="h-20 w-full rounded-lg object-cover border border-slate-200 dark:border-slate-700" />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: KNOWLEDGE BASE CMS */}
      {activeTab === 'kb' && kb && (
        <div className="mt-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-slate-900 p-1">
              {(['problems', 'products', 'comics', 'history'] as const).map((sub) => (
                <button
                  key={sub}
                  type="button"
                  onClick={() => setKbSubTab(sub)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold capitalize whitespace-nowrap shrink-0 cursor-pointer ${
                    kbSubTab === sub
                      ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {sub === 'history' ? `Version History (${versionHistory.length})` : sub}
                </button>
              ))}
            </div>

            {kbSubTab === 'problems' && (
              <button
                type="button"
                onClick={() =>
                  setEditingProblem({
                    id: `prob-${Date.now().toString(36)}`,
                    slug: `custom-${Date.now().toString(36)}`,
                    name: { en: '', hi: '' },
                    description: { en: '', hi: '' },
                    likelyCauses: { en: [''], hi: [''] },
                    whyItHappens: { en: '', hi: '' },
                    checksToday: { en: [''], hi: [''] },
                    keywords: [],
                    mappedProducts: [
                      {
                        productId: kb.products[0]?.id || 'prod-bioclean-stp',
                        priority: 1,
                        rationale: { en: 'Primary biological culture.', hi: 'प्राथमिक जैविक कल्चर।' }
                      }
                    ],
                    published: true,
                    updatedAt: new Date().toISOString()
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-lg bg-sky-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-sky-800 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add Problem</span>
              </button>
            )}

            {kbSubTab === 'products' && (
              <button
                type="button"
                onClick={() =>
                  setEditingProduct({
                    id: `prod-${Date.now().toString(36)}`,
                    name: '',
                    category: 'Specialty Microbial Blend',
                    composition: { en: '', hi: '' },
                    whatItDoes: { en: '', hi: '' },
                    applicationAreas: ['domestic_stp', 'commercial_stp'],
                    usageSteps: { en: ['Pre-dissolve in chlorine-free water.'], hi: ['क्लोरीन-मुक्त पानी में घोलें।'] },
                    precautions: { en: 'Do not mix with chlorine.', hi: 'क्लोरीन के साथ न मिलाएं।' },
                    datasheetUrl: '#',
                    dosingRule: {
                      minPerKL: 10,
                      maxPerKL: 20,
                      unit: 'g',
                      scheduleEn: 'Daily for 3 days',
                      scheduleHi: '3 दिन रोजाना',
                      notesEn: '10–20 g per KL',
                      notesHi: '10–20 ग्राम प्रति KL'
                    },
                    published: true,
                    updatedAt: new Date().toISOString()
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-lg bg-sky-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-sky-800 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add Product</span>
              </button>
            )}
          </div>

          {kbMessage && (
            <p className="rounded-lg border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/40 px-4 py-2.5 text-xs text-emerald-800 dark:text-emerald-200">
              {kbMessage}
            </p>
          )}

          {/* Problems CMS */}
          {kbSubTab === 'problems' && (
            <div className="space-y-4">
              {editingProblem && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    saveProblem(editingProblem);
                  }}
                  className="rounded-xl border border-sky-300 dark:border-sky-800 bg-white dark:bg-slate-900 p-5 space-y-4"
                >
                  <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                    Edit / Create Problem
                  </h3>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">Title (English)</label>
                      <input
                        type="text"
                        required
                        value={editingProblem.name.en}
                        onChange={(e) =>
                          setEditingProblem({ ...editingProblem, name: { ...editingProblem.name, en: e.target.value } })
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">Title (Hindi)</label>
                      <input
                        type="text"
                        required
                        value={editingProblem.name.hi}
                        onChange={(e) =>
                          setEditingProblem({ ...editingProblem, name: { ...editingProblem.name, hi: e.target.value } })
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">Why It Happens (English)</label>
                      <textarea
                        rows={2}
                        value={editingProblem.whyItHappens.en}
                        onChange={(e) =>
                          setEditingProblem({
                            ...editingProblem,
                            whyItHappens: { ...editingProblem.whyItHappens, en: e.target.value }
                          })
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">Why It Happens (Hindi)</label>
                      <textarea
                        rows={2}
                        value={editingProblem.whyItHappens.hi}
                        onChange={(e) =>
                          setEditingProblem({
                            ...editingProblem,
                            whyItHappens: { ...editingProblem.whyItHappens, hi: e.target.value }
                          })
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">Primary Superweld Product</label>
                      <select
                        value={editingProblem.mappedProducts[0]?.productId || ''}
                        onChange={(e) => {
                          const rest = editingProblem.mappedProducts.slice(1);
                          setEditingProblem({
                            ...editingProblem,
                            mappedProducts: [
                              {
                                productId: e.target.value,
                                priority: 1,
                                rationale: editingProblem.mappedProducts[0]?.rationale || {
                                  en: 'Recommended primary product.',
                                  hi: 'मुख्य अनुशंसित उत्पाद।'
                                }
                              },
                              ...rest
                            ]
                          });
                        }}
                        className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
                      >
                        {kb.products.map((pr) => (
                          <option key={pr.id} value={pr.id}>
                            {pr.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="flex items-end">
                      <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={editingProblem.published}
                          onChange={(e) => setEditingProblem({ ...editingProblem, published: e.target.checked })}
                        />
                        <span>Published to Public Tool</span>
                      </label>
                    </div>
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingProblem(null)}
                      className="rounded-lg border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="rounded-lg bg-sky-700 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-800 cursor-pointer"
                    >
                      Save & Publish
                    </button>
                  </div>
                </form>
              )}

              <div className="divide-y divide-slate-200 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                {kb.problems.map((p) => (
                  <div key={p.id} className="flex flex-wrap items-center justify-between gap-4 p-4">
                    <div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {p.published ? 'Published' : 'Draft'} · {p.mappedProducts.map((m) => m.productId).join(', ')}
                      </div>
                      <h4 className="font-semibold text-sm text-slate-900 dark:text-white">
                        {p.name.en} / {p.name.hi}
                      </h4>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => saveProblem({ ...p, published: !p.published })}
                        className="rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium cursor-pointer"
                      >
                        {p.published ? 'Unpublish' : 'Publish'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingProblem(p)}
                        className="rounded-lg bg-slate-900 dark:bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                      >
                        Edit
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Products CMS */}
          {kbSubTab === 'products' && (
            <div className="space-y-4">
              {editingProduct && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    saveProduct(editingProduct);
                  }}
                  className="rounded-xl border border-sky-300 dark:border-sky-800 bg-white dark:bg-slate-900 p-5 space-y-4"
                >
                  <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                    Edit / Create Superweld Product
                  </h3>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">Product Name</label>
                      <input
                        type="text"
                        required
                        value={editingProduct.name}
                        onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">Category</label>
                      <input
                        type="text"
                        required
                        value={editingProduct.category}
                        onChange={(e) => setEditingProduct({ ...editingProduct, category: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">What It Does (English)</label>
                      <textarea
                        rows={2}
                        value={editingProduct.whatItDoes.en}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            whatItDoes: { ...editingProduct.whatItDoes, en: e.target.value }
                          })
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">What It Does (Hindi)</label>
                      <textarea
                        rows={2}
                        value={editingProduct.whatItDoes.hi}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            whatItDoes: { ...editingProduct.whatItDoes, hi: e.target.value }
                          })
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">Min / KL</label>
                        <input
                          type="number"
                          value={editingProduct.dosingRule.minPerKL}
                          onChange={(e) =>
                            setEditingProduct({
                              ...editingProduct,
                              dosingRule: { ...editingProduct.dosingRule, minPerKL: Number(e.target.value) || 0 }
                            })
                          }
                          className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 text-xs font-mono-tabular text-slate-900 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">Max / KL</label>
                        <input
                          type="number"
                          value={editingProduct.dosingRule.maxPerKL}
                          onChange={(e) =>
                            setEditingProduct({
                              ...editingProduct,
                              dosingRule: { ...editingProduct.dosingRule, maxPerKL: Number(e.target.value) || 0 }
                            })
                          }
                          className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-2 text-xs font-mono-tabular text-slate-900 dark:text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">Unit</label>
                        <select
                          value={editingProduct.dosingRule.unit}
                          onChange={(e) =>
                            setEditingProduct({
                              ...editingProduct,
                              dosingRule: { ...editingProduct.dosingRule, unit: e.target.value as 'g' | 'mL' }
                            })
                          }
                          className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-2 text-xs text-slate-900 dark:text-white"
                        >
                          <option value="g">g</option>
                          <option value="mL">mL</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">Product Image URL (Optional)</label>
                      <input
                        type="text"
                        value={editingProduct.imageUrl || ''}
                        onChange={(e) => setEditingProduct({ ...editingProduct, imageUrl: e.target.value })}
                        placeholder="/src/assets/images/prod_aerobic_consortium_1795852859916.jpg"
                        className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
                      />
                    </div>
                    <div className="flex items-end">
                      <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={editingProduct.published}
                          onChange={(e) => setEditingProduct({ ...editingProduct, published: e.target.checked })}
                        />
                        <span>Published to Public Tool</span>
                      </label>
                    </div>
                  </div>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingProduct(null)}
                      className="rounded-lg border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="rounded-lg bg-sky-700 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-800 cursor-pointer"
                    >
                      Save Product
                    </button>
                  </div>
                </form>
              )}

              <div className="divide-y divide-slate-200 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                {kb.products.map((pr) => (
                  <div key={pr.id} className="flex flex-wrap items-center justify-between gap-4 p-4">
                    <div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {pr.published ? 'Published' : 'Draft'} ·{' '}
                        <span className="font-mono-tabular">
                          {pr.dosingRule.minPerKL}–{pr.dosingRule.maxPerKL} {pr.dosingRule.unit}/KL
                        </span>
                      </div>
                      <h4 className="font-semibold text-sm text-slate-900 dark:text-white">{pr.name}</h4>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => saveProduct({ ...pr, published: !pr.published })}
                        className="rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium cursor-pointer"
                      >
                        {pr.published ? 'Unpublish' : 'Publish'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingProduct(pr)}
                        className="rounded-lg bg-slate-900 dark:bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                      >
                        Edit
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Comics CMS */}
          {kbSubTab === 'comics' && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() =>
                    setEditingComic({
                      id: `comic-${Date.now().toString(36)}`,
                      episodeNumber: kb.comics.length + 1,
                      title: { en: '', hi: '' },
                      topicTag: { en: '', hi: '' },
                      imageUrl: kb.comics[0]?.imageUrl || '/src/assets/images/comic_rotten_egg_smell_1795850511676.jpg',
                      summary: { en: '', hi: '' },
                      panels: [
                        { speaker: { en: 'Operator', hi: 'ऑपरेटर' }, caption: { en: '', hi: '' }, tip: { en: '', hi: '' } },
                        { speaker: { en: 'Jalguru Advisor', hi: 'जलगुरु सलाहकार' }, caption: { en: '', hi: '' }, tip: { en: '', hi: '' } },
                        { speaker: { en: 'Safety Rule', hi: 'सुरक्षा नियम' }, caption: { en: '', hi: '' }, tip: { en: '', hi: '' } },
                        { speaker: { en: 'Superweld Cure', hi: 'सुपरवेल्ड समाधान' }, caption: { en: '', hi: '' }, tip: { en: '', hi: '' } }
                      ],
                      relatedProblemId: kb.problems[0]?.id || 'prob-rotten-egg-smell',
                      published: true,
                      updatedAt: new Date().toISOString()
                    })
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg bg-sky-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-sky-800 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Add Comic Episode</span>
                </button>
              </div>

              {editingComic && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    saveComic(editingComic);
                  }}
                  className="rounded-xl border border-sky-300 dark:border-sky-800 bg-white dark:bg-slate-900 p-5 space-y-4"
                >
                  <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                    Edit Comic Episode {editingComic.episodeNumber}
                  </h3>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">Title (English)</label>
                      <input
                        type="text"
                        required
                        value={editingComic.title.en}
                        onChange={(e) =>
                          setEditingComic({ ...editingComic, title: { ...editingComic.title, en: e.target.value } })
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">Title (Hindi)</label>
                      <input
                        type="text"
                        required
                        value={editingComic.title.hi}
                        onChange={(e) =>
                          setEditingComic({ ...editingComic, title: { ...editingComic.title, hi: e.target.value } })
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">Topic Tag (English)</label>
                      <input
                        type="text"
                        value={editingComic.topicTag.en}
                        onChange={(e) =>
                          setEditingComic({ ...editingComic, topicTag: { ...editingComic.topicTag, en: e.target.value } })
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">Topic Tag (Hindi)</label>
                      <input
                        type="text"
                        value={editingComic.topicTag.hi}
                        onChange={(e) =>
                          setEditingComic({ ...editingComic, topicTag: { ...editingComic.topicTag, hi: e.target.value } })
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">Summary (English)</label>
                      <textarea
                        rows={2}
                        value={editingComic.summary.en}
                        onChange={(e) =>
                          setEditingComic({ ...editingComic, summary: { ...editingComic.summary, en: e.target.value } })
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">Summary (Hindi)</label>
                      <textarea
                        rows={2}
                        value={editingComic.summary.hi}
                        onChange={(e) =>
                          setEditingComic({ ...editingComic, summary: { ...editingComic.summary, hi: e.target.value } })
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">Related Plant Problem</label>
                      <select
                        value={editingComic.relatedProblemId}
                        onChange={(e) => setEditingComic({ ...editingComic, relatedProblemId: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
                      >
                        {kb.problems.map((pr) => (
                          <option key={pr.id} value={pr.id}>
                            {pr.name.en}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">Artwork Image Path</label>
                      <input
                        type="text"
                        value={editingComic.imageUrl}
                        onChange={(e) => setEditingComic({ ...editingComic, imageUrl: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs font-mono-tabular text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>

                  {/* Panel Editors */}
                  <div className="space-y-3 border-t border-slate-200 dark:border-slate-800 pt-4">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Comic Panels ({editingComic.panels.length})
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          setEditingComic({
                            ...editingComic,
                            panels: [
                              ...editingComic.panels,
                              { speaker: { en: 'Advisor', hi: 'सलाहकार' }, caption: { en: '', hi: '' }, tip: { en: '', hi: '' } }
                            ]
                          })
                        }
                        className="rounded-lg border border-slate-300 dark:border-slate-700 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                      >
                        + Add Panel
                      </button>
                    </div>

                    {editingComic.panels.map((panel, pIdx) => (
                      <div key={pIdx} className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-sky-700 dark:text-sky-400">Panel 0{pIdx + 1}</span>
                          {editingComic.panels.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                setEditingComic({
                                  ...editingComic,
                                  panels: editingComic.panels.filter((_, idx) => idx !== pIdx)
                                })
                              }
                              className="text-xs text-red-600 dark:text-red-400 hover:underline cursor-pointer"
                            >
                              Remove
                            </button>
                          )}
                        </div>
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          <input
                            type="text"
                            placeholder="Speaker (EN)"
                            value={panel.speaker.en}
                            onChange={(e) => {
                              const next = [...editingComic.panels];
                              next[pIdx] = { ...panel, speaker: { ...panel.speaker, en: e.target.value } };
                              setEditingComic({ ...editingComic, panels: next });
                            }}
                            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs text-slate-900 dark:text-white"
                          />
                          <input
                            type="text"
                            placeholder="Speaker (HI)"
                            value={panel.speaker.hi}
                            onChange={(e) => {
                              const next = [...editingComic.panels];
                              next[pIdx] = { ...panel, speaker: { ...panel.speaker, hi: e.target.value } };
                              setEditingComic({ ...editingComic, panels: next });
                            }}
                            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs text-slate-900 dark:text-white"
                          />
                          <textarea
                            rows={2}
                            placeholder="Dialogue (EN)"
                            value={panel.caption.en}
                            onChange={(e) => {
                              const next = [...editingComic.panels];
                              next[pIdx] = { ...panel, caption: { ...panel.caption, en: e.target.value } };
                              setEditingComic({ ...editingComic, panels: next });
                            }}
                            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs text-slate-900 dark:text-white"
                          />
                          <textarea
                            rows={2}
                            placeholder="Dialogue (HI)"
                            value={panel.caption.hi}
                            onChange={(e) => {
                              const next = [...editingComic.panels];
                              next[pIdx] = { ...panel, caption: { ...panel.caption, hi: e.target.value } };
                              setEditingComic({ ...editingComic, panels: next });
                            }}
                            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs text-slate-900 dark:text-white"
                          />
                          <input
                            type="text"
                            placeholder="Field Tip (EN)"
                            value={panel.tip.en}
                            onChange={(e) => {
                              const next = [...editingComic.panels];
                              next[pIdx] = { ...panel, tip: { ...panel.tip, en: e.target.value } };
                              setEditingComic({ ...editingComic, panels: next });
                            }}
                            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs text-slate-900 dark:text-white"
                          />
                          <input
                            type="text"
                            placeholder="Field Tip (HI)"
                            value={panel.tip.hi}
                            onChange={(e) => {
                              const next = [...editingComic.panels];
                              next[pIdx] = { ...panel, tip: { ...panel.tip, hi: e.target.value } };
                              setEditingComic({ ...editingComic, panels: next });
                            }}
                            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs text-slate-900 dark:text-white"
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingComic(null)}
                      className="rounded-lg border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button type="submit" className="rounded-lg bg-sky-700 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-800 cursor-pointer">
                      Save Comic
                    </button>
                  </div>
                </form>
              )}
              <div className="divide-y divide-slate-200 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                {kb.comics.map((c) => (
                  <div key={c.id} className="flex flex-wrap items-center justify-between gap-4 p-4">
                    <div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        Episode {c.episodeNumber} · {c.panels.length} Panels · {c.published ? 'Published' : 'Draft'}
                      </div>
                      <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                        {c.title.en} / {c.title.hi}
                      </h4>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => saveComic({ ...c, published: !c.published })}
                        className="rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
                      >
                        {c.published ? 'Unpublish' : 'Publish'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingComic(c)}
                        className="rounded-lg bg-slate-900 dark:bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white cursor-pointer"
                      >
                        Edit
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Version History */}
          {kbSubTab === 'history' && (
            <div className="divide-y divide-slate-200 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
              {versionHistory.map((v) => (
                <div key={v.id} className="flex flex-wrap items-center justify-between gap-3 p-4 text-xs">
                  <div>
                    <span className="font-semibold text-slate-900 dark:text-white">{v.entityTitle}</span>
                    <span className="ml-2 text-slate-500 dark:text-slate-400">— {v.summary}</span>
                  </div>
                  <span className="font-mono-tabular text-slate-500">{new Date(v.timestamp).toLocaleString()}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: ANALYTICS */}
      {activeTab === 'analytics' && analytics && (
        <div className="mt-6 space-y-6">
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">Total Visits</p>
              <p className="mt-1 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                {analytics.totalVisits}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">Completed Diagnoses</p>
              <p className="mt-1 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                {analytics.completedDiagnoses}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">Captured Leads</p>
              <p className="mt-1 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                {analytics.totalLeads}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">Lead Conversion</p>
              <p className="mt-1 font-display text-2xl font-bold tabular-nums text-sky-700 dark:text-sky-400">
                {analytics.conversionRatePct}%
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">Metered AI Calls</p>
              <p className="mt-1 font-display text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                {aiCallsCount}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">Most Diagnosed Problems</h3>
              <div className="mt-3 divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {analytics.topProblems.map((item) => (
                  <div key={item.id} className="flex items-center justify-between py-2.5">
                    <span className="text-slate-700 dark:text-slate-200">{item.name}</span>
                    <span className="font-mono-tabular font-semibold text-slate-900 dark:text-white">{item.count}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">Top Recommended Products</h3>
              <div className="mt-3 divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {analytics.topProducts.map((item) => (
                  <div key={item.id} className="flex items-center justify-between py-2.5">
                    <span className="text-slate-700 dark:text-slate-200">{item.name}</span>
                    <span className="font-mono-tabular font-semibold text-slate-900 dark:text-white">{item.count}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
