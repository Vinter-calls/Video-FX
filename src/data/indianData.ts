export interface VideoToolItem {
  id: string;
  name: string;
  desc: string;
  badge?: string;
  badgeVariant?: 'outline' | 'solid' | 'lime';
  href: string;
  studioHref: string;
  thumb: string;
}

export interface PlanItem {
  id: string;
  name: string;
  price: string;
  numericPrice: number;
  subtitle: string;
  badge?: string;
  highlight?: 'lime' | 'outline';
  hdRange: string;
  fullHdRange: string;
  features: string[];
  creditsNote: string;
  footnote: string;
}

export interface TopUpPack {
  id: string;
  credits: number;
  price: string;
  numericPrice: number;
  hdRange: string;
  fullHdRange: string;
  bestValue?: boolean;
}

export interface FaqItem {
  q: string;
  a: string;
}

export interface ToolLandingData {
  slug: 'background-swap' | 'bike-swap' | 'character-swap';
  eyebrow: string;
  badge?: string;
  headline: string;
  subheadline: string;
  ctaLabel: string;
  studioPath: string;
  beforeImage: string;
  afterImage: string;
  beforeLabel: string;
  afterLabel: string;
  features: { title: string; desc: string }[];
  steps: { num: string; title: string; desc: string }[];
  presetsTitle: string;
  presets: string[];
  faqs: FaqItem[];
}

export const MARQUEE_ITEMS = [
  'Plans from ₹499/month',
  'Trending on Reels',
  'Made for Instagram Reels, YouTube Shorts & Moj',
  'UPI, GPay & PhonePe accepted',
];

export const VIDEO_TOOLS: VideoToolItem[] = [
  {
    id: 'background-swap',
    name: 'Background Swap',
    desc: 'Your bike or car. Anywhere in India & beyond.',
    badge: 'TOP',
    badgeVariant: 'outline',
    href: '/background-swap',
    studioHref: '/app/background-swap',
    thumb: '/media/hero-after.jpg',
  },
  {
    id: 'bike-swap',
    name: 'Bike Swap',
    desc: 'Same reel. Whole new superbike.',
    href: '/bike-swap',
    studioHref: '/app/bike-swap',
    thumb: '/media/bikeswap-after.jpg',
  },
  {
    id: 'character-swap',
    name: 'Character Swap',
    desc: 'Transform yourself on the ride.',
    badge: 'NEW',
    badgeVariant: 'solid',
    href: '/character-swap',
    studioHref: '/app/character-swap',
    thumb: '/media/char-after.jpg',
  },
];

export const IMAGE_TOOLS: VideoToolItem[] = [
  {
    id: 'image-generator',
    name: 'Image Generator',
    desc: 'Make any Indian backdrop in seconds.',
    badge: 'NEW',
    badgeVariant: 'solid',
    href: '/app/image-generator',
    studioHref: '/app/image-generator',
    thumb: '/media/scene-thar-dunes.jpg',
  },
];

export const COMING_SOON_VIDEO = [
  'Night Mode',
  'Bike Color',
  'Custom Wrap',
  'Alloy Swap',
  'Monsoon & Time',
];

export const COMING_SOON_IMAGE = ['Photo to Clip'];

export const ALL_COMING_SOON = [
  'Night Mode',
  'Bike Color',
  'Custom Wrap',
  'Alloy Swap',
  'Monsoon & Time',
  'Photo to Clip',
];

export const PRICING_PLANS: PlanItem[] = [
  {
    id: 'rider',
    name: 'Rider',
    price: '₹499',
    numericPrice: 499,
    subtitle: 'For riders testing the waters.',
    badge: 'MOST POPULAR',
    highlight: 'lime',
    hdRange: '4–5 videos a month',
    fullHdRange: '2–3 videos',
    features: [
      'Background Swap, Bike Swap, Character Swap & Image Generator',
      'HD or Full HD, zero watermark',
      'Top up with credit packs anytime',
    ],
    creditsNote: '120 credits every month · longer videos use more',
    footnote: 'Renews monthly via UPI AutoPay or card. Cancel anytime in 2 clicks.',
  },
  {
    id: 'basic',
    name: 'Basic',
    price: '₹999',
    numericPrice: 999,
    subtitle: 'For motovloggers posting every week.',
    hdRange: '9–11 videos a month',
    fullHdRange: '4–6 videos',
    features: [
      'Background Swap, Bike Swap, Character Swap & Image Generator',
      'HD or Full HD, zero watermark',
      'Top up with credit packs anytime',
    ],
    creditsNote: '270 credits every month · longer videos use more',
    footnote: 'Renews monthly via UPI AutoPay or card. Cancel anytime in 2 clicks.',
  },
  {
    id: 'creator',
    name: 'Creator',
    price: '₹1,999',
    numericPrice: 1999,
    subtitle: 'For creators, custom garages & auto studios.',
    badge: 'BEST VALUE',
    highlight: 'outline',
    hdRange: '20–25 videos a month',
    fullHdRange: '10–13 videos',
    features: [
      'Everything in Basic',
      'Early access to new AI tools',
      'Priority render queue for Reels drops',
    ],
    creditsNote: '600 credits every month · longer videos use more',
    footnote: 'Renews monthly via UPI AutoPay or card. Cancel anytime in 2 clicks.',
  },
];

