import { Fragment, useState } from 'react';
import { AlertTriangle, Check, Copy, ShieldCheck } from 'lucide-react';
import type { CodeComparison } from '../data/securityRisks';

interface CodeComparisonPanelProps {
  comparisons: CodeComparison[];
  activeIndex: number;
  onSelectIndex: (index: number) => void;
}

const CSHARP_KEYWORDS = new Set([
  'public', 'private', 'static', 'readonly', 'async', 'await', 'var', 'return',
  'if', 'else', 'new', 'string', 'int', 'bool', 'is', 'null', 'record', 'switch',
  'out', 'Task', 'IActionResult', 'ActionResult', 'HashSet',
]);

const TS_KEYWORDS = new Set([
  'export', 'class', 'interface', 'const', 'let', 'private', 'readonly', 'return',
  'if', 'new', 'throw', 'string', 'boolean', 'null', 'true', 'false', 'set', 'inject',
  'input', 'signal',
]);

function renderHighlightedLine(line: string, language: 'csharp' | 'typescript') {
  const trimmed = line.trim();
  if (trimmed.startsWith('//') || trimmed.startsWith('<!--')) {
    return <span className="text-[#64748B] italic">{line}</span>;
  }

  const keywords = language === 'csharp' ? CSHARP_KEYWORDS : TS_KEYWORDS;
  // Split while preserving strings, decorators/attributes, and word tokens
  const tokenRegex = /(\/\/.*$|<!--.*?-->|\$?"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`|@[A-Za-z_]\w*|\[[A-Za-z_][\w("),=\s:/.-]*\]|\b[A-Za-z_]\w*\b)/g;
  const parts = line.split(tokenRegex);

  return parts.map((part, idx) => {
    if (!part) return null;
    if (part.startsWith('//') || part.startsWith('<!--')) {
      return (
        <span key={idx} className="text-[#64748B] italic">
          {part}
        </span>
      );
    }
    if (
      part.startsWith('"') ||
      part.startsWith('$"') ||
      part.startsWith("'") ||
      part.startsWith('`')
    ) {
      return (
        <span key={idx} className="text-[#0F766E]">
          {part}
        </span>
      );
    }
    if (part.startsWith('@') || (part.startsWith('[') && part.endsWith(']'))) {
      return (
        <span key={idx} className="text-[#0369A1] font-medium">
          {part}
        </span>
      );
    }
    if (keywords.has(part)) {
      return (
        <span key={idx} className="text-[#1D4ED8] font-medium">
          {part}
        </span>
      );
    }
    return <Fragment key={idx}>{part}</Fragment>;
  });
}

