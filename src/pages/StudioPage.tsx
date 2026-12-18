import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  Upload,
  Sparkles,
  CheckCircle2,
  SlidersHorizontal,
  Film,
  Image as ImageIcon,
  RefreshCw,
  Download,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { VideoComparePair } from '../components/VideoComparePair';

type StudioTool = 'background-swap' | 'bike-swap' | 'character-swap' | 'image-generator';

const TOOL_META: Record<
  StudioTool,
  {
    title: string;
    subtitle: string;
    beforeImg: string;
    afterImg: string;
    presets: string[];
    defaultPrompt: string;
  }
> = {
  'background-swap': {
    title: 'Background Swap Studio',
    subtitle: 'Drop your 4–30s bike or car clip and swap into any Indian road or custom photo.',
    beforeImg: '/media/hero-before.jpg',
    afterImg: '/media/hero-after.jpg',
    presets: [
      'Marine Drive sunset, Mumbai',
      'Khardung La pass, Ladakh',
      'Bandra-Worli Sea Link night',
      'Rann of Kutch salt flats',
      'Thar desert dunes, Jaisalmer',
      'Gurugram Cyber Hub wet tarmac',
    ],
    defaultPrompt: 'Mumbai Marine Drive pink-orange sunset, glowing streetlights, wet road reflections',
  },
  'bike-swap': {
    title: 'Bike Swap Studio',
    subtitle: 'Keep your camera pan and lighting; upload photos of the bike you want in frame.',
    beforeImg: '/media/bikeswap-before.jpg',
    afterImg: '/media/bikeswap-after.jpg',
    presets: [
      'Ducati Panigale V4 Racing Red',
      'RE Continental GT 650 Chrome',
      'Kawasaki ZX-10R KRT',
      'Ultraviolette F77 Mach 2',
      'BMW S1000RR M Sport',
    ],
    defaultPrompt: 'Crimson metallic superbike with gold USD forks and dark alloy wheels',
  },
  'character-swap': {
    title: 'Character Swap Studio',
    subtitle: 'Replace yourself on the seat while locking your actual bike and garage.',
    beforeImg: '/media/char-before.jpg',
    afterImg: '/media/char-after.jpg',
    presets: [
      'Cyberpunk Neon Racer',
      'ISRO Orbital Astronaut',
      'Royal Rajput Armored Rider',
      'Mumbai Stealth Night Rider',
    ],
    defaultPrompt: 'Futuristic tactical cyberpunk rider armor with acid-lime LED trim and visor',
  },
  'image-generator': {
    title: 'Image Generator Studio',
    subtitle: 'Create clean 9:16 Indian backdrops (1 credit) to use directly in Background Swap.',
    beforeImg: '/media/scene-thar-dunes.jpg',
    afterImg: '/media/scene-thar-dunes.jpg',
    presets: [
      'Thar Desert highway at golden hour',
      'Atal Tunnel snow entrance dusk',
      'Goa palm tree coastal bend sunset',
      'Jaipur Hawa Mahal heritage night street',
    ],
    defaultPrompt: 'Empty desert highway through the Thar dunes at golden hour, dust in the air, cinematic',
  },
};

async function uploadToPresignedUrl(file: File, accessToken: string): Promise<string> {
  const presignRes = await fetch('/api/uploads/presign', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({ filename: file.name }),
  });

  const presignData = (await presignRes.json()) as {
    signedUrl?: string;
    publicUrl?: string;
    error?: string;
  };
  if (!presignRes.ok || !presignData.signedUrl || !presignData.publicUrl) {
    throw new Error(presignData.error || 'Could not obtain upload URL');
  }

  const putRes = await fetch(presignData.signedUrl, {
    method: 'PUT',
    headers: { 'Content-Type': file.type || 'application/octet-stream' },
    body: file,
  });
  if (!putRes.ok) {
    throw new Error('Failed to upload media file to Supabase Storage');
  }

  return presignData.publicUrl;
}