export const TOP_UP_PACKS: TopUpPack[] = [
  {
    id: 'pack-60',
    credits: 60,
    price: '₹299',
    numericPrice: 299,
    hdRange: '2–3 videos',
    fullHdRange: '1 video',
  },
  {
    id: 'pack-130',
    credits: 130,
    price: '₹599',
    numericPrice: 599,
    hdRange: '4–5 videos',
    fullHdRange: '2–3 videos',
  },
  {
    id: 'pack-230',
    credits: 230,
    price: '₹999',
    numericPrice: 999,
    hdRange: '7–10 videos',
    fullHdRange: '3–5 videos',
    bestValue: true,
  },
];

export const HOME_FAQS: FaqItem[] = [
  {
    q: 'What clips work best?',
    a: 'Vertical phone clips from 4 to 30 seconds with your bike, scooter or car clearly in frame. Parked walkarounds in your society basement, flyover wheelies, or highway rolling shots all work. Steady footage, clean lighting and one continuous take give the sharpest Reels results.',
  },
  {
    q: 'What photo do I upload?',
    a: 'For Background Swap, pick one of our built-in Indian scenes (like Marine Drive, Ladakh, or Rann of Kutch) or upload any photo of where you want to ride. No photo? Generate one in seconds with the Image Generator. For Bike Swap, upload a clear photo of your target bike — adding front, side, and rear angles gives even sharper tank and decal fidelity.',
  },
  {
    q: 'Do I have to write a prompt?',
    a: 'No. Your clip and one scene photo are enough. Turn on "Extra details" only if you want to guide lighting or styling like "Mumbai monsoon reflections" or "gold USD forks".',
  },
  {
    q: 'How do credits work?',
    a: 'Each plan adds monthly credits. Video costs 3 credits/second in HD or 6 credits/second in Full HD for clips up to 15 seconds (16–30s clips use 10 in HD or 24 in Full HD), so an 8-second HD Reel uses 24 credits. Image Generator renders cost 1 credit. Failed renders are refunded automatically.',
  },
  {
    q: 'Can I pay with UPI and get a refund?',
    a: 'Yes — we support UPI (GPay, PhonePe, Paytm), RuPay, debit/credit cards, and netbanking via Razorpay. Credits from any failed render are refunded automatically. Otherwise all sales are final since every render uses dedicated GPU time. You can cancel anytime in 2 clicks.',
  },
  {
    q: 'Can I post my videos commercially?',
    a: 'Yes. Every video and image you export has zero watermark and belongs 100% to you to post on Instagram Reels, YouTube Shorts, Moj, brand collabs, or dealership promos.',
  },
];

