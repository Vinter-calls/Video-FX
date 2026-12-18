import React from 'react';

interface LogoProps {
  size?: 'sm' | 'lg';
  showIndiaTag?: boolean;
}

export const Logo: React.FC<LogoProps> = ({ size = 'sm', showIndiaTag = true }) => {
  const heightClass = size === 'lg' ? 'h-10 sm:h-11' : 'h-7 sm:h-[30px]';
  const textSize = size === 'lg' ? 'text-[30px] sm:text-[34px]' : 'text-[22px] sm:text-[24px]';

  return (
    <span className={`inline-flex items-center gap-2 select-none ${heightClass}`}>
      <span className="relative inline-flex items-center">
        <span
          className={`h-display chrome-text tracking-[-0.04em] leading-none italic ${textSize}`}
          style={{
            filter: 'drop-shadow(0 2px 10px rgba(255,255,255,0.16))',
          }}
        >
          RIDE<span className="ml-[2px]">FX</span>
        </span>
        {showIndiaTag && (
          <span className="ml-1.5 inline-flex items-center gap-1 rounded-[4px] border border-white/15 bg-white/[0.06] px-1.5 py-[2px] text-[9px] font-bold tracking-[0.14em] text-white/85 uppercase">
            <span className="flex h-[7px] w-[10px] flex-col overflow-hidden rounded-[1px]">
              <span className="h-1/3 w-full bg-[#FF9933]" />
              <span className="h-1/3 w-full bg-white" />
              <span className="h-1/3 w-full bg-[#138808]" />
            </span>
            IN
          </span>
        )}
      </span>
    </span>
  );
};
