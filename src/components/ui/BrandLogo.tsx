import React from 'react';

interface BrandLogoProps {
  compact?: boolean;
  onClick?: () => void;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ compact = false, onClick }) => {
  const inner = (
    <span className="inline-flex items-center justify-center bg-[#000000] rounded-lg px-2 py-1 shrink-0 border border-zinc-800">
      <img
        src="/assets/aistudio/Logo_BAR8__Scambio_Circolare_afdd16b0.png"
        alt="BAR8 Baratto Scambio Compra Vendita"
        className={compact ? 'h-6 w-auto object-contain' : 'h-8 w-auto object-contain'}
      />
    </span>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="inline-flex items-center shrink-0 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7A00] rounded-lg cursor-pointer"
        aria-label="BAR8 Home"
      >
        {inner}
      </button>
    );
  }
  return inner;
};