export const TOOL_PAGES: Record<ToolLandingData['slug'], ToolLandingData> = {
  'background-swap': {
    slug: 'background-swap',
    eyebrow: 'BACKGROUND SWAP',
    badge: 'TOP',
    headline: 'PUT YOUR RIDE ANYWHERE IN INDIA.',
    subheadline:
      'Shoot a 4–30 second clip in your local gully, apartment basement, or empty road. Keep every lean, wheelie, and paint reflection intact while swapping the world behind your bike or car.',
    ctaLabel: 'TRY BACKGROUND SWAP',
    studioPath: '/app/background-swap',
    beforeImage: '/media/hero-before.jpg',
    afterImage: '/media/hero-after.jpg',
    beforeLabel: 'Original',
    afterLabel: 'Background Swap',
    features: [
      {
        title: 'True Shadow & Puddle Reflections',
        desc: 'Matches sunset rim lights on your tank, alloy reflections, and road contact shadows automatically.',
      },
      {
        title: 'Zero Green Screen Needed',
        desc: 'Works straight from phone footage shot in your society parking, driveway, or neighborhood flyover.',
      },
      {
        title: 'Bikes, EVs & Modified Cars',
        desc: 'Trained to preserve spokes, exhausts, alloy rims, spoilers, and number plates cleanly across frames.',
      },
      {
        title: '9:16 Reels Ready (HD & 1080p)',
        desc: 'Clean, watermark-free exports built for Instagram Reels, YouTube Shorts, and creator brand deals.',
      },
    ],
    steps: [
      {
        num: '1',
        title: 'Upload your riding or parked clip',
        desc: 'Pick any 4–30 second vertical video of your Royal Enfield, KTM, Ather, or custom SUV.',
      },
      {
        num: '2',
        title: 'Pick an Indian preset or upload a photo',
        desc: 'Choose Khardung La, Marine Drive, Thar dunes, or generate a custom spot in Image Generator.',
      },
      {
        num: '3',
        title: 'Render & post straight to Reels',
        desc: 'Ready in 5–15 minutes with WhatsApp/email alert when your export finishes.',
      },
    ],
    presetsTitle: 'POPULAR INDIAN BACKDROPS',
    presets: [
      'Marine Drive sunset, Mumbai',
      'Khardung La pass, Ladakh',
      'Bandra-Worli Sea Link at night',
      'Rann of Kutch salt flats',
      'Thar desert dunes, Jaisalmer',
      'Western Ghats monsoon mist',
      'Jaipur Hawa Mahal dusk street',
      'Cyber Hub Gurugram wet neon',
    ],
    faqs: [
      {
        q: 'Does Background Swap keep wheelies and rolling shots steady?',
        a: 'Yes. Camera tracking, motion blur, and rider posture are preserved frame-by-frame while only the environment is replaced.',
      },
      {
        q: 'Can I upload a custom photo of my own favorite highway?',
        a: 'Yes! Upload any landscape or vertical location photo, or generate a brand-new place inside Image Generator.',
      },
      {
        q: 'Will it distort my bike decals or alloy wheels?',
        a: 'Your foreground vehicle stays locked from the original clip so custom wraps, exhausts, and decals stay sharp.',
      },
      {
        q: 'How many credits does an 8-second HD reel use?',
        a: 'Clips up to 15 seconds cost 3 credits/sec in HD — so an 8-second HD clip uses just 24 credits.',
      },
    ],
  },
  'bike-swap': {
    slug: 'bike-swap',
    eyebrow: 'BIKE SWAP',
    headline: 'SAME CLIP. DREAM SUPERBIKE.',
    subheadline:
      'Upload one photo of your dream machine — from a Ducati Panigale to a classic Continental GT 650 — and Ride FX swaps it right into your existing video with matching light and camera movement.',
    ctaLabel: 'TRY BIKE SWAP',
    studioPath: '/app/bike-swap',
    beforeImage: '/media/bikeswap-before.jpg',
    afterImage: '/media/bikeswap-after.jpg',
    beforeLabel: 'Original',
    afterLabel: 'Bike Swap',
    features: [
      {
        title: 'One Photo Is All It Takes',
        desc: 'Drop a photo of any dream bike or custom build; add 2–3 angles for razor-sharp fairings and decals.',
      },
      {
        title: 'Keeps Your Camera Move & Spot',
        desc: 'Your gimbal orbit, garage backdrop, and sunset rim lighting stay untouched while the machine transforms.',
      },
      {
        title: 'Test Wraps & Builds Before Buying',
        desc: 'Custom workshops and riders preview colourways, exhausts, or upgrades directly in real footage.',
      },
      {
        title: 'Natural Rider Fit & Shadows',
        desc: 'Maintains authentic wheel contact, paddock stand geometry, and ground shadows on Indian roads.',
      },
    ],
    steps: [
      {
        num: '1',
        title: 'Add your original bike clip',
        desc: 'Any 4–30s walkaround, parking showcase, or slow-pan clip of your current ride.',
      },
      {
        num: '2',
        title: 'Upload photos of the new bike',
        desc: 'Add 1–4 clear shots (side, front, rear) of the superbike or custom livery you want in the frame.',
      },
      {
        num: '3',
        title: 'Generate your swap in HD or Full HD',
        desc: 'Get notified in minutes and drop a viral transition Reel comparing Before vs After.',
      },
    ],
    presetsTitle: 'TRENDING BIKE SWAPS IN INDIA',
    presets: [
      'Kawasaki ZX-10R KRT Edition',
      'Royal Enfield Continental GT 650 Chrome',
      'Ducati Panigale V4 Racing Red',
      'Ultraviolette F77 Mach 2',
      'BMW S1000RR M Motorsport',
      'Triumph Street Triple RS',
    ],
    faqs: [
      {
        q: 'How many reference photos should I upload for Bike Swap?',
        a: 'One clean side-profile photo works great, and uploading 2–4 angles (front, back, tank close-up) gives the highest accuracy.',
      },
      {
        q: 'Does it work on scooters and electric bikes too?',
        a: 'Yes! You can swap between scooters, EVs, cafe racers, and full-faired superbikes cleanly.',
      },
      {
        q: 'Are failed renders refunded?',
        a: 'Yes, 100% automatically back to your credit balance within seconds.',
      },
      {
        q: 'Can custom bike dealerships use this for client reels?',
        a: 'Absolutely. Creator plan includes commercial rights and priority rendering with zero watermarks.',
      },
    ],
  },
  'character-swap': {
    slug: 'character-swap',
    eyebrow: 'CHARACTER SWAP',
    badge: 'NEW',
    headline: 'TRANSFORM YOURSELF ON THE BIKE.',
    subheadline:
      'Film yourself once on your bike. Pick a stylized rider persona or upload any character image, and they take your exact seat, lean, and hand position on the handlebar.',
    ctaLabel: 'TRY CHARACTER SWAP',
    studioPath: '/app/character-swap',
    beforeImage: '/media/char-before.jpg',
    afterImage: '/media/char-after.jpg',
    beforeLabel: 'Original',
    afterLabel: 'Character Swap',
    features: [
      {
        title: 'Pixel-Locked Bike & Garage',
        desc: 'Your actual motorcycle and background stay authentic while only the rider transforms seamlessly.',
      },
      {
        title: 'Preset Personas or Bring Your Own',
        desc: 'Go Cyberpunk Neon Racer, ISRO Astronaut, Royal Rajput Warrior, or upload any custom character art.',
      },
      {
        title: 'Accurate Hands, Helmet & Posture',
        desc: 'Tracks your exact riding stance on the pegs, throttle grip, and head turns across the whole clip.',
      },
      {
        title: 'Built for Viral Transition Edits',
        desc: 'Sync a beat drop on Instagram Reels as you snap from everyday hoodie into armored sci-fi mode.',
      },
    ],
    steps: [
      {
        num: '1',
        title: 'Record yourself sitting or riding',
        desc: 'A 4–30s clip in your basement parking, driveway, or street with you clearly visible on the bike.',
      },
      {
        num: '2',
        title: 'Choose a character or upload art',
        desc: 'Select from built-in viral personas or drop your own reference image.',
      },
      {
        num: '3',
        title: 'Export & sync to your Reel audio',
        desc: 'Download clean 9:16 HD/Full HD video ready for Reels, Shorts, and Josh.',
      },
    ],
    presetsTitle: 'VIRAL CHARACTER STYLES',
    presets: [
      'Cyberpunk Neon Street Racer',
      'ISRO Orbital Astronaut',
      'Royal Rajput Armored Rider',
      'Mumbai Rain Stealth Ninja',
      'Anime Drift Hero',
      'Futuristic Carbon Mech Pilot',
    ],
    faqs: [
      {
        q: 'Do I need a motion-capture suit?',
        a: 'Not at all — just wear regular clothes and film on your phone. Good separation from the background works best.',
      },
      {
        q: 'Can I upload my own character image instead of presets?',
        a: 'Yes! Upload any character portrait or custom outfit concept and Ride FX matches your pose.',
      },
      {
        q: 'Does it keep my actual motorcycle untouched?',
        a: 'Yes, Character Swap focuses on replacing the rider while keeping your bike and lighting intact.',
      },
      {
        q: 'Can I combine Character Swap with Background Swap?',
        a: 'Yes! Run Character Swap first, then feed that export into Background Swap for full cinematic transformation.',
      },
    ],
  },
};
