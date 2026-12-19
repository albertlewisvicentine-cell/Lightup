import { useEffect, useState } from 'react';
import { FileText, Loader2, Send, UploadCloud } from 'lucide-react';
import { getOptionalAuthHeaders } from '../lib/firebase.ts';
import type { AnalyzedDocRecord, LangCode } from '../types.ts';
import type { UiStrings } from '../lib/i18n.ts';

interface DocAnalyzerViewProps {
  lang: LangCode;
  t: UiStrings;
  userSignedIn: boolean;
}

const ACCEPTED_TYPES = '.pdf,.docx,.xlsx,.pptx';

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function DocAnalyzerView({ lang, t, userSignedIn }: DocAnalyzerViewProps) {
  const [file, setFile] = useState<File | null>(null);
  const [question, setQuestion] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeDoc, setActiveDoc] = useState<AnalyzedDocRecord | null>(null);
  const [recentDocs, setRecentDocs] = useState<AnalyzedDocRecord[]>([]);
  const [loadingRecent, setLoadingRecent] = useState(true);

  const [followUp, setFollowUp] = useState('');
  const [asking, setAsking] = useState(false);
  const [qaHistory, setQaHistory] = useState<Array<{ q: string; a: string }>>([]);

  const loadRecent = async () => {
    setLoadingRecent(true);
    try {
      const headers = await getOptionalAuthHeaders();
      const res = await fetch('/api/documents/recent', { headers });
      if (!res.ok) return;
      const json = (await res.json()) as { documents?: AnalyzedDocRecord[] };
      setRecentDocs(json.documents ?? []);
    } catch {
      // Quietly handle initial load failure
    } finally {
      setLoadingRecent(false);
    }
  };

  useEffect(() => {
    void loadRecent();
  }, [userSignedIn]);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError('Please select a PDF, Word (.docx), Excel (.xlsx), or PowerPoint (.pptx) file.');
      return;
    }
    setAnalyzing(true);
    setError(null);
    setQaHistory([]);
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('lang', lang);
      if (question.trim()) formData.append('question', question.trim());

      const headers = await getOptionalAuthHeaders();
      const res = await fetch('/api/documents/analyze', {
        method: 'POST',
        headers,
        body: formData,
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Could not analyze document.');
        return;
      }
      const saved = json.document as AnalyzedDocRecord;
      setActiveDoc(saved);
      setQuestion('');
      setFile(null);
      await loadRecent();
    } catch {
      setError('Network error while uploading document for analysis.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleAskFollowUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDoc || followUp.trim().length < 3) return;
    setAsking(true);
    setError(null);
    const currentQ = followUp.trim();
    try {
      const headers = await getOptionalAuthHeaders();
      const res = await fetch('/api/documents/ask', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...headers,
        },
        body: JSON.stringify({
          documentId: activeDoc.id,
          question: currentQ,
          lang,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || 'Unable to answer question.');
        return;
      }
      setQaHistory((prev) => [...prev, { q: currentQ, a: json.answer as string }]);
      setFollowUp('');
    } catch {
      setError('Network error while asking follow-up question.');
    } finally {
      setAsking(false);
    }
  };

  return (
    <div className="space-y-10">
      <div className="max-w-2xl space-y-2">
        <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900">
          {t.docs.heading}
        </h1>
        <p className="text-sm lg:text-base text-slate-600 leading-relaxed">{t.docs.subheading}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Upload & History Column */}
        <div className="lg:col-span-5 space-y-6">
          <form
            onSubmit={handleAnalyze}
            className="bg-white border border-slate-200 rounded-xl p-6 space-y-5"
          >
            <label className="block border border-dashed border-slate-300 hover:border-cyan-700 rounded-lg p-6 text-center cursor-pointer transition-colors bg-slate-50/60">
              <input
                type="file"
                accept={ACCEPTED_TYPES}
                onChange={(e) => {
                  const chosen = e.target.files?.[0] ?? null;
                  setFile(chosen);
                  setError(null);
                }}
                className="sr-only"
              />
              <UploadCloud className="w-7 h-7 text-cyan-800 mx-auto mb-2" strokeWidth={1.6} />
              <p className="text-sm font-medium text-slate-900">
                {file ? file.name : t.docs.uploadLabel}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {file
                  ? `${formatBytes(file.size)} · Ready to analyze`
                  : 'PDF, DOCX, XLSX, PPTX up to 20 MB'}
              </p>
            </label>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Focus question (optional)
              </label>
              <textarea
                rows={3}
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder={t.docs.questionPlaceholder}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-700"
              />
            </div>

            {error && (
              <div className="bg-rose-50 border border-rose-200 text-rose-900 text-xs px-3 py-2.5 rounded-lg">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={analyzing || !file}
              className="w-full inline-flex items-center justify-center gap-2 bg-cyan-800 hover:bg-cyan-900 disabled:opacity-50 text-white text-sm font-medium px-4 py-2.5 rounded-lg transition-colors cursor-pointer"
            >
              {analyzing && <Loader2 className="w-4 h-4 animate-spin" />}
              {analyzing ? t.docs.analyzingBtn : t.docs.analyzeBtn}
            </button>
          </form>

          {/* Recent Analyses */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h2 className="font-display text-base font-bold text-slate-900">{t.docs.recentTitle}</h2>
            {loadingRecent ? (
              <p className="text-xs text-slate-500">Loading history...</p>
            ) : recentDocs.length === 0 ? (
              <p className="text-xs text-slate-500">
                No analyzed documents yet. Upload a safety ordinance, grant sheet, or training deck above.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {recentDocs.map((doc) => (
                  <button
                    key={doc.id}
                    type="button"
                    onClick={() => {
                      setActiveDoc(doc);
                      setQaHistory([]);
                      setError(null);
                    }}
                    className={`w-full text-left py-3 first:pt-0 last:pb-0 transition-colors cursor-pointer ${
                      activeDoc?.id === doc.id ? 'text-cyan-900' : 'text-slate-700 hover:text-slate-950'
                    }`}
                  >
                    <p className="text-sm font-medium truncate">{doc.fileName}</p>
                    <p className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
                      {formatBytes(doc.fileSizeBytes)} · {doc.lang.toUpperCase()} ·{' '}
                      {new Date(doc.createdAt).toLocaleDateString()}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Structured Output Column */}
        <div className="lg:col-span-7">
          {!activeDoc ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-2">
              <FileText className="w-8 h-8 text-slate-300 mx-auto" />
              <p className="font-display text-lg font-semibold text-slate-900">
                Ready for document review
              </p>
              <p className="text-sm text-slate-500 max-w-md mx-auto">
                Upload a municipal policy PDF, retail spreadsheet (.xlsx), training presentation (.pptx), or outreach letter (.docx) to generate a grounded summary and structured table.
              </p>
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-xl p-6 lg:p-8 space-y-8">
              <div className="border-b border-slate-100 pb-4 space-y-1">
                <p className="text-xs text-slate-500 font-mono tabular-nums">
                  {activeDoc.lang.toUpperCase()} · {formatBytes(activeDoc.fileSizeBytes)} ·{' '}
                  {new Date(activeDoc.createdAt).toLocaleString()}
                </p>
                <h2 className="font-display text-xl font-bold text-slate-900 break-words">
                  {activeDoc.fileName}
                </h2>
              </div>

              <div className="space-y-2">
                <h3 className="text-xs font-semibold text-slate-500">{t.docs.summaryTitle}</h3>
                <p className="text-sm text-slate-800 leading-relaxed">{activeDoc.summary}</p>
              </div>

              {activeDoc.keyPoints.length > 0 && (
                <div className="space-y-2.5">
                  <h3 className="text-xs font-semibold text-slate-500">{t.docs.keyPointsTitle}</h3>
                  <ul className="space-y-2 list-disc list-inside text-sm text-slate-700 leading-relaxed">
                    {activeDoc.keyPoints.map((pt, i) => (
                      <li key={i}>{pt}</li>
                    ))}
                  </ul>
                </div>
              )}

              {activeDoc.structuredData.length > 0 && (
                <div className="space-y-2.5">
                  <h3 className="text-xs font-semibold text-slate-500">{t.docs.structuredTitle}</h3>
                  <div className="border border-slate-200 rounded-lg overflow-hidden">
                    <table className="w-full text-sm">
                      <tbody className="divide-y divide-slate-100">
                        {activeDoc.structuredData.map((row, idx) => (
                          <tr key={idx} className="bg-white">
                            <td className="px-4 py-2.5 font-medium text-slate-700 w-2/5 bg-slate-50/70">
                              {row.label}
                            </td>
                            <td className="px-4 py-2.5 text-slate-900 tabular-nums">{row.value}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {activeDoc.safetyAlerts.length > 0 && (
                <div className="space-y-2.5">
                  <h3 className="text-xs font-semibold text-amber-800">{t.docs.alertsTitle}</h3>
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 space-y-1.5">
                    {activeDoc.safetyAlerts.map((alert, i) => (
                      <p key={i} className="text-sm text-amber-950 leading-relaxed">
                        {alert}
                      </p>
                    ))}
                  </div>
                </div>
              )}

              {/* Follow-Up Q&A */}
              <div className="pt-6 border-t border-slate-100 space-y-4">
                {qaHistory.length > 0 && (
                  <div className="space-y-3">
                    {qaHistory.map((item, i) => (
                      <div key={i} className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-1.5">
                        <p className="text-xs font-semibold text-slate-700">Q: {item.q}</p>
                        <p className="text-sm text-slate-800 leading-relaxed">{item.a}</p>
                      </div>
                    ))}
                  </div>
                )}

                <form onSubmit={handleAskFollowUp} className="flex gap-2">
                  <input
                    type="text"
                    value={followUp}
                    onChange={(e) => setFollowUp(e.target.value)}
                    placeholder={t.docs.followUpPlaceholder}
                    className="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-700"
                  />
                  <button
                    type="submit"
                    disabled={asking || followUp.trim().length < 3}
                    className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white text-xs font-medium px-4 py-2 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {asking ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                    {t.docs.askBtn}
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
