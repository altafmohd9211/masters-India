import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Mail,
  MessageSquare,
  RotateCcw,
  Sparkles,
  X,
} from 'lucide-react';
import type { FilingPeriodConfig, InvoiceRecord, ReminderChannel } from '../types/recon';
import { formatINR, getDraftVendorReminder, getStatusLabel } from '../utils/formatters';

interface ReviewDrawerProps {
  invoice: InvoiceRecord | null;
  period: FilingPeriodConfig;
  onClose: () => void;
  onApproveMatch: (invoiceId: string) => void;
  onRevertMatch: (invoiceId: string) => void;
  onNotify: (title: string, description?: string, tone?: 'success' | 'info' | 'warning') => void;
}

function getDrawerBadgeStyle(status: InvoiceRecord['status']): string {
  switch (status) {
    case 'matched':
      return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    case 'exact_match':
      return 'bg-slate-100 text-slate-700 border-slate-200';
    case 'ai_fuzzy':
      return 'bg-indigo-50 text-indigo-800 border-indigo-200';
    case 'value_mismatch':
      return 'bg-rose-50 text-rose-800 border-rose-200';
    case 'missing_2b':
      return 'bg-amber-50 text-amber-800 border-amber-200';
  }
}

function formatBreakup(breakup: InvoiceRecord['pr']['breakup']): string {
  if (breakup.igst > 0) {
    return `IGST ${formatINR(breakup.igst, { showDecimalsIfNeeded: true })}`;
  }
  return `CGST ${formatINR(breakup.cgst, { showDecimalsIfNeeded: true })} · SGST ${formatINR(breakup.sgst, { showDecimalsIfNeeded: true })}`;
}