function CodePane({
  variant,
  code,
  language,
  highlightLines,
  onCopy,
  copied,
}: {
  variant: 'vulnerable' | 'fixed';
  code: string;
  language: 'csharp' | 'typescript';
  highlightLines: number[];
  onCopy?: () => void;
  copied?: boolean;
}) {
  const lines = code.split('\n');
  const highlightSet = new Set(highlightLines);
  const isFixed = variant === 'fixed';

  return (
    <div className="flex flex-col min-w-0 bg-white">
      <div
        className={`flex items-center justify-between gap-3 px-4 py-2.5 border-b border-[#E2E8F0] ${
          isFixed ? 'bg-[#ECFDF5]' : 'bg-[#FEF2F2]'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          {isFixed ? (
            <ShieldCheck className="w-4 h-4 text-[#059669] shrink-0" aria-hidden="true" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-[#DC2626] shrink-0" aria-hidden="true" />
          )}
          <span
            className={`text-xs font-semibold whitespace-nowrap ${
              isFixed ? 'text-[#059669]' : 'text-[#DC2626]'
            }`}
          >
            {isFixed ? 'Fixed Code' : 'Vulnerable Code'}
          </span>
          <span className="text-xs text-[#64748B] truncate hidden sm:inline">
            {isFixed ? 'Safe remediation' : 'Avoid this pattern'}
          </span>
        </div>

        {isFixed && onCopy && (
          <button
            type="button"
            onClick={onCopy}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium text-[#0F172A] bg-white border border-[#CBD5E1] rounded-md hover:border-[#059669] hover:text-[#059669] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7]"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#059669]" aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Copy Fixed</span>
              </>
            )}
          </button>
        )}
      </div>

      <div className="overflow-x-auto code-scroll py-3 text-[12.5px] leading-6 font-mono">
        <table className="w-full border-collapse">
          <tbody>
            {lines.map((line, idx) => {
              const lineNumber = idx + 1;
              const isHighlighted = highlightSet.has(lineNumber);
              const rowBg = isHighlighted
                ? isFixed
                  ? 'bg-[#ECFDF5]/80'
                  : 'bg-[#FEF2F2]/90'
                : '';

              return (
                <tr key={lineNumber} className={rowBg}>
                  <td
                    className={`select-none text-right pr-3 pl-3.5 w-10 align-top tabular-nums text-[11px] ${
                      isHighlighted
                        ? isFixed
                          ? 'text-[#059669] font-semibold'
                          : 'text-[#DC2626] font-semibold'
                        : 'text-[#94A3B8]'
                    }`}
                  >
                    {lineNumber}
                  </td>
                  <td className="pr-4 whitespace-pre text-[#0F172A]">
                    {line.length > 0 ? renderHighlightedLine(line, language) : ' '}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function CodeComparisonPanel({
  comparisons,
  activeIndex,
  onSelectIndex,
}: CodeComparisonPanelProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [mobilePane, setMobilePane] = useState<'vulnerable' | 'fixed'>('fixed');

  const safeIndex = activeIndex < comparisons.length ? activeIndex : 0;
  const current = comparisons[safeIndex];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(current.fixedCode);
      setCopiedId(current.id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === current.id ? null : prev));
      }, 2000);
    } catch {
      // Fallback copy for restricted iframe contexts
      const textarea = document.createElement('textarea');
      textarea.value = current.fixedCode;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopiedId(current.id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === current.id ? null : prev));
      }, 2000);
    }
  };

  return (
    <div className="border border-[#E2E8F0] rounded-xl overflow-hidden bg-white">
      {/* Toolbar header with stack tabs and file path */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-[#F8FAFC] border-b border-[#E2E8F0]">
        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Code stack tabs">
          {comparisons.map((comp, index) => {
            const isActive = index === safeIndex;
            return (
              <button
                key={comp.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onSelectIndex(index)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0284C7] ${
                  isActive
                    ? 'bg-[#0F172A] text-white'
                    : 'bg-white text-[#475569] border border-[#E2E8F0] hover:text-[#0F172A]'
                }`}
              >
                {comp.stackLabel}
              </button>
            );
          })}
        </div>

        <span className="font-mono text-xs text-[#64748B] truncate max-w-full">
          {current.fileName}
        </span>
      </div>

      {/* Caption */}
      <div className="px-4 py-2.5 border-b border-[#E2E8F0] bg-white flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-[#475569] leading-relaxed">{current.caption}</p>

        {/* Mobile pane switcher (hidden on xl side-by-side layout) */}
        <div className="flex xl:hidden items-center gap-1 p-0.5 bg-[#F1F5F9] rounded-md">
          <button
            type="button"
            onClick={() => setMobilePane('vulnerable')}
            className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
              mobilePane === 'vulnerable'
                ? 'bg-white text-[#DC2626] shadow-xs'
                : 'text-[#475569]'
            }`}
          >
            Vulnerable
          </button>
          <button
            type="button"
            onClick={() => setMobilePane('fixed')}
            className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
              mobilePane === 'fixed'
                ? 'bg-white text-[#059669] shadow-xs'
                : 'text-[#475569]'
            }`}
          >
            Fixed
          </button>
        </div>
      </div>

      {/* Side-by-Side Diff on xl+, toggleable single pane on smaller viewports */}
      <div className="hidden xl:grid xl:grid-cols-2 divide-x divide-[#E2E8F0]">
        <CodePane
          variant="vulnerable"
          code={current.vulnerableCode}
          language={current.language}
          highlightLines={current.vulnerableHighlights}
        />
        <CodePane
          variant="fixed"
          code={current.fixedCode}
          language={current.language}
          highlightLines={current.fixedHighlights}
          onCopy={handleCopy}
          copied={copiedId === current.id}
        />
      </div>

      <div className="xl:hidden">
        {mobilePane === 'vulnerable' ? (
          <CodePane
            variant="vulnerable"
            code={current.vulnerableCode}
            language={current.language}
            highlightLines={current.vulnerableHighlights}
          />
        ) : (
          <CodePane
            variant="fixed"
            code={current.fixedCode}
            language={current.language}
            highlightLines={current.fixedHighlights}
            onCopy={handleCopy}
            copied={copiedId === current.id}
          />
        )}
      </div>

      {/* Plain-English Diff Summary Footer */}
      <div className="px-4 py-3 bg-[#F8FAFC] border-t border-[#E2E8F0]">
        <p className="text-xs text-[#334155] leading-relaxed">
          <span className="font-semibold text-[#0F172A]">Why this fix works: </span>
          {current.diffSummary}
        </p>
      </div>
    </div>
  );
}
