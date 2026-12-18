import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, Mail, Lock } from 'lucide-react';
import { Logo } from '../components/Logo';
import { useAuth } from '../context/AuthContext';

export const LoginPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const isSignup = searchParams.get('mode') === 'signup';
  const nextPath = searchParams.get('next') || '/app/background-swap';
  const navigate = useNavigate();
  const { isLiveBackend, login, signInWithEmail, sendMagicLink } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [magicLinkMode, setMagicLinkMode] = useState(false);
  const [magicSent, setMagicSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    if (!isLiveBackend) {
      if (magicLinkMode) {
        setMagicSent(true);
        window.setTimeout(() => {
          login(email || 'rider@videofx.in');
          navigate(nextPath);
        }, 900);
        return;
      }
      login(email || 'rider@videofx.in');
      navigate(nextPath);
      return;
    }

    setSubmitting(true);
    try {
      if (magicLinkMode) {
        const { error } = await sendMagicLink(email, `${window.location.origin}${nextPath}`);
        if (error) {
          setAuthError(error);
        } else {
          setMagicSent(true);
        }
      } else {
        const { error } = await signInWithEmail(email, password, isSignup);
        if (error) {
          setAuthError(error);
        } else {
          navigate(nextPath);
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#05070d] text-white grid lg:grid-cols-2">
      {/* Left Auth Column */}
      <div className="flex flex-col justify-between p-6 sm:p-12 lg:p-16">
        <div>
          <Link to="/" aria-label="VideoFX India Home">
            <Logo size="sm" />
          </Link>
        </div>

        <div className="my-12 mx-auto w-full max-w-md">
          <div className="h-label text-[#00e5ff] mb-2">
            {isSignup ? 'VIDEOFX INDIA STUDIO' : 'MEMBER ACCESS'}
          </div>
          <h1 className="h-display chrome-text text-4xl sm:text-5xl">
            {isSignup ? 'CREATE YOUR ACCOUNT' : 'WELCOME BACK'}
          </h1>
          <p className="mt-3 text-[14px] text-white/60">
            {isSignup
              ? 'Upload your first bike or car clip in under a minute. Pay in INR via UPI or card.'
              : 'Sign in to access your AI video studio, saved Indian presets and credit balance.'}
          </p>

          {magicSent && (
            <div className="mt-5 rounded-xl border border-[#00e5ff]/40 bg-[#00e5ff]/10 px-4 py-3 text-[13px] text-[#a5f3fc]">
              {isLiveBackend
                ? 'Magic link sent! Check your email inbox and click the link to continue.'
                : 'Magic link verified! Signing you in to VideoFX India Studio…'}
            </div>
          )}

          {authError && (
            <div className="mt-5 rounded-xl border border-red-400/35 bg-red-500/10 px-4 py-3 text-[13px] text-red-200">
              {authError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            <div>
              <label className="block h-label text-[10px] text-white/60 mb-1.5">EMAIL ADDRESS</label>
              <div className="flex items-center gap-2.5 rounded-xl border border-white/15 bg-[#0b101b] px-3.5 h-12 focus-within:border-[#00e5ff]/60">
                <Mail className="h-4 w-4 text-white/40 shrink-0" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="arjun@motovlogs.in"
                  className="w-full bg-transparent text-[14px] text-white outline-none placeholder:text-white/30"
                />
              </div>
            </div>

            {!magicLinkMode && (
              <div>
                <label className="block h-label text-[10px] text-white/60 mb-1.5">PASSWORD</label>
                <div className="flex items-center gap-2.5 rounded-xl border border-white/15 bg-[#0b101b] px-3.5 h-12 focus-within:border-[#00e5ff]/60">
                  <Lock className="h-4 w-4 text-white/40 shrink-0" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-transparent text-[14px] text-white outline-none placeholder:text-white/30"
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="btn-pop w-full h-12 rounded-xl font-display-btn text-[12px] inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <span>
                {submitting
                  ? 'AUTHENTICATING...'
                  : magicLinkMode
                  ? 'SEND MAGIC LINK'
                  : isSignup
                  ? 'CREATE ACCOUNT'
                  : 'LOG IN TO STUDIO'}
              </span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="mt-4 flex flex-col gap-3 text-center">
            <button
              type="button"
              onClick={() => setMagicLinkMode((m) => !m)}
              className="text-[13px] text-white/65 hover:text-white underline cursor-pointer"
            >
              {magicLinkMode ? 'Use password instead' : 'Email me a link instead'}
            </button>

            <div className="pt-3 border-t border-white/10 text-[13px] text-white/55">
              {isSignup ? (
                <>
                  Already have an account?{' '}
                  <Link
                    to={`/login?next=${encodeURIComponent(nextPath)}`}
                    className="text-[#00e5ff] font-medium hover:underline"
                  >
                    Log in
                  </Link>
                </>
              ) : (
                <>
                  New to VideoFX India?{' '}
                  <Link
                    to={`/login?mode=signup&next=${encodeURIComponent(nextPath)}`}
                    className="text-[#00e5ff] font-medium hover:underline"
                  >
                    Sign up
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="text-[11px] text-white/40 flex flex-wrap gap-4">
          <span>© 2026 VideoFX India</span>
          <Link to="/terms" className="hover:text-white/70">Terms</Link>
          <Link to="/privacy" className="hover:text-white/70">Privacy</Link>
        </div>
      </div>

      {/* Right Full-Height Garage Visual */}
      <div className="relative hidden lg:block h-screen sticky top-0 overflow-hidden border-l border-white/10 bg-[#0b101b]">
        <img
          src="/media/login-garage-india.jpg"
          alt="Filmmaker shooting electric motorcycle in Indian basement garage"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-black/20" />
        <div className="absolute bottom-14 left-12 right-12">
          <span className="badge-lime h-label rounded-full px-3 py-1 text-[10px]">
            MADE FOR INDIAN CREATORS
          </span>
          <h2 className="h-display chrome-text text-5xl mt-4">
            SHOOT ONCE. RIDE ANYWHERE.
          </h2>
          <p className="mt-3 max-w-md text-[14px] leading-relaxed text-white/80">
            Turn everyday apartment parking or flyover clips into Ladakh passes, Marine Drive sunsets and high-views Reels.
          </p>
        </div>
      </div>
    </div>
  );
};
