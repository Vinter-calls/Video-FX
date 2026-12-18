import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { TOOL_PAGES, ToolLandingData } from '../data/indianData';
import { VideoComparePair } from '../components/VideoComparePair';
import { FaqSection } from '../components/FaqSection';
import { useAuth } from '../context/AuthContext';

interface ToolLandingPageProps {
  slug: ToolLandingData['slug'];
}

export const ToolLandingPage: React.FC<ToolLandingPageProps> = ({ slug }) => {
  const data = TOOL_PAGES[slug];
  const { user } = useAuth();
  const targetHref = user
    ? data.studioPath
    : `/login?mode=signup&next=${encodeURIComponent(data.studioPath)}`;

  return (
    <main className="bg-[#05070d] text-white">
      {/* Hero */}
      <section className="border-b border-white/10 py-14 sm:py-22">
        <div className="mx-auto max-w-[1320px] px-5">
          <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:items-center">
            <div>
              <div className="flex items-center gap-2.5 mb-4">
                <span className="h-label text-[#00e5ff]">{data.eyebrow}</span>
                {data.badge && (
                  <span className="badge-lime h-label rounded-full px-2.5 py-0.5 text-[9px]">
                    {data.badge}
                  </span>
                )}
              </div>
              <h1 className="h-display chrome-text text-[2.4rem] sm:text-6xl">
                {data.headline}
              </h1>
              <p className="mt-5 max-w-xl text-[15px] sm:text-[17px] leading-relaxed text-white/65">
                {data.subheadline}
              </p>

              <div className="mt-8 flex flex-wrap gap-3.5">
                <Link
                  to={targetHref}
                  className="btn-pop inline-flex items-center justify-center gap-2 rounded-xl px-6 h-[52px] text-[13px] font-display-btn"
                >
                  <span>{data.ctaLabel}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/pricing"
                  className="inline-flex items-center justify-center rounded-xl border border-line-strong px-6 h-[52px] text-[13px] font-display-btn text-white hover:bg-white/[0.06] transition-colors"
                >
                  VIEW INR PLANS
                </Link>
              </div>
            </div>

            <div>
              <VideoComparePair
                beforeSrc={data.beforeImage}
                afterSrc={data.afterImage}
                beforeLabel={data.beforeLabel}
                afterLabel={data.afterLabel}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 4 Feature Cards */}
      <section className="border-b border-white/10 py-16 sm:py-20">
        <div className="mx-auto max-w-[1320px] px-5">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {data.features.map((feat) => (
              <div key={feat.title} className="card rounded-2xl p-6">
                <div className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#00e5ff]/30 bg-[#00e5ff]/10 text-[#00e5ff] mb-4">
                  <Check className="h-4 w-4" />
                </div>
                <h2 className="h-section text-lg text-white">{feat.title}</h2>
                <p className="mt-2 text-[13px] leading-relaxed text-white/60">{feat.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3 Steps */}
      <section className="border-b border-white/10 py-16 sm:py-20">
        <div className="mx-auto max-w-[1320px] px-5">
          <h2 className="h-display chrome-text text-[2rem] sm:text-5xl text-center">
            HOW IT WORKS
          </h2>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {data.steps.map((step) => (
              <div key={step.num} className="card rounded-2xl p-6">
                <div className="h-label inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/[0.04] text-[#00e5ff] mb-4">
                  {step.num}
                </div>
                <h3 className="h-section text-xl text-white">{step.title}</h3>
                <p className="mt-2 text-[13.5px] leading-relaxed text-white/60">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Presets / Use-Case Chips */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-[1320px] px-5 text-center">
          <div className="h-label text-white/50 mb-4">{data.presetsTitle}</div>
          <div className="flex flex-wrap justify-center gap-2.5 max-w-3xl mx-auto">
            {data.presets.map((preset) => (
              <Link
                key={preset}
                to={`${targetHref}${targetHref.includes('?') ? '&' : '?'}preset=${encodeURIComponent(preset)}`}
                className="rounded-full border border-white/14 bg-white/[0.04] px-4 py-2 text-[13px] text-white/80 hover:border-[#00e5ff]/50 hover:text-white transition-colors"
              >
                {preset}
              </Link>
            ))}
          </div>
        </div>
      </section>

      <FaqSection items={data.faqs} title={`${data.eyebrow} FAQ`} />
    </main>
  );
};
