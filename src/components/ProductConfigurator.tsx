import React from 'react';
import {
  ArrowLeft,
  Info,
  Minus,
  PenTool,
  Plus,
  Send,
  ShoppingCart,
  Truck,
} from 'lucide-react';
import { getCategoryById } from '../data/catalog';
import {
  calculatePrice,
  DELIVERY_OPTIONS,
  DEMO_PRICING_DISCLAIMER,
  formatCurrency,
  GROMMET_OPTIONS,
  HEM_OPTIONS,
  MATERIAL_RATES_PER_SQFT,
  POLE_POCKET_OPTIONS,
  sanitizeQuantity,
} from '../engine/pricingEngine';
import type {
  DeliveryMethod,
  GrommetType,
  HemType,
  PolePocketType,
  ProductConfiguration,
  ProductItem,
  VinylMaterial,
} from '../types';
import { ProductMockup } from './ProductMockup';

interface ProductConfiguratorProps {
  product: ProductItem;
  config: ProductConfiguration;
  artworkPreviewUrl: string | null;
  onChangeConfig: (next: ProductConfiguration) => void;
  onBack: () => void;
  onOpenStudio: () => void;
  onAddToCart: () => void;
  onRequestQuote: () => void;
}

export const ProductConfigurator: React.FC<ProductConfiguratorProps> = ({
  product,
  config,
  artworkPreviewUrl,
  onChangeConfig,
  onBack,
  onOpenStudio,
  onAddToCart,
  onRequestQuote,
}) => {
  const category = getCategoryById(product.categoryId);
  const pricing = calculatePrice(config, product.configMode);

  const update = (partial: Partial<ProductConfiguration>) => {
    onChangeConfig({ ...config, ...partial });
  };

  const handleSizePresetChange = (presetId: string) => {
    if (presetId === 'custom') {
      update({ sizePresetId: 'custom' });
      return;
    }
    const found = product.recommendedSizes.find((s) => s.id === presetId);
    if (found) {
      update({
        sizePresetId: found.id,
        widthInches: found.widthInches,
        heightInches: found.heightInches,
      });
    }
  };

  const handleDimensionChange = (field: 'widthInches' | 'heightInches', rawValue: string) => {
    const parsed = parseFloat(rawValue);
    if (Number.isNaN(parsed)) return;
    // Prevent zero or negative values while keeping input responsive
    const clamped = Math.max(1, Math.min(600, parsed));
    update({
      sizePresetId: 'custom',
      [field]: clamped,
    });
  };

  const isBannerMode = product.configMode === 'banner';

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 pb-28 sm:px-6 lg:pb-16">
      {/* Breadcrumb & 3-Step Workflow Header */}
      <div className="mb-6 flex flex-col gap-4 rounded-xl bg-white px-4 py-3.5 border border-slate-200/80 shadow-xs lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
          <button
            type="button"
            onClick={onBack}
            className="font-semibold text-[#082E49] hover:text-[#087BAF] cursor-pointer"
          >
            {category?.name ?? 'Products'}
          </button>
          <span aria-hidden="true">→</span>
          <span className="font-semibold text-[#087BAF]">{product.name}</span>
        </div>

        <div className="flex items-center gap-4 text-xs">
          <div className="flex items-center gap-2 font-bold text-[#087BAF]">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#087BAF] text-white text-[11px]">
              1
            </span>
            <span>Configure Options</span>
          </div>
          <span className="h-px w-5 bg-slate-200" aria-hidden="true" />
          <button
            type="button"
            onClick={onOpenStudio}
            className="flex items-center gap-2 font-medium text-slate-500 hover:text-[#087BAF] cursor-pointer"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-full border border-slate-300 text-[11px]">
              2
            </span>
            <span className="hidden sm:inline">Design Your Sign</span>
          </button>
          <span className="h-px w-5 bg-slate-200" aria-hidden="true" />
          <button
            type="button"
            onClick={onAddToCart}
            className="flex items-center gap-2 font-medium text-slate-500 hover:text-[#087BAF] cursor-pointer"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-full border border-slate-300 text-[11px]">
              3
            </span>
            <span className="hidden sm:inline">Review &amp; Quote</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onBack}
          className="hidden lg:inline-flex items-center gap-1.5 rounded-lg bg-[#082E49] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#06496D] cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to {category?.name ?? 'Catalog'}</span>
        </button>
      </div>

      {/* Main Configurator Card — mirrors uploaded reference layout in Epic Signs brand palette */}
      <div className="grid gap-6 lg:grid-cols-12 items-start">
        {/* LEFT: Live Product Mockup Preview */}
        <div className="lg:col-span-6 space-y-4 lg:sticky lg:top-[120px]">
          <div className="rounded-2xl bg-white p-4 sm:p-5 border border-slate-200/80 shadow-sm">
            <ProductMockup
              artworkDataUrl={artworkPreviewUrl}
              config={config}
              productMode={product.configMode}
              productName={product.name}
            />

            <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-[#082E49]">{product.name}</h2>
                <p className="text-xs text-slate-500 tabular-nums">
                  {config.widthInches}&quot; W × {config.heightInches}&quot; H · {pricing.areaSqFt.toFixed(2)} sq ft · Lead time: {product.leadTime}
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenStudio}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#087BAF] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#06496D] transition-colors min-h-[42px] whitespace-nowrap cursor-pointer"
              >
                <PenTool className="h-3.5 w-3.5" />
                <span>Open Design Studio</span>
              </button>
            </div>
          </div>

          {/* Transparent Pricing Formula Breakdown */}
          <div className="rounded-xl bg-white p-4 sm:p-5 border border-slate-200/80 shadow-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="text-sm font-bold text-[#082E49]">Live Price Breakdown</h3>
              <span className="text-[11px] font-medium text-[#087BAF]">Demo Rates</span>
            </div>
            <div className="mt-3 space-y-2 text-xs text-[#102B43]">
              {pricing.lineItems.map((item) => (
                <div key={item.label} className="flex items-center justify-between gap-4">
                  <span className="text-slate-600">{item.label}</span>
                  <span className="font-semibold tabular-nums">{formatCurrency(item.amount)}</span>
                </div>
              ))}
              <div className="flex items-center justify-between pt-2 border-t border-slate-100 font-semibold">
                <span>Unit Price</span>
                <span className="tabular-nums">{formatCurrency(pricing.unitPrice)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-600">Quantity</span>
                <span className="font-semibold tabular-nums">× {pricing.quantity}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-600">Subtotal</span>
                <span className="font-semibold tabular-nums">{formatCurrency(pricing.subtotal)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-600">
                  Delivery ({DELIVERY_OPTIONS[config.delivery].label})
                </span>
                <span className="font-semibold tabular-nums">{formatCurrency(pricing.shippingCharge)}</span>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-[#EAF6FC] px-3 py-2.5 text-sm font-extrabold text-[#082E49] mt-2">
                <span>Estimated Total</span>
                <span className="tabular-nums text-[#087BAF]">{formatCurrency(pricing.estimatedTotal)}</span>
              </div>
            </div>
            <p className="mt-3 flex items-start gap-1.5 text-[11px] text-slate-500">
              <Info className="h-3.5 w-3.5 shrink-0 text-[#087BAF] mt-0.5" />
              <span>{DEMO_PRICING_DISCLAIMER}</span>
            </p>
          </div>
        </div>

        {/* RIGHT: Interactive Specification Controls */}
        <div className="lg:col-span-6 rounded-2xl bg-white p-5 sm:p-7 border border-slate-200/80 shadow-sm">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#082E49]">Configure your product</h1>
            <p className="mt-1 text-sm text-slate-500">
              Your price updates instantly as you change dimensions, materials, or finishing.
            </p>
          </div>

          {/* Delivery & Pickup Options Highlight Strip */}
          <div className="mt-5 flex flex-wrap items-center gap-2 rounded-lg border border-[#087BAF]/20 bg-[#EAF6FC] px-3.5 py-2.5 text-xs text-[#082E49]">
            <Truck className="h-4 w-4 text-[#087BAF] shrink-0" />
            <span className="font-bold uppercase tracking-wide text-[#087BAF]">
              Delivery &amp; Pickup Options
            </span>
            <span className="font-medium">Customer Pickup · Local Delivery · Shipping</span>
          </div>

          <div className="mt-6 space-y-5">
            {/* Size Preset */}
            <div>
              <label htmlFor="cfg-size" className="block text-xs font-bold text-[#082E49] mb-1.5">
                Size
              </label>
              <select
                id="cfg-size"
                value={config.sizePresetId}
                onChange={(e) => handleSizePresetChange(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#102B43] focus:border-[#087BAF] focus:outline-none min-h-[44px]"
              >
                {product.recommendedSizes.map((sz) => (
                  <option key={sz.id} value={sz.id}>
                    {sz.label}
                  </option>
                ))}
                <option value="custom">Custom size</option>
              </select>
            </div>

            {/* Dimensions (Width × Height in inches) */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="cfg-width" className="block text-xs font-bold text-[#082E49] mb-1.5">
                  Width (inches)
                </label>
                <input
                  id="cfg-width"
                  type="number"
                  min={1}
                  max={600}
                  step="1"
                  value={config.widthInches}
                  onChange={(e) => handleDimensionChange('widthInches', e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-[#102B43] tabular-nums focus:border-[#087BAF] focus:outline-none min-h-[44px]"
                />
              </div>
              <div>
                <label htmlFor="cfg-height" className="block text-xs font-bold text-[#082E49] mb-1.5">
                  Height (inches)
                </label>
                <input
                  id="cfg-height"
                  type="number"
                  min={1}
                  max={600}
                  step="1"
                  value={config.heightInches}
                  onChange={(e) => handleDimensionChange('heightInches', e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-[#102B43] tabular-nums focus:border-[#087BAF] focus:outline-none min-h-[44px]"
                />
              </div>
            </div>

            {/* Material Grade */}
            <div>
              <label htmlFor="cfg-material" className="block text-xs font-bold text-[#082E49] mb-1.5">
                {isBannerMode ? 'Material' : 'Print / Vinyl Grade'}
              </label>
              <select
                id="cfg-material"
                value={config.material}
                onChange={(e) => update({ material: e.target.value as VinylMaterial })}
                className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#102B43] focus:border-[#087BAF] focus:outline-none min-h-[44px]"
              >
                {(Object.entries(MATERIAL_RATES_PER_SQFT) as [VinylMaterial, { label: string; rate: number; detail: string }][]).map(
                  ([key, meta]) => (
                    <option key={key} value={key}>
                      {meta.label} — ${meta.rate}/sq ft (demo)
                    </option>
                  )
                )}
              </select>
              <p className="mt-1 text-xs text-slate-500">
                {MATERIAL_RATES_PER_SQFT[config.material].detail}
              </p>
            </div>

            {/* Banner-Specific Finishing Options */}
            {isBannerMode && (
              <>
                <div>
                  <label htmlFor="cfg-hem" className="block text-xs font-bold text-[#082E49] mb-1.5">
                    Hem Type
                  </label>
                  <select
                    id="cfg-hem"
                    value={config.hemType}
                    onChange={(e) => update({ hemType: e.target.value as HemType })}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#102B43] focus:border-[#087BAF] focus:outline-none min-h-[44px]"
                  >
                    {(Object.entries(HEM_OPTIONS) as [HemType, { label: string; surcharge: number }][]).map(
                      ([key, meta]) => (
                        <option key={key} value={key}>
                          {meta.label} {meta.surcharge > 0 ? `(+$${meta.surcharge})` : ''}
                        </option>
                      )
                    )}
                  </select>
                </div>

                <div>
                  <label htmlFor="cfg-grommets" className="block text-xs font-bold text-[#082E49] mb-1.5">
                    Grommets
                  </label>
                  <select
                    id="cfg-grommets"
                    value={config.grommets}
                    onChange={(e) => update({ grommets: e.target.value as GrommetType })}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#102B43] focus:border-[#087BAF] focus:outline-none min-h-[44px]"
                  >
                    {(Object.entries(GROMMET_OPTIONS) as [GrommetType, { label: string; surcharge: number }][]).map(
                      ([key, meta]) => (
                        <option key={key} value={key}>
                          {meta.label} {meta.surcharge > 0 ? `(+$${meta.surcharge})` : ''}
                        </option>
                      )
                    )}
                  </select>
                </div>

                <div>
                  <label htmlFor="cfg-pockets" className="block text-xs font-bold text-[#082E49] mb-1.5">
                    Pole Pockets
                  </label>
                  <select
                    id="cfg-pockets"
                    value={config.polePockets}
                    onChange={(e) => update({ polePockets: e.target.value as PolePocketType })}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#102B43] focus:border-[#087BAF] focus:outline-none min-h-[44px]"
                  >
                    {(Object.entries(POLE_POCKET_OPTIONS) as [PolePocketType, { label: string; surcharge: number }][]).map(
                      ([key, meta]) => (
                        <option key={key} value={key}>
                          {meta.label} {meta.surcharge > 0 ? `(+$${meta.surcharge})` : ''}
                        </option>
                      )
                    )}
                  </select>
                </div>
              </>
            )}

            {/* Category-Specific Options for Non-Banner Services */}
            {(product.configMode === 'storefront' || product.configMode === 'channel-letters') && (
              <>
                <div>
                  <label htmlFor="cfg-illum" className="block text-xs font-bold text-[#082E49] mb-1.5">
                    Illumination Style
                  </label>
                  <select
                    id="cfg-illum"
                    value={config.illumination ?? 'front-lit'}
                    onChange={(e) =>
                      update({
                        illumination: e.target.value as ProductConfiguration['illumination'],
                      })
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#102B43] focus:border-[#087BAF] focus:outline-none min-h-[44px]"
                  >
                    <option value="none">Non-Illuminated</option>
                    <option value="front-lit">Front-Lit LED (+$45 est.)</option>
                    <option value="back-lit">Back-Lit Halo LED (+$55 est.)</option>
                    <option value="front-and-back-lit">Front &amp; Back-Lit Dual LED (+$85 est.)</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="cfg-mount" className="block text-xs font-bold text-[#082E49] mb-1.5">
                    Mounting Option
                  </label>
                  <input
                    id="cfg-mount"
                    type="text"
                    value={config.mountingType ?? ''}
                    onChange={(e) => update({ mountingType: e.target.value })}
                    placeholder="e.g., Raceway Mount, Flush Pin Mount"
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#102B43] focus:border-[#087BAF] focus:outline-none min-h-[44px]"
                  />
                </div>
              </>
            )}

            {product.configMode === 'awning' && (
              <div>
                <label htmlFor="cfg-fabric" className="block text-xs font-bold text-[#082E49] mb-1.5">
                  Awning Fabric Type
                </label>
                <select
                  id="cfg-fabric"
                  value={config.fabricType ?? 'Solution-Dyed Acrylic Canvas'}
                  onChange={(e) => update({ fabricType: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#102B43] focus:border-[#087BAF] focus:outline-none min-h-[44px]"
                >
                  <option>Solution-Dyed Acrylic Canvas</option>
                  <option>Matte Commercial Vinyl</option>
                  <option>Printable Architectural Vinyl</option>
                </select>
              </div>
            )}

            {product.configMode === 'window-graphics' && (
              <div>
                <label htmlFor="cfg-opacity" className="block text-xs font-bold text-[#082E49] mb-1.5">
                  Window Film Type
                </label>
                <select
                  id="cfg-opacity"
                  value={config.vinylOpacity ?? 'Opaque Gloss Adhesive'}
                  onChange={(e) => update({ vinylOpacity: e.target.value })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#102B43] focus:border-[#087BAF] focus:outline-none min-h-[44px]"
                >
                  <option>Opaque Gloss Adhesive</option>
                  <option>Etched Frosted Privacy Film</option>
                  <option>60/40 Perforated One-Way Vision</option>
                  <option>Removable Matte Static/Adhesive</option>
                </select>
              </div>
            )}

            {product.configMode === 'vehicle-wrap' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="cfg-vehicle" className="block text-xs font-bold text-[#082E49] mb-1.5">
                    Vehicle Type
                  </label>
                  <select
                    id="cfg-vehicle"
                    value={config.vehicleType ?? 'Cargo Van'}
                    onChange={(e) => update({ vehicleType: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#102B43] focus:border-[#087BAF] focus:outline-none min-h-[44px]"
                  >
                    <option>Cargo Van</option>
                    <option>Pickup Truck</option>
                    <option>Box Truck / Trailer</option>
                    <option>Sedan / SUV</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="cfg-coverage" className="block text-xs font-bold text-[#082E49] mb-1.5">
                    Wrap Coverage
                  </label>
                  <select
                    id="cfg-coverage"
                    value={config.wrapCoverage ?? 'full'}
                    onChange={(e) =>
                      update({
                        wrapCoverage: e.target.value as ProductConfiguration['wrapCoverage'],
                      })
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#102B43] focus:border-[#087BAF] focus:outline-none min-h-[44px]"
                  >
                    <option value="full">Full Wrap</option>
                    <option value="partial">Partial Wrap</option>
                    <option value="lettering">Cut Vinyl Lettering</option>
                    <option value="decals">Logo Decals</option>
                  </select>
                </div>
              </div>
            )}

            {product.configMode === 'interior' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="cfg-substrate" className="block text-xs font-bold text-[#082E49] mb-1.5">
                    Substrate / Material
                  </label>
                  <select
                    id="cfg-substrate"
                    value={config.signSubstrate ?? 'Frosted 1/4" Acrylic'}
                    onChange={(e) => update({ signSubstrate: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#102B43] focus:border-[#087BAF] focus:outline-none min-h-[44px]"
                  >
                    <option>Frosted 1/4&quot; Acrylic</option>
                    <option>Clear Polished Acrylic</option>
                    <option>Brushed Metal Laminate on Acrylic</option>
                    <option>Matte White Aluminum / Acrylic</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="cfg-int-mount" className="block text-xs font-bold text-[#082E49] mb-1.5">
                    Mounting Hardware
                  </label>
                  <select
                    id="cfg-int-mount"
                    value={config.mountingType ?? '4 Brushed Stainless Standoffs'}
                    onChange={(e) => update({ mountingType: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#102B43] focus:border-[#087BAF] focus:outline-none min-h-[44px]"
                  >
                    <option>4 Brushed Stainless Standoffs</option>
                    <option>6 Brushed Standoffs</option>
                    <option>Flush Tape + Mounting Template</option>
                  </select>
                </div>
              </div>
            )}

            {product.configMode === 'custom' && (
              <div>
                <label htmlFor="cfg-notes" className="block text-xs font-bold text-[#082E49] mb-1.5">
                  Special Specifications &amp; Installation Notes
                </label>
                <textarea
                  id="cfg-notes"
                  rows={3}
                  value={config.customNotes ?? ''}
                  onChange={(e) => update({ customNotes: e.target.value })}
                  placeholder="Describe preferred substrates, mounting location, timeline, or finish..."
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#102B43] focus:border-[#087BAF] focus:outline-none"
                />
              </div>
            )}

            {/* Quantity & Delivery */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
              <div>
                <label htmlFor="cfg-qty" className="block text-xs font-bold text-[#082E49] mb-1.5">
                  Quantity
                </label>
                <div className="flex items-center rounded-lg border border-slate-300 bg-white overflow-hidden h-[44px]">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => update({ quantity: sanitizeQuantity(config.quantity - 1) })}
                    className="flex h-full w-11 items-center justify-center text-[#082E49] hover:bg-[#EAF6FC] transition-colors cursor-pointer"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <input
                    id="cfg-qty"
                    type="number"
                    min={1}
                    max={999}
                    value={config.quantity}
                    onChange={(e) =>
                      update({ quantity: sanitizeQuantity(parseInt(e.target.value, 10)) })
                    }
                    className="h-full w-full text-center text-sm font-bold text-[#082E49] tabular-nums focus:outline-none"
                  />
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => update({ quantity: sanitizeQuantity(config.quantity + 1) })}
                    className="flex h-full w-11 items-center justify-center text-[#082E49] hover:bg-[#EAF6FC] transition-colors cursor-pointer"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="cfg-delivery" className="block text-xs font-bold text-[#082E49] mb-1.5">
                  Delivery Method
                </label>
                <select
                  id="cfg-delivery"
                  value={config.delivery}
                  onChange={(e) => update({ delivery: e.target.value as DeliveryMethod })}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-[#102B43] focus:border-[#087BAF] focus:outline-none min-h-[44px]"
                >
                  {(Object.entries(DELIVERY_OPTIONS) as [DeliveryMethod, { label: string; charge: number }][]).map(
                    ([key, meta]) => (
                      <option key={key} value={key}>
                        {meta.label} {meta.charge > 0 ? `(+$${meta.charge})` : '($0)'}
                      </option>
                    )
                  )}
                </select>
              </div>
            </div>
          </div>

          {/* Primary Actions */}
          <div className="mt-7 space-y-3 pt-5 border-t border-slate-100">
            <button
              type="button"
              onClick={onOpenStudio}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#087BAF] px-5 py-3 text-sm font-bold text-white hover:bg-[#06496D] transition-colors min-h-[46px] cursor-pointer"
            >
              <PenTool className="h-4 w-4" />
              <span>Design Your {product.configMode === 'banner' ? 'Banner' : 'Sign'} in Studio</span>
            </button>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={onAddToCart}
                className="flex items-center justify-center gap-2 rounded-lg bg-[#082E49] px-5 py-3 text-sm font-bold text-white hover:bg-[#06496D] transition-colors min-h-[46px] cursor-pointer"
              >
                <ShoppingCart className="h-4 w-4" />
                <span>Add to Cart · {formatCurrency(pricing.estimatedTotal)}</span>
              </button>
              <button
                type="button"
                onClick={onRequestQuote}
                className="flex items-center justify-center gap-2 rounded-lg border border-[#082E49]/25 bg-white px-5 py-3 text-sm font-bold text-[#082E49] hover:bg-[#EAF6FC] transition-colors min-h-[46px] cursor-pointer"
              >
                <Send className="h-4 w-4" />
                <span>Request a Quote</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Sticky Quick Price Bar */}
      <div className="fixed bottom-16 left-0 right-0 z-30 flex items-center justify-between gap-3 bg-white/95 backdrop-blur-md border-t border-slate-200 px-4 py-2.5 lg:hidden shadow-lg">
        <div>
          <div className="text-[10px] font-medium text-slate-500">Est. Total (demo)</div>
          <div className="text-base font-extrabold text-[#082E49] tabular-nums">
            {formatCurrency(pricing.estimatedTotal)}
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenStudio}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#087BAF] px-4 py-2.5 text-xs font-bold text-white min-h-[42px] cursor-pointer"
        >
          <PenTool className="h-3.5 w-3.5" />
          <span>Design Now</span>
        </button>
      </div>
    </div>
  );
};
