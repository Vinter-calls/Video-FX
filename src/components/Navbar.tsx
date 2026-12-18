import React, { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronDown, Menu, X, ArrowUpRight, Sparkles } from 'lucide-react';
import { Logo } from './Logo';
import {
  MARQUEE_ITEMS,
  VIDEO_TOOLS,
  IMAGE_TOOLS,
  COMING_SOON_VIDEO,
  COMING_SOON_IMAGE,
} from '../data/indianData';
import { useAuth } from '../context/AuthContext';

export const Navbar: React.FC = () => {
  const [openMenu, setOpenMenu] = useState<'video' | 'image' | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const closeTimer = useRef<number | null>(null);
  const location = useLocation();
  const { user, logout } = useAuth();

  useEffect(() => {
    setOpenMenu(null);
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  const handleMouseEnter = (menu: 'video' | 'image') => {
    if (closeTimer.current) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
    setOpenMenu(menu);
  };

  const handleMouseLeave = () => {
    closeTimer.current = window.setTimeout(() => {
      setOpenMenu(null);
    }, 120);
  };

  const marqueeRepeat = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS, ...MARQUEE_ITEMS, ...MARQUEE_ITEMS];

  return (
    <div className="sticky top-0 z-50">
      {/* Top Marquee Banner */}
      <div className="border-b border-white/10 bg-[#070a12] overflow-hidden">
        <div className="animate-marquee py-1.5 items-center">
          {marqueeRepeat.map((item, idx) => (
            <div key={idx} className="inline-flex items-center shrink-0">
              <span className="h-label text-[10px] sm:text-[11px] text-white/80 px-5 whitespace-nowrap">
                {item}
              </span>
              <svg
                viewBox="0 0 24 24"
                className="h-3 w-3 text-[#00e5ff] shrink-0"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M12 0L14.8 9.2L24 12L14.8 14.8L12 24L9.2 14.8L0 12L9.2 9.2L12 0Z" />
              </svg>
            </div>
          ))}
        </div>
      </div>

      {/* Main Header */}
      <header
        className="relative border-b border-white/10 bg-[#05070d]/85 backdrop-blur-xl"
        onMouseLeave={handleMouseLeave}
      >
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-5">
          <div className="flex items-center gap-8">
            <Link to="/" aria-label="VideoFX India Home" className="shrink-0">
              <Logo size="sm" />
            </Link>

            <nav className="hidden lg:flex items-center gap-1" aria-label="Primary">
              <Link
                to="/"
                className={`px-3.5 py-2 text-[13px] font-medium transition-colors rounded-lg ${
                  location.pathname === '/'
                    ? 'text-white'
                    : 'text-white/65 hover:text-white'
                }`}
              >
                Explore
              </Link>

              <button
                type="button"
                onMouseEnter={() => handleMouseEnter('video')}
                onClick={() => setOpenMenu(openMenu === 'video' ? null : 'video')}
                className={`inline-flex items-center gap-1 px-3.5 py-2 text-[13px] font-medium transition-colors rounded-lg cursor-pointer ${
                  openMenu === 'video' ? 'text-white bg-white/[0.06]' : 'text-white/65 hover:text-white'
                }`}
              >
                Video
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-150 ${
                    openMenu === 'video' ? 'rotate-180' : ''
                  }`}
                />
              </button>

              <button
                type="button"
                onMouseEnter={() => handleMouseEnter('image')}
                onClick={() => setOpenMenu(openMenu === 'image' ? null : 'image')}
                className={`inline-flex items-center gap-1 px-3.5 py-2 text-[13px] font-medium transition-colors rounded-lg cursor-pointer ${
                  openMenu === 'image' ? 'text-white bg-white/[0.06]' : 'text-white/65 hover:text-white'
                }`}
              >
                Image
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-150 ${
                    openMenu === 'image' ? 'rotate-180' : ''
                  }`}
                />
              </button>

              <Link
                to="/pricing"
                className={`px-3.5 py-2 text-[13px] font-medium transition-colors rounded-lg ${
                  location.pathname === '/pricing'
                    ? 'text-white'
                    : 'text-white/65 hover:text-white'
                }`}
              >
                Pricing
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            {user ? (
              <>
                <Link
                  to="/app/background-swap"
                  className="hidden sm:inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/[0.04] px-3 h-9 text-[11px] font-display-btn text-white hover:bg-white/[0.08] transition-colors"
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#00e5ff]" />
                  Studio · {user.credits} cr
                </Link>
                <button
                  type="button"
                  onClick={logout}
                  className="hidden sm:inline-flex items-center justify-center rounded-lg border border-line-strong px-3.5 h-9 text-[11px] font-display-btn text-white/80 hover:text-white hover:border-white/35 transition-colors cursor-pointer"
                >
                  LOG OUT
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="hidden sm:inline-flex items-center justify-center rounded-lg border border-line-strong px-4 h-9 text-[11px] font-display-btn text-white hover:bg-white/[0.06] transition-colors"
                >
                  LOG IN
                </Link>
                <Link
                  to="/login?mode=signup"
                  className="btn-lime inline-flex items-center justify-center rounded-lg px-4 h-9 text-[11px] font-display-btn"
                >
                  SIGN UP
                </Link>
              </>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden inline-flex items-center justify-center h-9 w-9 rounded-lg border border-white/15 text-white/80 hover:text-white cursor-pointer"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Desktop Video Megamenu */}
        {openMenu === 'video' && (
          <div
            onMouseEnter={() => handleMouseEnter('video')}
            className="hidden lg:block absolute left-0 right-0 top-full border-b border-white/12 bg-[#080c16] shadow-[0_28px_80px_rgba(0,0,0,0.95)]"
          >
            <div className="mx-auto grid max-w-[1440px] grid-cols-[1.5fr_1fr] gap-6 p-6">
              <div className="flex flex-col justify-between gap-5">
                <div>
                  <div className="h-label text-[10px] text-white/45 mb-3">Video tools</div>
                  <div className="grid grid-cols-2 gap-3">
                    {VIDEO_TOOLS.map((tool) => (
                      <Link
                        key={tool.id}
                        to={tool.studioHref}
                        className="group flex items-center gap-3.5 rounded-xl border border-white/10 bg-white/[0.03] p-3 hover:border-white/25 hover:bg-white/[0.06] transition-all"
                      >
                        <img
                          src={tool.thumb}
                          alt={tool.name}
                          className="h-14 w-11 rounded-lg object-cover shrink-0 border border-white/10"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-[13px] font-semibold text-white group-hover:text-[#00e5ff] transition-colors">
                              {tool.name}
                            </span>
                            {tool.badge && (
                              <span
                                className={`h-label text-[9px] px-1.5 py-0.5 rounded ${
                                  tool.badgeVariant === 'solid'
                                    ? 'bg-white text-black'
                                    : 'border border-white/25 text-white/80'
                                }`}
                              >
                                {tool.badge}
                              </span>
                            )}
                          </div>
                          <p className="text-[12px] text-white/55 mt-0.5 line-clamp-2">{tool.desc}</p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="h-label text-[10px] text-white/40 mb-2">More coming soon</div>
                  <div className="flex flex-wrap gap-1.5">
                    {COMING_SOON_VIDEO.map((pill) => (
                      <span
                        key={pill}
                        className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[11px] text-white/50"
                      >
                        {pill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <Link
                to="/app/background-swap"
                className="group relative min-h-64 overflow-hidden rounded-xl border border-white/15 flex flex-col justify-end p-5"
              >
                <img
                  src="/media/hero-after.jpg"
                  alt="Background Swap Featured"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-black/20" />
                <div className="relative z-10">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="h-label text-[10px] text-[#00e5ff]">FEATURED</span>
                    <span className="h-label text-[9px] px-1.5 py-0.5 rounded border border-white/30 text-white">
                      TOP
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <h3 className="h-section text-xl text-white">Background Swap</h3>
                    <ArrowUpRight className="h-4 w-4 text-[#00e5ff] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                  <p className="text-[12px] text-white/75 mt-1.5 leading-relaxed">
                    Upload a clip of your bike, scooter or car and pick where you want it. We swap the background and keep everything else.
                  </p>
                </div>
              </Link>
            </div>
          </div>
        )}

        {/* Desktop Image Megamenu */}
        {openMenu === 'image' && (
          <div
            onMouseEnter={() => handleMouseEnter('image')}
            className="hidden lg:block absolute left-0 right-0 top-full border-b border-white/12 bg-[#080c16] shadow-[0_28px_80px_rgba(0,0,0,0.95)]"
          >
            <div className="mx-auto grid max-w-[1440px] grid-cols-[1.5fr_1fr] gap-6 p-6">
              <div className="flex flex-col justify-between gap-5">
                <div>
                  <div className="h-label text-[10px] text-white/45 mb-3">Image tools</div>
                  <div className="grid grid-cols-2 gap-3">
                    {IMAGE_TOOLS.map((tool) => (
                      <Link
                        key={tool.id}
                        to={tool.studioHref}
                        className="group flex items-center gap-3.5 rounded-xl border border-white/10 bg-white/[0.03] p-3 hover:border-white/25 hover:bg-white/[0.06] transition-all"
                      >
                        <img
                          src={tool.thumb}
                          alt={tool.name}
                          className="h-14 w-11 rounded-lg object-cover shrink-0 border border-white/10"
                        />
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-[13px] font-semibold text-white group-hover:text-[#00e5ff] transition-colors">
                              {tool.name}
                            </span>
                            {tool.badge && (
                              <span className="h-label text-[9px] px-1.5 py-0.5 rounded bg-white text-black">
                                {tool.badge}
                              </span>
                            )}
                          </div>
                          <p className="text-[12px] text-white/55 mt-0.5">{tool.desc}</p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="h-label text-[10px] text-white/40 mb-2">More coming soon</div>
                  <div className="flex flex-wrap gap-1.5">
                    {COMING_SOON_IMAGE.map((pill) => (
                      <span
                        key={pill}
                        className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[11px] text-white/50"
                      >
                        {pill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <Link
                to="/app/image-generator"
                className="group relative min-h-64 overflow-hidden rounded-xl border border-white/15 flex flex-col justify-end p-5"
              >
                <img
                  src="/media/scene-thar-dunes.jpg"
                  alt="Image Generator Featured"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/55 to-black/15" />
                <div className="relative z-10">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="h-label text-[10px] text-[#00e5ff]">FEATURED</span>
                    <span className="h-label text-[9px] px-1.5 py-0.5 rounded bg-white text-black">NEW</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <h3 className="h-section text-xl text-white">Image Generator</h3>
                    <ArrowUpRight className="h-4 w-4 text-[#00e5ff] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                  <p className="text-[12px] text-white/75 mt-1.5 leading-relaxed">
                    Type what you want, or upload a photo to edit. Great for creating Indian highway &amp; mountain backdrops for Background Swap.
                  </p>
                </div>
              </Link>
            </div>
          </div>
        )}

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-white/10 bg-[#080c16] px-5 py-5 space-y-5 max-h-[82vh] overflow-y-auto">
            <div>
              <div className="h-label text-[10px] text-white/45 mb-2.5">Video</div>
              <div className="space-y-2">
                {VIDEO_TOOLS.map((tool) => (
                  <Link
                    key={tool.id}
                    to={tool.studioHref}
                    className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5"
                  >
                    <div>
                      <div className="text-[13px] font-semibold text-white flex items-center gap-2">
                        {tool.name}
                        {tool.badge && (
                          <span className="h-label text-[9px] px-1.5 py-0.5 rounded bg-white/15 text-white">
                            {tool.badge}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-white/50">{tool.desc}</div>
                    </div>
                    <ArrowUpRight className="h-4 w-4 text-white/50" />
                  </Link>
                ))}
              </div>
            </div>

            <div>
              <div className="h-label text-[10px] text-white/45 mb-2.5">Image</div>
              <div className="space-y-2">
                {IMAGE_TOOLS.map((tool) => (
                  <Link
                    key={tool.id}
                    to={tool.studioHref}
                    className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5"
                  >
                    <div>
                      <div className="text-[13px] font-semibold text-white flex items-center gap-2">
                        {tool.name}
                        {tool.badge && (
                          <span className="h-label text-[9px] px-1.5 py-0.5 rounded bg-white text-black">
                            {tool.badge}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-white/50">{tool.desc}</div>
                    </div>
                    <ArrowUpRight className="h-4 w-4 text-white/50" />
                  </Link>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2 pt-2 border-t border-white/10">
              <Link
                to="/pricing"
                className="rounded-lg border border-white/10 bg-white/[0.03] px-4 py-2.5 text-[13px] font-medium text-white"
              >
                Pricing (INR)
              </Link>
              {user ? (
                <button
                  type="button"
                  onClick={logout}
                  className="rounded-lg border border-line-strong px-4 py-2.5 text-[12px] font-display-btn text-white text-center"
                >
                  LOG OUT ({user.email})
                </button>
              ) : (
                <Link
                  to="/login"
                  className="rounded-lg border border-line-strong px-4 py-2.5 text-[12px] font-display-btn text-white text-center"
                >
                  LOG IN
                </Link>
              )}
            </div>
          </div>
        )}
      </header>
    </div>
  );
};
