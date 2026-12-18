import React from 'react';
import { Link } from 'react-router-dom';
import { Logo } from './Logo';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-white/10 bg-[#05070d]">
      <div className="mx-auto max-w-[1320px] px-5 py-14 sm:py-16">
        <div className="grid gap-10 md:grid-cols-[1.5fr_1fr_1fr]">
          <div className="space-y-4">
            <Link to="/" aria-label="VideoFX India">
              <Logo size="lg" />
            </Link>
            <p className="max-w-xs text-[13px] leading-relaxed text-white/55">
              AI video tools built for Indian bike, scooter, and car creators. Built for Reels, Shorts &amp; motovlogs.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {['UPI', 'GPay', 'PhonePe', 'RuPay', 'Cards'].map((method) => (
                <span
                  key={method}
                  className="rounded border border-white/12 bg-white/[0.03] px-2 py-0.5 text-[10px] font-medium text-white/55"
                >
                  {method}
                </span>
              ))}
            </div>
          </div>

          <div>
            <div className="h-label text-[11px] text-white/45 mb-4">TOOLS</div>
            <ul className="space-y-2.5 text-[13px] text-white/70">
              <li>
                <Link to="/background-swap" className="hover:text-white transition-colors">
                  Background Swap
                </Link>
              </li>
              <li>
                <Link to="/bike-swap" className="hover:text-white transition-colors">
                  Bike Swap
                </Link>
              </li>
              <li>
                <Link to="/character-swap" className="hover:text-white transition-colors">
                  Character Swap
                </Link>
              </li>
              <li>
                <Link to="/app/image-generator" className="hover:text-white transition-colors">
                  Image Generator
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <div className="h-label text-[11px] text-white/45 mb-4">COMPANY</div>
            <ul className="space-y-2.5 text-[13px] text-white/70">
              <li>
                <Link to="/pricing" className="hover:text-white transition-colors">
                  Pricing
                </Link>
              </li>
              <li>
                <Link to="/#faq" className="hover:text-white transition-colors">
                  FAQ
                </Link>
              </li>
              <li>
                <Link to="/promotions" className="hover:text-white transition-colors">
                  Promotions
                </Link>
              </li>
              <li>
                <a href="mailto:support@videofx.in" className="hover:text-white transition-colors">
                  Contact
                </a>
              </li>
              <li>
                <Link to="/terms" className="hover:text-white transition-colors">
                  Terms
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="hover:text-white transition-colors">
                  Privacy
                </Link>
              </li>
              <li>
                <Link to="/refunds" className="hover:text-white transition-colors">
                  Refunds
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 border-t border-white/10 pt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between text-[12px] text-white/45">
          <div>© 2026 VideoFX India. All rights reserved.</div>
          <div>Made for Indian riders.</div>
        </div>

        <p className="mt-4 text-[11px] leading-relaxed text-white/35 max-w-3xl">
          VideoFX India uses AI to generate videos and pictures. Results may vary depending on source clip lighting and clarity, and we cannot guarantee a perfect result every time. Failed renders are refunded automatically. See our{' '}
          <Link to="/terms" className="underline hover:text-white/60">
            Terms
          </Link>
          .
        </p>
      </div>
    </footer>
  );
};