export const StudioPage: React.FC = () => {
  const { tool } = useParams<{ tool: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const activeTool: StudioTool =
    tool && tool in TOOL_META ? (tool as StudioTool) : 'background-swap';
  const meta = TOOL_META[activeTool];

  const { user, accessToken, isLiveBackend, refreshProfile, spendCredits } = useAuth();
  const [vehicleType, setVehicleType] = useState<'bike' | 'car'>(
    searchParams.get('vehicle') === 'car' ? 'car' : 'bike'
  );
  const [selectedPreset, setSelectedPreset] = useState(
    searchParams.get('preset') || meta.presets[0]
  );
  const [resolution, setResolution] = useState<'hd' | 'fullhd'>('hd');
  const [duration, setDuration] = useState<number>(8);
  const [extraDetails, setExtraDetails] = useState(false);
  const [prompt, setPrompt] = useState(meta.defaultPrompt);
  const [uploadedName, setUploadedName] = useState<string>('duke390_flyover_wheelie.mp4');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [localVideoPreviewUrl, setLocalVideoPreviewUrl] = useState<string | null>(null);
  const [refFile, setRefFile] = useState<File | null>(null);
  const [liveOutputUrl, setLiveOutputUrl] = useState<string | null>(null);
  const [statusLabel, setStatusLabel] = useState<string | null>(null);
  const [rendering, setRendering] = useState(false);
  const [renderDone, setRenderDone] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const pollRef = useRef<number | null>(null);

  useEffect(() => {
    setSelectedPreset(searchParams.get('preset') || meta.presets[0]);
    setPrompt(meta.defaultPrompt);
    setRenderDone(false);
    setLiveOutputUrl(null);
    setStatusLabel(null);
    setErrorMsg(null);
  }, [activeTool, meta.defaultPrompt, meta.presets, searchParams]);

  useEffect(() => {
    return () => {
      if (pollRef.current) window.clearInterval(pollRef.current);
      if (localVideoPreviewUrl) URL.revokeObjectURL(localVideoPreviewUrl);
    };
  }, [localVideoPreviewUrl]);

  const ratePerSec =
    duration <= 15 ? (resolution === 'hd' ? 3 : 6) : resolution === 'hd' ? 10 : 24;
  const creditCost = activeTool === 'image-generator' ? 1 : duration * ratePerSec;

  const beforeImg =
    localVideoPreviewUrl ||
    (activeTool === 'background-swap' && vehicleType === 'car'
      ? '/media/car-before.jpg'
      : meta.beforeImg);
  const afterImg =
    liveOutputUrl ||
    (activeTool === 'background-swap' && vehicleType === 'car'
      ? '/media/car-after.jpg'
      : meta.afterImg);

  const handleGenerate = async () => {
    setErrorMsg(null);
    setStatusLabel(null);

    if (user && user.credits < creditCost) {
      setErrorMsg(`Not enough credits (${creditCost} needed). Top up on the Pricing page.`);
      return;
    }

    // Local demo simulation when Supabase/Vercel env vars aren't configured yet
    if (!isLiveBackend) {
      spendCredits(creditCost);
      setRendering(true);
      setRenderDone(false);
      window.setTimeout(() => {
        setRendering(false);
        setRenderDone(true);
      }, 1100);
      return;
    }

    if (!accessToken) {
      navigate(`/login?mode=signup&next=${encodeURIComponent(`/app/${activeTool}`)}`);
      return;
    }

    if (activeTool !== 'image-generator' && !selectedFile) {
      setErrorMsg('Please select a 4–30 second MP4/MOV clip from your device first.');
      return;
    }

    setRendering(true);
    setRenderDone(false);
    setLiveOutputUrl(null);

    try {
      let videoUrl: string | undefined;
      if (activeTool !== 'image-generator' && selectedFile) {
        setStatusLabel('Uploading clip to Supabase Storage...');
        videoUrl = await uploadToPresignedUrl(selectedFile, accessToken);
      }

      let referenceImageUrl: string | undefined;
      if (refFile) {
        setStatusLabel('Uploading reference photo...');
        referenceImageUrl = await uploadToPresignedUrl(refFile, accessToken);
      }

      setStatusLabel(
        activeTool === 'image-generator'
          ? 'Generating scene via Nano Banana (Gemini)...'
          : 'Submitting video render job...'
      );

      const genRes = await fetch('/api/jobs/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          tool: activeTool,
          vehicleType,
          resolution,
          durationSec: duration,
          preset: selectedPreset,
          prompt,
          videoUrl,
          referenceImageUrl,
        }),
      });

      const genData = (await genRes.json()) as {
        jobId?: string;
        status?: string;
        outputUrl?: string;
        error?: string;
      };

      if (!genRes.ok || !genData.jobId) {
        throw new Error(genData.error || 'Failed to start AI render');
      }

      await refreshProfile();

      if (genData.status === 'completed' && genData.outputUrl) {
        setLiveOutputUrl(genData.outputUrl);
        setRendering(false);
        setRenderDone(true);
        setStatusLabel(null);
        return;
      }

      setStatusLabel('Rendering video on AI cluster (usually 2–10 min)...');
      pollRef.current = window.setInterval(async () => {
        try {
          const jobRes = await fetch(`/api/jobs/${genData.jobId}`, {
            headers: { Authorization: `Bearer ${accessToken}` },
          });
          if (!jobRes.ok) return;
          const jobData = (await jobRes.json()) as {
            status?: string;
            output_url?: string;
            error_message?: string;
          };

          if (jobData.status === 'completed' && jobData.output_url) {
            if (pollRef.current) window.clearInterval(pollRef.current);
            setLiveOutputUrl(jobData.output_url);
            setRendering(false);
            setRenderDone(true);
            setStatusLabel(null);
            await refreshProfile();
          } else if (jobData.status === 'failed') {
            if (pollRef.current) window.clearInterval(pollRef.current);
            setRendering(false);
            setStatusLabel(null);
            setErrorMsg(
              `${jobData.error_message || 'Render failed'} — credits refunded automatically.`
            );
            await refreshProfile();
          }
        } catch {
          // Retry on next poll tick
        }
      }, 4500);
    } catch (err) {
      setRendering(false);
      setStatusLabel(null);
      setErrorMsg(err instanceof Error ? err.message : 'Something went wrong');
      await refreshProfile();
    }
  };

  return (
    <main className="min-h-[85vh] bg-[#05070d] text-white py-8 sm:py-12">
      <div className="mx-auto max-w-[1320px] px-5">
        {/* Top Studio Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-white/10">
          <div>
            <div className="h-label text-[#00e5ff] mb-1">
              VIDEOFX INDIA · {isLiveBackend ? 'LIVE CLOUD STUDIO' : 'WEB STUDIO PREVIEW'}
            </div>
            <h1 className="h-section text-2xl sm:text-3xl text-white">{meta.title}</h1>
            <p className="text-[13px] text-white/55 mt-1">{meta.subtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                ['background-swap', 'Background Swap'],
                ['bike-swap', 'Bike Swap'],
                ['character-swap', 'Character Swap'],
                ['image-generator', 'Image Generator'],
              ] as const
            ).map(([slug, label]) => (
              <Link
                key={slug}
                to={`/app/${slug}`}
                className={`rounded-lg px-3.5 py-2 text-[12px] font-medium transition-colors ${
                  activeTool === slug
                    ? 'bg-white text-black font-semibold'
                    : 'border border-white/12 bg-white/[0.03] text-white/65 hover:text-white'
                }`}
              >
                {label}
              </Link>
            ))}
          </div>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1.05fr_1fr] lg:items-start">
          {/* Controls Column */}
          <div className="card rounded-2xl p-6 space-y-6">
            {activeTool === 'background-swap' && (
              <div>
                <div className="h-label text-[10px] text-white/50 mb-2">VEHICLE TYPE</div>
                <div className="grid grid-cols-2 gap-2">
                  {(['bike', 'car'] as const).map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setVehicleType(v)}
                      className={`h-10 rounded-xl border text-[12px] font-medium uppercase tracking-wider cursor-pointer transition-colors ${
                        vehicleType === v
                          ? 'border-[#00e5ff] bg-[#00e5ff]/12 text-[#a5f3fc]'
                          : 'border-white/12 bg-[#05070d]/70 text-white/60 hover:text-white'
                      }`}
                    >
                      {v === 'bike' ? 'Bike / Scooter / EV' : 'Car / Thar / SUV'}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeTool !== 'image-generator' && (
              <div className="space-y-3">
                <div className="h-label text-[10px] text-white/50">1. CLIP INPUT (4–30 SEC)</div>
                <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-dashed border-white/20 bg-[#05070d]/70 p-4 hover:border-[#00e5ff]/50 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-lg bg-white/[0.06] flex items-center justify-center text-[#00e5ff]">
                      <Film className="h-5 w-5" />
                    </div>
                    <div>
                      <div className="text-[13px] font-medium text-white">{uploadedName}</div>
                      <div className="text-[11px] text-white/45">
                        {selectedFile
                          ? `${(selectedFile.size / (1024 * 1024)).toFixed(1)} MB ready`
                          : 'Tap to choose clip · 9:16 vertical MP4 / MOV'}
                      </div>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-2.5 py-1 text-[11px] text-white/75">
                    <Upload className="h-3 w-3" /> Choose
                  </span>
                  <input
                    type="file"
                    accept="video/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        setSelectedFile(f);
                        setUploadedName(f.name);
                        if (localVideoPreviewUrl) URL.revokeObjectURL(localVideoPreviewUrl);
                        setLocalVideoPreviewUrl(URL.createObjectURL(f));
                      }
                    }}
                  />
                </label>

                <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-white/12 bg-black/40 px-4 py-2.5 hover:border-white/25 transition-colors">
                  <span className="text-[12px] text-white/70">
                    {refFile ? `Reference photo: ${refFile.name}` : 'Optional: upload custom scene / target bike photo'}
                  </span>
                  <span className="text-[11px] text-[#00e5ff] underline shrink-0">
                    {refFile ? 'Replace' : 'Add photo'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) setRefFile(f);
                    }}
                  />
                </label>
              </div>
            )}

            <div>
              <div className="h-label text-[10px] text-white/50 mb-2">
                {activeTool === 'image-generator'
                  ? '1. INDIAN LOCATION PRESET'
                  : '2. TARGET STYLE / INDIAN PRESET'}
              </div>
              <div className="flex flex-wrap gap-2">
                {meta.presets.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      setSelectedPreset(preset);
                      setPrompt(`${preset}, photorealistic cinematic lighting, crisp details`);
                    }}
                    className={`rounded-full px-3 py-1.5 text-[12px] transition-colors cursor-pointer ${
                      selectedPreset === preset
                        ? 'bg-[#00e5ff] text-[#020617] font-semibold'
                        : 'border border-white/12 bg-white/[0.03] text-white/70 hover:border-white/30'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            {activeTool !== 'image-generator' && (
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <div className="flex justify-between h-label text-[10px] text-white/50 mb-2">
                    <span>CLIP LENGTH</span>
                    <span className="text-white">{duration} SEC</span>
                  </div>
                  <input
                    type="range"
                    min={4}
                    max={30}
                    value={duration}
                    onChange={(e) => setDuration(Number(e.target.value))}
                    className="w-full accent-[#00e5ff] cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-white/40 mt-1">
                    <span>4s</span>
                    <span>15s (best rate)</span>
                    <span>30s</span>
                  </div>
                </div>

                <div>
                  <div className="h-label text-[10px] text-white/50 mb-2">EXPORT QUALITY</div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setResolution('hd')}
                      className={`h-10 rounded-xl border text-[12px] font-medium cursor-pointer ${
                        resolution === 'hd'
                          ? 'border-[#00e5ff] bg-[#00e5ff]/12 text-[#a5f3fc]'
                          : 'border-white/12 bg-[#05070d]/70 text-white/60'
                      }`}
                    >
                      HD (720p)
                    </button>
                    <button
                      type="button"
                      onClick={() => setResolution('fullhd')}
                      className={`h-10 rounded-xl border text-[12px] font-medium cursor-pointer ${
                        resolution === 'fullhd'
                          ? 'border-[#00e5ff] bg-[#00e5ff]/12 text-[#a5f3fc]'
                          : 'border-white/12 bg-[#05070d]/70 text-white/60'
                      }`}
                    >
                      Full HD
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="inline-flex items-center gap-1.5 h-label text-[10px] text-white/55">
                  <SlidersHorizontal className="h-3 w-3" />
                  {activeTool === 'image-generator' ? 'PROMPT' : 'EXTRA DETAILS (OPTIONAL)'}
                </span>
                {activeTool !== 'image-generator' && (
                  <button
                    type="button"
                    onClick={() => setExtraDetails((v) => !v)}
                    className="text-[11px] text-[#00e5ff] underline cursor-pointer"
                  >
                    {extraDetails ? 'Hide prompt' : 'Turn on'}
                  </button>
                )}
              </div>

              {(activeTool === 'image-generator' || extraDetails) && (
                <textarea
                  rows={3}
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-[#05070d]/80 p-3 text-[13px] text-white outline-none focus:border-[#00e5ff]/60"
                />
              )}
            </div>

            {statusLabel && (
              <div className="rounded-xl border border-[#00e5ff]/30 bg-[#00e5ff]/10 px-4 py-2.5 text-[12.5px] text-[#a5f3fc]">
                {statusLabel}
              </div>
            )}

            {errorMsg && (
              <div className="rounded-xl border border-red-400/35 bg-red-500/10 px-4 py-2.5 text-[12.5px] text-red-200">
                {errorMsg}{' '}
                <Link to="/pricing" className="underline font-semibold text-white">
                  View INR Plans
                </Link>
              </div>
            )}

            <div className="pt-2 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-[12px] text-white/55">
                  Estimated cost:{' '}
                  <span className="text-white font-semibold">{creditCost} credits</span>
                </div>
                <div className="text-[11px] text-white/40">
                  {user
                    ? `Balance: ${user.credits} credits`
                    : isLiveBackend
                    ? 'Sign in to render with your credits'
                    : 'Demo account: 120 free preview credits'}
                </div>
              </div>

              <button
                type="button"
                disabled={rendering}
                onClick={handleGenerate}
                className="btn-pop rounded-xl px-6 h-11 font-display-btn text-[12px] inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {rendering ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    <span>{isLiveBackend ? 'PROCESSING...' : 'RENDERING PREVIEW...'}</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    <span>GENERATE ({creditCost} CR)</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Live Output Preview Column */}
          <div className="card rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="inline-flex items-center gap-2 text-[12px] text-white/75">
                {activeTool === 'image-generator' ? (
                  <ImageIcon className="h-4 w-4 text-[#00e5ff]" />
                ) : (
                  <Film className="h-4 w-4 text-[#00e5ff]" />
                )}
                <span>Preview Output · {selectedPreset}</span>
              </div>

              {renderDone && (
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] text-emerald-300">
                  <CheckCircle2 className="h-3 w-3" /> Ready
                </span>
              )}
            </div>

            {activeTool === 'image-generator' ? (
              <div className="relative mx-auto max-w-[360px] aspect-[4/5] overflow-hidden rounded-2xl border border-white/15 bg-black">
                <img
                  src={liveOutputUrl || '/media/scene-thar-dunes.jpg'}
                  alt={selectedPreset}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-x-3 bottom-3 glass rounded-xl p-3 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-white/80 line-clamp-1">{selectedPreset}</span>
                  <a
                    href={liveOutputUrl || '/media/scene-thar-dunes.jpg'}
                    download="videofx-india-scene.jpg"
                    className="chrome rounded-lg px-2.5 h-7 inline-flex items-center gap-1 text-[10px] font-display-btn shrink-0"
                  >
                    <Download className="h-3 w-3" /> Save
                  </a>
                </div>
              </div>
            ) : (
              <VideoComparePair
                beforeSrc={beforeImg}
                afterSrc={afterImg}
                beforeLabel="Original Clip"
                afterLabel={
                  activeTool === 'bike-swap'
                    ? 'Bike Swap'
                    : activeTool === 'character-swap'
                    ? 'Character Swap'
                    : 'Background Swap'
                }
                durationSec={duration}
              />
            )}

            {renderDone && (
              <div className="mt-5 rounded-xl border border-[#00e5ff]/30 bg-[#00e5ff]/[0.06] p-3.5 flex items-center justify-between gap-3">
                <div className="text-[12px] text-white/85">
                  {liveOutputUrl
                    ? 'AI render complete! Watermark-free export ready.'
                    : `Demo preview rendered (${resolution === 'fullhd' ? '1080p Full HD' : '720p HD'}, watermark-free).`}
                </div>
                <a
                  href={afterImg}
                  download={`videofx-india-${activeTool}`}
                  className="btn-lime rounded-lg px-3.5 h-8 inline-flex items-center gap-1.5 text-[10px] font-display-btn shrink-0"
                >
                  <Download className="h-3.5 w-3.5" /> Download
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
};
