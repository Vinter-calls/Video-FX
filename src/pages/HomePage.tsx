import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Sparkles } from 'lucide-react';
import { VideoComparePair } from '../components/VideoComparePair';
import { PricingSection } from '../components/PricingSection';
import { FaqSection } from '../components/FaqSection';
import { ALL_COMING_SOON, HOME_FAQS } from '../data/indianData';
import { useAuth } from '../context/AuthContext';

const SAMPLE_PROMPTS = [
  'Empty desert highway through the Thar dunes at golden hour, dust in the air, cinematic',
  'Mumbai Marine Drive coastal promenade during pink monsoon sunset, wet asphalt reflections',
  'Khardung La mountain pass in Ladakh at dusk, snow peaks and colorful prayer flags',
];

export const HomePage: React.FC = () => {
  const { user } = useAuth();
  const [promptIdx, setPromptIdx] = useState(0);

  const ctaLink = (targetPath: string) =>
    user ? targetPath : `/login?mode=signup&next=${encodeURIComponent(targetPath)}`;

  return (
    <main className="bg-[#05070d] text-white">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden border-b border-white/10">
        <div className="pointer-events-none absolute -top-40 left-1/4 h-96 w-96 rounded-full bg-[#00e5ff]/[0.08] blur-[140px]" />
        <div className="pointer-events-none absolute -top-24 right-1/4 h-80 w-80 rounded-full bg-[#6366f1]/[0.07] blur-[140px]" />
        <div className="mx-auto max-w-[1320px] px-5 py-12 sm:py-20 lg:py-24">
          <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:items-center">
            <div>
              <div className="h-label text-[#00e5ff] mb-4">BACKGROUND SWAP</div>
              <h1 className="h-display chrome-text text-[2.5rem] sm:text-7xl">
                RIDE ANYWHERE.
              </h1>
              <p className="mt-5 max-w-xl text-[15px] sm:text-[18px] leading-relaxed text-white/65">
                Film your ride once on any Indian street. Pick a place — from Marine Drive to Ladakh — and every wheelie, turn and move stays exactly the same.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  to={ctaLink('/app/background-swap?vehicle=bike')}
                  className="btn-pop inline-flex items-center justify-center gap-2 rounded-xl px-6 h-[52px] text-[13px] font-display-btn"
                >
                  <span>TRY BACKGROUND SWAP</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/pricing"
                  className="inline-flex items-center justify-center rounded-xl border border-line-strong bg-white/[0.03] px-6 h-[52px] text-[13px] font-display-btn text-white hover:bg-white/[0.08] transition-colors"
                >
                  SEE PRICING
                </Link>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] text-white/60">
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-[#00e5ff]" />
                  Clips up to 30 seconds
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-[#00e5ff]" />
                  HD or Full HD
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-4 w-4 text-[#00e5ff]" />
                  Failed renders refunded
                </span>
              </div>
            </div>

            <div>
              <VideoComparePair
                beforeSrc="/media/hero-before.jpg"
                afterSrc="/media/hero-after.jpg"
                beforeLabel="Original"
                afterLabel="Background Swap"
                durationSec={8}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. FEATURE 1 — INDIAN BIKES & EVs */}
      <section className="border-b border-white/10 py-16 sm:py-24">
        <div className="mx-auto max-w-[1320px] px-5">
          <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:items-center">
            <div className="order-2 lg:order-1">
              <VideoComparePair
                beforeSrc="/media/ebike-before.jpg"
                afterSrc="/media/ebike-after.jpg"
                beforeLabel="Original"
                afterLabel="Background Swap"
                durationSec={9}
              />
            </div>

            <div className="order-1 lg:order-2 lg:pl-6">
              <div className="h-label text-white/55 mb-3">BACKGROUND SWAP</div>
              <h2 className="h-display chrome-text text-[2.25rem] sm:text-6xl">
                PUT YOUR BIKE ANYWHERE.
              </h2>
              <p className="mt-5 max-w-xl text-[15px] sm:text-[17px] leading-relaxed text-white/65">
                Royal Enfields, KTMs, EV scooters and superbikes too. Parked in your society or out on a ride, add your clip and transport it to Ladakh, Goa or anywhere you want.
              </p>
              <div className="mt-7">
                <Link
                  to={ctaLink('/app/background-swap?vehicle=bike')}
                  className="btn-accent inline-flex items-center justify-center gap-2 rounded-xl px-6 h-[50px] text-[12px] font-display-btn"
                >
                  <span>TRY BACKGROUND SWAP</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. FEATURE 2 — CHARACTER SWAP */}
      <section className="border-b border-white/10 py-16 sm:py-24">
        <div className="mx-auto max-w-[1320px] px-5">
          <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:items-center">
            <div>
              <div className="flex items-center gap-2.5 mb-3">
                <span className="h-label text-white/55">CHARACTER SWAP</span>
                <span className="badge-lime h-label rounded-full px-2.5 py-0.5 text-[9px]">NEW</span>
              </div>
              <h2 className="h-display chrome-text text-[2.25rem] sm:text-6xl">
                TRANSFORM YOURSELF.
              </h2>
              <p className="mt-5 max-w-xl text-[15px] sm:text-[17px] leading-relaxed text-white/65">
                Film yourself once in your basement garage. Pick a character — cyberpunk racer, armored warrior, or bring your own — and they take your exact spot on the bike.
              </p>
              <div className="mt-7">
                <Link
                  to={ctaLink('/app/character-swap')}
                  className="btn-pop inline-flex items-center justify-center gap-2 rounded-xl px-6 h-[50px] text-[12px] font-display-btn"
                >
                  <span>TRY CHARACTER SWAP</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div>
              <VideoComparePair
                beforeSrc="/media/char-before.jpg"
                afterSrc="/media/char-after.jpg"
                beforeLabel="Original"
                afterLabel="Character Swap"
                durationSec={7}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 4. FEATURE 3 — VEHICLES / CARS & SUVs */}
      <section className="border-b border-white/10 py-16 sm:py-24">
        <div className="mx-auto max-w-[1320px] px-5">
          <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:items-center">
            <div className="order-2 lg:order-1">
              <VideoComparePair
                beforeSrc="/media/car-before.jpg"
                afterSrc="/media/car-after.jpg"
                beforeLabel="Original"
                afterLabel="Background Swap"
                durationSec={10}
              />
            </div>

            <div className="order-1 lg:order-2 lg:pl-6">
              <div className="h-label text-white/55 mb-3">BACKGROUND SWAP FOR VEHICLES</div>
              <h2 className="h-display chrome-text text-[2.25rem] sm:text-6xl">
                PUT YOUR VEHICLE ANYWHERE.
              </h2>
              <p className="mt-5 max-w-xl text-[15px] sm:text-[17px] leading-relaxed text-white/65">
                Upload a clip of your Thar, sedan or modified SUV. Swap the dusty parking lot for rain-slicked Mumbai neon streets and keep every detail, from the paint to the alloy wheels, in HD or Full HD.
              </p>
              <div className="mt-7">
                <Link
                  to={ctaLink('/app/background-swap?vehicle=car')}
                  className="btn-accent inline-flex items-center justify-center gap-2 rounded-xl px-6 h-[50px] text-[12px] font-display-btn"
                >
                  <span>TRY BACKGROUND SWAP</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. FEATURE 4 — BIKE SWAP */}
      <section className="border-b border-white/10 py-16 sm:py-24">
        <div className="mx-auto max-w-[1320px] px-5">
          <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:items-center">
            <div>
              <div className="h-label text-white/55 mb-3">BIKE SWAP</div>
              <h2 className="h-display chrome-text text-[2.25rem] sm:text-6xl">
                SAME CLIP. DIFFERENT BIKE.
              </h2>
              <p className="mt-5 max-w-xl text-[15px] sm:text-[17px] leading-relaxed text-white/65">
                Add one photo of the superbike or custom build you want. VideoFX drops it into your clip and keeps the exact camera move, dusk lighting and paddock spot.
              </p>
              <div className="mt-7">
                <Link
                  to={ctaLink('/app/bike-swap')}
                  className="btn-accent inline-flex items-center justify-center gap-2 rounded-xl px-6 h-[50px] text-[12px] font-display-btn"
                >
                  <span>TRY BIKE SWAP</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div>
              <VideoComparePair
                beforeSrc="/media/bikeswap-before.jpg"
                afterSrc="/media/bikeswap-after.jpg"
                beforeLabel="Original"
                afterLabel="Bike Swap"
                durationSec={8}
              />
            </div>
          </div>
        </div>
      </section>

      {/* 6. FEATURE 5 — IMAGE GENERATOR */}
      <section className="border-b border-white/10 py-16 sm:py-24">
        <div className="mx-auto max-w-[1320px] px-5">
          <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:items-center">
            <div className="order-2 lg:order-1">
              <div className="relative mx-auto max-w-[440px] aspect-[4/5] overflow-hidden rounded-2xl border border-white/15 bg-[#0b101b]">
                <img
                  src="/media/scene-thar-dunes.jpg"
                  alt="Thar desert highway generated backdrop"
                  className="h-full w-full object-cover"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-black/35" />

                <div className="absolute top-3.5 left-3.5">
                  <span className="glass inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium text-white">
                    <Sparkles className="h-3 w-3 text-[#00e5ff]" />
                    Image Generator
                  </span>
                </div>

                <div className="absolute inset-x-3.5 bottom-3.5 glass rounded-xl p-3.5">
                  <div className="h-label text-[9px] text-[#00e5ff] mb-1">PROMPT</div>
                  <p className="text-[12.5px] leading-snug text-white/90">
                    “{SAMPLE_PROMPTS[promptIdx]}”
                  </p>
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <span className="text-[11px] text-white/55">9:16 · 1 credit</span>
                    <button
                      type="button"
                      onClick={() => setPromptIdx((i) => (i + 1) % SAMPLE_PROMPTS.length)}
                      className="chrome rounded-lg px-3.5 h-8 font-display-btn text-[10px] cursor-pointer"
                    >
                      Generate
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="order-1 lg:order-2 lg:pl-6">
              <div className="h-label text-white/55 mb-3">IMAGE GENERATOR</div>
              <h2 className="h-display chrome-text text-[2.25rem] sm:text-6xl">
                NO PHOTO? MAKE ONE.
              </h2>
              <p className="mt-5 max-w-xl text-[15px] sm:text-[17px] leading-relaxed text-white/65">
                Type any Indian highway, hill pass or neon street you want to ride, or upload a photo and say what to change. Use the picture as your background in Background Swap, or save it to your Assets.
              </p>

              <div className="mt-7">
                <Link
                  to={ctaLink('/app/image-generator')}
                  className="btn-accent inline-flex items-center justify-center gap-2 rounded-xl px-6 h-[50px] text-[12px] font-display-btn"
                >
                  <span>TRY IMAGE GENERATOR</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="mt-8 pt-6 border-t border-white/10">
                <div className="h-label text-[10px] text-white/45 mb-3">MORE TOOLS COMING SOON</div>
                <div className="flex flex-wrap gap-2">
                  {ALL_COMING_SOON.map((tool) => (
                    <span
                      key={tool}
                      className="rounded-full border border-white/12 bg-white/[0.03] px-3 py-1 text-[11px] text-white/60"
                    >
                      {tool}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. HOW IT WORKS */}
      <section className="border-b border-white/10 py-16 sm:py-24">
        <div className="mx-auto max-w-[1320px] px-5">
          <h2 className="h-display chrome-text text-[2rem] sm:text-5xl text-center">
            HOW IT WORKS
          </h2>

          <div className="mt-12 grid gap-5 md:grid-cols-3">
            <div className="card rounded-2xl p-6 sm:p-7">
              <div className="h-label inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/[0.04] text-[#00e5ff] mb-5">
                1
              </div>
              <h3 className="h-section text-xl text-white">Add your clip</h3>
              <p className="mt-2.5 text-[14px] leading-relaxed text-white/60">
                A 4–30 second phone video of your bike, scooter or car. Parked in your society, riding or driving.
              </p>
            </div>

            <div className="card rounded-2xl p-6 sm:p-7">
              <div className="h-label inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/[0.04] text-[#00e5ff] mb-5">
                2
              </div>
              <h3 className="h-section text-xl text-white">Add your photos</h3>
              <p className="mt-2.5 text-[14px] leading-relaxed text-white/60">
                Pick one of our Indian spots or use your own photo. For Bike Swap, photos of the new bike. Need a backdrop? Make one with the Image Generator.
              </p>
            </div>

            <div className="card rounded-2xl p-6 sm:p-7">
              <div className="h-label inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/[0.04] text-[#00e5ff] mb-5">
                3
              </div>
              <h3 className="h-section text-xl text-white">Generate</h3>
              <p className="mt-2.5 text-[14px] leading-relaxed text-white/60">
                Usually ready in 5–15 minutes. We email you when it’s done. Download zero-watermark 9:16 video and post.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 8. PRICING */}
      <PricingSection />

      {/* 9. FAQ */}
      <FaqSection items={HOME_FAQS} />

      {/* 10. BOTTOM CALLOUT BANNER */}
      <section className="relative overflow-hidden border-t border-white/10">
        <img
          src="/media/callout-ladakh-highway.jpg"
          alt="Motorcycle on Ladakh mountain highway at twilight"
          className="absolute inset-0 h-full w-full object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/75 to-black/35" />
        <div className="relative z-10 mx-auto max-w-[1320px] px-5 py-20 sm:py-28">
          <div className="max-w-2xl">
            <h2 className="h-display chrome-text text-[2.25rem] sm:text-6xl">
              YOUR NEXT REEL STARTS HERE.
            </h2>
            <p className="mt-4 text-[15px] sm:text-[18px] text-white/75">
              Plans from ₹499/month. Upload your first clip in under a minute.
            </p>
            <div className="mt-8">
              <Link
                to={ctaLink('/app/background-swap')}
                className="btn-pop inline-flex items-center justify-center gap-2 rounded-xl px-7 h-[52px] text-[13px] font-display-btn"
              >
                <span>START CREATING</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};
