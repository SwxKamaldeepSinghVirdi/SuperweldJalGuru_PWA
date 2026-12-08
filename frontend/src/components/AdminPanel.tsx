import React, { useEffect, useState } from 'react';
import { Download, Loader2, Lock, LogOut, Mail, MessageCircle, PhoneCall, Plus, Trash2 } from 'lucide-react';
import { TroubleshootingChartCms } from './TroubleshootingChartCms';
import type {
  AnalyticsSummary,
  ComicStrip,
  DiagnosisSessionRecord,
  KbVersionEntry,
  KnowledgeBasePayload,
  LeadRecord,
  LeadStatus,
  LeadSummary,
  PaginatedLeadsResponse,
  PlantType,
  ProblemItem,
  ProductItem,
  QueryProblemCategory,
  QuestionBankItem,
  TroubleshootingChartRow
} from '../types/jalguru';

interface AdminPanelProps {
  onKbUpdated: () => void;
}

type AdminTab = 'leads' | 'sessions' | 'kb' | 'chart' | 'analytics';

export const AdminPanel: React.FC<AdminPanelProps> = ({ onKbUpdated }) => {
  const [token, setToken] = useState<string | null>(null);
  const [authStatus, setAuthStatus] = useState<{ configured: boolean; usingEnvPasscode: boolean } | null>(null);
  const [passcodeInput, setPasscodeInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('leads');
  const [leads, setLeads] = useState<LeadSummary[]>([]);
  const [leadsLoading, setLeadsLoading] = useState(false);
  const [leadsPage, setLeadsPage] = useState(1);
  const leadsPageSize = 25;
  const [leadsTotal, setLeadsTotal] = useState(0);
  const [leadsTotalPages, setLeadsTotalPages] = useState(1);
  const [loadedTabs, setLoadedTabs] = useState<Record<string, boolean>>({});
  const [sessions, setSessions] = useState<DiagnosisSessionRecord[]>([]);
  const [sessionContactFilter, setSessionContactFilter] = useState<'all' | 'with_contact' | 'without_contact'>('all');
  const [notifyEmail, setNotifyEmail] = useState('');
  const [notifyEmailSaving, setNotifyEmailSaving] = useState(false);
  const [notifyEmailMessage, setNotifyEmailMessage] = useState<string | null>(null);
  const [kb, setKb] = useState<KnowledgeBasePayload | null>(null);
  const [versionHistory, setVersionHistory] = useState<KbVersionEntry[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsSummary | null>(null);
  const [aiCallsCount, setAiCallsCount] = useState<number>(0);
  const [chartItems, setChartItems] = useState<TroubleshootingChartRow[]>([]);

  // Lead CRM filters
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | LeadStatus>('all');
  const [productFilter, setProductFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<'all' | '24h' | '7d'>('all');
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);
  const [selectedLead, setSelectedLead] = useState<LeadRecord | null>(null);
  const [leadDetailLoading, setLeadDetailLoading] = useState(false);
  const [transcribingAudioId, setTranscribingAudioId] = useState<string | null>(null);
  const [tagUpdating, setTagUpdating] = useState(false);

  // KB editor states
  const [kbSubTab, setKbSubTab] = useState<'problems' | 'products' | 'questions' | 'comics' | 'history'>('problems');
  const [editingProblem, setEditingProblem] = useState<ProblemItem | null>(null);
  const [editingProduct, setEditingProduct] = useState<ProductItem | null>(null);
  const [editingQuestion, setEditingQuestion] = useState<QuestionBankItem | null>(null);
  const [editingComic, setEditingComic] = useState<ComicStrip | null>(null);
  const [kbMessage, setKbMessage] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/admin/status')
      .then((r) => r.json())
      .then((d) => setAuthStatus(d))
      .catch(() => setAuthStatus({ configured: false, usingEnvPasscode: false }));
  }, []);

  async function fetchLeadsPage(
    authToken: string,
    opts?: { page?: number; search?: string; status?: string; product?: string; dateRange?: string }
  ) {
    const page = opts?.page ?? leadsPage;
    const search = opts?.search ?? debouncedSearch;
    const status = opts?.status ?? statusFilter;
    const product = opts?.product ?? productFilter;
    const dateRange = opts?.dateRange ?? dateFilter;

    const params = new URLSearchParams({
      page: String(page),
      pageSize: String(leadsPageSize)
    });
    if (search.trim()) params.set('search', search.trim());
    if (status && status !== 'all') params.set('status', status);
    if (product && product !== 'all') params.set('product', product);
    if (dateRange && dateRange !== 'all') params.set('dateRange', dateRange);

    setLeadsLoading(true);
    try {
      const res = await fetch(`/api/admin/leads?${params.toString()}`, {
        headers: { Authorization: `Bearer ${authToken}` }
      });
      if (!res.ok) return;
      const d = (await res.json()) as PaginatedLeadsResponse;
      setLeads(d.leads || []);
      setLeadsTotal(d.total ?? 0);
      setLeadsPage(d.page ?? page);
      setLeadsTotalPages(d.totalPages ?? 1);
    } finally {
      setLeadsLoading(false);
    }
  }

  async function openLeadDetail(leadId: string, authToken?: string) {
    const t = authToken || token;
    if (!t) return;
    setSelectedLeadId(leadId);
    setLeadDetailLoading(true);
    try {
      const res = await fetch(`/api/admin/leads/${leadId}`, {
        headers: { Authorization: `Bearer ${t}` }
      });
      if (!res.ok) return;
      const d = await res.json();
      if (d.lead) {
        setSelectedLead(d.lead as LeadRecord);
      }
    } finally {
      setLeadDetailLoading(false);
    }
  }

  function syncLeadSummaryFromDetail(fullLead: LeadRecord) {
    setLeads((prev) =>
      prev.map((item) =>
        item.id === fullLead.id
          ? {
              ...item,
              status: fullLead.status,
              problemCategory: fullLead.problemCategory,
              originalText: fullLead.originalText ?? item.originalText,
              translatedText: fullLead.translatedText ?? item.translatedText,
              detectedLanguage: fullLead.detectedLanguage ?? item.detectedLanguage,
              expertRequested: fullLead.expertRequested ?? item.expertRequested,
              primaryDiagnosis: fullLead.report?.primaryDiagnosis ?? item.primaryDiagnosis,
              mediaCount: (fullLead.mediaFiles || []).length || (fullLead.photoThumbnails || []).length || item.mediaCount
            }
          : item
      )
    );
    if (selectedLead?.id === fullLead.id) {
      setSelectedLead(fullLead);
    }
  }

  async function loadTabData(tab: AdminTab, authToken: string) {
    if (loadedTabs[tab]) return;
    const headers = { Authorization: `Bearer ${authToken}` };
    if (tab === 'sessions') {
      const res = await fetch('/api/admin/sessions', { headers });
      if (res.ok) {
        const d = await res.json();
        setSessions(d.sessions || []);
        setLoadedTabs((prev) => ({ ...prev, sessions: true }));
      }
    } else if (tab === 'kb') {
      const res = await fetch('/api/admin/kb', { headers });
      if (res.ok) {
        const d = await res.json();
        setKb(d.kb || null);
        setVersionHistory(d.versionHistory || []);
        setLoadedTabs((prev) => ({ ...prev, kb: true }));
      }
    } else if (tab === 'chart') {
      const res = await fetch('/api/admin/troubleshooting-chart', { headers });
      if (res.ok) {
        const d = await res.json();
        setChartItems(d.items || []);
        setLoadedTabs((prev) => ({ ...prev, chart: true }));
      }
    } else if (tab === 'analytics') {
      const res = await fetch('/api/admin/analytics', { headers });
      if (res.ok) {
        const d = await res.json();
        setAnalytics(d.analytics || null);
        setAiCallsCount(d.aiCallsCount || 0);
        setLoadedTabs((prev) => ({ ...prev, analytics: true }));
      }
    }
  }

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    if (!token) return;
    void fetchLeadsPage(token, { page: leadsPage });
  }, [token, leadsPage, debouncedSearch, statusFilter, productFilter, dateFilter]);

  useEffect(() => {
    if (!token || activeTab === 'leads') return;
    void loadTabData(activeTab, token);
  }, [token, activeTab]);

  async function loadAdminData(authToken: string) {
    const headers = { Authorization: `Bearer ${authToken}` };
    const targetLeadId = new URLSearchParams(window.location.search).get('leadId');

    const tasks: Promise<void>[] = [
      fetchLeadsPage(authToken, { page: 1 }),
      fetch('/api/admin/settings', { headers }).then(async (res) => {
        if (res.ok) {
          const d = await res.json();
          setNotifyEmail(d.notifyTeamEmail || '');
        }
      })
    ];

    if (targetLeadId) {
      setActiveTab('leads');
      tasks.push(openLeadDetail(targetLeadId, authToken));
    }

    await Promise.all(tasks);
  }

  async function saveNotifyEmail(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    setNotifyEmailSaving(true);
    setNotifyEmailMessage(null);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ notifyTeamEmail: notifyEmail })
      });
      const data = await res.json();
      if (!res.ok) {
        setNotifyEmailMessage(data.detail || 'Could not update recipient email.');
      } else {
        setNotifyEmail(data.notifyTeamEmail);
        setNotifyEmailMessage('Notification recipient email saved.');
      }
    } catch {
      setNotifyEmailMessage('Network error while saving settings.');
    } finally {
      setNotifyEmailSaving(false);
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
        setAuthError(data.detail || data.error || 'Authentication failed.');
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
      if (data.lead) syncLeadSummaryFromDetail(data.lead as LeadRecord);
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
      setLeadsTotal((prev) => Math.max(0, prev - 1));
      if (selectedLeadId === id || selectedLead?.id === id) {
        setSelectedLeadId(null);
        setSelectedLead(null);
      }
    }
  }

  async function downloadLeadPdf(id: string) {
    if (!token) return;
    const res = await fetch(`/api/admin/leads/${id}/pdf`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (!res.ok) return;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `JAL-GURU-Report-${id}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  async function updateLeadTag(id: string, problemCategory: QueryProblemCategory | '') {
    if (!token || tagUpdating) return;
    setTagUpdating(true);
    try {
      const res = await fetch(`/api/admin/leads/${id}/tag`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ problemCategory: problemCategory || null })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.lead) syncLeadSummaryFromDetail(data.lead as LeadRecord);
      }
    } finally {
      setTagUpdating(false);
    }
  }

  function cleanTranslatedText(text?: string | null): string {
    if (!text) return '';
    return text
      .split(/\r?\n/)
      .filter((line) => !/^\s*\[(Audio|Video)\]:/i.test(line))
      .join('\n')
      .trim();
  }

  function isDistinctText(a?: string | null, b?: string | null): boolean {
    const left = (a || '').trim().toLowerCase();
    const right = (b || '').trim().toLowerCase();
    return Boolean(right && left !== right);
  }

  async function transcribeAudio(leadId: string, publicId: string) {
    if (!token || transcribingAudioId) return;
    setTranscribingAudioId(publicId);
    try {
      const res = await fetch(`/api/admin/leads/${leadId}/transcribe-audio`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ publicId })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.lead) {
          syncLeadSummaryFromDetail(data.lead as LeadRecord);
        }
      }
    } finally {
      setTranscribingAudioId(null);
    }
  }

  function buildLeadWhatsAppHref(
    lead: Pick<LeadSummary, 'id' | 'name' | 'phone' | 'problemCategory'>,
    includeMatchedContent = false
  ): string {
    const digits = (lead.phone || '').replace(/\D/g, '');
    if (!digits) return '#';
    const targetDigits = digits.length === 10 ? `91${digits}` : digits;
    let text = `Hello ${lead.name || 'Sir/Madam'}, this is the Superweld engineering team regarding your wastewater query (${lead.id}).`;
    if (includeMatchedContent) {
      const cat = lead.problemCategory || 'other';
      const row = chartItems.find((item) => item.id === cat);
      if (row) {
        const cs = row.caseStudies?.[0];
        text += `\n\n*${row.title}*\n${row.explanation}`;
        if (cs) {
          text += `\n\nCase Study (${cs.plantType}): ${cs.problem} -> ${cs.result}`;
        }
        if (row.videoUrl) {
          text += `\nVideo: ${row.videoUrl}`;
        }
      }
    }
    return `https://wa.me/${targetDigits}?text=${encodeURIComponent(text)}`;
  }

  function exportLeadsCsv() {
    const header = [
      'Lead ID',
      'Created At',
      'Priority Expert Requested',
      'Status',
      'Name',
      'Company',
      'Phone',
      'Email',
      'City',
      'IP Address',
      'IP City',
      'IP Country',
      'Plant Type',
      'Problem Category',
      'Plant Size',
      'Location',
      'Industry',
      'Volume KL',
      'Original Text',
      'Translated Text',
      'Detected Language',
      'Media Count',
      'Diagnosis'
    ];
    const rows = leads.map((l) => [
      l.id,
      l.createdAt,
      l.expertRequested ? 'YES' : 'NO',
      l.status,
      l.name,
      l.company,
      l.phone,
      l.email,
      l.city,
      l.ipAddress || '',
      l.ipCity || '',
      l.ipCountry || '',
      l.plantType,
      l.problemCategory || '',
      '',
      l.location || '',
      '',
      String(l.tankVolumeKL ?? 0),
      l.originalText || l.descriptionText || '',
      l.translatedText || '',
      l.detectedLanguage || '',
      String(l.mediaCount ?? 0),
      l.primaryDiagnosis || ''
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

  async function saveQuestion(item: QuestionBankItem) {
    if (!token) return;
    setKbMessage(null);
    const res = await fetch('/api/admin/kb/question', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(item)
    });
    const data = await res.json();
    if (res.ok) {
      setEditingQuestion(null);
      setKbMessage(`Saved question "${item.question.en}" to Question Bank.`);
      await loadAdminData(token);
      onKbUpdated();
    } else {
      setKbMessage(data.detail || data.error || 'Could not save question.');
    }
  }

  async function deleteQuestion(questionId: string) {
    if (!token || !confirm('Delete this Question Bank entry?')) return;
    setKbMessage(null);
    const res = await fetch(`/api/admin/kb/question/${encodeURIComponent(questionId)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` }
    });
    if (res.ok) {
      setKbMessage('Deleted Question Bank entry.');
      await loadAdminData(token);
      onKbUpdated();
    } else {
      setKbMessage('Could not delete question.');
    }
  }

  if (!token) {
    return (
      <section className="mx-auto max-w-md px-4 py-16 sm:py-24">
        <div className="rounded-3xl border border-sky-100 bg-white p-6 shadow-sm sm:p-8 dark:border-sky-900/60 dark:bg-slate-900">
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
              className="brand-button w-full px-4 py-2.5 text-sm font-semibold disabled:opacity-60"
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
            {(['leads', 'sessions', 'kb', 'chart', 'analytics'] as const).map((tab) => (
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
                {tab === 'leads'
                  ? `Leads (${leadsTotal})`
                  : tab === 'sessions'
                  ? `Sessions (${sessions.length})`
                  : tab === 'kb'
                  ? 'Knowledge Base'
                  : tab === 'chart'
                  ? 'Troubleshooting Chart'
                  : 'Analytics'}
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
          {/* Editable Zoho Mail Recipient Setting */}
          <form
            onSubmit={saveNotifyEmail}
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 px-4 py-3"
          >
            <div className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
              <Mail className="h-4 w-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />
              <span className="font-semibold">Zoho Alert Recipient Email:</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="email"
                required
                value={notifyEmail}
                onChange={(e) => setNotifyEmail(e.target.value)}
                placeholder="name@example.com"
                aria-label="Zoho Alert Recipient Email"
                className="w-64 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-1.5 text-xs text-slate-900 dark:text-white"
              />
              <button
                type="submit"
                disabled={notifyEmailSaving}
                className="rounded-lg bg-sky-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-800 disabled:opacity-50 cursor-pointer"
              >
                {notifyEmailSaving ? 'Saving...' : 'Save Email'}
              </button>
              {notifyEmailMessage && (
                <span className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  {notifyEmailMessage}
                </span>
              )}
            </div>
          </form>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => {
                  setLeadsPage(1);
                  setSearchQuery(e.target.value);
                }}
                placeholder="Search phone, name, text, city..."
                aria-label="Search leads"
                className="w-64 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
              <select
                value={statusFilter}
                onChange={(e) => {
                  setLeadsPage(1);
                  setStatusFilter(e.target.value as 'all' | LeadStatus);
                }}
                aria-label="Filter leads by status"
                className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
              >
                <option value="all">All Statuses</option>
                <option value="new">New</option>
                <option value="replied">Replied</option>
                <option value="follow_up">Follow-up</option>
                <option value="closed">Closed</option>
              </select>
              <select
                value={productFilter}
                onChange={(e) => {
                  setLeadsPage(1);
                  setProductFilter(e.target.value);
                }}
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
                onChange={(e) => {
                  setLeadsPage(1);
                  setDateFilter(e.target.value as 'all' | '24h' | '7d');
                }}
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
            <div className={`${selectedLeadId ? 'lg:col-span-7' : 'lg:col-span-12'} overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900`}>
              {leadsLoading ? (
                <div className="p-8 space-y-3" role="status" aria-live="polite">
                  <div className="flex items-center justify-center gap-2 text-xs font-semibold text-sky-700 dark:text-sky-300">
                    <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                    <span>Loading leads...</span>
                  </div>
                  <div className="space-y-2 animate-pulse">
                    {[1, 2, 3, 4].map((row) => (
                      <div key={row} className="h-10 rounded-lg bg-slate-100 dark:bg-slate-800/70" />
                    ))}
                  </div>
                </div>
              ) : leads.length === 0 ? (
                <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
                  No leads match your current filter.
                </div>
              ) : (
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                      <th className="px-4 py-3 font-semibold">Contact & Time</th>
                      <th className="px-4 py-3 font-semibold">IP & Location</th>
                      <th className="px-4 py-3 font-semibold">Media & Language</th>
                      <th className="px-4 py-3 font-semibold">Query / Translation</th>
                      <th className="px-4 py-3 font-semibold">Status</th>
                      <th className="px-4 py-3 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {leads.map((lead) => (
                      <tr
                        key={lead.id}
                        onClick={() => void openLeadDetail(lead.id)}
                        className={`cursor-pointer transition-colors ${
                          selectedLeadId === lead.id
                            ? 'bg-sky-50 dark:bg-sky-950/40'
                            : 'hover:bg-slate-50 dark:hover:bg-slate-800/50'
                        }`}
                      >
                        <td className="px-4 py-3">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              void openLeadDetail(lead.id);
                            }}
                            className="text-left font-semibold text-slate-900 dark:text-white hover:underline cursor-pointer"
                          >
                            {lead.name}
                          </button>
                          <div className="text-slate-600 dark:text-slate-300">
                            {lead.phone || lead.email || lead.company}
                          </div>
                          <div className="text-[10px] text-slate-400">
                            {new Date(lead.createdAt).toLocaleString()}
                          </div>
                          {lead.expertRequested && (
                            <span className="mt-1 inline-block rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-700 dark:bg-red-950/60 dark:text-red-300">
                              Expert Requested
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                          <div>
                            {[lead.ipCity, lead.ipCountry].filter(Boolean).join(', ') || lead.city || '—'}
                          </div>
                          {lead.ipAddress && (
                            <div className="font-mono text-[10px] text-slate-400">{lead.ipAddress}</div>
                          )}
                        </td>
                        <td className="px-4 py-3 text-slate-700 dark:text-slate-200">
                          <div className="font-semibold">
                            {lead.mediaCount ?? 0} media
                          </div>
                          <div className="text-[10px] text-slate-500">
                            {lead.detectedLanguage || 'en'}
                          </div>
                        </td>
                        <td className="px-4 py-3 max-w-[220px] truncate text-slate-700 dark:text-slate-300">
                          {cleanTranslatedText(lead.translatedText) || lead.originalText || lead.problemCategory || lead.primaryDiagnosis || '—'}
                        </td>
                        <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                          <select
                            aria-label={`Status for ${lead.name}`}
                            value={lead.status}
                            onChange={(e) => updateLeadStatus(lead.id, e.target.value as LeadStatus)}
                            className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1 text-xs font-medium text-slate-800 dark:text-slate-100"
                          >
                            <option value="new">New</option>
                            <option value="replied">Replied</option>
                            <option value="follow_up">Follow-up</option>
                            <option value="closed">Closed</option>
                            {['contacted', 'quotation', 'won', 'lost'].includes(lead.status) && (
                              <option value={lead.status}>{lead.status}</option>
                            )}
                          </select>
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                          {lead.phone && (
                            <a
                              href={buildLeadWhatsAppHref(lead, false)}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="One-tap WhatsApp reply"
                              aria-label={`WhatsApp ${lead.name}`}
                              className="mr-1 inline-block rounded p-1 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
                            >
                              <MessageCircle className="h-4 w-4" />
                            </a>
                          )}
                          {lead.email && (
                            <a
                              href={`mailto:${lead.email}?subject=${encodeURIComponent(`Regarding your wastewater query (${lead.id})`)}`}
                              title="One-tap Email reply"
                              aria-label={`Email ${lead.name}`}
                              className="mr-1 inline-block rounded p-1 text-sky-600 hover:bg-sky-50 dark:hover:bg-sky-950/40"
                            >
                              <Mail className="h-4 w-4" />
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => downloadLeadPdf(lead.id)}
                            aria-label={`Download PDF for ${lead.name}`}
                            title="Download PDF Report"
                            className="mr-1 rounded p-1 text-slate-400 hover:text-sky-600 cursor-pointer"
                          >
                            <Download className="h-4 w-4" />
                          </button>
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
              {leadsTotal > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 dark:border-slate-800 px-4 py-3 text-xs text-slate-600 dark:text-slate-400">
                  <span>
                    Showing {(leadsPage - 1) * leadsPageSize + 1}–{Math.min(leadsPage * leadsPageSize, leadsTotal)} of {leadsTotal} leads
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={leadsPage <= 1 || leadsLoading}
                      onClick={() => setLeadsPage((p) => Math.max(1, p - 1))}
                      className="rounded-md border border-slate-300 dark:border-slate-700 px-2.5 py-1 font-semibold text-slate-700 dark:text-slate-200 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                    >
                      Previous
                    </button>
                    <span className="font-mono-tabular">
                      Page {leadsPage} of {leadsTotalPages}
                    </span>
                    <button
                      type="button"
                      disabled={leadsPage >= leadsTotalPages || leadsLoading}
                      onClick={() => setLeadsPage((p) => Math.min(leadsTotalPages, p + 1))}
                      className="rounded-md border border-slate-300 dark:border-slate-700 px-2.5 py-1 font-semibold text-slate-700 dark:text-slate-200 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </div>

            {selectedLeadId && (
              leadDetailLoading && selectedLead?.id !== selectedLeadId ? (
                <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 flex items-center justify-center gap-2 text-xs font-semibold text-sky-700 dark:text-sky-300">
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Loading lead details...</span>
                </div>
              ) : selectedLead ? (
                <div className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-xs font-mono-tabular text-slate-500">{selectedLead.id}</p>
                      {selectedLead.expertRequested && (
                        <span className="rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-bold text-red-700 dark:bg-red-950/60 dark:text-red-300">
                          Expert Requested
                        </span>
                      )}
                    </div>
                    <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                      {selectedLead.name} — {selectedLead.company}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      {selectedLead.phone} {selectedLead.email ? `· ${selectedLead.email}` : ''} ·{' '}
                      {selectedLead.location || selectedLead.ipCity || selectedLead.city}
                      {selectedLead.ipCountry ? `, ${selectedLead.ipCountry}` : ''}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                      Time: {new Date(selectedLead.createdAt).toLocaleString()}
                      {selectedLead.ipAddress ? ` · IP: ${selectedLead.ipAddress}` : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedLeadId(null);
                      setSelectedLead(null);
                    }}
                    className="text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                  >
                    Close
                  </button>
                </div>

                {/* One-tap Call / WhatsApp / Email */}
                <div className="flex flex-wrap gap-2">
                  {selectedLead.phone && (
                    <a
                      href={`tel:${selectedLead.phone}`}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-700"
                    >
                      <PhoneCall className="h-3.5 w-3.5" />
                      <span>Call</span>
                    </a>
                  )}
                  {selectedLead.phone && (
                    <a
                      href={buildLeadWhatsAppHref(selectedLead, false)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      <span>WhatsApp Reply</span>
                    </a>
                  )}
                  {selectedLead.email && (
                    <a
                      href={`mailto:${selectedLead.email}?subject=${encodeURIComponent(`Regarding your wastewater query (${selectedLead.id})`)}`}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      <span>Email Reply</span>
                    </a>
                  )}
                </div>

                {/* Tag problem category & send matched case study */}
                <div className="relative rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/50 space-y-2">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Tag Problem Category
                      </span>
                      {tagUpdating && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-700 dark:text-sky-300">
                          <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                          <span>Updating...</span>
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-1.5" role="group" aria-label="Tag Problem Category">
                      {(
                        [
                          { id: '', label: 'Untagged' },
                          { id: 'settling', label: 'Settling' },
                          { id: 'foam', label: 'Foam' },
                          { id: 'odour', label: 'Odour' },
                          { id: 'high_cod', label: 'High COD' },
                          { id: 'other', label: 'Other' }
                        ] as const
                      ).map((opt) => {
                        const active = (selectedLead.problemCategory || '') === opt.id;
                        return (
                          <button
                            key={opt.id || 'untagged'}
                            type="button"
                            disabled={tagUpdating}
                            onClick={() => void updateLeadTag(selectedLead.id, opt.id as QueryProblemCategory | '')}
                            className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                              tagUpdating ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
                            } ${
                              active
                                ? 'border-sky-600 bg-sky-600 text-white'
                                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  {selectedLead.phone && (
                    <a
                      href={buildLeadWhatsAppHref(selectedLead, true)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      <span>Send Matched Case Study via WhatsApp</span>
                    </a>
                  )}
                </div>

                <div className="border-t border-slate-100 dark:border-slate-800 pt-3 text-xs space-y-2">
                  {(selectedLead.originalText || selectedLead.descriptionText) && (
                    <p>
                      <strong>Message{selectedLead.detectedLanguage && selectedLead.detectedLanguage !== 'English' ? ` (${selectedLead.detectedLanguage})` : ''}:</strong>{' '}
                      {selectedLead.originalText || selectedLead.descriptionText}
                    </p>
                  )}
                  {isDistinctText(
                    selectedLead.originalText || selectedLead.descriptionText,
                    cleanTranslatedText(selectedLead.translatedText)
                  ) && (
                    <p>
                      <strong>English Translation:</strong> {cleanTranslatedText(selectedLead.translatedText)}
                    </p>
                  )}
                  {selectedLead.report?.primaryDiagnosis && (
                    <p>
                      <strong>Diagnosis:</strong> {selectedLead.report.primaryDiagnosis}
                    </p>
                  )}
                  {(selectedLead.report?.recommendedProducts || []).length > 0 && (
                    <p>
                      <strong>Products Suggested:</strong>{' '}
                      {(selectedLead.report?.recommendedProducts || [])
                        .map((p) => `${p.productName} [${p.calculatedDoseRange}]`)
                        .join(', ')}
                    </p>
                  )}
                </div>

                {/* Audio Section */}
                {(() => {
                  const audioFiles = (selectedLead.mediaFiles || []).filter((m) => m.mediaKind === 'audio');
                  if (audioFiles.length === 0) return null;
                  return (
                    <div className="space-y-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                      <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Audio ({audioFiles.length})
                      </p>
                      <div className="space-y-2">
                        {audioFiles.map((m) => (
                          <div key={m.publicId} className="space-y-1.5">
                            <div className="flex items-center gap-2">
                              <audio src={m.secureUrl} controls className="w-full" />
                              <button
                                type="button"
                                disabled={transcribingAudioId !== null}
                                onClick={() => void transcribeAudio(selectedLead.id, m.publicId)}
                                className="shrink-0 inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 cursor-pointer"
                              >
                                {transcribingAudioId === m.publicId ? (
                                  <>
                                    <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                                    <span>Transcribing...</span>
                                  </>
                                ) : (
                                  <span>{m.englishTranslation || m.originalTranscript ? 'Re-transcribe' : 'Transcribe Audio'}</span>
                                )}
                              </button>
                            </div>
                            {(m.originalTranscript || m.englishTranslation) && (
                              <div className="rounded bg-slate-50 p-2 text-[11px] dark:bg-slate-950/60 space-y-0.5">
                                {m.detectedLanguage && m.detectedLanguage !== 'English' && (
                                  <p><strong>Language:</strong> {m.detectedLanguage}</p>
                                )}
                                {isDistinctText(m.englishTranslation, m.originalTranscript) && (
                                  <p><strong>Original:</strong> {m.originalTranscript}</p>
                                )}
                                <p><strong>Transcript:</strong> {m.englishTranslation || m.originalTranscript}</p>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })()}

                {/* Photos & Video Media */}
                {(() => {
                  const otherMedia = (selectedLead.mediaFiles || []).filter((m) => m.mediaKind !== 'audio');
                  if (otherMedia.length === 0) return null;
                  return (
                    <div className="space-y-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                      <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Media ({otherMedia.length})
                      </p>
                      <div className="space-y-2">
                        {otherMedia.map((m) =>
                          m.mediaKind === 'video' ? (
                            <div key={m.publicId}>
                              <video src={m.secureUrl} controls className="w-full max-h-48 rounded-lg bg-black" />
                            </div>
                          ) : (
                            <a key={m.publicId} href={m.secureUrl} target="_blank" rel="noopener noreferrer" className="block">
                              <img
                                src={m.webpUrl || m.secureUrl}
                                alt={m.originalName || 'Uploaded photo'}
                                className="h-32 w-full rounded-lg object-cover border border-slate-200 dark:border-slate-700"
                              />
                            </a>
                          )
                        )}
                      </div>
                    </div>
                  );
                })()}

                {(selectedLead.photoThumbnails || []).length > 0 && (selectedLead.mediaFiles || []).length === 0 && (
                  <div className="grid grid-cols-3 gap-2 pt-2">
                    {(selectedLead.photoThumbnails || []).map((src, idx) => (
                      <img key={idx} src={src} alt={`Lead upload ${idx + 1}`} className="h-20 w-full rounded-lg object-cover border border-slate-200 dark:border-slate-700" />
                    ))}
                  </div>
                )}

                {/* Ask an Expert follow-up messages */}
                {(selectedLead.expertMessages || []).length > 0 && (
                  <div className="space-y-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Follow-up Messages ({selectedLead.expertMessages!.length})
                    </p>
                    {selectedLead.expertMessages!.map((msg) => (
                      <div key={msg.id} className="rounded-lg bg-slate-50 p-2.5 text-xs dark:bg-slate-950/60 space-y-1.5">
                        {msg.message && <p>{msg.message}</p>}
                        {isDistinctText(msg.message, msg.translatedText) && (
                          <p className="text-[11px] text-slate-600 dark:text-slate-400">
                            <strong>English{msg.detectedLanguage ? ` (${msg.detectedLanguage})` : ''}:</strong>{' '}
                            {msg.translatedText}
                          </p>
                        )}
                        {(msg.mediaFiles || []).map((mf) =>
                          mf.mediaKind === 'audio' ? (
                            <div key={mf.publicId} className="space-y-1">
                              <div className="flex items-center gap-2">
                                <audio src={mf.secureUrl} controls className="w-full" />
                                <button
                                  type="button"
                                  disabled={transcribingAudioId !== null}
                                  onClick={() => void transcribeAudio(selectedLead.id, mf.publicId)}
                                  className="shrink-0 inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 cursor-pointer"
                                >
                                  {transcribingAudioId === mf.publicId ? (
                                    <>
                                      <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                                      <span>Transcribing...</span>
                                    </>
                                  ) : (
                                    <span>{mf.englishTranslation || mf.originalTranscript ? 'Re-transcribe' : 'Transcribe Audio'}</span>
                                  )}
                                </button>
                              </div>
                              {(mf.englishTranslation || mf.originalTranscript) && (
                                <p className="text-[11px] text-slate-600 dark:text-slate-400">
                                  <strong>Transcript:</strong> {mf.englishTranslation || mf.originalTranscript}
                                </p>
                              )}
                            </div>
                          ) : (
                            <img key={mf.publicId} src={mf.webpUrl || mf.secureUrl} alt="Follow-up" className="h-24 rounded object-cover" />
                          )
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : null
          )}
          </div>
        </div>
      )}

      {/* TAB 2: ALL DIAGNOSIS SESSIONS (WITH & WITHOUT CONTACT) */}
      {activeTab === 'sessions' && (
        <div className="mt-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <select
              value={sessionContactFilter}
              onChange={(e) =>
                setSessionContactFilter(e.target.value as 'all' | 'with_contact' | 'without_contact')
              }
              aria-label="Filter sessions by contact status"
              className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
            >
              <option value="all">All Sessions ({sessions.length})</option>
              <option value="with_contact">
                With Contact Details ({sessions.filter((s) => s.hasContactDetails).length})
              </option>
              <option value="without_contact">
                Without Contact Details ({sessions.filter((s) => !s.hasContactDetails).length})
              </option>
            </select>
            <button
              type="button"
              onClick={() => {
                const filtered = sessions.filter((s) =>
                  sessionContactFilter === 'all'
                    ? true
                    : sessionContactFilter === 'with_contact'
                    ? s.hasContactDetails
                    : !s.hasContactDetails
                );
                const header = [
                  'Session ID',
                  'Created At',
                  'Plant Type',
                  'Industry Sector',
                  'Tank Volume (KL)',
                  'Routing Mode',
                  'Has Contact',
                  'Lead ID',
                  'Primary Diagnosis',
                  'Description'
                ];
                const rows = filtered.map((s) => [
                  s.id,
                  s.createdAt,
                  s.plantType,
                  s.industrySector || '',
                  String(s.tankVolumeKL),
                  s.routingMode,
                  s.hasContactDetails ? 'Yes' : 'No',
                  s.leadId || '',
                  s.report?.primaryDiagnosis || '',
                  (s.descriptionText || '').replace(/\r?\n/g, ' ')
                ]);
                const csv = [header, ...rows]
                  .map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(','))
                  .join('\n');
                const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `jalguru-sessions-${new Date().toISOString().slice(0, 10)}.csv`;
                a.click();
                URL.revokeObjectURL(url);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Export Sessions CSV</span>
            </button>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800 text-xs">
              <thead className="bg-slate-50 dark:bg-slate-950/60 text-left font-semibold text-slate-600 dark:text-slate-300">
                <tr>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Plant &amp; Sector</th>
                  <th className="px-4 py-3">Query / Symptoms</th>
                  <th className="px-4 py-3">Diagnosis</th>
                  <th className="px-4 py-3">Mode</th>
                  <th className="px-4 py-3">Contact Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {sessions
                  .filter((s) =>
                    sessionContactFilter === 'all'
                      ? true
                      : sessionContactFilter === 'with_contact'
                      ? s.hasContactDetails
                      : !s.hasContactDetails
                  )
                  .map((s) => (
                    <tr key={s.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40">
                      <td className="px-4 py-3 whitespace-nowrap text-slate-600 dark:text-slate-400">
                        {new Date(s.createdAt).toLocaleString()}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-900 dark:text-white">{s.plantType}</div>
                        <div className="text-slate-500 dark:text-slate-400">
                          {s.industrySector || '—'} · {s.tankVolumeKL} KL
                        </div>
                      </td>
                      <td className="px-4 py-3 max-w-xs truncate text-slate-700 dark:text-slate-300">
                        {s.descriptionText || s.voiceTranscript || s.selectedSymptomIds.join(', ') || 'Guided selection'}
                      </td>
                      <td className="px-4 py-3 max-w-xs truncate font-medium text-slate-900 dark:text-white">
                        {s.report?.primaryDiagnosis || '—'}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:text-slate-300">
                          {s.routingMode}
                        </span>
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        {s.hasContactDetails ? (
                          <span className="rounded-full bg-emerald-100 dark:bg-emerald-950/60 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800 dark:text-emerald-300">
                            Lead Linked
                          </span>
                        ) : (
                          <span className="rounded-full bg-amber-100 dark:bg-amber-950/60 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 dark:text-amber-300">
                            No Contact
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                {sessions.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-slate-500 dark:text-slate-400">
                      No diagnosis sessions recorded yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: KNOWLEDGE BASE CMS */}
      {activeTab === 'kb' && kb && (
        <div className="mt-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-slate-900 p-1">
              {(['problems', 'products', 'questions', 'comics', 'history'] as const).map((sub) => (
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
                  {sub === 'history'
                    ? `Version History (${versionHistory.length})`
                    : sub === 'questions'
                      ? `Question Bank (${(kb.questionBank || []).length})`
                      : sub}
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
                className="brand-button inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0"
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
                className="brand-button inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add Product</span>
              </button>
            )}

            {kbSubTab === 'questions' && (
              <button
                type="button"
                onClick={() =>
                  setEditingQuestion({
                    id: `qb-${Date.now().toString(36)}`,
                    questionKey: `q_${Date.now().toString(36)}`,
                    question: { en: '', hi: '' },
                    plantTypes: ['domestic_stp', 'commercial_stp', 'industrial_etp', 'grey_water'],
                    triggerKeywords: [],
                    options: [
                      {
                        id: `opt-${Date.now().toString(36)}`,
                        label: { en: '', hi: '' },
                        mappedProblemIds: [],
                        mappedProductIds: [],
                        troubleshootingSteps: { en: [''], hi: [''] },
                        solutionSummary: { en: '', hi: '' }
                      }
                    ],
                    published: true,
                    updatedAt: new Date().toISOString()
                  })
                }
                className="brand-button inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add Question</span>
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
                      className="brand-button px-4 py-2 text-xs font-semibold"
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
                        className="brand-button px-3 py-1.5 text-xs font-semibold"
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
                      className="brand-button px-4 py-2 text-xs font-semibold"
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
                        className="brand-button px-3 py-1.5 text-xs font-semibold"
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
                        { speaker: { en: 'JalGuru Advisor', hi: 'जलगुरु सलाहकार' }, caption: { en: '', hi: '' }, tip: { en: '', hi: '' } },
                        { speaker: { en: 'Safety Rule', hi: 'सुरक्षा नियम' }, caption: { en: '', hi: '' }, tip: { en: '', hi: '' } },
                        { speaker: { en: 'Superweld Cure', hi: 'सुपरवेल्ड समाधान' }, caption: { en: '', hi: '' }, tip: { en: '', hi: '' } }
                      ],
                      relatedProblemId: kb.problems[0]?.id || 'prob-rotten-egg-smell',
                      published: true,
                      updatedAt: new Date().toISOString()
                    })
                  }
                  className="brand-button inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0"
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
                    <button type="submit" className="brand-button px-4 py-2 text-xs font-semibold">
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
                        className="brand-button px-3 py-1.5 text-xs font-semibold"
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

          {/* Question Bank CMS */}
          {kbSubTab === 'questions' && (
            <div className="space-y-4">
              {editingQuestion && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    saveQuestion(editingQuestion);
                  }}
                  className="rounded-xl border border-sky-200 dark:border-sky-800 bg-white dark:bg-slate-900 p-5 space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                      Edit Question Bank Entry
                    </h3>
                    <button
                      type="button"
                      onClick={() => setEditingQuestion(null)}
                      className="text-xs text-slate-500 hover:underline"
                    >
                      Cancel
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Question Key
                      </label>
                      <input
                        required
                        value={editingQuestion.questionKey}
                        onChange={(e) => setEditingQuestion({ ...editingQuestion, questionKey: e.target.value })}
                        placeholder="e.g. aeration_status"
                        className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Question (English)
                      </label>
                      <input
                        required
                        value={editingQuestion.question.en}
                        onChange={(e) =>
                          setEditingQuestion({
                            ...editingQuestion,
                            question: { ...editingQuestion.question, en: e.target.value }
                          })
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Question (Hindi)
                      </label>
                      <input
                        required
                        value={editingQuestion.question.hi}
                        onChange={(e) =>
                          setEditingQuestion({
                            ...editingQuestion,
                            question: { ...editingQuestion.question, hi: e.target.value }
                          })
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Trigger Keywords (comma-separated)
                      </label>
                      <input
                        value={editingQuestion.triggerKeywords.join(', ')}
                        onChange={(e) =>
                          setEditingQuestion({
                            ...editingQuestion,
                            triggerKeywords: e.target.value
                              .split(',')
                              .map((s) => s.trim())
                              .filter(Boolean)
                          })
                        }
                        placeholder="blower, aeration, dead zone"
                        className="mt-1 w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Applicable Plant Types
                      </label>
                      <div className="mt-1.5 flex flex-wrap gap-3 text-xs text-slate-700 dark:text-slate-300">
                        {(['domestic_stp', 'commercial_stp', 'industrial_etp', 'grey_water'] as PlantType[]).map(
                          (pt) => {
                            const checked = editingQuestion.plantTypes.includes(pt);
                            return (
                              <label key={pt} className="inline-flex items-center gap-1.5 cursor-pointer">
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() =>
                                    setEditingQuestion({
                                      ...editingQuestion,
                                      plantTypes: checked
                                        ? editingQuestion.plantTypes.filter((x) => x !== pt)
                                        : [...editingQuestion.plantTypes, pt]
                                    })
                                  }
                                />
                                <span>{pt}</span>
                              </label>
                            );
                          }
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3 border-t border-slate-200 dark:border-slate-800 pt-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        Answer Options &amp; Solution Mappings ({editingQuestion.options.length})
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setEditingQuestion({
                            ...editingQuestion,
                            options: [
                              ...editingQuestion.options,
                              {
                                id: `opt-${Date.now().toString(36)}`,
                                label: { en: '', hi: '' },
                                mappedProblemIds: [],
                                mappedProductIds: [],
                                troubleshootingSteps: { en: [''], hi: [''] },
                                solutionSummary: { en: '', hi: '' }
                              }
                            ]
                          })
                        }
                        className="rounded-lg border border-sky-300 dark:border-sky-700 px-2.5 py-1 text-xs font-semibold text-sky-700 dark:text-sky-300"
                      >
                        + Add Option
                      </button>
                    </div>

                    {editingQuestion.options.map((opt, oIdx) => (
                      <div
                        key={opt.id}
                        className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-3.5 space-y-2.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                            Option {oIdx + 1} (ID: {opt.id})
                          </span>
                          {editingQuestion.options.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                setEditingQuestion({
                                  ...editingQuestion,
                                  options: editingQuestion.options.filter((_, idx) => idx !== oIdx)
                                })
                              }
                              className="text-xs text-rose-600 hover:underline"
                            >
                              Remove
                            </button>
                          )}
                        </div>

                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          <input
                            required
                            placeholder="Option Label (English)"
                            value={opt.label.en}
                            onChange={(e) => {
                              const next = [...editingQuestion.options];
                              next[oIdx] = { ...opt, label: { ...opt.label, en: e.target.value } };
                              setEditingQuestion({ ...editingQuestion, options: next });
                            }}
                            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs text-slate-900 dark:text-white"
                          />
                          <input
                            required
                            placeholder="Option Label (Hindi)"
                            value={opt.label.hi}
                            onChange={(e) => {
                              const next = [...editingQuestion.options];
                              next[oIdx] = { ...opt, label: { ...opt.label, hi: e.target.value } };
                              setEditingQuestion({ ...editingQuestion, options: next });
                            }}
                            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs text-slate-900 dark:text-white"
                          />
                        </div>

                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          <textarea
                            rows={2}
                            placeholder="Solution Summary (English)"
                            value={opt.solutionSummary.en}
                            onChange={(e) => {
                              const next = [...editingQuestion.options];
                              next[oIdx] = {
                                ...opt,
                                solutionSummary: { ...opt.solutionSummary, en: e.target.value }
                              };
                              setEditingQuestion({ ...editingQuestion, options: next });
                            }}
                            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs text-slate-900 dark:text-white"
                          />
                          <textarea
                            rows={2}
                            placeholder="Solution Summary (Hindi)"
                            value={opt.solutionSummary.hi}
                            onChange={(e) => {
                              const next = [...editingQuestion.options];
                              next[oIdx] = {
                                ...opt,
                                solutionSummary: { ...opt.solutionSummary, hi: e.target.value }
                              };
                              setEditingQuestion({ ...editingQuestion, options: next });
                            }}
                            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs text-slate-900 dark:text-white"
                          />
                        </div>

                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          <textarea
                            rows={3}
                            placeholder="Troubleshooting Steps EN (1 per line)"
                            value={opt.troubleshootingSteps.en.join('\n')}
                            onChange={(e) => {
                              const next = [...editingQuestion.options];
                              next[oIdx] = {
                                ...opt,
                                troubleshootingSteps: {
                                  ...opt.troubleshootingSteps,
                                  en: e.target.value.split('\n')
                                }
                              };
                              setEditingQuestion({ ...editingQuestion, options: next });
                            }}
                            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs text-slate-900 dark:text-white"
                          />
                          <textarea
                            rows={3}
                            placeholder="Troubleshooting Steps HI (1 per line)"
                            value={opt.troubleshootingSteps.hi.join('\n')}
                            onChange={(e) => {
                              const next = [...editingQuestion.options];
                              next[oIdx] = {
                                ...opt,
                                troubleshootingSteps: {
                                  ...opt.troubleshootingSteps,
                                  hi: e.target.value.split('\n')
                                }
                              };
                              setEditingQuestion({ ...editingQuestion, options: next });
                            }}
                            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs text-slate-900 dark:text-white"
                          />
                        </div>

                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          <input
                            placeholder="Mapped Problem IDs (comma-separated)"
                            value={opt.mappedProblemIds.join(', ')}
                            onChange={(e) => {
                              const next = [...editingQuestion.options];
                              next[oIdx] = {
                                ...opt,
                                mappedProblemIds: e.target.value
                                  .split(',')
                                  .map((s) => s.trim())
                                  .filter(Boolean)
                              };
                              setEditingQuestion({ ...editingQuestion, options: next });
                            }}
                            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs text-slate-900 dark:text-white"
                          />
                          <input
                            placeholder="Mapped Product IDs (comma-separated)"
                            value={opt.mappedProductIds.join(', ')}
                            onChange={(e) => {
                              const next = [...editingQuestion.options];
                              next[oIdx] = {
                                ...opt,
                                mappedProductIds: e.target.value
                                  .split(',')
                                  .map((s) => s.trim())
                                  .filter(Boolean)
                              };
                              setEditingQuestion({ ...editingQuestion, options: next });
                            }}
                            className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs text-slate-900 dark:text-white"
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <label className="inline-flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
                      <input
                        type="checkbox"
                        checked={editingQuestion.published}
                        onChange={(e) => setEditingQuestion({ ...editingQuestion, published: e.target.checked })}
                      />
                      <span>Published</span>
                    </label>
                    <button type="submit" className="brand-button px-4 py-2 text-xs font-semibold">
                      Save Question
                    </button>
                  </div>
                </form>
              )}

              <div className="divide-y divide-slate-200 dark:divide-slate-800 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
                {(kb.questionBank || []).map((q) => (
                  <div key={q.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                    <div>
                      <p className="font-semibold text-sm text-slate-900 dark:text-white">
                        {q.question.en}{' '}
                        <span className="ml-1 font-mono-tabular text-xs font-normal text-slate-500">
                          ({q.questionKey})
                        </span>
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {q.options.length} options · {q.plantTypes.join(', ')} ·{' '}
                        {q.published ? 'Published' : 'Draft'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => saveQuestion({ ...q, published: !q.published })}
                        className="rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
                      >
                        {q.published ? 'Unpublish' : 'Publish'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingQuestion(q)}
                        className="brand-button px-3 py-1.5 text-xs font-semibold"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteQuestion(q.id)}
                        className="rounded-lg border border-rose-200 dark:border-rose-900 px-2.5 py-1.5 text-xs font-medium text-rose-600 dark:text-rose-400"
                        title="Delete question"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB: TROUBLESHOOTING CHART CMS */}
      {activeTab === 'chart' && (
        <TroubleshootingChartCms
          token={token}
          items={chartItems}
          onUpdated={setChartItems}
        />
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
