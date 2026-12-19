import type {
  DeliveryMethod,
  GrommetType,
  HemType,
  PolePocketType,
  PricingBreakdown,
  ProductConfiguration,
  ProductItem,
  VinylMaterial,
} from '../types';

/**
 * ILLUSTRATIVE DEMONSTRATION PRICING ONLY.
 * These rates are fictional demo values and do not represent Epic Signs & Graphics' actual pricing.
 */
export const MATERIAL_RATES_PER_SQFT: Record<VinylMaterial, { label: string; rate: number; detail: string }> = {
  'standard-vinyl': {
    label: 'Standard Vinyl',
    rate: 6,
    detail: '13oz matte scrim vinyl · Indoor/short-term outdoor',
  },
  'premium-vinyl': {
    label: 'Premium Vinyl',
    rate: 8,
    detail: '15oz reinforced satin vinyl · Everyday commercial outdoor',
  },
  'heavy-duty-vinyl': {
    label: 'Heavy-Duty Vinyl',
    rate: 10,
    detail: '18oz blockout vinyl · High-wind & long-term signage',
  },
  'mesh-vinyl': {
    label: 'Mesh Vinyl',
    rate: 9,
    detail: 'Perforated wind-through mesh · Fences & scaffolding',
  },
};

export const HEM_OPTIONS: Record<HemType, { label: string; surcharge: number; detail: string }> = {
  'no-hem': { label: 'No Hem', surcharge: 0, detail: 'Clean flush cut edges' },
  'hem-all-sides': { label: 'Hem All Sides', surcharge: 5, detail: 'Folded & heat-welded perimeter (+$5)' },
  'hem-top-bottom': { label: 'Hem Top and Bottom', surcharge: 3, detail: 'Top & bottom edge reinforcement (+$3)' },
  'custom-finishing': { label: 'Custom Finishing', surcharge: 0, detail: 'Quoted on review' },
};

export const GROMMET_OPTIONS: Record<GrommetType, { label: string; surcharge: number; detail: string }> = {
  'no-grommets': { label: 'No Grommets', surcharge: 0, detail: 'Smooth unpunched edges' },
  'four-corners': { label: 'Four Corners', surcharge: 3, detail: 'Brass grommets in each corner (+$3)' },
  'three-top-bottom': {
    label: 'Three Grommets Top and Bottom',
    surcharge: 3,
    detail: '6 brass grommets evenly placed (+$3)',
  },
  'custom-spacing': { label: 'Custom Spacing', surcharge: 3, detail: 'Specify spacing in quote notes (+$3 est.)' },
};

export const POLE_POCKET_OPTIONS: Record<PolePocketType, { label: string; surcharge: number; detail: string }> = {
  none: { label: 'None', surcharge: 0, detail: 'No hanging pockets' },
  top: { label: 'Top', surcharge: 4, detail: '3" welded top pocket (+$4)' },
  bottom: { label: 'Bottom', surcharge: 4, detail: '3" welded bottom pocket (+$4)' },
  'top-and-bottom': { label: 'Top and Bottom', surcharge: 4, detail: 'Top & bottom hanging pockets (+$4)' },
};

export const DELIVERY_OPTIONS: Record<DeliveryMethod, { label: string; charge: number; detail: string }> = {
  pickup: { label: 'Customer Pickup', charge: 0, detail: 'Pick up at Epic Signs & Graphics · $0' },
  'local-delivery': { label: 'Local Delivery', charge: 0, detail: 'Local courier estimate confirmed on quote' },
  shipping: { label: 'Shipping', charge: 15, detail: 'Standard ground demonstration fee · $15' },
};

const CATEGORY_RATE_MULTIPLIERS: Record<ProductItem['configMode'], { baseAddPerSqFt: number; label: string }> = {
  banner: { baseAddPerSqFt: 0, label: 'Vinyl Print' },
  storefront: { baseAddPerSqFt: 6, label: 'Storefront Fabrication Est.' },
  'channel-letters': { baseAddPerSqFt: 12, label: 'Channel Letter Fabrication Est.' },
  awning: { baseAddPerSqFt: 6, label: 'Awning Frame & Fabric Est.' },
  'window-graphics': { baseAddPerSqFt: 1, label: 'Window Film Processing' },
  'vehicle-wrap': { baseAddPerSqFt: 6, label: 'Cast Wrap Film & Prep Est.' },
  interior: { baseAddPerSqFt: 6, label: 'Acrylic / Substrate Est.' },
  custom: { baseAddPerSqFt: 0, label: 'Custom Estimate Base' },
};

