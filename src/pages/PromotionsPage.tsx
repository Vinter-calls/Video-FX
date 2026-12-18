import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';

export const PromotionsPage: React.FC = () => {
  return (
    <main className="min-h-[75vh] bg-[#05070d] text-white py-16 sm:py-24">
      <div className="mx-auto max-w-3xl px-5">
        <div className="h-label text-[#00e5ff] mb-3">PROMOTIONS</div>
        <h1 className="h-display chrome-text text-4xl sm:text-6xl">
          INDIA LAUNCH &amp; OFFERS
        </h1>

        <div className="mt-8 space-y-4">
          <div className="lime-border rounded-2xl p-6 sm:p-7">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <span className="badge-lime h-label rounded-full px-3 py-1 text-[10px]">
                ACTIVE · PERMANENT LOWER RATES
              </span>
              <span className="text-[12px] text-white/55">Plans from ₹499/mo</span>
            </div>
            <h2 className="h-section text-2xl text-white mt-4">
              India Creator Credit Pricing (3 cr/sec HD)
            </h2>
            <p className="mt-2 text-[14px] leading-relaxed text-white/70">
              All clips up to 15 seconds automatically get our lowest per-second rate (3 credits/sec in HD, 6 credits/sec in Full HD) across Rider, Basic, and Creator plans with UPI AutoPay support.
            </p>
            <div className="mt-5">
              <Link
                to="/pricing"
                className="btn-pop inline-flex items-center gap-2 rounded-xl px-5 h-11 text-[12px] font-display-btn"
              >
                <span>SEE INR PLANS</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="card rounded-2xl p-6 sm:p-7 opacity-80">
            <div className="flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1 text-[10px] font-display-btn text-white/60">
                <Sparkles className="h-3 w-3" /> ENDED OCT 20, 2026
              </span>
            </div>
            <h3 className="h-section text-xl text-white mt-3">
              Early Access 50% Credits/Sec Launch Promo
            </h3>
            <p className="mt-2 text-[13.5px] text-white/55">
              Our initial early-access launch offer ended on October 20, 2026. Standard Indian creator plan rates now apply across all video tools.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
};
