import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Check, IndianRupee, ShieldCheck, X } from 'lucide-react';
import { PRICING_PLANS, TOP_UP_PACKS, PlanItem, TopUpPack } from '../data/indianData';
import { useAuth } from '../context/AuthContext';
import { startRazorpayCheckout } from '../lib/razorpayClient';

interface PricingSectionProps {
  showExtendedNotes?: boolean;
  headingAs?: 'h1' | 'h2';
}

export const PricingSection: React.FC<PricingSectionProps> = ({
  showExtendedNotes = false,
  headingAs = 'h2',
}) => {
  const HeadingTag = headingAs;
  const { user, accessToken, isLiveBackend, refreshProfile, activatePlan, topUpCredits } = useAuth();
  const navigate = useNavigate();
  const [checkoutTarget, setCheckoutTarget] = useState<
    { type: 'plan'; item: PlanItem } | { type: 'pack'; item: TopUpPack } | null
  >(null);
  const [upiId, setUpiId] = useState('rider@okicici');
  const [paymentSuccess, setPaymentSuccess] = useState<string | null>(null);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [busyPayment, setBusyPayment] = useState(false);

  const launchLiveCheckout = async (itemType: 'plan' | 'pack', itemId: string, label: string) => {
    if (!accessToken) {
      navigate(`/login?mode=signup&next=${encodeURIComponent('/pricing')}`);
      return;
    }
    setPaymentError(null);
    setPaymentSuccess(null);
    setBusyPayment(true);
    await startRazorpayCheckout({
      accessToken,
      itemType,
      itemId,
      onSuccess: async (newCredits) => {
        setBusyPayment(false);
        await refreshProfile();
        setPaymentSuccess(`${label} activated via Razorpay! Updated balance: ${newCredits} credits.`);
      },
      onError: (msg) => {
        setBusyPayment(false);
        setPaymentError(msg);
      },
      onDismiss: () => setBusyPayment(false),
    });
  };

  const handlePlanClick = (plan: PlanItem) => {
    if (!user) {
      navigate(`/login?mode=signup&next=${encodeURIComponent(`/pricing?plan=${plan.id}`)}`);
      return;
    }
    if (isLiveBackend) {
      void launchLiveCheckout('plan', plan.id, `${plan.name} plan`);
      return;
    }
    setCheckoutTarget({ type: 'plan', item: plan });
  };

  const handlePackClick = (pack: TopUpPack) => {
    if (!user) return;
    if (isLiveBackend) {
      void launchLiveCheckout('pack', pack.id, `${pack.credits} credit pack`);
      return;
    }
    setCheckoutTarget({ type: 'pack', item: pack });
  };

  const confirmDemoCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (!checkoutTarget) return;

    if (checkoutTarget.type === 'plan') {
      const creditsByPlan: Record<string, number> = { rider: 120, basic: 270, creator: 600 };
      const added = creditsByPlan[checkoutTarget.item.id] ?? 120;
      activatePlan(checkoutTarget.item.id as 'rider' | 'basic' | 'creator', added);
      setPaymentSuccess(`${checkoutTarget.item.name} plan activated (+${added} credits added via UPI).`);
    } else {
      topUpCredits(checkoutTarget.item.credits);
      setPaymentSuccess(`${checkoutTarget.item.credits} top-up credits added via UPI.`);
    }
    setCheckoutTarget(null);
  };

  return (
    <section id="pricing" className="py-20 sm:py-28">
      <div className="mx-auto max-w-[1320px] px-5">
        <div className="text-center max-w-2xl mx-auto">
          <HeadingTag className="h-display chrome-text text-[2.25rem] sm:text-6xl">PRICING</HeadingTag>
          <p className="mt-4 text-[15px] sm:text-[17px] text-white/65">
            Plans from ₹499/month. Cancel any time.
          </p>
        </div>

        {/* Promo Banner */}
        <div className="mt-10 chrome-border rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <span className="badge-lime h-label rounded-full px-3 py-1 text-[10px]">
              INDIA LAUNCH PRICING
            </span>
            <p className="text-[13px] sm:text-[14px] text-white/85">
              More HD Reels on every plan. Clips up to 15 seconds now use far fewer credits, with UPI AutoPay support.
            </p>
          </div>
          <span className="text-[11px] font-medium text-[#00e5ff] shrink-0">GST inclusive · INR</span>
        </div>

        {paymentSuccess && (
          <div className="mt-6 rounded-xl border border-emerald-400/35 bg-emerald-500/10 px-4 py-3 text-[13px] text-emerald-200 flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Check className="h-4 w-4 text-emerald-400" />
              {paymentSuccess}
            </span>
            <Link to="/app/background-swap" className="font-semibold underline text-white">
              Open Studio →
            </Link>
          </div>
        )}

        {paymentError && (
          <div className="mt-6 rounded-xl border border-red-400/35 bg-red-500/10 px-4 py-3 text-[13px] text-red-200">
            {paymentError}
          </div>
        )}

        {/* 3 Monthly Plans */}
        <div className="mt-8 grid gap-5 lg:grid-cols-3">
          {PRICING_PLANS.map((plan) => {
            const isLime = plan.highlight === 'lime';
            const cardClass = isLime
              ? 'lime-border rounded-2xl p-6 sm:p-7 flex flex-col justify-between relative'
              : 'card rounded-2xl p-6 sm:p-7 flex flex-col justify-between relative';

            return (
              <div key={plan.id} className={cardClass}>
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="h-section text-2xl text-white">{plan.name}</h3>
                    {plan.badge && (
                      <span
                        className={
                          isLime
                            ? 'badge-lime h-label rounded-full px-2.5 py-1 text-[9px]'
                            : 'h-label rounded-full border border-white/25 px-2.5 py-1 text-[9px] text-white/85'
                        }
                      >
                        {plan.badge}
                      </span>
                    )}
                  </div>

                  <p className="mt-2 text-[13px] text-white/55">{plan.subtitle}</p>

                  <div className="mt-6 flex items-baseline gap-1.5">
                    <span className="h-section text-5xl text-white">{plan.price}</span>
                    <span className="text-[13px] text-white/45">/month</span>
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-2.5">
                    <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5">
                      <div className="h-label text-[9px] text-white/45">HD (720P)</div>
                      <div className="mt-1 text-[13px] font-semibold text-white">{plan.hdRange}</div>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5">
                      <div className="h-label text-[9px] text-white/45">FULL HD (1080P)</div>
                      <div className="mt-1 text-[13px] font-semibold text-white">{plan.fullHdRange}</div>
                    </div>
                  </div>

                  <ul className="mt-6 space-y-2.5">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5 text-[13px] text-white/75">
                        <Check className="h-4 w-4 text-[#00e5ff] shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-7 pt-5 border-t border-white/10">
                  <div className="text-[12px] text-white/60 mb-4">{plan.creditsNote}</div>
                  <button
                    type="button"
                    disabled={busyPayment}
                    onClick={() => handlePlanClick(plan)}
                    className={`w-full h-11 rounded-xl font-display-btn text-[12px] cursor-pointer disabled:opacity-60 ${
                      isLime ? 'btn-pop' : 'btn-accent'
                    }`}
                  >
                    {busyPayment
                      ? 'OPENING RAZORPAY...'
                      : user?.plan === plan.id
                      ? 'ADD ANOTHER MONTH'
                      : 'GET STARTED'}
                  </button>
                  <p className="mt-3 text-center text-[11px] text-white/40">{plan.footnote}</p>
                </div>
              </div>
            );
          })}
        </div>

        {showExtendedNotes && (
          <p className="mt-5 text-center text-[12px] text-white/50">
            Prices in INR (inclusive of 18% GST). Unused plan credits reset each month. Clips can be 4–30 seconds.
          </p>
        )}

        {/* How Credits Work */}
        <div className="mt-10 card rounded-2xl p-6 sm:p-7">
          <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr] lg:items-center">
            <div>
              <h3 className="h-section text-xl text-white">HOW CREDITS WORK</h3>
              <p className="mt-2 text-[14px] leading-relaxed text-white/65">
                You pay per second of video, so longer videos use more credits. A 10-second HD Reel uses 30 credits. Clips up to 15 seconds get our lowest creator rate.
              </p>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                <div className="h-label text-[10px] text-[#00e5ff]">UP TO 15 SEC</div>
                <div className="mt-2 space-y-1 text-[13px] text-white/85">
                  <div>HD · <span className="font-semibold text-white">3 credits/sec</span></div>
                  <div>Full HD · <span className="font-semibold text-white">6 credits/sec</span></div>
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
                <div className="h-label text-[10px] text-white/55">16–30 SEC</div>
                <div className="mt-2 space-y-1 text-[13px] text-white/85">
                  <div>HD · <span className="font-semibold text-white">10 credits/sec</span></div>
                  <div>Full HD · <span className="font-semibold text-white">24 credits/sec</span></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Need More Credits? Top-Up Packs */}
        <div id="credits" className="mt-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5">
            <div>
              <h3 className="h-section text-2xl text-white">NEED MORE CREDITS?</h3>
              <p className="mt-1 text-[13px] text-white/55">
                Members can top up any time via UPI or card. Top-up credits never expire.
              </p>
            </div>
            {!user && (
              <span className="text-[12px] text-white/45">
                {showExtendedNotes
                  ? 'Pick a plan above first. Plans still get you the most videos for your money.'
                  : 'Log in as a member to unlock instant UPI credit packs.'}
              </span>
            )}
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            {TOP_UP_PACKS.map((pack) => (
              <div
                key={pack.id}
                className={
                  pack.bestValue
                    ? 'lime-border rounded-2xl p-5 flex flex-col justify-between'
                    : 'card rounded-2xl p-5 flex flex-col justify-between'
                }
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="h-section text-xl text-white">{pack.credits} credits</span>
                    {pack.bestValue && (
                      <span className="badge-lime h-label rounded-full px-2.5 py-0.5 text-[9px]">
                        BEST VALUE
                      </span>
                    )}
                  </div>
                  <div className="mt-3 text-[13px] text-white/60 space-y-1">
                    <div>HD: {pack.hdRange}</div>
                    <div>Full HD: {pack.fullHdRange}</div>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between pt-4 border-t border-white/10">
                  <span className="h-section text-2xl text-white">{pack.price}</span>
                  <button
                    type="button"
                    disabled={!user || busyPayment}
                    onClick={() => handlePackClick(pack)}
                    className={`rounded-lg px-4 h-9 font-display-btn text-[11px] ${
                      user
                        ? pack.bestValue
                          ? 'btn-lime cursor-pointer'
                          : 'btn-accent cursor-pointer'
                        : 'border border-white/12 bg-white/[0.04] text-white/35 cursor-not-allowed'
                    }`}
                  >
                    {user ? 'BUY PACK' : 'MEMBERS ONLY'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Simulated Razorpay / UPI Checkout Modal when running locally without Supabase/Razorpay keys */}
      {checkoutTarget && !isLiveBackend && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
          <div className="card chrome-border w-full max-w-md rounded-2xl p-6 relative">
            <button
              type="button"
              onClick={() => setCheckoutTarget(null)}
              className="absolute top-4 right-4 h-8 w-8 rounded-lg border border-white/12 flex items-center justify-center text-white/60 hover:text-white cursor-pointer"
              aria-label="Close checkout"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="h-label text-[10px] text-[#00e5ff]">RAZORPAY INDIA · DEMO PREVIEW</div>
            <h3 className="h-section text-2xl text-white mt-1.5">
              {checkoutTarget.type === 'plan'
                ? `${checkoutTarget.item.name} Plan`
                : `${checkoutTarget.item.credits} Credit Pack`}
            </h3>
            <p className="text-[13px] text-white/60 mt-1">
              Total payable: <span className="text-white font-semibold">{checkoutTarget.item.price}</span> (incl. 18% GST)
            </p>

            <form onSubmit={confirmDemoCheckout} className="mt-5 space-y-4">
              <div>
                <label className="block h-label text-[10px] text-white/60 mb-1.5">
                  UPI ID (GPAY / PHONEPE / PAYTM)
                </label>
                <div className="flex items-center gap-2 rounded-xl border border-white/15 bg-[#05070d] px-3.5 h-11">
                  <IndianRupee className="h-4 w-4 text-[#00e5ff]" />
                  <input
                    type="text"
                    required
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="yourname@okaxis"
                    className="w-full bg-transparent text-[13px] text-white outline-none placeholder:text-white/30"
                  />
                </div>
              </div>

              <button type="submit" className="btn-pop w-full h-11 rounded-xl font-display-btn text-[12px] cursor-pointer">
                PAY {checkoutTarget.item.price} WITH UPI →
              </button>

              <div className="flex items-center justify-center gap-1.5 text-[11px] text-white/45">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                <span>Local demo checkout · Set .env keys for live Razorpay</span>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};
