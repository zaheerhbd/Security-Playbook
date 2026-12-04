import { AlertTriangle, ArrowDown, ArrowRight, ShieldCheck } from 'lucide-react';
import type { FlowStage } from '../data/securityRisks';

interface RequestFlowDiagramProps {
  vulnerableFlow: [FlowStage, FlowStage, FlowStage];
  securedFlow: [FlowStage, FlowStage, FlowStage];
  isRevealed: boolean;
  previewMode: 'vulnerable' | 'secured';
  onTogglePreview: (mode: 'vulnerable' | 'secured') => void;
}

export function RequestFlowDiagram({
  vulnerableFlow,
  securedFlow,
  isRevealed,
  previewMode,
  onTogglePreview,
}: RequestFlowDiagramProps) {
  const activeMode = isRevealed ? previewMode : 'vulnerable';
  const stages = activeMode === 'secured' ? securedFlow : vulnerableFlow;
  const isSafe = activeMode === 'secured';

  return (
    <div className="border border-[#E2E8F0] rounded-xl bg-[#F8FAFC] p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          {isSafe ? (
            <ShieldCheck className="w-4 h-4 text-[#059669] shrink-0" aria-hidden="true" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-[#DC2626] shrink-0" aria-hidden="true" />
          )}
          <span
            className={`text-xs font-semibold tracking-tight ${
              isSafe ? 'text-[#059669]' : 'text-[#DC2626]'
            }`}
          >
            {isSafe ? 'Secured Request Flow' : 'Vulnerable Request Flow'}
          </span>
        </div>

        {isRevealed ? (
          <div
            className="inline-flex items-center gap-1 p-0.5 bg-white border border-[#E2E8F0] rounded-lg"
            role="group"
            aria-label="Toggle request flow state"
          >
            <button
              type="button"
              onClick={() => onTogglePreview('vulnerable')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeMode === 'vulnerable'
                  ? 'bg-[#FEF2F2] text-[#DC2626]'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              Vulnerable
            </button>
            <button
              type="button"
              onClick={() => onTogglePreview('secured')}
              className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeMode === 'secured'
                  ? 'bg-[#ECFDF5] text-[#059669]'
                  : 'text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              Secured
            </button>
          </div>
        ) : (
          <span className="text-xs text-[#64748B]">
            Reveal solution below to inspect the guarded flow
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr_auto_1fr] items-stretch gap-3">
        {stages.map((stage, index) => {
          const borderStyle =
            stage.status === 'danger'
              ? 'border-[#FECACA] bg-white'
              : stage.status === 'safe'
                ? 'border-[#A7F3D0] bg-white'
                : 'border-[#E2E8F0] bg-white';

          const stepColor =
            stage.status === 'danger'
              ? 'text-[#DC2626]'
              : stage.status === 'safe'
                ? 'text-[#059669]'
                : 'text-[#475569]';

          return (
            <div key={`${activeMode}-${index}`} className="contents">
              <div
                className={`rounded-lg border p-3.5 flex flex-col justify-between transition-colors duration-200 ${borderStyle}`}
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-xs font-semibold text-[#0F172A] leading-snug">
                    {stage.label}
                  </span>
                  <span className={`font-mono text-[11px] font-medium tabular-nums shrink-0 ${stepColor}`}>
                    0{index + 1}
                  </span>
                </div>
                <p className="font-mono text-xs text-[#475569] leading-relaxed break-words">
                  {stage.detail}
                </p>
              </div>

              {index < stages.length - 1 && (
                <div className="flex items-center justify-center text-[#94A3B8]" aria-hidden="true">
                  <ArrowRight className="hidden md:block w-4 h-4 shrink-0" />
                  <ArrowDown className="block md:hidden w-4 h-4 shrink-0" />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
