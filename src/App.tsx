import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDownRight, ArrowRight, CheckCircle2 } from 'lucide-react';
import { ChapterRail } from './components/ChapterRail';
import { IllustratedFrame } from './components/IllustratedFrame';
import { PlaybookStage } from './components/PlaybookStage';
import { TopNav } from './components/TopNav';
import {
  PLAYBOOK_ASSETS,
  SECURITY_RISKS,
  type StackLayer,
} from './data/securityRisks';

const STORAGE_KEY = 'security-playbook-reviewed-v1';

function loadReviewedIds(): Set<string> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      const validIds = new Set(SECURITY_RISKS.map((r) => r.id));
      return new Set(parsed.filter((id): id is string => typeof id === 'string' && validIds.has(id)));
    }
  } catch {
    // Ignore storage read failures in restricted contexts
  }
  return new Set();
}

export default function App() {
  const [activeRiskId, setActiveRiskId] = useState<string>(SECURITY_RISKS[0].id);
  const [revealedIds, setRevealedIds] = useState<Set<string>>(() => new Set());
  const [reviewedIds, setReviewedIds] = useState<Set<string>>(loadReviewedIds);
  const [stackFilter, setStackFilter] = useState<StackLayer | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeCodeTab, setActiveCodeTab] = useState<number>(0);
  const [flowPreviewMode, setFlowPreviewMode] = useState<'vulnerable' | 'secured'>('secured');

  const playbookRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(reviewedIds)));
    } catch {
      // Ignore storage write failures
    }
  }, [reviewedIds]);

  const filteredRisks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return SECURITY_RISKS.filter((risk) => {
      const matchesLayer =
        stackFilter === 'All' || risk.layers.includes(stackFilter);
      if (!matchesLayer) return false;
      if (!query) return true;
      return (
        risk.title.toLowerCase().includes(query) ||
        risk.owaspCode.toLowerCase().includes(query) ||
        risk.oneLiner.toLowerCase().includes(query) ||
        risk.layers.some((layer) => layer.toLowerCase().includes(query))
      );
    });
  }, [searchQuery, stackFilter]);

  const activeRiskIndex = useMemo(
    () => SECURITY_RISKS.findIndex((r) => r.id === activeRiskId),
    [activeRiskId]
  );

  const activeRisk = SECURITY_RISKS[activeRiskIndex] ?? SECURITY_RISKS[0];
  const isRevealed = revealedIds.has(activeRisk.id);
  const isReviewed = reviewedIds.has(activeRisk.id);
  const allCompleted = reviewedIds.size === SECURITY_RISKS.length;

  const nextUnreadRisk = useMemo(
    () => SECURITY_RISKS.find((r) => !reviewedIds.has(r.id)) ?? SECURITY_RISKS[0],
    [reviewedIds]
  );

  const scrollToPlaybook = () => {
    playbookRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSelectRisk = (id: string, shouldScroll = false) => {
    setActiveRiskId(id);
    setActiveCodeTab(0);
    setFlowPreviewMode('secured');
    if (shouldScroll) {
      window.requestAnimationFrame(() => scrollToPlaybook());
    }
  };

  const handleToggleReveal = () => {
    setRevealedIds((prev) => {
      const next = new Set(prev);
      if (next.has(activeRisk.id)) {
        next.delete(activeRisk.id);
      } else {
        next.add(activeRisk.id);
        setFlowPreviewMode('secured');
      }
      return next;
    });
  };

  const handleToggleReviewed = () => {
    setReviewedIds((prev) => {
      const next = new Set(prev);
      if (next.has(activeRisk.id)) {
        next.delete(activeRisk.id);
      } else {
        next.add(activeRisk.id);
      }
      return next;
    });
  };

  const handlePrevious = () => {
    if (activeRiskIndex > 0) {
      handleSelectRisk(SECURITY_RISKS[activeRiskIndex - 1].id, true);
    }
  };

  const handleNext = () => {
    if (activeRiskIndex < SECURITY_RISKS.length - 1) {
      handleSelectRisk(SECURITY_RISKS[activeRiskIndex + 1].id, true);
    }
  };

  const handlePrimaryJump = () => {
    handleSelectRisk(nextUnreadRisk.id, true);
  };

  const handleResetFilters = () => {
    setStackFilter('All');
    setSearchQuery('');
  };

  const handleResetProgress = () => {
    setReviewedIds(new Set());
  };

  const primaryActionLabel = allCompleted
    ? 'Review Chapter 01'
    : reviewedIds.size === 0
      ? 'Start Chapter 01'
      : `Continue Chapter ${nextUnreadRisk.chapterNumber}`;

  return (
    <div id="top" className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col">
      <TopNav
        primaryActionLabel={primaryActionLabel}
        onPrimaryAction={handlePrimaryJump}
      />

      <main className="flex-1">
        {/* Editorial Hero Section */}
        <section className="border-b border-[#E2E8F0] bg-white">
          <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
              <div className="lg:col-span-7 flex flex-col justify-center">
                <p className="text-xs font-medium text-[#64748B] mb-3">
                  OWASP Top 10 Essentials · Angular, ASP.NET Core Web API &amp; EF Core
                </p>

                <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-tight text-[#0F172A] leading-[1.12] mb-4 max-w-2xl">
                  Web security explained in plain English, fixed in real code
                </h1>

                <p className="text-base sm:text-[17px] text-[#475569] leading-relaxed max-w-xl mb-7">
                  Meet Sam and Maya. In each chapter, Sam walks through a common web
                  vulnerability without confusing jargon—then click{' '}
                  <span className="font-semibold text-[#0F172A]">Show Answer</span>{' '}
                  to see Maya’s practical fix and side-by-side Vulnerable vs. Fixed code.
                </p>

                <div className="flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={handlePrimaryJump}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
                  >
                    <span>{primaryActionLabel}</span>
                    <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </button>

                  <a
                    href="#all-risks"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#334155] hover:text-[#0F172A] transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Browse all 8 risks</span>
                    <ArrowDownRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </a>
                </div>

                {/* Quiet unboxed handbook facts */}
                <div className="mt-8 pt-6 border-t border-[#E2E8F0] grid grid-cols-3 gap-4 max-w-lg">
                  <div>
                    <p className="font-mono text-lg font-semibold text-[#0F172A] tabular-nums">
                      08
                    </p>
                    <p className="text-xs text-[#64748B]">Core OWASP risks</p>
                  </div>
                  <div>
                    <p className="font-mono text-lg font-semibold text-[#0F172A] tabular-nums">
                      16
                    </p>
                    <p className="text-xs text-[#64748B]">Code diff pairs</p>
                  </div>
                  <div>
                    <p className="font-mono text-lg font-semibold text-[#059669] tabular-nums">
                      {reviewedIds.size}/8
                    </p>
                    <p className="text-xs text-[#64748B]">Chapters reviewed</p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 flex">
                <div className="w-full rounded-2xl overflow-hidden border border-[#E2E8F0] bg-[#F8FAFC] flex items-center justify-center">
                  <IllustratedFrame
                    src={PLAYBOOK_ASSETS.heroDuo}
                    alt="Illustrated comic scene of Sam the developer and Maya the security mentor reviewing the Security Playbook together"
                    fallbackTitle="Sam & Maya — Security Playbook Guides"
                    variant="hero"
                    className="w-full h-full object-cover aspect-[4/3] lg:aspect-auto"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Main Interactive Playbook Workspace */}
        <section
          id="playbook"
          ref={playbookRef}
          aria-label="Interactive Security Playbook Reader"
          className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 scroll-mt-16"
        >
          {/* Celebratory Mastery Strip when all 8 chapters are reviewed */}
          {allCompleted && (
            <div className="mb-8 bg-white border border-[#A7F3D0] rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-5">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-xl overflow-hidden border border-[#A7F3D0] bg-[#ECFDF5] shrink-0">
                  <IllustratedFrame
                    src={PLAYBOOK_ASSETS.samAha}
                    alt="Sam smiling brightly with a lightbulb and checkmark after completing all chapters"
                    fallbackTitle="All chapters reviewed"
                    variant="aha"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#059669] mb-0.5">
                    Playbook Complete · 8 of 8 Reviewed
                  </p>
                  <h2 className="font-display text-lg font-bold text-[#0F172A]">
                    You’ve reviewed every core OWASP risk in the handbook
                  </h2>
                  <p className="text-xs sm:text-sm text-[#475569]">
                    Revisit any chapter anytime to copy Angular or ASP.NET Core remediation snippets during code reviews.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleResetProgress}
                className="px-4 py-2 text-xs font-medium text-[#0F172A] bg-[#F8FAFC] border border-[#E2E8F0] hover:bg-[#F1F5F9] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Start Fresh
              </button>
            </div>
          )}

          <div className="flex flex-col lg:flex-row items-start gap-8">
            <div className="w-full lg:w-[300px] shrink-0">
              <ChapterRail
                allRisks={SECURITY_RISKS}
                filteredRisks={filteredRisks}
                activeRiskId={activeRisk.id}
                reviewedIds={reviewedIds}
                stackFilter={stackFilter}
                searchQuery={searchQuery}
                onSelectRisk={(id) => handleSelectRisk(id, false)}
                onStackFilterChange={setStackFilter}
                onSearchChange={setSearchQuery}
                onResetFilters={handleResetFilters}
                onResetProgress={handleResetProgress}
              />
            </div>

            <div className="flex-1 min-w-0 w-full">
              <PlaybookStage
                risk={activeRisk}
                totalCount={SECURITY_RISKS.length}
                isRevealed={isRevealed}
                isReviewed={isReviewed}
                activeCodeTab={activeCodeTab}
                flowPreviewMode={flowPreviewMode}
                hasPrevious={activeRiskIndex > 0}
                hasNext={activeRiskIndex < SECURITY_RISKS.length - 1}
                onToggleReveal={handleToggleReveal}
                onToggleReviewed={handleToggleReviewed}
                onSelectCodeTab={setActiveCodeTab}
                onToggleFlowPreview={setFlowPreviewMode}
                onPrevious={handlePrevious}
                onNext={handleNext}
              />
            </div>
          </div>
        </section>

        {/* All 8 Risks Quick Index */}
        <section
          id="all-risks"
          aria-labelledby="all-risks-heading"
          className="border-t border-[#E2E8F0] bg-white scroll-mt-16"
        >
          <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
              <div>
                <h2
                  id="all-risks-heading"
                  className="font-display text-2xl font-bold text-[#0F172A] mb-1.5"
                >
                  Complete Risk Directory
                </h2>
                <p className="text-sm text-[#475569]">
                  Jump straight to any OWASP vulnerability and inspect its Angular or ASP.NET Core remediation.
                </p>
              </div>
              <span className="text-xs font-mono text-[#64748B] tabular-nums">
                {SECURITY_RISKS.length} chapters · Click any entry to read
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {SECURITY_RISKS.map((risk) => {
                const isSelected = risk.id === activeRisk.id;
                const isDone = reviewedIds.has(risk.id);
                return (
                  <button
                    key={risk.id}
                    type="button"
                    onClick={() => handleSelectRisk(risk.id, true)}
                    className={`group text-left p-5 rounded-xl border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] ${
                      isSelected
                        ? 'border-[#0284C7] bg-[#F0F9FF]/60'
                        : 'border-[#E2E8F0] bg-[#F8FAFC]/50 hover:bg-[#F8FAFC] hover:border-[#CBD5E1]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3 mb-2">
                      <div className="flex items-center gap-2 text-xs text-[#64748B]">
                        <span className="font-mono font-semibold text-[#0284C7] tabular-nums">
                          {risk.chapterNumber}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{risk.owaspCode}</span>
                        <span aria-hidden="true">·</span>
                        <span>{risk.layers.join(' / ')}</span>
                      </div>
                      {isDone && (
                        <CheckCircle2
                          className="w-4 h-4 text-[#059669] shrink-0"
                          aria-label="Reviewed"
                        />
                      )}
                    </div>
                    <h3 className="font-display text-base font-semibold text-[#0F172A] group-hover:text-[#0284C7] transition-colors mb-1">
                      {risk.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
                      {risk.oneLiner}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section
          id="how-it-works"
          aria-labelledby="how-it-works-heading"
          className="border-t border-[#E2E8F0] bg-[#F8FAFC] scroll-mt-16"
        >
          <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14">
            <h2
              id="how-it-works-heading"
              className="font-display text-2xl font-bold text-[#0F172A] mb-8"
            >
              How to Use This Playbook
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white border border-[#E2E8F0] rounded-xl p-6">
                <span className="font-mono text-xs font-semibold text-[#0284C7] tabular-nums">
                  01. Read the Risk
                </span>
                <h3 className="font-display text-lg font-semibold text-[#0F172A] mt-2 mb-2">
                  Start with Sam’s plain-English story
                </h3>
                <p className="text-sm text-[#475569] leading-relaxed">
                  Every chapter opens with a real scenario a developer hits in Angular or ASP.NET Core, an everyday analogy, and the broken request flow.
                </p>
              </div>

              <div className="bg-white border border-[#E2E8F0] rounded-xl p-6">
                <span className="font-mono text-xs font-semibold text-[#0284C7] tabular-nums">
                  02. Click Show Answer
                </span>
                <h3 className="font-display text-lg font-semibold text-[#0F172A] mt-2 mb-2">
                  Unlock Maya’s practical fix
                </h3>
                <p className="text-sm text-[#475569] leading-relaxed">
                  Take a second to guess the fix, then click Show Answer. Maya walks through the golden rule and concrete steps without security jargon.
                </p>
              </div>

              <div className="bg-white border border-[#E2E8F0] rounded-xl p-6">
                <span className="font-mono text-xs font-semibold text-[#0284C7] tabular-nums">
                  03. Compare &amp; Copy Code
                </span>
                <h3 className="font-display text-lg font-semibold text-[#0F172A] mt-2 mb-2">
                  Apply side-by-side diffs
                </h3>
                <p className="text-sm text-[#475569] leading-relaxed">
                  Inspect the highlighted Vulnerable vs. Fixed code for EF Core, ASP.NET Core Web API, and Angular, then copy the safe pattern straight into your PR.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#E2E8F0] bg-white">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[#64748B]">
          <span>
            Security Playbook · Practical OWASP Remediation Guide for Angular &amp; ASP.NET Core Developers
          </span>
          <a
            href="#top"
            className="font-medium text-[#334155] hover:text-[#0F172A] transition-colors"
          >
            Back to top
          </a>
        </div>
      </footer>
    </div>
  );
}
