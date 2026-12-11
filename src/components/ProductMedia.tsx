import React, { useState } from 'react';
import { SvgPreset } from '../types';

interface ProductMediaProps {
  imageUrl?: string;
  svgPreset?: SvgPreset;
  alt: string;
  className?: string;
}

function PresetIllustration({ preset }: { preset: SvgPreset }) {
  switch (preset) {
    case 'serum':
      return (
        <svg viewBox="0 0 120 90" className="w-24 h-20 text-[#8F6547]" fill="none" stroke="currentColor" strokeWidth="1.5">
          <rect x="46" y="34" width="28" height="40" rx="5" />
          <path d="M52 34v-8h16v8" />
          <path d="M55 26V16a5 5 0 0 1 10 0v10" />
          <line x1="51" y1="50" x2="69" y2="50" />
          <line x1="54" y1="57" x2="66" y2="57" />
        </svg>
      );
    case 'lip':
      return (
        <svg viewBox="0 0 120 90" className="w-24 h-20 text-[#8F6547]" fill="none" stroke="currentColor" strokeWidth="1.5">
          <rect x="38" y="42" width="16" height="32" rx="2" />
          <path d="M41 42V26l10-6v22" />
          <rect x="66" y="36" width="16" height="38" rx="2" />
          <line x1="66" y1="52" x2="82" y2="52" />
        </svg>
      );
    case 'mug':
      return (
        <svg viewBox="0 0 120 90" className="w-24 h-20 text-[#8F6547]" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M38 30h34v30a12 12 0 0 1-12 12H50a12 12 0 0 1-12-12V30z" />
          <path d="M72 36h8a7 7 0 0 1 0 14h-8" />
          <line x1="30" y1="76" x2="80" y2="76" />
        </svg>
      );
    case 'diffuser':
      return (
        <svg viewBox="0 0 120 90" className="w-24 h-20 text-[#8F6547]" fill="none" stroke="currentColor" strokeWidth="1.5">
          <rect x="44" y="42" width="32" height="32" rx="6" />
          <rect x="53" y="35" width="14" height="7" rx="1" />
          <line x1="57" y1="35" x2="47" y2="14" />
          <line x1="60" y1="35" x2="60" y2="12" />
          <line x1="63" y1="35" x2="73" y2="15" />
        </svg>
      );
    case 'cookie':
      return (
        <svg viewBox="0 0 120 90" className="w-24 h-20 text-[#8F6547]" fill="none" stroke="currentColor" strokeWidth="1.5">
          <ellipse cx="60" cy="64" rx="28" ry="6" />
          <rect x="42" y="42" width="36" height="8" rx="4" />
          <rect x="44" y="50" width="32" height="6" rx="3" />
          <rect x="42" y="56" width="36" height="8" rx="4" />
        </svg>
      );
    case 'tote':
    default:
      return (
        <svg viewBox="0 0 120 90" className="w-24 h-20 text-[#8F6547]" fill="none" stroke="currentColor" strokeWidth="1.5">
          <rect x="38" y="32" width="44" height="40" rx="3" />
          <path d="M48 32v-8a12 12 0 0 1 24 0v8" />
          <line x1="48" y1="48" x2="72" y2="48" />
        </svg>
      );
  }
}

export const ProductMedia: React.FC<ProductMediaProps> = ({
  imageUrl,
  svgPreset = 'tote',
  alt,
  className = '',
}) => {
  const [hasError, setHasError] = useState(false);

  const resolvedUrl =
    imageUrl && imageUrl.startsWith('/src/assets/')
      ? `${import.meta.env.BASE_URL}${imageUrl.slice(1)}`
      : imageUrl;

  if (!resolvedUrl || hasError) {
    return (
      <div
        className={`relative flex flex-col items-center justify-center bg-gradient-to-br from-[#F4EDE2] via-[#EFE5D5] to-[#E6D5C1] text-[#6B5443] select-none overflow-hidden ${className}`}
        role="img"
        aria-label={alt}
      >
        <PresetIllustration preset={svgPreset} />
        <span className="mt-2 px-4 text-center text-xs tracking-wide text-[#756254] line-clamp-1">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={resolvedUrl}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={`object-cover ${className}`}
    />
  );
};
