export type CategoryId =
  | 'storefront-signs'
  | 'channel-letters'
  | 'awnings'
  | 'window-graphics'
  | 'vehicle-wraps'
  | 'large-format-printing'
  | 'interior-signage'
  | 'custom-signs-graphics';

export type RouteView =
  | 'home'
  | 'catalog'
  | 'product'
  | 'configurator'
  | 'studio'
  | 'cart'
  | 'quote'
  | 'saved'
  | 'account';

export type VinylMaterial =
  | 'standard-vinyl'
  | 'premium-vinyl'
  | 'heavy-duty-vinyl'
  | 'mesh-vinyl';

export type HemType =
  | 'no-hem'
  | 'hem-all-sides'
  | 'hem-top-bottom'
  | 'custom-finishing';

export type GrommetType =
  | 'no-grommets'
  | 'four-corners'
  | 'three-top-bottom'
  | 'custom-spacing';

export type PolePocketType =
  | 'none'
  | 'top'
  | 'bottom'
  | 'top-and-bottom';

export type DeliveryMethod = 'pickup' | 'local-delivery' | 'shipping';

export interface StandardSizePreset {
  id: string;
  label: string;
  widthInches: number;
  heightInches: number;
}

export interface ProductConfiguration {
  sizePresetId: string; // preset id or 'custom'
  widthInches: number;
  heightInches: number;
  material: VinylMaterial;
  hemType: HemType;
  grommets: GrommetType;
  polePockets: PolePocketType;
  quantity: number;
  delivery: DeliveryMethod;
  // Optional category-specific fields (storefront, channel letters, awnings, windows, vehicles, interior, custom)
  illumination?: 'none' | 'front-lit' | 'back-lit' | 'front-and-back-lit';
  mountingType?: string;
  finishColor?: string;
  vehicleType?: string;
  wrapCoverage?: 'partial' | 'full' | 'lettering' | 'decals';
  vinylOpacity?: string;
  fabricType?: string;
  signSubstrate?: string;
  customNotes?: string;
}

export interface PricingBreakdown {
  areaSqFt: number;
  materialRatePerSqFt: number;
  basePrice: number;
  hemSurcharge: number;
  grommetsSurcharge: number;
  polePocketsSurcharge: number;
  otherSurcharge: number;
  unitPrice: number;
  quantity: number;
  subtotal: number;
  shippingCharge: number;
  estimatedTotal: number;
  lineItems: { label: string; amount: number }[];
}

export interface ConfigFieldOption {
  value: string;
  label: string;
  detail?: string;
}

export interface ProductItem {
  id: string;
  slug: string;
  categoryId: CategoryId;
  name: string;
  shortDescription: string;
  description: string;
  startingPriceLabel: string;
  image: string;
  isFeatured?: boolean;
  isFullyImplemented?: boolean;
  leadTime: string;
  defaultConfig: ProductConfiguration;
  highlights: string[];
  recommendedSizes: StandardSizePreset[];
  /** Indicates which configurator mode this product renders */
  configMode:
    | 'banner'
    | 'storefront'
    | 'channel-letters'
    | 'awning'
    | 'window-graphics'
    | 'vehicle-wrap'
    | 'interior'
    | 'custom';
}

export interface ServiceCategory {
  id: CategoryId;
  name: string;
  navLabel: string;
  shortDescription: string;
  image: string;
  featuredProductId: string;
  editorSupportLabel: string;
}

export interface SavedDesignRecord {
  id: string;
  name: string;
  productId: string;
  productName: string;
  categoryId: CategoryId;
  config: ProductConfiguration;
  pricing: PricingBreakdown;
  canvasJson: Record<string, unknown>;
  thumbnailDataUrl: string;
  updatedAt: string;
  createdAt: string;
}

export interface CartItem {
  id: string;
  productId: string;
  productName: string;
  categoryId: CategoryId;
  image: string;
  config: ProductConfiguration;
  pricing: PricingBreakdown;
  designId?: string;
  designName?: string;
  artworkThumbnail?: string;
  canvasJson?: Record<string, unknown>;
  addedAt: string;
}

export interface QuoteCustomerInfo {
  fullName: string;
  email: string;
  phone: string;
  companyName: string;
  specialInstructions: string;
}

export interface QuoteRequestRecord {
  id: string;
  referenceNumber: string;
  customer: QuoteCustomerInfo;
  items: CartItem[];
  estimatedTotal: number;
  status: 'local-demo-submitted';
  createdAt: string;
}

export interface UploadedAssetRecord {
  id: string;
  name: string;
  mimeType: string;
  sizeBytes: number;
  dataUrl: string;
  createdAt: string;
}
