import React, { useState } from 'react';
import { Plus, Save, Trash2, Upload } from 'lucide-react';
import { uploadMediaToCloudinary } from '../lib/mediaUpload';
import type { CaseStudyCard, TroubleshootingChartRow } from '../types/jalguru';

interface TroubleshootingChartCmsProps {
  token: string;
  items: TroubleshootingChartRow[];
  onUpdated: (items: TroubleshootingChartRow[]) => void;
}

export const TroubleshootingChartCms: React.FC<TroubleshootingChartCmsProps> = ({
  token,
  items,
  onUpdated,
}) => {
  const [selectedId, setSelectedId] = useState<string>(items[0]?.id || 'settling');
  const current = items.find((i) => i.id === selectedId) || items[0] || null;

  const [draft, setDraft] = useState<TroubleshootingChartRow | null>(current);
  const [saving, setSaving] = useState(false);
  const [uploadPct, setUploadPct] = useState<number | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  function selectRow(row: TroubleshootingChartRow) {
    setSelectedId(row.id);
    setDraft(JSON.parse(JSON.stringify(row)) as TroubleshootingChartRow);
    setStatusMsg(null);
  }

  async function handleUploadMedia(file: File, onUrl: (url: string) => void) {
    setStatusMsg(null);
    setUploadPct(0);
    try {
      const uploaded = await uploadMediaToCloudinary(file, setUploadPct);
      onUrl(uploaded.secureUrl);
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploadPct(null);
    }
  }

  function updateCaseStudy(idx: number, patch: Partial<CaseStudyCard>) {
    if (!draft) return;
    const next = draft.caseStudies.map((c, i) => (i === idx ? { ...c, ...patch } : c));
    setDraft({ ...draft, caseStudies: next });
  }

  function addCaseStudy() {
    if (!draft) return;
    setDraft({
      ...draft,
      caseStudies: [
        ...draft.caseStudies,
        {
          id: `cs-${Date.now()}`,
          plantType: 'Commercial STP',
          problem: '',
          whatWeFound: '',
          result: '',
          beforePhotoUrl: '',
          afterPhotoUrl: '',
        },
      ],
    });
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!draft) return;
    setSaving(true);
    setStatusMsg(null);
    try {
      const res = await fetch(`/api/admin/troubleshooting-chart/${encodeURIComponent(draft.id)}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: draft.title,
          explanation: draft.explanation,
          caseStudies: draft.caseStudies,
          videoUrl: draft.videoUrl || null,
          isDefault: draft.isDefault,
        }),
      });
      if (!res.ok) throw new Error('Could not save troubleshooting chart row.');
      const data = await res.json();
      const updatedItem = data.item as TroubleshootingChartRow;
      const nextList = items.some((i) => i.id === updatedItem.id)
        ? items.map((i) => (i.id === updatedItem.id ? updatedItem : i))
        : [...items, updatedItem];
      onUpdated(nextList);
      setDraft(updatedItem);
      setStatusMsg('Saved troubleshooting chart row.');
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  }

  if (!draft) {
    return (
      <div className="mt-6 rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">
        No troubleshooting chart entries found.
      </div>
    );
  }

  return (
    <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="lg:col-span-4 space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          Problem Categories
        </p>
        {items.map((row) => (
          <button
            key={row.id}
            type="button"
            onClick={() => selectRow(row)}
            className={`w-full rounded-xl border p-3.5 text-left transition-colors cursor-pointer ${
              draft.id === row.id
                ? 'border-sky-600 bg-sky-50 dark:border-sky-500 dark:bg-sky-950/40'
                : 'border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-bold text-slate-900 dark:text-white">{row.title}</span>
              <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-[10px] text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                {row.id}
              </span>
            </div>
            <p className="mt-1 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
              {row.explanation}
            </p>
          </button>
        ))}
      </div>

      <form
        onSubmit={handleSave}
        className="lg:col-span-8 space-y-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Edit: {draft.id}
          </h2>
          {uploadPct !== null && (
            <span className="text-xs font-semibold text-sky-700 dark:text-sky-300">
              Uploading {uploadPct}%...
            </span>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">Title</label>
          <input
            type="text"
            required
            value={draft.title}
            onChange={(e) => setDraft({ ...draft, title: e.target.value })}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Human-written 3–4 line explanation
          </label>
          <textarea
            rows={3}
            required
            value={draft.explanation}
            onChange={(e) => setDraft({ ...draft, explanation: e.target.value })}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white p-3 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Short Video URL (1–2 min)
            </label>
            <div className="mt-1 flex gap-2">
              <input
                type="text"
                value={draft.videoUrl || ''}
                onChange={(e) => setDraft({ ...draft, videoUrl: e.target.value })}
                placeholder="https://res.cloudinary.com/..."
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950 dark:text-white"
              />
              <label className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-semibold hover:bg-slate-50 dark:border-slate-700 cursor-pointer shrink-0">
                <Upload className="h-3.5 w-3.5" />
                <span>Video</span>
                <input
                  type="file"
                  accept="video/*"
                  className="sr-only"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void handleUploadMedia(f, (url) => setDraft((d) => (d ? { ...d, videoUrl: url } : d)));
                    e.target.value = '';
                  }}
                />
              </label>
            </div>
          </div>

          <label className="flex items-center gap-2 pt-5 text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={draft.isDefault}
              onChange={(e) => setDraft({ ...draft, isDefault: e.target.checked })}
              className="h-4 w-4 rounded border-slate-300 text-sky-600"
            />
            <span>Include in default fallback (when user skips problem choice)</span>
          </label>
        </div>

        <div className="space-y-3 border-t border-slate-100 pt-4 dark:border-slate-800">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Case Studies ({draft.caseStudies.length})
            </h3>
            <button
              type="button"
              onClick={addCaseStudy}
              className="inline-flex items-center gap-1 rounded-lg border border-sky-300 bg-sky-50 px-2.5 py-1 text-xs font-semibold text-sky-800 hover:bg-sky-100 dark:border-sky-800 dark:bg-sky-950/40 dark:text-sky-200 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Case Study</span>
            </button>
          </div>

          {draft.caseStudies.map((cs, idx) => (
            <div
              key={cs.id}
              className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-950/50"
            >
              <div className="flex items-center justify-between gap-2">
                <input
                  type="text"
                  value={cs.plantType}
                  onChange={(e) => updateCaseStudy(idx, { plantType: e.target.value })}
                  placeholder="Plant Type (e.g. Commercial STP 150 KLD)"
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
                <button
                  type="button"
                  onClick={() =>
                    setDraft({ ...draft, caseStudies: draft.caseStudies.filter((_, i) => i !== idx) })
                  }
                  className="p-1.5 text-slate-400 hover:text-red-600 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <input
                type="text"
                value={cs.problem}
                onChange={(e) => updateCaseStudy(idx, { problem: e.target.value })}
                placeholder="Problem"
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
              <input
                type="text"
                value={cs.whatWeFound}
                onChange={(e) => updateCaseStudy(idx, { whatWeFound: e.target.value })}
                placeholder="What we found"
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
              <input
                type="text"
                value={cs.result}
                onChange={(e) => updateCaseStudy(idx, { result: e.target.value })}
                placeholder="Result"
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={cs.beforePhotoUrl || ''}
                    onChange={(e) => updateCaseStudy(idx, { beforePhotoUrl: e.target.value })}
                    placeholder="Before Photo URL"
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                  <label className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900 cursor-pointer">
                    <Upload className="h-3.5 w-3.5" />
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) void handleUploadMedia(f, (url) => updateCaseStudy(idx, { beforePhotoUrl: url }));
                        e.target.value = '';
                      }}
                    />
                  </label>
                </div>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={cs.afterPhotoUrl || ''}
                    onChange={(e) => updateCaseStudy(idx, { afterPhotoUrl: e.target.value })}
                    placeholder="After Photo URL"
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                  <label className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-2 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900 cursor-pointer">
                    <Upload className="h-3.5 w-3.5" />
                    <input
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) void handleUploadMedia(f, (url) => updateCaseStudy(idx, { afterPhotoUrl: url }));
                        e.target.value = '';
                      }}
                    />
                  </label>
                </div>
              </div>
            </div>
          ))}
        </div>

        {statusMsg && (
          <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">{statusMsg}</p>
        )}

        <button
          type="submit"
          disabled={saving || uploadPct !== null}
          className="inline-flex items-center gap-2 rounded-lg bg-sky-700 px-4 py-2 text-xs font-bold text-white hover:bg-sky-800 disabled:opacity-60 cursor-pointer"
        >
          <Save className="h-4 w-4" />
          <span>{saving ? 'Saving...' : 'Save Troubleshooting Row'}</span>
        </button>
      </form>
    </div>
  );
};
