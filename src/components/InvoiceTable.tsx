import { ArrowRight, CheckCircle2, RotateCcw, Search } from 'lucide-react';
import type { FilterTab, InvoiceRecord, MatchStatus } from '../types/recon';
import { formatINR, getStatusLabel } from '../utils/formatters';

interface InvoiceTableProps {
  invoices: InvoiceRecord[];
  filteredInvoices: InvoiceRecord[];
  activeTab: FilterTab;
  searchQuery: string;
  selectedInvoiceId: string | null;
  hasModifications: boolean;
  onTabChange: (tab: FilterTab) => void;
  onSearchChange: (query: string) => void;
  onReview: (invoiceId: string) => void;
  onResetDemo: () => void;
}

function getStatusBadgeClass(status: MatchStatus): string {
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

function getConfidenceBarColor(confidence: number, status: MatchStatus): string {
  if (status === 'matched' || status === 'exact_match') return 'bg-emerald-600';
  if (confidence >= 90) return 'bg-indigo-600';
  if (confidence >= 70) return 'bg-rose-500';
  return 'bg-amber-500';
}

export function InvoiceTable({
  invoices,
  filteredInvoices,
  activeTab,
  searchQuery,
  selectedInvoiceId,
  hasModifications,
  onTabChange,
  onSearchChange,
  onReview,
  onResetDemo,
}: InvoiceTableProps) {
  const counts = {
    all: invoices.length,
    ai_fuzzy: invoices.filter((i) => i.status === 'ai_fuzzy').length,
    value_mismatch: invoices.filter((i) => i.status === 'value_mismatch').length,
    missing_2b: invoices.filter((i) => i.status === 'missing_2b').length,
    exact_match: invoices.filter((i) => i.status === 'exact_match' || i.status === 'matched').length,
  };

  const tabs: Array<{ id: FilterTab; label: string; count: number }> = [
    { id: 'all', label: 'All', count: counts.all },
    { id: 'ai_fuzzy', label: 'AI Fuzzy Match', count: counts.ai_fuzzy },
    { id: 'value_mismatch', label: 'Value Mismatch', count: counts.value_mismatch },
    { id: 'missing_2b', label: 'Missing in 2B', count: counts.missing_2b },
    { id: 'exact_match', label: 'Exact Match', count: counts.exact_match },
  ];

  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="flex flex-col gap-3 border-b border-slate-200 px-4 py-3.5 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
        <div
          role="tablist"
          aria-label="Filter invoices by reconciliation status"
          className="flex items-center gap-1 overflow-x-auto pb-0.5 lg:pb-0"
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => onTabChange(tab.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${
                  isActive
                    ? 'bg-indigo-900 text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`font-mono text-[11px] tabular-nums ${
                    isActive ? 'text-indigo-200' : 'text-slate-400'
                  }`}
                >
                  ({tab.count})
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {hasModifications && (
            <button
              type="button"
              onClick={onResetDemo}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[12px] font-medium text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset Demo
            </button>
          )}
          <div className="relative flex-1 sm:w-64 sm:flex-none">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search vendor, GSTIN, invoice..."
              aria-label="Search invoices"
              className="w-full rounded-lg border border-slate-200 bg-slate-50/70 py-1.5 pl-8 pr-3 text-[13px] text-slate-900 placeholder:text-slate-400 transition-colors focus:border-indigo-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[920px] border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80 text-[12px] font-medium text-slate-500">
              <th className="py-3 pl-6 pr-4 font-medium">Vendor Name &amp; GSTIN</th>
              <th className="px-4 py-3 font-medium">Purchase Register Inv No</th>
              <th className="px-4 py-3 font-medium">GSTR-2B Inv No</th>
              <th className="px-4 py-3 text-right font-medium">Tax Amount</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">AI Confidence</th>
              <th className="py-3 pl-4 pr-6 text-right font-medium">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-[13px]">
            {filteredInvoices.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-6 py-14 text-center">
                  <p className="text-[14px] font-medium text-slate-800">
                    No invoices match this filter
                  </p>
                  <p className="mt-1 text-[13px] text-slate-500">
                    Clear your search query or switch back to All invoices to continue reviewing.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      onTabChange('all');
                      onSearchChange('');
                    }}
                    className="mt-4 inline-flex items-center rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-[13px] font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Show all invoices
                  </button>
                </td>
              </tr>
            ) : (
              filteredInvoices.map((invoice) => {
                const isSelected = invoice.id === selectedInvoiceId;
                const hasInvDiff =
                  invoice.gstr2b !== null && invoice.differingFields.includes('invoiceNo');
                const hasTaxDiff =
                  invoice.gstr2b !== null && invoice.differingFields.includes('taxAmount');

                return (
                  <tr
                    key={invoice.id}
                    onClick={() => onReview(invoice.id)}
                    className={`group cursor-pointer transition-colors ${
                      isSelected ? 'bg-indigo-50/55' : 'hover:bg-slate-50/90'
                    }`}
                  >
                    <td className="py-3.5 pl-6 pr-4">
                      <div className="font-semibold text-slate-900">{invoice.vendorName}</div>
                      <div className="mt-0.5 flex items-center gap-2 font-mono text-[11px] text-slate-500 tabular-nums">
                        <span>{invoice.gstin}</span>
                        <span className="text-slate-300" aria-hidden="true">
                          ·
                        </span>
                        <span className="font-sans text-slate-500">HSN/SAC {invoice.hsnSac}</span>
                      </div>
                    </td>

                    <td className="px-4 py-3.5">
                      <div className="font-mono text-[12.5px] font-medium text-slate-800 tabular-nums">
                        {invoice.pr.invoiceNo}
                      </div>
                      <div className="mt-0.5 text-[11.5px] text-slate-500">
                        {invoice.pr.invoiceDate}
                      </div>
                    </td>

                    <td className="px-4 py-3.5">
                      {invoice.gstr2b ? (
                        <>
                          <div
                            className={`font-mono text-[12.5px] font-medium tabular-nums ${
                              hasInvDiff ? 'text-indigo-700' : 'text-slate-800'
                            }`}
                          >
                            {invoice.gstr2b.invoiceNo}
                          </div>
                          <div
                            className={`mt-0.5 text-[11.5px] ${
                              invoice.differingFields.includes('invoiceDate')
                                ? 'font-medium text-indigo-700'
                                : 'text-slate-500'
                            }`}
                          >
                            {invoice.gstr2b.invoiceDate}
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="font-mono text-[12.5px] text-amber-700">Not filed</div>
                          <div className="mt-0.5 text-[11.5px] text-slate-400">
                            Absent in GSTR-2B
                          </div>
                        </>
                      )}
                    </td>

                    <td className="px-4 py-3.5 text-right">
                      <div className="font-mono text-[13px] font-semibold text-slate-900 tabular-nums">
                        {formatINR(invoice.pr.taxAmount, { showDecimalsIfNeeded: true })}
                      </div>
                      {hasTaxDiff && invoice.gstr2b ? (
                        <div className="mt-0.5 font-mono text-[11px] text-rose-600 tabular-nums">
                          2B: {formatINR(invoice.gstr2b.taxAmount, { showDecimalsIfNeeded: true })}
                        </div>
                      ) : invoice.gstr2b ? (
                        <div className="mt-0.5 text-[11px] text-slate-400">
                          {invoice.pr.taxRate} GST
                        </div>
                      ) : (
                        <div className="mt-0.5 text-[11px] text-amber-700">At risk</div>
                      )}
                    </td>

                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11.5px] font-medium whitespace-nowrap ${getStatusBadgeClass(
                          invoice.status,
                        )}`}
                      >
                        {invoice.status === 'matched' && (
                          <CheckCircle2 className="h-3 w-3 text-emerald-600" aria-hidden="true" />
                        )}
                        {getStatusLabel(invoice.status)}
                      </span>
                    </td>

                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <div
                          className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-100"
                          aria-hidden="true"
                        >
                          <div
                            className={`h-full rounded-full transition-all ${getConfidenceBarColor(
                              invoice.confidence,
                              invoice.status,
                            )}`}
                            style={{
                              width: `${invoice.status === 'matched' ? 100 : invoice.confidence}%`,
                            }}
                          />
                        </div>
                        <span className="font-mono text-[12px] font-medium text-slate-700 tabular-nums">
                          {invoice.status === 'missing_2b' ? '—' : `${invoice.confidence}%`}
                        </span>
                      </div>
                    </td>

                    <td className="py-3.5 pl-4 pr-6 text-right">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onReview(invoice.id);
                        }}
                        className={`inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-[12.5px] font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 ${
                          invoice.status === 'matched' || invoice.status === 'exact_match'
                            ? 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900'
                            : 'border-indigo-200 bg-indigo-50/70 text-indigo-800 hover:border-indigo-300 hover:bg-indigo-100'
                        }`}
                      >
                        Review
                        <ArrowRight className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
