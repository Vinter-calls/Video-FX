export type ToolId = 'background-swap' | 'bike-swap' | 'character-swap' | 'image-generator';
export type ResolutionId = 'hd' | 'fullhd';

export interface ServerCatalogEntry {
  itemType: 'plan' | 'pack';
  id: string;
  label: string;
  amountPaise: number;
  creditsToAdd: number;
}

export const SERVER_CATALOG: Record<string, ServerCatalogEntry> = {
  'plan:rider': {
    itemType: 'plan',
    id: 'rider',
    label: 'Rider Plan (Monthly · 120 credits)',
    amountPaise: 49900, // ₹499
    creditsToAdd: 120,
  },
  'plan:basic': {
    itemType: 'plan',
    id: 'basic',
    label: 'Basic Plan (Monthly · 270 credits)',
    amountPaise: 99900, // ₹999
    creditsToAdd: 270,
  },
  'plan:creator': {
    itemType: 'plan',
    id: 'creator',
    label: 'Creator Plan (Monthly · 600 credits)',
    amountPaise: 199900, // ₹1,999
    creditsToAdd: 600,
  },
  'pack:pack-60': {
    itemType: 'pack',
    id: 'pack-60',
    label: '60 Top-up Credits',
    amountPaise: 29900, // ₹299
    creditsToAdd: 60,
  },
  'pack:pack-130': {
    itemType: 'pack',
    id: 'pack-130',
    label: '130 Top-up Credits',
    amountPaise: 59900, // ₹599
    creditsToAdd: 130,
  },
  'pack:pack-230': {
    itemType: 'pack',
    id: 'pack-230',
    label: '230 Top-up Credits',
    amountPaise: 99900, // ₹999
    creditsToAdd: 230,
  },
};

export function calculateCreditCost(
  tool: ToolId,
  durationSec: number,
  resolution: ResolutionId
): number {
  if (tool === 'image-generator') return 1;
  const clamped = Math.max(4, Math.min(30, Math.round(durationSec)));
  const ratePerSec =
    clamped <= 15 ? (resolution === 'hd' ? 3 : 6) : resolution === 'hd' ? 10 : 24;
  return clamped * ratePerSec;
}
