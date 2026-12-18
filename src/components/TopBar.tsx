import { Calendar, ChevronDown, Download, FileCheck2, FileSearch, Tag } from 'lucide-react';
import type { FilingPeriodConfig, FilingPeriodId } from '../types/recon';

export type WorkspaceTab = 'reconciliation' | 'hsn_classifier' | 'notice_decoder';

interface TopBarProps {
  periods: FilingPeriodConfig[];
  selectedPeriodId: FilingPeriodId;
  onSelectPeriod: (periodId: FilingPeriodId) => void;
  onExportCsv: () => void;
  workspaceTab: WorkspaceTab;
  onWorkspaceTabChange: (tab: WorkspaceTab) => void;
  catalogCount: number;
}

const WORKSPACE_TABS: Array<{
  id: WorkspaceTab;
  label: string;
  icon: typeof FileCheck2;
}> = [
  { id: 'reconciliation', label: 'Reconciliation', icon: FileCheck2 },
  { id: 'hsn_classifier', label: 'HSN / SAC Classifier', icon: Tag },
  { id: 'notice_decoder', label: 'Notice Decoder', icon: FileSearch },
];

export function TopBar({
  periods,
  selectedPeriodId,
  onSelectPeriod,
  onExportCsv,
  workspaceTab,
  onWorkspaceTabChange,
  catalogCount,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3 shrink-0">
          <div
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-900 text-white"
            aria-hidden="true"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
              <path
                d="M5 7h9M5 12h6M5 17h4"
                stroke="currentColor"
                strokeWidth="2.1"
                strokeLinecap="round"
              />
              <path
                d="M14 14.5l2.3 2.3L20.5 11.5"
                stroke="#34d399"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <span className="text-[17px] font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
            ReconAI
          </span>
          <span className="hidden sm:inline-flex items-center rounded-md border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 whitespace-nowrap shrink-0">
            Live Demo • Mock Data
          </span>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="relative">
            <Calendar
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500"
              aria-hidden="true"
            />
            <select
              aria-label="Filing Period"
              value={selectedPeriodId}
              onChange={(e) => onSelectPeriod(e.target.value as FilingPeriodId)}
              className="appearance-none rounded-lg border border-slate-200 bg-white py-2 pl-8 pr-8 text-[13px] font-medium text-slate-800 transition-colors hover:border-slate-300 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-100 whitespace-nowrap"
            >
              {periods.map((period) => (
                <option key={period.id} value={period.id}>
                  {period.label}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
          </div>

          {workspaceTab === 'reconciliation' && (
            <button
              type="button"
              onClick={onExportCsv}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-900 px-3.5 py-2 text-[13px] font-medium text-white transition-colors hover:bg-indigo-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Export CSV</span>
            </button>
          )}
        </div>
      </div>

      <div className="border-t border-slate-100 bg-slate-50/70">
        <nav
          aria-label="Workspace modules"
          className="mx-auto flex max-w-[1360px] items-center gap-1 overflow-x-auto px-4 sm:px-6 lg:px-8"
        >
          {WORKSPACE_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = workspaceTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => onWorkspaceTabChange(tab.id)}
                className={`relative inline-flex items-center gap-2 px-3.5 py-2.5 text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-600 ${
                  isActive
                    ? 'text-indigo-900'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon
                  className={`h-3.5 w-3.5 ${isActive ? 'text-indigo-700' : 'text-slate-400'}`}
                  aria-hidden="true"
                />
                <span>{tab.label}</span>
                {tab.id === 'hsn_classifier' && catalogCount > 0 && (
                  <span className="font-mono text-[11px] font-semibold text-indigo-700 tabular-nums">
                    ({catalogCount})
                  </span>
                )}
                {isActive && (
                  <span
                    className="absolute inset-x-0 bottom-0 h-0.5 bg-indigo-900"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
