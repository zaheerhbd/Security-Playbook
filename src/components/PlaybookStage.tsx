import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  Eye,
  EyeOff,
  Lightbulb,
  ShieldCheck,
} from 'lucide-react';
import { motion } from 'motion/react';
import { PLAYBOOK_ASSETS, type SecurityRisk } from '../data/securityRisks';
import { CodeComparisonPanel } from './CodeComparisonPanel';
import { IllustratedFrame } from './IllustratedFrame';
import { RequestFlowDiagram } from './RequestFlowDiagram';

interface PlaybookStageProps {
  risk: SecurityRisk;
  totalCount: number;
  isRevealed: boolean;
  isReviewed: boolean;
  activeCodeTab: number;
  flowPreviewMode: 'vulnerable' | 'secured';
  hasPrevious: boolean;
  hasNext: boolean;
  onToggleReveal: () => void;
  onToggleReviewed: () => void;
  onSelectCodeTab: (index: number) => void;
  onToggleFlowPreview: (mode: 'vulnerable' | 'secured') => void;
  onPrevious: () => void;
  onNext: () => void;
}

export function PlaybookStage({
  risk,
  totalCount,
  isRevealed,
  isReviewed,
  activeCodeTab,
  flowPreviewMode,
  hasPrevious,
  hasNext,
  onToggleReveal,
  onToggleReviewed,
  onSelectCodeTab,
  onToggleFlowPreview,
  onPrevious,
  onNext,
}: PlaybookStageProps) {
  return (
    <article
      aria-labelledby={`risk-heading-${risk.id}`}
      className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 lg:p-10"
    >
      {/* Chapter Header — Zero-Pill Editorial Metadata */}
      <header className="pb-6 border-b border-[#E2E8F0]">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#64748B]">
            <span className="font-mono font-semibold text-[#0284C7] tabular-nums">
              Chapter {risk.chapterNumber} of 0{totalCount}
            </span>
            <span aria-hidden="true">·</span>
            <span>{risk.owaspCode}</span>
            <span aria-hidden="true">·</span>
            <span>{risk.layers.join(' / ')}</span>
            <span aria-hidden="true">·</span>
            <span
              className={
                risk.severity === 'Critical'
                  ? 'font-medium text-[#DC2626]'
                  : 'font-medium text-[#0F172A]'
              }
            >
              {risk.severity} Severity
            </span>
          </div>

          <button
            type="button"
            onClick={onToggleReviewed}
            className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] ${
              isReviewed
                ? 'bg-[#ECFDF5] border-[#A7F3D0] text-[#059669]'
                : 'bg-white border-[#E2E8F0] text-[#475569] hover:border-[#CBD5E1] hover:text-[#0F172A]'
            }`}
          >
            {isReviewed ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Reviewed</span>
              </>
            ) : (
              <>
                <Circle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Mark as Reviewed</span>
              </>
            )}
          </button>
        </div>

        <h2
          id={`risk-heading-${risk.id}`}
          className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0F172A] mb-2"
        >
          {risk.chapterNumber}. {risk.title}
        </h2>
        <p className="text-base text-[#475569] leading-relaxed max-w-3xl">
          {risk.oneLiner}
        </p>
      </header>

      {/* STAGE 1: THE PROBLEM — SAM'S COMIC EXPLANATION */}
      <section className="py-8 space-y-6" aria-label="What is the security risk">
        <div className="flex flex-col sm:flex-row items-start gap-5">
          <div className="shrink-0 flex sm:flex-col items-center gap-3 sm:gap-2">
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl overflow-hidden border border-[#E2E8F0] bg-[#F8FAFC] shrink-0">
              <IllustratedFrame
                src={PLAYBOOK_ASSETS.samProblem}
                alt="Sam, a puzzled software developer scratching his head beside an unlocked padlock"
                fallbackTitle="Sam (Developer)"
                variant="sam"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="sm:text-center">
              <p className="text-xs font-semibold text-[#0F172A]">Sam</p>
              <p className="text-[11px] text-[#64748B]">Full-Stack Dev</p>
            </div>
          </div>

          <div className="flex-1 min-w-0 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-5">
            <p className="text-xs font-semibold text-[#DC2626] mb-1.5">
              What’s the issue?
            </p>
            <h3 className="font-display text-lg sm:text-xl font-semibold text-[#0F172A] mb-2.5">
              {risk.problem.headline}
            </h3>
            <p className="text-[15px] text-[#0F172A] leading-relaxed mb-4">
              “{risk.problem.samQuote}”
            </p>
            <p className="text-sm text-[#475569] leading-relaxed max-w-[70ch]">
              {risk.problem.plainExplanation}
            </p>
          </div>
        </div>

        {/* Analogy + Real-World Impact in Clean 2-Column Editorial Split */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="border border-[#E2E8F0] rounded-xl p-5 bg-white">
            <div className="flex items-center gap-2 mb-2">
              <Lightbulb className="w-4 h-4 text-[#0284C7] shrink-0" aria-hidden="true" />
              <h4 className="text-sm font-semibold text-[#0F172A]">
                In Everyday Terms: {risk.problem.analogyTitle}
              </h4>
            </div>
            <p className="text-sm text-[#475569] leading-relaxed">
              {risk.problem.analogyText}
            </p>
          </div>

          <div className="border border-[#E2E8F0] rounded-xl p-5 bg-white">
            <h4 className="text-sm font-semibold text-[#0F172A] mb-2.5">
              What Goes Wrong in Production
            </h4>
            <ul className="space-y-2 text-sm text-[#475569] leading-relaxed">
              {risk.problem.realWorldImpact.map((point, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span
                    className="font-mono text-xs text-[#DC2626] font-semibold mt-0.5 tabular-nums shrink-0"
                    aria-hidden="true"
                  >
                    0{idx + 1}
                  </span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Live Request Flow Diagram */}
        <RequestFlowDiagram
          vulnerableFlow={risk.problem.vulnerableFlow}
          securedFlow={risk.solution.securedFlow}
          isRevealed={isRevealed}
          previewMode={flowPreviewMode}
          onTogglePreview={onToggleFlowPreview}
        />

        {/* FOCAL CTA: CLICK ANSWER / REVEAL SOLUTION */}
        <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-[#E2E8F0]">
          <div className="space-y-0.5 pt-4 sm:pt-4">
            <p className="text-sm font-semibold text-[#0F172A]">
              {isRevealed ? 'Solution unlocked' : 'Ready for the practical fix?'}
            </p>
            <p className="text-xs text-[#64748B]">
              {isRevealed
                ? 'Maya explains the fix below with side-by-side Angular and .NET remediation code.'
                : 'Click Answer to hear Maya’s plain-language solution and inspect side-by-side code.'}
            </p>
          </div>

          <div className="pt-0 sm:pt-4">
            <button
              type="button"
              onClick={onToggleReveal}
              aria-expanded={isRevealed}
              className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] ${
                isRevealed
                  ? 'bg-[#F1F5F9] text-[#0F172A] hover:bg-[#E2E8F0]'
                  : 'bg-[#0284C7] text-white hover:bg-[#0369A1]'
              }`}
            >
              {isRevealed ? (
                <>
                  <EyeOff className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Hide Answer</span>
                </>
              ) : (
                <>
                  <Eye className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Show Answer &amp; Fix</span>
                </>
              )}
            </button>
          </div>
        </div>
      </section>

      {/* STAGE 2: THE SOLUTION — MAYA'S PRACTICAL EXPLANATION & SIDE-BY-SIDE CODE */}
      {isRevealed && (
        <motion.section
          key={`solution-${risk.id}`}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="pt-8 pb-6 border-t border-[#E2E8F0] space-y-6"
          aria-label="How to solve this security risk"
        >
          <div className="flex flex-col sm:flex-row items-start gap-5">
            <div className="shrink-0 flex sm:flex-col items-center gap-3 sm:gap-2">
              <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-xl overflow-hidden border border-[#A7F3D0] bg-[#ECFDF5] shrink-0">
                <IllustratedFrame
                  src={PLAYBOOK_ASSETS.mayaSolution}
                  alt="Maya, a confident security mentor smiling and gesturing toward a green shield"
                  fallbackTitle="Maya (Security Mentor)"
                  variant="maya"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="sm:text-center">
                <p className="text-xs font-semibold text-[#0F172A]">Maya</p>
                <p className="text-[11px] text-[#059669]">Security Mentor</p>
              </div>
            </div>

            <div className="flex-1 min-w-0 bg-[#ECFDF5]/50 border border-[#A7F3D0] rounded-xl p-5">
              <p className="text-xs font-semibold text-[#059669] mb-1.5">
                How to fix it in plain language
              </p>
              <h3 className="font-display text-lg sm:text-xl font-semibold text-[#0F172A] mb-2.5">
                {risk.solution.headline}
              </h3>
              <p className="text-[15px] text-[#0F172A] leading-relaxed mb-4">
                “{risk.solution.mayaQuote}”
              </p>
              <p className="text-sm text-[#334155] leading-relaxed max-w-[70ch]">
                {risk.solution.plainExplanation}
              </p>
            </div>
          </div>

          {/* Golden Rule + Practical Checklist */}
          <div className="border border-[#E2E8F0] rounded-xl p-5 bg-white space-y-4">
            <div className="flex items-start gap-2.5 pb-4 border-b border-[#E2E8F0]">
              <ShieldCheck className="w-5 h-5 text-[#059669] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="text-xs font-semibold text-[#059669] mb-0.5">
                  Developer Golden Rule
                </p>
                <p className="text-sm font-semibold text-[#0F172A] leading-relaxed">
                  {risk.solution.goldenRule}
                </p>
              </div>
            </div>

            <div>
              <h4 className="text-sm font-semibold text-[#0F172A] mb-2.5">
                Practical Steps for Angular &amp; ASP.NET Core
              </h4>
              <ol className="space-y-2.5 text-sm text-[#475569] leading-relaxed">
                {risk.solution.practicalSteps.map((step, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <span className="font-mono text-xs font-semibold text-[#059669] bg-[#ECFDF5] border border-[#A7F3D0] rounded px-1.5 py-0.5 tabular-nums shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* Side-by-Side Vulnerable vs. Fixed Code Comparison */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h4 className="font-display text-base font-semibold text-[#0F172A]">
                Side-by-Side Remediation Code
              </h4>
              <span className="text-xs text-[#64748B]">
                Highlighted lines mark the exact security change
              </span>
            </div>

            <CodeComparisonPanel
              comparisons={risk.codeComparisons}
              activeIndex={activeCodeTab}
              onSelectIndex={onSelectCodeTab}
            />
          </div>
        </motion.section>
      )}

      {/* Chapter Navigation Footer */}
      <footer className="pt-6 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onPrevious}
          disabled={!hasPrevious}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border border-[#E2E8F0] text-[#0F172A] bg-white hover:bg-[#F8FAFC] disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
        >
          <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Previous Risk</span>
        </button>

        <div className="flex items-center gap-3">
          {!isReviewed && isRevealed && (
            <button
              type="button"
              onClick={onToggleReviewed}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg border border-[#A7F3D0] bg-[#ECFDF5] text-[#059669] hover:bg-[#D1FAE5] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Mark Chapter Complete</span>
            </button>
          )}

          <button
            type="button"
            onClick={onNext}
            disabled={!hasNext}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-[#0F172A] text-white hover:bg-[#1E293B] disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
          >
            <span>Next Risk</span>
            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
        </div>
      </footer>
    </article>
  );
}
