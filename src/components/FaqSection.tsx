import React from 'react';
import { Plus } from 'lucide-react';
import { FaqItem } from '../data/indianData';

interface FaqSectionProps {
  items: FaqItem[];
  title?: string;
}

export const FaqSection: React.FC<FaqSectionProps> = ({ items, title = 'FAQ' }) => {
  return (
    <section id="faq" className="py-16 sm:py-24 border-t border-white/10">
      <div className="mx-auto max-w-3xl px-5">
        <h2 className="h-display chrome-text text-[2rem] sm:text-5xl text-center mb-10">
          {title}
        </h2>

        <div className="space-y-3">
          {items.map((item) => (
            <details
              key={item.q}
              className="group card rounded-xl border border-white/12 px-5 py-4 transition-colors open:border-white/25"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[15px] font-medium text-white select-none">
                <span>{item.q}</span>
                <Plus className="h-4 w-4 text-white/60 shrink-0 transition-transform duration-200 group-open:rotate-45 group-open:text-[#00e5ff]" />
              </summary>
              <p className="mt-3 text-[13.5px] leading-relaxed text-white/65 pr-6">
                {item.a}
              </p>
            </details>
          ))}
        </div>

        <p className="mt-8 text-center text-[13px] text-white/50">
          More questions? Email{' '}
          <a href="mailto:support@videofx.in" className="text-white underline hover:text-[#00e5ff]">
            support@videofx.in
          </a>
        </p>
      </div>
    </section>
  );
};
