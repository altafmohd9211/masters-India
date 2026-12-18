import { AlertCircle, CheckCircle2, FileSpreadsheet, Sparkles } from 'lucide-react';
import { formatINR } from '../utils/formatters';

interface KpiSummary {
  totalItc: number;
  exactMatches: number;
  recoverableAi: number;
  pendingVendor: number;
  totalCount: number;
  exactCount: number;
  recoverableCount: number;
  pendingCount: number;
}

interface KpiCardsProps {
  summary: KpiSummary;
}

export function KpiCards({ summary }: KpiCardsProps) {
  const pct = (part: number) =>
    summary.totalItc > 0 ? `${Math.round((part / summary.totalItc) * 1000) / 10}%` : '0%';

  const cards = [
    {
      label: 'Total ITC Analyzed',
      value: formatINR(summary.totalItc),
      meta: `${summary.totalCount} invoices · ${pct(summary.exactMatches)} reconciled`,
      valueClass: 'text-slate-900',
      icon: FileSpreadsheet,
      iconClass: 'text-indigo-700',
      cardClass: 'bg-white border-slate-200',
    },
    {
      label: 'Exact Matches',
      value: formatINR(summary.exactMatches),
      meta: `${summary.exactCount} ${summary.exactCount === 1 ? 'invoice' : 'invoices'} · ${pct(summary.exactMatches)} ready for 3B`,
      valueClass: 'text-slate-900',
      icon: CheckCircle2,
      iconClass: 'text-slate-600',
      cardClass: 'bg-white border-slate-200',
    },
    {
      label: 'Recoverable via AI Match',
      value: formatINR(summary.recoverableAi),
      meta: `${summary.recoverableCount} ${summary.recoverableCount === 1 ? 'invoice' : 'invoices'} · ${pct(summary.recoverableAi)} actionable`,
      valueClass: 'text-emerald-700',
      icon: Sparkles,
      iconClass: 'text-emerald-600',
      cardClass: 'bg-emerald-50/45 border-emerald-200/80',
    },
    {
      label: 'Pending Vendor Action',
      value: formatINR(summary.pendingVendor),
      meta: `${summary.pendingCount} ${summary.pendingCount === 1 ? 'invoice' : 'invoices'} · ${pct(summary.pendingVendor)} missing in 2B`,
      valueClass: 'text-amber-700',
      icon: AlertCircle,
      iconClass: 'text-amber-600',
      cardClass: 'bg-amber-50/45 border-amber-200/80',
    },
  ];

  return (
    <section
      aria-label="ITC Reconciliation Summary"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className={`rounded-xl border p-5 transition-colors ${card.cardClass}`}
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-[13px] font-medium text-slate-600">{card.label}</p>
              <Icon className={`h-4 w-4 shrink-0 ${card.iconClass}`} aria-hidden="true" />
            </div>
            <p
              className={`mt-3 font-mono text-[26px] font-semibold leading-none tracking-tight tabular-nums ${card.valueClass}`}
            >
              {card.value}
            </p>
            <p className="mt-2.5 text-[12px] text-slate-500 tabular-nums">{card.meta}</p>
          </div>
        );
      })}
    </section>
  );
}