export function ReviewDrawer({
  invoice,
  period,
  onClose,
  onApproveMatch,
  onRevertMatch,
  onNotify,
}: ReviewDrawerProps) {
  const [showReminder, setShowReminder] = useState(false);
  const [channel, setChannel] = useState<ReminderChannel>('email');
  const [copied, setCopied] = useState(false);
  const [messageText, setMessageText] = useState('');
  const reminderRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setShowReminder(false);
    setCopied(false);
    setChannel('email');
  }, [invoice?.id]);

  useEffect(() => {
    if (!invoice) return;
    const draft = getDraftVendorReminder(
      invoice,
      channel,
      period.label,
      period.companyName,
      period.companyGstin,
    );
    setMessageText(draft.subject ? `Subject: ${draft.subject}\n\n${draft.body}` : draft.body);
    setCopied(false);
  }, [invoice, channel, period.label, period.companyName, period.companyGstin]);

  useEffect(() => {
    if (!invoice) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [invoice, onClose]);

  useEffect(() => {
    if (showReminder && reminderRef.current) {
      reminderRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [showReminder]);

  if (!invoice) return null;

  const isMatched = invoice.status === 'matched';
  const isExact = invoice.status === 'exact_match';
  const isMissing = invoice.gstr2b === null;

  const diffSet = new Set(invoice.differingFields);

  const comparisonRows: Array<{
    key: 'invoiceNo' | 'invoiceDate' | 'taxableValue' | 'taxAmount' | 'breakup';
    label: string;
    prValue: string;
    gstrValue: string;
    mono?: boolean;
  }> = [
    {
      key: 'invoiceNo',
      label: 'Invoice Number',
      prValue: invoice.pr.invoiceNo,
      gstrValue: invoice.gstr2b ? invoice.gstr2b.invoiceNo : '— Not in 2B',
      mono: true,
    },
    {
      key: 'invoiceDate',
      label: 'Invoice Date',
      prValue: invoice.pr.invoiceDate,
      gstrValue: invoice.gstr2b ? invoice.gstr2b.invoiceDate : '— Not in 2B',
      mono: true,
    },
    {
      key: 'taxableValue',
      label: 'Taxable Value',
      prValue: formatINR(invoice.pr.taxableValue, { showDecimalsIfNeeded: true }),
      gstrValue: invoice.gstr2b
        ? formatINR(invoice.gstr2b.taxableValue, { showDecimalsIfNeeded: true })
        : '—',
      mono: true,
    },
    {
      key: 'taxAmount',
      label: `Total Tax (${invoice.pr.taxRate})`,
      prValue: formatINR(invoice.pr.taxAmount, { showDecimalsIfNeeded: true }),
      gstrValue: invoice.gstr2b
        ? formatINR(invoice.gstr2b.taxAmount, { showDecimalsIfNeeded: true })
        : '—',
      mono: true,
    },
    {
      key: 'breakup',
      label: 'Tax Head Breakup',
      prValue: formatBreakup(invoice.pr.breakup),
      gstrValue: invoice.gstr2b ? formatBreakup(invoice.gstr2b.breakup) : '—',
      mono: true,
    },
  ];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(messageText);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = messageText;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    onNotify(
      `${channel === 'email' ? 'Email' : 'WhatsApp'} reminder copied`,
      `Ready to send to ${invoice.vendorName}.`,
      'info',
    );
    window.setTimeout(() => setCopied(false), 2200);
  };

  const taxDifference = invoice.gstr2b ? invoice.pr.taxAmount - invoice.gstr2b.taxAmount : invoice.pr.taxAmount;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="review-drawer-title"
    >
      <div
        className="animate-backdrop-in fixed inset-0 bg-slate-900/35 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className="animate-drawer-in relative z-10 flex h-full w-full max-w-[600px] flex-col border-l border-slate-200 bg-white shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11.5px] font-medium ${getDrawerBadgeStyle(
                  invoice.status,
                )}`}
              >
                {isMatched && <CheckCircle2 className="h-3 w-3 text-emerald-600" aria-hidden="true" />}
                {getStatusLabel(invoice.status)}
              </span>
              {!isMissing && (
                <span className="font-mono text-[11.5px] font-medium text-slate-500 tabular-nums">
                  {invoice.confidence}% AI confidence
                </span>
              )}
            </div>
            <h2
              id="review-drawer-title"
              className="mt-2 truncate text-[18px] font-semibold tracking-tight text-slate-900"
            >
              {invoice.vendorName}
            </h2>
            <p className="mt-0.5 font-mono text-[12px] text-slate-500 tabular-nums">
              {invoice.gstin}
              <span className="mx-2 text-slate-300 font-sans" aria-hidden="true">
                ·
              </span>
              <span className="font-sans">HSN/SAC {invoice.hsnSac}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close review drawer"
            className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          <div>
            <div className="mb-2.5 flex items-baseline justify-between gap-3">
              <h3 className="text-[13px] font-semibold text-slate-900">
                Side-by-Side Comparison
              </h3>
              {Math.abs(taxDifference) > 0.001 && (
                <span
                  className={`font-mono text-[12px] font-medium tabular-nums ${
                    isMissing ? 'text-amber-700' : 'text-rose-700'
                  }`}
                >
                  Tax variance:{' '}
                  {formatINR(Math.abs(taxDifference), { showDecimalsIfNeeded: true })}
                </span>
              )}
            </div>

            <div className="overflow-hidden rounded-xl border border-slate-200">
              <div className="grid grid-cols-[136px_1fr_1fr] border-b border-slate-200 bg-slate-50 text-[12px] font-semibold text-slate-600">
                <div className="px-3.5 py-2.5">Field</div>
                <div className="border-l border-slate-200 px-3.5 py-2.5">Purchase Register</div>
                <div className="border-l border-slate-200 px-3.5 py-2.5">
                  GSTR-2B
                  {invoice.gstr2b?.filingStatus && (
                    <span className="mt-0.5 block text-[10.5px] font-normal text-slate-400">
                      {invoice.gstr2b.filingStatus}
                    </span>
                  )}
                </div>
              </div>

              <div className="divide-y divide-slate-100">
                {comparisonRows.map((row) => {
                  const isDiff = diffSet.has(row.key);
                  const highlightBg = isDiff
                    ? isMissing
                      ? 'bg-amber-50/75'
                      : invoice.originalStatus === 'value_mismatch'
                        ? 'bg-rose-50/75'
                        : 'bg-indigo-50/65'
                    : 'bg-white';
                  const highlightText = isDiff
                    ? isMissing
                      ? 'text-amber-900 font-semibold'
                      : invoice.originalStatus === 'value_mismatch'
                        ? 'text-rose-900 font-semibold'
                        : 'text-indigo-900 font-semibold'
                    : 'text-slate-700';

                  return (
                    <div
                      key={row.key}
                      className={`grid grid-cols-[136px_1fr_1fr] text-[12.5px] ${highlightBg}`}
                    >
                      <div className="flex flex-col justify-center px-3.5 py-3 text-slate-600">
                        <span className="font-medium">{row.label}</span>
                        {isDiff && (
                          <span
                            className={`mt-0.5 text-[10.5px] font-semibold ${
                              isMissing
                                ? 'text-amber-700'
                                : invoice.originalStatus === 'value_mismatch'
                                  ? 'text-rose-700'
                                  : 'text-indigo-700'
                            }`}
                          >
                            {isMissing ? 'Missing' : 'Differs'}
                          </span>
                        )}
                      </div>
                      <div
                        className={`flex items-center border-l border-slate-200/80 px-3.5 py-3 tabular-nums ${
                          row.mono ? 'font-mono text-[12px]' : ''
                        } ${isDiff ? highlightText : 'text-slate-800'}`}
                      >
                        {row.prValue}
                      </div>
                      <div
                        className={`flex items-center border-l border-slate-200/80 px-3.5 py-3 tabular-nums ${
                          row.mono ? 'font-mono text-[12px]' : ''
                        } ${isDiff ? highlightText : 'text-slate-800'}`}
                      >
                        {row.gstrValue}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-indigo-200/80 bg-indigo-50/45 p-4">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-indigo-700 shrink-0" aria-hidden="true" />
              <h3 className="text-[13px] font-semibold text-indigo-950">AI Reasoning</h3>
              <span className="ml-auto text-[11.5px] font-medium text-indigo-700">
                {invoice.mismatchType}
              </span>
            </div>
            <p className="mt-2.5 text-[13px] leading-relaxed text-slate-700">
              {invoice.aiReasoning}
            </p>
            <div className="mt-3 border-t border-indigo-200/70 pt-3">
              <p className="text-[12px] font-semibold text-slate-800">Recommended Action</p>
              <p className="mt-1 text-[12.5px] leading-relaxed text-slate-700">
                {invoice.recommendedAction}
              </p>
            </div>
            {invoice.complianceNote && (
              <div className="mt-3 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[12px] text-amber-900">
                <AlertTriangle
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600"
                  aria-hidden="true"
                />
                <span>{invoice.complianceNote}</span>
              </div>
            )}
          </div>

          {showReminder && (
            <div
              ref={reminderRef}
              className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-[13px] font-semibold text-slate-900">
                    Vendor Reminder Draft
                  </h3>
                  <p className="text-[11.5px] text-slate-500">
                    To: {invoice.vendorContact} · {invoice.vendorEmail}
                  </p>
                </div>

                <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-0.5">
                  <button
                    type="button"
                    onClick={() => setChannel('email')}
                    className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[12px] font-medium transition-colors ${
                      channel === 'email'
                        ? 'bg-indigo-900 text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                    Email
                  </button>
                  <button
                    type="button"
                    onClick={() => setChannel('whatsapp')}
                    className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-[12px] font-medium transition-colors ${
                      channel === 'whatsapp'
                        ? 'bg-emerald-700 text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
                    WhatsApp
                  </button>
                </div>
              </div>

              <textarea
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                rows={channel === 'email' ? 10 : 5}
                aria-label="Editable vendor reminder message"
                className="mt-3 w-full rounded-lg border border-slate-200 bg-white p-3 text-[12.5px] leading-relaxed text-slate-800 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-100"
              />

              <div className="mt-3 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setShowReminder(false)}
                  className="text-[12px] font-medium text-slate-500 hover:text-slate-800"
                >
                  Hide draft
                </button>
                <button
                  type="button"
                  onClick={handleCopy}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-[12.5px] font-medium text-white transition-colors ${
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
                      Copy Message
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="border-t border-slate-200 bg-white px-6 py-4">
          <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={() => setShowReminder((prev) => !prev)}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-[13px] font-medium text-slate-800 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 whitespace-nowrap"
            >
              <Mail className="h-4 w-4 text-slate-500" aria-hidden="true" />
              {showReminder ? 'Hide Vendor Reminder' : 'Draft Vendor Reminder'}
            </button>

            {isMatched ? (
              <button
                type="button"
                onClick={() => onRevertMatch(invoice.id)}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-[13px] font-medium text-emerald-800 transition-colors hover:bg-emerald-100 whitespace-nowrap"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Matched — Undo Approval
              </button>
            ) : isExact ? (
              <div className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-[13px] font-medium text-slate-600 whitespace-nowrap">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                Already Exact Match
              </div>
            ) : (
              <button
                type="button"
                onClick={() => onApproveMatch(invoice.id)}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-5 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 whitespace-nowrap"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                Approve Match
              </button>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}
