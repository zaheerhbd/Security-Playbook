import { useState } from 'react';
import { BookOpen, ShieldCheck, UserRound } from 'lucide-react';

interface IllustratedFrameProps {
  src: string;
  alt: string;
  fallbackTitle: string;
  variant?: 'hero' | 'sam' | 'maya' | 'aha';
  className?: string;
}

export function IllustratedFrame({
  src,
  alt,
  fallbackTitle,
  variant = 'sam',
  className = '',
}: IllustratedFrameProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-2 bg-[#F1F5F9] text-[#475569] border border-[#E2E8F0] p-4 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        {variant === 'maya' ? (
          <ShieldCheck className="w-8 h-8 text-[#059669]" aria-hidden="true" />
        ) : variant === 'hero' ? (
          <BookOpen className="w-8 h-8 text-[#0284C7]" aria-hidden="true" />
        ) : (
          <UserRound className="w-8 h-8 text-[#0F172A]" aria-hidden="true" />
        )}
        <span className="text-xs font-medium text-[#334155]">{fallbackTitle}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