function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function sanitizeDimension(value: number, fallback = 24): number {
  if (!Number.isFinite(value) || value <= 0) return fallback;
  return Math.min(Math.max(Math.round(value * 100) / 100, 1), 600);
}

export function sanitizeQuantity(value: number): number {
  if (!Number.isFinite(value) || value < 1) return 1;
  return Math.min(Math.floor(value), 999);
}

/**
 * Core dynamic pricing calculator.
 * Exact required banner test:
 * 48" x 24" (8 sq ft), Premium Vinyl ($8/sq ft = $64), Hem All Sides (+$5),
 * Grommets (+$3), Pole Pockets None ($0), Quantity 2, Pickup ($0)
 * => Unit Price: $72.00, Subtotal: $144.00, Shipping: $0.00, Estimated Total: $144.00
 */
export function calculatePrice(
  config: ProductConfiguration,
  configMode: ProductItem['configMode'] = 'banner'
): PricingBreakdown {
  const width = sanitizeDimension(config.widthInches, 24);
  const height = sanitizeDimension(config.heightInches, 18);
  const quantity = sanitizeQuantity(config.quantity);

  const areaSqFt = roundMoney((width * height) / 144);
  const materialInfo = MATERIAL_RATES_PER_SQFT[config.material] ?? MATERIAL_RATES_PER_SQFT['premium-vinyl'];
  const categoryAddon = CATEGORY_RATE_MULTIPLIERS[configMode] ?? CATEGORY_RATE_MULTIPLIERS.banner;
  const effectiveRate =
    configMode === 'banner'
      ? materialInfo.rate
      : materialInfo.rate + categoryAddon.baseAddPerSqFt;

  const basePrice = roundMoney(areaSqFt * effectiveRate);

  const hemSurcharge = config.hemType ? HEM_OPTIONS[config.hemType].surcharge : 0;
  const grommetsSurcharge = config.grommets ? GROMMET_OPTIONS[config.grommets].surcharge : 0;
  const polePocketsSurcharge = config.polePockets ? POLE_POCKET_OPTIONS[config.polePockets].surcharge : 0;

  let otherSurcharge = 0;
  const lineItems: { label: string; amount: number }[] = [
    {
      label: `Base Print (${areaSqFt.toFixed(2)} sq ft × $${effectiveRate.toFixed(2)})`,
      amount: basePrice,
    },
  ];

  if (hemSurcharge > 0) {
    lineItems.push({ label: HEM_OPTIONS[config.hemType].label, amount: hemSurcharge });
  }
  if (grommetsSurcharge > 0) {
    lineItems.push({ label: `Grommets (${GROMMET_OPTIONS[config.grommets].label})`, amount: grommetsSurcharge });
  }
  if (polePocketsSurcharge > 0) {
    lineItems.push({ label: `Pole Pockets (${POLE_POCKET_OPTIONS[config.polePockets].label})`, amount: polePocketsSurcharge });
  }

  if (configMode === 'channel-letters' || configMode === 'storefront') {
    if (config.illumination === 'front-lit') {
      otherSurcharge += 45;
      lineItems.push({ label: 'Front-Lit LED Module Est.', amount: 45 });
    } else if (config.illumination === 'back-lit') {
      otherSurcharge += 55;
      lineItems.push({ label: 'Back-Lit Halo LED Est.', amount: 55 });
    } else if (config.illumination === 'front-and-back-lit') {
      otherSurcharge += 85;
      lineItems.push({ label: 'Dual-Lit LED Package Est.', amount: 85 });
    }
  }

  const unitPrice = roundMoney(
    basePrice + hemSurcharge + grommetsSurcharge + polePocketsSurcharge + otherSurcharge
  );
  const subtotal = roundMoney(unitPrice * quantity);
  const shippingCharge = DELIVERY_OPTIONS[config.delivery]?.charge ?? 0;
  const estimatedTotal = roundMoney(subtotal + shippingCharge);

  return {
    areaSqFt,
    materialRatePerSqFt: effectiveRate,
    basePrice,
    hemSurcharge,
    grommetsSurcharge,
    polePocketsSurcharge,
    otherSurcharge,
    unitPrice,
    quantity,
    subtotal,
    shippingCharge,
    estimatedTotal,
    lineItems,
  };
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export const DEMO_PRICING_DISCLAIMER =
  'Demonstration pricing only. Final pricing subject to confirmation by Epic Signs & Graphics.';
