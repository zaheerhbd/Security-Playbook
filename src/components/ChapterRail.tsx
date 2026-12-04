import { CheckCircle2, RotateCcw, Search, X } from 'lucide-react';
import type { SecurityRisk, StackLayer } from '../data/securityRisks';

interface ChapterRailProps {
  allRisks: SecurityRisk[];
  filteredRisks: SecurityRisk[];
  activeRiskId: string;
  reviewedIds: Set<string>;
  stackFilter: StackLayer | 'All';
  searchQuery: string;
  onSelectRisk: (id: string) => void;
  onStackFilterChange: (layer: StackLayer | 'All') => void;
  onSearchChange: (value: string) => void;
  onResetFilters: () => void;
  onResetProgress: () => void;
}

const STACK_OPTIONS: Array<StackLayer | 'All'> = [
  'All',
  'Angular',
  'ASP.NET Core',
  'EF Core',
];

export function ChapterRail({
  allRisks,
  filteredRisks,
  activeRiskId,
  reviewedIds,
  stackFilter,
  searchQuery,
  onSelectRisk,
  onStackFilterChange,
  onSearchChange,
  onResetFilters,
  onResetProgress,
}: ChapterRailProps) {
  const completedCount = reviewedIds.size;
  const totalCount = allRisks.length;
  const percent = Math.round((completedCount / totalCount) * 100);

  return (
    <aside
      aria-label="Security Playbook chapters"
      className="bg-white border border-[#E2E8F0] rounded-2xl p-5 flex flex-col gap-5 lg:sticky lg:top-20"
    >
      {/* Progress Summary */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-[#0F172A]">
            Handbook Progress
          </span>
          <span className="font-mono text-xs text-[#475569] tabular-nums">
            {completedCount} of {totalCount} reviewed
          </span>
        </div>
        <div
          className="h-1.5 w-full bg-[#F1F5F9] rounded-full overflow-hidden"
          role="progressbar"
          aria-valuenow={completedCount}
          aria-valuemin={0}
          aria-valuemax={totalCount}
          aria-label="Reviewed chapters"
        >
          <div
            className="h-full bg-[#059669] transition-all duration-200"
            style={{ width: `${percent}%` }}
          />
        </div>
        {completedCount > 0 && (
          <button
            type="button"
            onClick={onResetProgress}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-[#64748B] hover:text-[#0F172A] transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" aria-hidden="true" />
            <span>Reset progress</span>
          </button>
        )}
      </div>

      {/* Search Input */}
      <div className="relative">
        <Search
          className="w-4 h-4 text-[#94A3B8] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
          aria-hidden="true"
        />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search risks (e.g. SQL, CORS)..."
          aria-label="Search security risks"
          className="w-full pl-9 pr-8 py-2 text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-[#0F172A] placeholder:text-[#94A3B8] focus:bg-white focus:outline-none focus:border-[#0284C7] transition-colors"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            aria-label="Clear search"
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#0F172A] cursor-pointer"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Interactive Stack Layer Filter Buttons */}
      <div className="space-y-2">
        <span className="text-[11px] font-medium text-[#64748B]">
          Filter by stack layer
        </span>
        <div className="grid grid-cols-2 gap-1.5" role="group" aria-label="Filter by stack layer">
          {STACK_OPTIONS.map((layer) => {
            const isActive = stackFilter === layer;
            return (
              <button
                key={layer}
                type="button"
                onClick={() => onStackFilterChange(layer)}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-md text-left transition-colors whitespace-nowrap truncate cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] ${
                  isActive
                    ? 'bg-[#0284C7] text-white'
                    : 'bg-[#F8FAFC] text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]'
                }`}
              >
                {layer}
              </button>
            );
          })}
        </div>
      </div>

      {/* Ordered 01-08 Chapter List */}
      <nav aria-label="OWASP risk chapters" className="space-y-1">
        {filteredRisks.length === 0 ? (
          <div className="py-6 px-3 text-center border border-dashed border-[#CBD5E1] rounded-xl bg-[#F8FAFC]">
            <p className="text-xs font-medium text-[#0F172A] mb-1">
              No matching chapters
            </p>
            <p className="text-[11px] text-[#64748B] mb-3">
              Try a different keyword or stack filter.
            </p>
            <button
              type="button"
              onClick={onResetFilters}
              className="text-xs font-medium text-[#0284C7] hover:text-[#0369A1] cursor-pointer"
            >
              Show all 8 risks
            </button>
          </div>
        ) : (
          filteredRisks.map((risk) => {
            const isActive = risk.id === activeRiskId;
            const isReviewed = reviewedIds.has(risk.id);
            return (
              <button
                key={risk.id}
                type="button"
                onClick={() => onSelectRisk(risk.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full flex items-start gap-3 px-3 py-2.5 rounded-lg text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] ${
                  isActive
                    ? 'bg-[#F0F9FF] text-[#0F172A] ring-1 ring-inset ring-[#BAE6FD]'
                    : 'text-[#334155] hover:bg-[#F8FAFC]'
                }`}
              >
                <span
                  className={`font-mono text-xs font-semibold tabular-nums mt-0.5 shrink-0 ${
                    isActive ? 'text-[#0284C7]' : 'text-[#94A3B8]'
                  }`}
                >
                  {risk.chapterNumber}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-xs font-semibold truncate ${
                        isActive ? 'text-[#0F172A]' : 'text-[#1E293B]'
                      }`}
                    >
                      {risk.shortTitle}
                    </span>
                    {isReviewed && (
                      <CheckCircle2
                        className="w-3.5 h-3.5 text-[#059669] shrink-0"
                        aria-label="Reviewed"
                      />
                    )}
                  </div>
                  <p className="text-[11px] text-[#64748B] truncate mt-0.5">
                    {risk.layers.join(' · ')}
                  </p>
                </div>
              </button>
            );
          })
        )}
      </nav>
    </aside>
  );
}
