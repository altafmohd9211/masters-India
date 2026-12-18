import { useState } from 'react';
import {
  AlertTriangle,
  CalendarClock,
  Check,
  CheckSquare,
  Copy,
  FileText,
  IndianRupee,
  Scale,
  Sparkles,
  Square,
} from 'lucide-react';
import {
  decodeNoticeText,
  MOCK_NOTICES,
  type DecodedNotice,
  type NoticeId,
} from '../data/noticeData';

interface NoticeDecoderProps {
  onNotify: (title: string, description?: string, tone?: 'success' | 'info' | 'warning') => void;
}

type OutputSubTab = 'summary' | 'draft';

export function NoticeDecoder({ onNotify }: NoticeDecoderProps) {
  const [selectedNoticeId, setSelectedNoticeId] = useState<NoticeId>('asmt-10');
  const [rawText, setRawText] = useState(MOCK_NOTICES[0].rawText);
  const [decoded, setDecoded] = useState<DecodedNotice>(MOCK_NOTICES[0].decoded);
  const [activeSubTab, setActiveSubTab] = useState<OutputSubTab>('summary');
  const [draftReplyText, setDraftReplyText] = useState(MOCK_NOTICES[0].decoded.draftReply);
  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>({});
  const [copied, setCopied] = useState(false);
  const [isDecoding, setIsDecoding] = useState(false);

  const handleLoadNotice = (id: NoticeId) => {
    const preset = MOCK_NOTICES.find((n) => n.id === id);
    if (!preset) return;
    setSelectedNoticeId(id);
    setRawText(preset.rawText);
    setDecoded(preset.decoded);
    setDraftReplyText(preset.decoded.draftReply);
    setCopied(false);
  };

  const handleDecode = () => {
    if (!rawText.trim()) {
      onNotify('Paste notice text first', 'Load a sample notice or paste raw text to decode.', 'warning');
      return;
    }
    setIsDecoding(true);
    window.setTimeout(() => {
      const next = decodeNoticeText(rawText);
      setDecoded(next);
      setDraftReplyText(next.draftReply);
      setCopied(false);
      setIsDecoding(false);
      onNotify('Notice decoded', `Identified ${next.noticeType} (${next.section}).`, 'success');
    }, 220);
  };

  const toggleCheck = (id: string) => {
    setCheckedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopyReply = async () => {
    try {
      await navigator.clipboard.writeText(draftReplyText);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = draftReplyText;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    onNotify('Draft reply copied', 'Ready for review with your CA before portal upload.', 'info');
    window.setTimeout(() => setCopied(false), 2200);
  };

  const completedChecklistCount = decoded.checklist.filter((item) => checkedIds[item.id]).length;

  const metaCards = [
    {
      label: 'Notice Type',
      value: decoded.noticeType,
      icon: FileText,
      valueClass: 'text-slate-900',
    },
    {
      label: 'Section',
      value: decoded.section,
      icon: Scale,
      valueClass: 'text-slate-900',
    },
    {
      label: 'Demand Amount',
      value: decoded.demandAmount,
      icon: IndianRupee,
      valueClass: decoded.demandAmount.startsWith('₹0') ? 'text-amber-700' : 'text-rose-700',
    },
    {
      label: 'Deadline',
      value: decoded.deadline,
      icon: CalendarClock,
      valueClass:
        decoded.severity === 'Critical'
          ? 'text-rose-700'
          : decoded.severity === 'High'
            ? 'text-amber-700'
            : 'text-indigo-800',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-[24px] font-semibold tracking-tight text-slate-900">
            Notice Decoder
          </h1>
          <p className="mt-1 text-[13px] text-slate-500">
            Paste any GST department notice to extract key sections, deadlines, document checklists, and a reply draft.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-[12px] font-medium text-amber-900 shrink-0">
          <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-600" aria-hidden="true" />
          <span>AI Draft — Verify with your CA before submission.</span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[12px] font-medium text-slate-500 mr-1">Quick-load notice:</span>
        {MOCK_NOTICES.map((notice) => {
          const isActive = selectedNoticeId === notice.id;
          return (
            <button
              key={notice.id}
              type="button"
              onClick={() => handleLoadNotice(notice.id)}
              className={`rounded-lg border px-3 py-1.5 text-[12.5px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                isActive
                  ? 'border-indigo-900 bg-indigo-900 text-white'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              {notice.shortLabel}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        <section className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 lg:col-span-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="text-[14px] font-semibold text-slate-900">Raw GST Notice</h2>
            <span className="text-[11.5px] text-slate-400">Editable input</span>
          </div>

          <textarea
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            rows={18}
            aria-label="Raw GST Notice text"
            placeholder="Paste raw GST notice text (ASMT-10, DRC-01A, REG-17, etc.)..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 font-mono text-[12px] leading-relaxed text-slate-800 placeholder:text-slate-400 transition-colors focus:border-indigo-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />

          <div className="mt-4 flex items-center justify-between gap-3">
            <span className="text-[12px] text-slate-500 tabular-nums">
              {rawText.trim().length} characters
            </span>
            <button
              type="button"
              onClick={handleDecode}
              disabled={isDecoding}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-900 px-4 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-indigo-800 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              {isDecoding ? 'Decoding...' : 'Decode with AI'}
            </button>
          </div>
        </section>

        <section className="space-y-4 lg:col-span-7">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {metaCards.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.label}
                  className="rounded-xl border border-slate-200 bg-white p-3.5"
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="text-[11.5px] font-medium text-slate-500">{card.label}</span>
                    <Icon className="h-3.5 w-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                  </div>
                  <p
                    className={`mt-2 font-mono text-[13px] font-semibold leading-snug tabular-nums ${card.valueClass}`}
                  >
                    {card.value}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="flex items-center justify-between gap-2 border-b border-slate-200 px-4 py-2.5 sm:px-5">
              <div role="tablist" aria-label="Decoded notice view" className="flex items-center gap-1">
                <button
                  role="tab"
                  type="button"
                  aria-selected={activeSubTab === 'summary'}
                  onClick={() => setActiveSubTab('summary')}
                  className={`rounded-lg px-3 py-1.5 text-[12.5px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                    activeSubTab === 'summary'
                      ? 'bg-indigo-900 text-white'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  Plain-English Summary
                </button>
                <button
                  role="tab"
                  type="button"
                  aria-selected={activeSubTab === 'draft'}
                  onClick={() => setActiveSubTab('draft')}
                  className={`rounded-lg px-3 py-1.5 text-[12.5px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                    activeSubTab === 'draft'
                      ? 'bg-indigo-900 text-white'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  Draft Reply
                </button>
              </div>

              {activeSubTab === 'summary' ? (
                <span className="font-mono text-[11.5px] text-slate-500 tabular-nums">
                  {completedChecklistCount}/{decoded.checklist.length} ready
                </span>
              ) : (
                <button
                  type="button"
                  onClick={handleCopyReply}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[12px] font-medium text-white transition-colors whitespace-nowrap shrink-0 ${
                    copied ? 'bg-emerald-700' : 'bg-slate-900 hover:bg-slate-800'
                  }`}
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      Copy Reply
                    </>
                  )}
                </button>
              )}
            </div>

            {activeSubTab === 'summary' ? (
              <div className="space-y-6 p-5">
                <div>
                  <h3 className="text-[13px] font-semibold text-slate-900">Key Takeaways</h3>
                  <ul className="mt-3 space-y-2.5">
                    {decoded.summaryBullets.map((bullet, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2.5 text-[13px] leading-relaxed text-slate-700"
                      >
                        <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-indigo-600 shrink-0" aria-hidden="true" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="border-t border-slate-100 pt-5">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <h3 className="text-[13px] font-semibold text-slate-900">
                      Document Checklist
                    </h3>
                    <span className="text-[12px] text-slate-500">
                      Check off items as you gather them
                    </span>
                  </div>

                  <ul className="space-y-2">
                    {decoded.checklist.map((item) => {
                      const checked = Boolean(checkedIds[item.id]);
                      return (
                        <li key={item.id}>
                          <button
                            type="button"
                            onClick={() => toggleCheck(item.id)}
                            className={`flex w-full items-start gap-3 rounded-lg border px-3.5 py-2.5 text-left transition-colors ${
                              checked
                                ? 'border-emerald-200 bg-emerald-50/55'
                                : 'border-slate-200 bg-white hover:bg-slate-50'
                            }`}
                          >
                            {checked ? (
                              <CheckSquare
                                className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                                aria-hidden="true"
                              />
                            ) : (
                              <Square
                                className="mt-0.5 h-4 w-4 shrink-0 text-slate-400"
                                aria-hidden="true"
                              />
                            )}
                            <div>
                              <p
                                className={`text-[13px] font-medium ${
                                  checked ? 'text-emerald-900 line-through' : 'text-slate-800'
                                }`}
                              >
                                {item.label}
                              </p>
                              <p className="mt-0.5 text-[12px] text-slate-500">{item.detail}</p>
                            </div>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
            ) : (
              <div className="p-5">
                <textarea
                  value={draftReplyText}
                  onChange={(e) => {
                    setDraftReplyText(e.target.value);
                    setCopied(false);
                  }}
                  rows={18}
                  aria-label="Editable draft GST notice reply"
                  className="w-full rounded-lg border border-slate-200 bg-slate-50/50 p-4 font-mono text-[12px] leading-relaxed text-slate-800 focus:border-indigo-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
                />
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[12px] text-slate-500">
                  <span>AI Draft — Verify with your CA before submission.</span>
                  <button
                    type="button"
                    onClick={() => {
                      setDraftReplyText(decoded.draftReply);
                      setCopied(false);
                    }}
                    className="font-medium text-indigo-700 hover:text-indigo-900"
                  >
                    Reset draft
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
