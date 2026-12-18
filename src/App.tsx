import { useCallback, useEffect, useMemo, useState } from 'react';
import { TopBar, type WorkspaceTab } from './components/TopBar';
import { KpiCards } from './components/KpiCards';
import { InvoiceTable } from './components/InvoiceTable';
import { ReviewDrawer } from './components/ReviewDrawer';
import { ToastContainer } from './components/ToastContainer';
import { HsnClassifier } from './components/HsnClassifier';
import { NoticeDecoder } from './components/NoticeDecoder';
import { createInitialDatasets, FILING_PERIODS } from './data/mockInvoices';
import type { SavedCatalogItem } from './data/hsnData';
import type { FilingPeriodId, FilterTab, InvoiceRecord, ToastItem } from './types/recon';
import { exportInvoicesToCsv, formatINR } from './utils/formatters';

const CATALOG_STORAGE_KEY = 'reconai-hsn-master-catalog-v1';

function loadInitialCatalog(): SavedCatalogItem[] {
  try {
    const raw = window.localStorage.getItem(CATALOG_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [workspaceTab, setWorkspaceTab] = useState<WorkspaceTab>('reconciliation');
  const [savedCatalog, setSavedCatalog] = useState<SavedCatalogItem[]>(loadInitialCatalog);
  const [datasets, setDatasets] = useState<Record<FilingPeriodId, InvoiceRecord[]>>(() =>
    createInitialDatasets(),
  );
  const [selectedPeriodId, setSelectedPeriodId] = useState<FilingPeriodId>('nov-2026');
  const [activeTab, setActiveTab] = useState<FilterTab>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CATALOG_STORAGE_KEY, JSON.stringify(savedCatalog));
    } catch {
      // ignore storage quota errors
    }
  }, [savedCatalog]);

  const currentPeriod = useMemo(
    () => FILING_PERIODS.find((p) => p.id === selectedPeriodId) ?? FILING_PERIODS[0],
    [selectedPeriodId],
  );

  const currentInvoices = datasets[selectedPeriodId];

  const pushToast = useCallback(
    (title: string, description?: string, tone: ToastItem['tone'] = 'success') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-2), { id, title, description, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 3800);
    },
    [],
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const kpiSummary = useMemo(() => {
    let totalItc = 0;
    let exactMatches = 0;
    let recoverableAi = 0;
    let pendingVendor = 0;
    let exactCount = 0;
    let recoverableCount = 0;
    let pendingCount = 0;

    for (const inv of currentInvoices) {
      totalItc += inv.kpiItcAmount;
      if (inv.status === 'exact_match' || inv.status === 'matched') {
        exactMatches += inv.kpiItcAmount;
        exactCount += 1;
      } else if (inv.status === 'ai_fuzzy' || inv.status === 'value_mismatch') {
        recoverableAi += inv.kpiItcAmount;
        recoverableCount += 1;
      } else if (inv.status === 'missing_2b') {
        pendingVendor += inv.kpiItcAmount;
        pendingCount += 1;
      }
    }

    return {
      totalItc,
      exactMatches,
      recoverableAi,
      pendingVendor,
      totalCount: currentInvoices.length,
      exactCount,
      recoverableCount,
      pendingCount,
    };
  }, [currentInvoices]);

  const filteredInvoices = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return currentInvoices.filter((inv) => {
      const matchesTab =
        activeTab === 'all' ||
        (activeTab === 'exact_match'
          ? inv.status === 'exact_match' || inv.status === 'matched'
          : inv.status === activeTab);

      if (!matchesTab) return false;
      if (!query) return true;

      return (
        inv.vendorName.toLowerCase().includes(query) ||
        inv.gstin.toLowerCase().includes(query) ||
        inv.pr.invoiceNo.toLowerCase().includes(query) ||
        (inv.gstr2b?.invoiceNo.toLowerCase().includes(query) ?? false) ||
        inv.mismatchType.toLowerCase().includes(query)
      );
    });
  }, [currentInvoices, activeTab, searchQuery]);

  const selectedInvoice = useMemo(
    () => currentInvoices.find((inv) => inv.id === selectedInvoiceId) ?? null,
    [currentInvoices, selectedInvoiceId],
  );

  const hasModifications = useMemo(() => {
    const initial = createInitialDatasets()[selectedPeriodId];
    return currentInvoices.some((inv, idx) => inv.status !== initial[idx]?.status);
  }, [currentInvoices, selectedPeriodId]);

  const handleSelectPeriod = (periodId: FilingPeriodId) => {
    setSelectedPeriodId(periodId);
    setActiveTab('all');
    setSearchQuery('');
    setSelectedInvoiceId(null);
  };

  const handleApproveMatch = (invoiceId: string) => {
    const target = currentInvoices.find((i) => i.id === invoiceId);
    if (!target) return;

    setDatasets((prev) => ({
      ...prev,
      [selectedPeriodId]: prev[selectedPeriodId].map((inv) =>
        inv.id === invoiceId
          ? {
              ...inv,
              status: 'matched',
              approvedAt: new Date().toLocaleDateString('en-IN', {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
              }),
            }
          : inv,
      ),
    }));

    pushToast(
      `Matched: ${target.pr.invoiceNo}`,
      `${formatINR(target.kpiItcAmount)} moved to Exact Matches for ${currentPeriod.label}.`,
      'success',
    );
  };

  const handleRevertMatch = (invoiceId: string) => {
    const target = currentInvoices.find((i) => i.id === invoiceId);
    if (!target) return;

    setDatasets((prev) => ({
      ...prev,
      [selectedPeriodId]: prev[selectedPeriodId].map((inv) =>
        inv.id === invoiceId
          ? {
              ...inv,
              status: inv.originalStatus,
              approvedAt: undefined,
            }
          : inv,
      ),
    }));

    pushToast(
      `Reverted ${target.pr.invoiceNo}`,
      'Invoice returned to its original reconciliation queue.',
      'info',
    );
  };

  const handleResetDemo = () => {
    const fresh = createInitialDatasets();
    setDatasets((prev) => ({
      ...prev,
      [selectedPeriodId]: fresh[selectedPeriodId],
    }));
    setSelectedInvoiceId(null);
    pushToast('Demo data restored', `${currentPeriod.label} reset to initial state.`, 'info');
  };

  const handleExportCsv = () => {
    exportInvoicesToCsv(filteredInvoices, currentPeriod.label);
    pushToast(
      'CSV exported',
      `Downloaded ${filteredInvoices.length} invoices for ${currentPeriod.label}.`,
      'info',
    );
  };

  const handleSaveToCatalog = (item: Omit<SavedCatalogItem, 'id' | 'savedAt'>) => {
    const newItem: SavedCatalogItem = {
      ...item,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      savedAt: new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
    };
    setSavedCatalog((prev) => [newItem, ...prev]);
  };

  const handleRemoveFromCatalog = (id: string) => {
    const target = savedCatalog.find((entry) => entry.id === id);
    setSavedCatalog((prev) => prev.filter((entry) => entry.id !== id));
    if (target) {
      pushToast('Removed from catalog', `${target.kind} ${target.code} removed.`, 'info');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <TopBar
        periods={FILING_PERIODS}
        selectedPeriodId={selectedPeriodId}
        onSelectPeriod={handleSelectPeriod}
        onExportCsv={handleExportCsv}
        workspaceTab={workspaceTab}
        onWorkspaceTabChange={setWorkspaceTab}
        catalogCount={savedCatalog.length}
      />

      <main className="mx-auto max-w-[1360px] px-4 py-7 sm:px-6 lg:px-8">
        <div className={workspaceTab === 'reconciliation' ? '' : 'hidden'}>
          <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-[24px] font-semibold tracking-tight text-slate-900">
                GSTR-2B Reconciliation
              </h1>
              <p className="mt-1 text-[13px] text-slate-500">
                {currentPeriod.companyName}
                <span className="mx-2 text-slate-300" aria-hidden="true">
                  ·
                </span>
                <span className="font-mono text-[12px] tabular-nums">
                  {currentPeriod.companyGstin}
                </span>
              </p>
            </div>
            <p className="text-[12.5px] text-slate-500 tabular-nums">
              GSTR-2B generated {currentPeriod.gstr2bGeneratedOn}
              <span className="mx-2 text-slate-300" aria-hidden="true">
                ·
              </span>
              GSTR-3B due {currentPeriod.dueDateGstr3b}
            </p>
          </div>

          <div className="space-y-6">
            <KpiCards summary={kpiSummary} />

            <InvoiceTable
              invoices={currentInvoices}
              filteredInvoices={filteredInvoices}
              activeTab={activeTab}
              searchQuery={searchQuery}
              selectedInvoiceId={selectedInvoiceId}
              hasModifications={hasModifications}
              onTabChange={setActiveTab}
              onSearchChange={setSearchQuery}
              onReview={(id) => setSelectedInvoiceId(id)}
              onResetDemo={handleResetDemo}
            />
          </div>
        </div>

        <div className={workspaceTab === 'hsn_classifier' ? '' : 'hidden'}>
          <HsnClassifier
            savedCatalog={savedCatalog}
            onSaveToCatalog={handleSaveToCatalog}
            onRemoveFromCatalog={handleRemoveFromCatalog}
            onNotify={pushToast}
          />
        </div>

        <div className={workspaceTab === 'notice_decoder' ? '' : 'hidden'}>
          <NoticeDecoder onNotify={pushToast} />
        </div>
      </main>

      {workspaceTab === 'reconciliation' && (
        <ReviewDrawer
          invoice={selectedInvoice}
          period={currentPeriod}
          onClose={() => setSelectedInvoiceId(null)}
          onApproveMatch={handleApproveMatch}
          onRevertMatch={handleRevertMatch}
          onNotify={pushToast}
        />
      )}

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
