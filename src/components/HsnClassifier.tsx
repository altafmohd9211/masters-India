import { useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  BookmarkCheck,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  classifyItemDescription,
  HSN_EXAMPLES,
  type GstSlab,
  type HsnCandidate,
  type SavedCatalogItem,
} from '../data/hsnData';

interface HsnClassifierProps {
  savedCatalog: SavedCatalogItem[];
  onSaveToCatalog: (item: Omit<SavedCatalogItem, 'id' | 'savedAt'>) => void;
  onRemoveFromCatalog: (id: string) => void;
  onNotify: (title: string, description?: string, tone?: 'success' | 'info' | 'warning') => void;
}

function getSlabBadgeClass(slab: GstSlab): string {
  switch (slab) {
    case '5%':
      return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    case '12%':
      return 'bg-sky-50 text-sky-800 border-sky-200';
    case '18%':
      return 'bg-indigo-50 text-indigo-800 border-indigo-200';
    case '28%':
      return 'bg-rose-50 text-rose-800 border-rose-200';
  }
}

export function HsnClassifier({
  savedCatalog,
  onSaveToCatalog,
  onRemoveFromCatalog,
  onNotify,
}: HsnClassifierProps) {
  const [query, setQuery] = useState(HSN_EXAMPLES[0].label);
  const [activeQuery, setActiveQuery] = useState(HSN_EXAMPLES[0].label);
  const [results, setResults] = useState<HsnCandidate[]>(() =>
    classifyItemDescription(HSN_EXAMPLES[0].label),
  );
  const [isClassifying, setIsClassifying] = useState(false);

  const runClassification = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) {
      onNotify('Enter an item description', 'Paste a line item or pick an example chip.', 'warning');
      return;
    }
    setIsClassifying(true);
    setActiveQuery(trimmed);
    window.setTimeout(() => {
      setResults(classifyItemDescription(trimmed));
      setIsClassifying(false);
    }, 180);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runClassification(query);
  };

  const handleExampleClick = (label: string) => {
    setQuery(label);
    runClassification(label);
  };

  const isCodeSaved = (cand: HsnCandidate) =>
    savedCatalog.some(
      (item) =>
        item.code === cand.code &&
        item.gstSlab === cand.gstSlab &&
        item.inputQuery.toLowerCase() === activeQuery.toLowerCase(),
    );

  const handleSave = (cand: HsnCandidate) => {
    if (isCodeSaved(cand)) {
      onNotify('Already in Master Catalog', `${cand.kind} ${cand.code} is already saved.`, 'info');
      return;
    }
    onSaveToCatalog({
      inputQuery: activeQuery,
      code: cand.code,
      kind: cand.kind,
      description: cand.description,
      gstSlab: cand.gstSlab,
    });
    onNotify(
      `Saved ${cand.kind} ${cand.code}`,
      `Added to Master Catalog (${cand.gstSlab} GST slab).`,
      'success',
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-[24px] font-semibold tracking-tight text-slate-900">
            HSN / SAC Classifier
          </h1>
          <p className="mt-1 text-[13px] text-slate-500">
            Map messy vendor line items to Indian GST tariff codes with slab validation and misclassification checks.
          </p>
        </div>
        <div className="text-[12.5px] font-medium text-slate-600 tabular-nums">
          Saved Catalog:{' '}
          <span className="font-mono font-semibold text-indigo-800">{savedCatalog.length}</span>{' '}
          {savedCatalog.length === 1 ? 'entry' : 'entries'}
        </div>
      </div>

      <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
        <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Paste a messy invoice line item or product description..."
              aria-label="Invoice line item or product description"
              className="w-full rounded-lg border border-slate-200 bg-slate-50/70 py-2.5 pl-10 pr-4 text-[13.5px] text-slate-900 placeholder:text-slate-400 transition-colors focus:border-indigo-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
          </div>
          <button
            type="submit"
            disabled={isClassifying}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-900 px-5 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-indigo-800 disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            {isClassifying ? 'Classifying...' : 'Classify with AI'}
          </button>
        </form>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-[12px] font-medium text-slate-500">Examples:</span>
          {HSN_EXAMPLES.map((example) => {
            const isSelected = activeQuery.toLowerCase() === example.label.toLowerCase();
            return (
              <button
                key={example.label}
                type="button"
                onClick={() => handleExampleClick(example.label)}
                className={`rounded-lg border px-2.5 py-1 text-[12px] font-medium transition-colors whitespace-nowrap ${
                  isSelected
                    ? 'border-indigo-200 bg-indigo-50 text-indigo-800'
                    : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                {example.label}
              </button>
            );
          })}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-8">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="text-[14px] font-semibold text-slate-900">
              Top 3 Ranked Candidates
            </h2>
            <p className="truncate text-[12px] text-slate-500">
              For: <span className="font-medium text-slate-700">&ldquo;{activeQuery}&rdquo;</span>
            </p>
          </div>

          <div className="space-y-3.5">
            {results.map((cand, index) => {
              const saved = isCodeSaved(cand);
              const isTopMatch = index === 0;

              return (
                <article
                  key={`${cand.code}-${cand.gstSlab}-${index}`}
                  className={`rounded-xl border bg-white p-5 transition-colors ${
                    isTopMatch ? 'border-indigo-200 ring-1 ring-indigo-100' : 'border-slate-200'
                  }`}
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[16px] font-semibold text-slate-900 tabular-nums">
                          {cand.kind} {cand.code}
                        </span>
                        <span
                          className={`inline-flex items-center rounded-md border px-2 py-0.5 font-mono text-[11.5px] font-semibold tabular-nums ${getSlabBadgeClass(
                            cand.gstSlab,
                          )}`}
                        >
                          {cand.gstSlab} GST
                        </span>
                        {isTopMatch && (
                          <span className="text-[11.5px] font-semibold text-emerald-700">
                            Best Match
                          </span>
                        )}
                        <span className="text-[12px] text-slate-400">· {cand.chapter}</span>
                      </div>

                      <p className="mt-2 text-[14px] font-medium text-slate-800">
                        {cand.description}
                      </p>
                      <p className="mt-1.5 text-[12.5px] leading-relaxed text-slate-600">
                        {cand.rationale}
                      </p>
                    </div>

                    <div className="flex flex-row items-center justify-between gap-4 sm:flex-col sm:items-end sm:gap-3 shrink-0">
                      <div className="flex items-center gap-2">
                        <div
                          className="h-1.5 w-20 overflow-hidden rounded-full bg-slate-100"
                          aria-hidden="true"
                        >
                          <div
                            className={`h-full rounded-full ${
                              isTopMatch
                                ? 'bg-emerald-600'
                                : cand.confidence >= 70
                                  ? 'bg-indigo-600'
                                  : 'bg-slate-400'
                            }`}
                            style={{ width: `${cand.confidence}%` }}
                          />
                        </div>
                        <span className="font-mono text-[12px] font-semibold text-slate-700 tabular-nums">
                          {cand.confidence}%
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleSave(cand)}
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[12px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                          saved
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-800'
                        }`}
                      >
                        {saved ? (
                          <>
                            <BookmarkCheck className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                            Saved
                          </>
                        ) : (
                          <>
                            <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
                            Save to Master Catalog
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {cand.misclassificationAlert && (
                    <div className="mt-3.5 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50/80 px-3 py-2 text-[12px] text-amber-900">
                      <AlertTriangle
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600"
                        aria-hidden="true"
                      />
                      <span>{cand.misclassificationAlert}</span>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>

        <aside className="lg:col-span-4">
          <div className="sticky top-32 rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <h2 className="text-[14px] font-semibold text-slate-900">
                Master Catalog
              </h2>
              <span className="font-mono text-[12px] font-semibold text-indigo-800 tabular-nums">
                {savedCatalog.length} saved
              </span>
            </div>

            {savedCatalog.length === 0 ? (
              <div className="py-10 text-center">
                <p className="text-[13px] font-medium text-slate-700">No items saved yet</p>
                <p className="mt-1 text-[12px] text-slate-500">
                  Click &ldquo;Save to Master Catalog&rdquo; on any HSN/SAC candidate to build your approved reference list.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-slate-100 max-h-[520px] overflow-y-auto">
                {savedCatalog.map((item) => (
                  <li key={item.id} className="py-3.5 first:pt-3 last:pb-1">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-mono text-[13px] font-semibold text-slate-900 tabular-nums">
                            {item.kind} {item.code}
                          </span>
                          <span
                            className={`rounded border px-1.5 py-0.5 font-mono text-[10.5px] font-semibold tabular-nums ${getSlabBadgeClass(
                              item.gstSlab,
                            )}`}
                          >
                            {item.gstSlab}
                          </span>
                        </div>
                        <p className="mt-1 truncate text-[12.5px] font-medium text-slate-700">
                          {item.inputQuery}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-400">
                          Saved {item.savedAt}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveFromCatalog(item.id)}
                        aria-label={`Remove ${item.kind} ${item.code}`}
                        className="rounded p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-rose-600 shrink-0"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
