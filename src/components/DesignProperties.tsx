import React from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowDown,
  ArrowUp,
  Bold,
  Copy,
  Info,
  Italic,
  Minus,
  Plus,
  Send,
  ShoppingCart,
  SlidersHorizontal,
  Trash2,
  Underline,
} from 'lucide-react';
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

export interface SelectedObjectState {
  type: 'text' | 'image' | 'shape';
  label: string;
  // Text
  text?: string;
  fontFamily?: string;
  fontSize?: number;
  fill?: string;
  fontWeight?: string;
  fontStyle?: string;
  underline?: boolean;
  textAlign?: 'left' | 'center' | 'right';
  charSpacing?: number;
  // Image / Geometry
  width?: number;
  height?: number;
  angle?: number;
  opacity?: number;
  // Shape
  stroke?: string;
  strokeWidth?: number;
}

const FONT_FAMILIES = [
  'Montserrat',
  'Plus Jakarta Sans',
  'Barlow Condensed',
  'Oswald',
  'Playfair Display',
  'Arial',
  'Georgia',
];

const QUICK_COLORS = ['#082E49', '#087BAF', '#38B9E9', '#FFFFFF', '#102B43', '#06496D', '#DC2626', '#F59E0B'];

interface DesignPropertiesProps {
  selected: SelectedObjectState | null;
  product: ProductItem;
  config: ProductConfiguration;
  onUpdateSelected: (patch: Partial<SelectedObjectState>) => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onBringForward: () => void;
  onSendBackward: () => void;
  onDeselect: () => void;
  onChangeConfig: (next: ProductConfiguration) => void;
  onAddToCart: () => void;
  onRequestQuote: () => void;
}

export const DesignProperties: React.FC<DesignPropertiesProps> = ({
  selected,
  product,
  config,
  onUpdateSelected,
  onDuplicate,
  onDelete,
  onBringForward,
  onSendBackward,
  onDeselect,
  onChangeConfig,
  onAddToCart,
  onRequestQuote,
}) => {
  const pricing = calculatePrice(config, product.configMode);

  const updateCfg = (partial: Partial<ProductConfiguration>) => {
    onChangeConfig({ ...config, ...partial });
  };

  const handleSizePreset = (presetId: string) => {
    if (presetId === 'custom') {
      updateCfg({ sizePresetId: 'custom' });
      return;
    }
    const found = product.recommendedSizes.find((s) => s.id === presetId);
    if (found) {
      updateCfg({
        sizePresetId: found.id,
        widthInches: found.widthInches,
        heightInches: found.heightInches,
      });
    }
  };

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-xl bg-white border border-slate-200/85 shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 border-b border-slate-200 bg-[#F8FAFC] px-4 py-3 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <SlidersHorizontal className="h-4 w-4 text-[#087BAF] shrink-0" />
          <h2 className="text-sm font-bold text-[#082E49] truncate">
            {selected ? `${selected.label} Properties` : product.configMode === 'banner' ? 'Banner Options' : 'Product Options'}
          </h2>
        </div>
        {selected && (
          <button
            type="button"
            onClick={onDeselect}
            className="text-[11px] font-semibold text-[#087BAF] hover:text-[#082E49] whitespace-nowrap cursor-pointer"
          >
            Product Specs
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto editor-scroll p-4 space-y-4">
        {selected ? (
          <>
            {/* TEXT PROPERTIES */}
            {selected.type === 'text' && (
              <div className="space-y-3.5">
                <div>
                  <label className="block text-[11px] font-bold text-[#082E49] mb-1">Content</label>
                  <textarea
                    rows={3}
                    value={selected.text ?? ''}
                    onChange={(e) => onUpdateSelected({ text: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-[#102B43] focus:border-[#087BAF] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[#082E49] mb-1">Font Family</label>
                  <select
                    value={selected.fontFamily ?? 'Montserrat'}
                    onChange={(e) => onUpdateSelected({ fontFamily: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-[#102B43] focus:border-[#087BAF] focus:outline-none min-h-[38px]"
                  >
                    {FONT_FAMILIES.map((ff) => (
                      <option key={ff} value={ff}>
                        {ff}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-[#082E49] mb-1">Font Size</label>
                    <input
                      type="number"
                      min={10}
                      max={320}
                      value={Math.round(selected.fontSize ?? 48)}
                      onChange={(e) => {
                        const v = parseInt(e.target.value, 10);
                        if (!Number.isNaN(v) && v >= 8) onUpdateSelected({ fontSize: v });
                      }}
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold tabular-nums focus:border-[#087BAF] focus:outline-none min-h-[38px]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#082E49] mb-1">Letter Spacing</label>
                    <input
                      type="number"
                      min={-100}
                      max={400}
                      step={5}
                      value={Math.round(selected.charSpacing ?? 0)}
                      onChange={(e) => {
                        const v = parseInt(e.target.value, 10);
                        if (!Number.isNaN(v)) onUpdateSelected({ charSpacing: v });
                      }}
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold tabular-nums focus:border-[#087BAF] focus:outline-none min-h-[38px]"
                    />
                  </div>
                </div>

                {/* Style & Alignment */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateSelected({
                          fontWeight:
                            selected.fontWeight === 'bold' ||
                            Number(selected.fontWeight) >= 700
                              ? 'normal'
                              : 'bold',
                        })
                      }
                      title="Bold"
                      className={`h-9 w-9 flex items-center justify-center rounded-md border cursor-pointer ${
                        selected.fontWeight === 'bold' || Number(selected.fontWeight) >= 700
                          ? 'bg-[#082E49] text-white border-[#082E49]'
                          : 'bg-white text-[#102B43] border-slate-200 hover:bg-[#EAF6FC]'
                      }`}
                    >
                      <Bold className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateSelected({
                          fontStyle: selected.fontStyle === 'italic' ? 'normal' : 'italic',
                        })
                      }
                      title="Italic"
                      className={`h-9 w-9 flex items-center justify-center rounded-md border cursor-pointer ${
                        selected.fontStyle === 'italic'
                          ? 'bg-[#082E49] text-white border-[#082E49]'
                          : 'bg-white text-[#102B43] border-slate-200 hover:bg-[#EAF6FC]'
                      }`}
                    >
                      <Italic className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdateSelected({ underline: !selected.underline })}
                      title="Underline"
                      className={`h-9 w-9 flex items-center justify-center rounded-md border cursor-pointer ${
                        selected.underline
                          ? 'bg-[#082E49] text-white border-[#082E49]'
                          : 'bg-white text-[#102B43] border-slate-200 hover:bg-[#EAF6FC]'
                      }`}
                    >
                      <Underline className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center gap-1">
                    {(['left', 'center', 'right'] as const).map((align) => {
                      const Icon =
                        align === 'left' ? AlignLeft : align === 'center' ? AlignCenter : AlignRight;
                      return (
                        <button
                          key={align}
                          type="button"
                          onClick={() => onUpdateSelected({ textAlign: align })}
                          title={`Align ${align}`}
                          className={`h-9 w-9 flex items-center justify-center rounded-md border cursor-pointer ${
                            selected.textAlign === align
                              ? 'bg-[#087BAF] text-white border-[#087BAF]'
                              : 'bg-white text-[#102B43] border-slate-200 hover:bg-[#EAF6FC]'
                          }`}
                        >
                          <Icon className="h-3.5 w-3.5" />
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Text Color */}
                <div>
                  <label className="block text-[11px] font-bold text-[#082E49] mb-1.5">Text Color</label>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {QUICK_COLORS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => onUpdateSelected({ fill: c })}
                        className={`h-7 w-7 rounded-md border cursor-pointer ${
                          selected.fill?.toLowerCase() === c.toLowerCase()
                            ? 'ring-2 ring-[#38B9E9] border-[#087BAF]'
                            : 'border-slate-300'
                        }`}
                        style={{ backgroundColor: c }}
                        title={c}
                      />
                    ))}
                    <input
                      type="color"
                      value={/^#[0-9a-f]{6}$/i.test(selected.fill ?? '') ? selected.fill : '#082E49'}
                      onChange={(e) => onUpdateSelected({ fill: e.target.value })}
                      className="h-7 w-8 rounded border border-slate-300 cursor-pointer"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* IMAGE PROPERTIES */}
            {selected.type === 'image' && (
              <div className="space-y-3.5">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-[#082E49] mb-1">Width (px)</label>
                    <input
                      type="number"
                      min={10}
                      max={3000}
                      value={Math.round(selected.width ?? 100)}
                      onChange={(e) => {
                        const v = parseInt(e.target.value, 10);
                        if (!Number.isNaN(v) && v >= 10) onUpdateSelected({ width: v });
                      }}
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold tabular-nums focus:border-[#087BAF] focus:outline-none min-h-[38px]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#082E49] mb-1">Height (px)</label>
                    <input
                      type="number"
                      min={10}
                      max={3000}
                      value={Math.round(selected.height ?? 100)}
                      onChange={(e) => {
                        const v = parseInt(e.target.value, 10);
                        if (!Number.isNaN(v) && v >= 10) onUpdateSelected({ height: v });
                      }}
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold tabular-nums focus:border-[#087BAF] focus:outline-none min-h-[38px]"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-[11px] font-bold text-[#082E49] mb-1">
                    <span>Rotation</span>
                    <span className="tabular-nums text-[#087BAF]">{Math.round(selected.angle ?? 0)}°</span>
                  </div>
                  <input
                    type="range"
                    min={-180}
                    max={180}
                    value={Math.round(selected.angle ?? 0)}
                    onChange={(e) => onUpdateSelected({ angle: Number(e.target.value) })}
                    className="w-full accent-[#087BAF]"
                  />
                </div>
              </div>
            )}

            {/* SHAPE PROPERTIES */}
            {selected.type === 'shape' && (
              <div className="space-y-3.5">
                <div>
                  <label className="block text-[11px] font-bold text-[#082E49] mb-1.5">Fill Color</label>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {QUICK_COLORS.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => onUpdateSelected({ fill: c })}
                        className={`h-7 w-7 rounded-md border cursor-pointer ${
                          selected.fill?.toLowerCase() === c.toLowerCase()
                            ? 'ring-2 ring-[#38B9E9] border-[#087BAF]'
                            : 'border-slate-300'
                        }`}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                    <input
                      type="color"
                      value={/^#[0-9a-f]{6}$/i.test(selected.fill ?? '') ? selected.fill : '#087BAF'}
                      onChange={(e) => onUpdateSelected({ fill: e.target.value })}
                      className="h-7 w-8 rounded border border-slate-300 cursor-pointer"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-[#082E49] mb-1">Border Color</label>
                    <input
                      type="color"
                      value={/^#[0-9a-f]{6}$/i.test(selected.stroke ?? '') ? selected.stroke : '#082E49'}
                      onChange={(e) => onUpdateSelected({ stroke: e.target.value })}
                      className="h-9 w-full rounded-lg border border-slate-300 bg-white p-0.5 cursor-pointer"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#082E49] mb-1">Border Width</label>
                    <input
                      type="number"
                      min={0}
                      max={40}
                      value={Math.round(selected.strokeWidth ?? 0)}
                      onChange={(e) => {
                        const v = parseInt(e.target.value, 10);
                        if (!Number.isNaN(v) && v >= 0) onUpdateSelected({ strokeWidth: v });
                      }}
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold tabular-nums min-h-[36px]"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Shared Opacity Control */}
            <div>
              <div className="flex justify-between text-[11px] font-bold text-[#082E49] mb-1">
                <span>Opacity</span>
                <span className="tabular-nums text-[#087BAF]">
                  {Math.round((selected.opacity ?? 1) * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0.05}
                max={1}
                step={0.05}
                value={selected.opacity ?? 1}
                onChange={(e) => onUpdateSelected({ opacity: Number(e.target.value) })}
                className="w-full accent-[#087BAF]"
              />
            </div>

            {/* Layer & Object Actions */}
            <div className="border-t border-slate-100 pt-3.5 space-y-2">
              <div className="text-[11px] font-bold text-[#082E49]">Layer &amp; Actions</div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={onBringForward}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-[#F8FAFC] px-2.5 py-2 text-xs font-semibold text-[#102B43] hover:bg-[#EAF6FC] hover:text-[#087BAF] min-h-[38px] cursor-pointer"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                  <span>Forward</span>
                </button>
                <button
                  type="button"
                  onClick={onSendBackward}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-[#F8FAFC] px-2.5 py-2 text-xs font-semibold text-[#102B43] hover:bg-[#EAF6FC] hover:text-[#087BAF] min-h-[38px] cursor-pointer"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                  <span>Backward</span>
                </button>
                <button
                  type="button"
                  onClick={onDuplicate}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-[#F8FAFC] px-2.5 py-2 text-xs font-semibold text-[#102B43] hover:bg-[#EAF6FC] hover:text-[#087BAF] min-h-[38px] cursor-pointer"
                >
                  <Copy className="h-3.5 w-3.5" />
                  <span>Duplicate</span>
                </button>
                <button
                  type="button"
                  onClick={onDelete}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 min-h-[38px] cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          </>
        ) : (
          /* NO OBJECT SELECTED — Show Live Banner / Product Options + Pricing */
          <div className="space-y-3">
            <div>
              <label className="block text-[11px] font-bold text-[#082E49] mb-1">Size</label>
              <select
                value={config.sizePresetId}
                onChange={(e) => handleSizePreset(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium text-[#102B43] focus:border-[#087BAF] focus:outline-none min-h-[38px]"
              >
                {product.recommendedSizes.map((sz) => (
                  <option key={sz.id} value={sz.id}>
                    {sz.label}
                  </option>
                ))}
                <option value="custom">Custom Size</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-bold text-[#082E49] mb-1">Width (in)</label>
                <input
                  type="number"
                  min={1}
                  max={600}
                  value={config.widthInches}
                  onChange={(e) => {
                    const v = parseFloat(e.target.value);
                    if (!Number.isNaN(v) && v >= 1) {
                      updateCfg({ sizePresetId: 'custom', widthInches: Math.min(600, v) });
                    }
                  }}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold tabular-nums min-h-[38px]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold text-[#082E49] mb-1">Height (in)</label>
                <input
                  type="number"
                  min={1}
                  max={600}
                  value={config.heightInches}
                  onChange={(e) => {
                    const v = parseFloat(e.target.value);
                    if (!Number.isNaN(v) && v >= 1) {
                      updateCfg({ sizePresetId: 'custom', heightInches: Math.min(600, v) });
                    }
                  }}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold tabular-nums min-h-[38px]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#082E49] mb-1">Material</label>
              <select
                value={config.material}
                onChange={(e) => updateCfg({ material: e.target.value as VinylMaterial })}
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium text-[#102B43] min-h-[38px]"
              >
                {(Object.entries(MATERIAL_RATES_PER_SQFT) as [VinylMaterial, { label: string; rate: number }][]).map(
                  ([k, m]) => (
                    <option key={k} value={k}>
                      {m.label} (${m.rate}/sq ft)
                    </option>
                  )
                )}
              </select>
            </div>

            {product.configMode === 'banner' && (
              <>
                <div>
                  <label className="block text-[11px] font-bold text-[#082E49] mb-1">Hem Type</label>
                  <select
                    value={config.hemType}
                    onChange={(e) => updateCfg({ hemType: e.target.value as HemType })}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium text-[#102B43] min-h-[38px]"
                  >
                    {(Object.entries(HEM_OPTIONS) as [HemType, { label: string; surcharge: number }][]).map(
                      ([k, m]) => (
                        <option key={k} value={k}>
                          {m.label} {m.surcharge > 0 ? `(+$${m.surcharge})` : ''}
                        </option>
                      )
                    )}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[#082E49] mb-1">Grommets</label>
                  <select
                    value={config.grommets}
                    onChange={(e) => updateCfg({ grommets: e.target.value as GrommetType })}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium text-[#102B43] min-h-[38px]"
                  >
                    {(Object.entries(GROMMET_OPTIONS) as [GrommetType, { label: string; surcharge: number }][]).map(
                      ([k, m]) => (
                        <option key={k} value={k}>
                          {m.label} {m.surcharge > 0 ? `(+$${m.surcharge})` : ''}
                        </option>
                      )
                    )}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[#082E49] mb-1">Pole Pockets</label>
                  <select
                    value={config.polePockets}
                    onChange={(e) => updateCfg({ polePockets: e.target.value as PolePocketType })}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium text-[#102B43] min-h-[38px]"
                  >
                    {(Object.entries(POLE_POCKET_OPTIONS) as [PolePocketType, { label: string; surcharge: number }][]).map(
                      ([k, m]) => (
                        <option key={k} value={k}>
                          {m.label} {m.surcharge > 0 ? `(+$${m.surcharge})` : ''}
                        </option>
                      )
                    )}
                  </select>
                </div>
              </>
            )}

            <div className="flex items-center justify-between gap-3 pt-1">
              <span className="text-[11px] font-bold text-[#082E49]">Quantity</span>
              <div className="flex items-center rounded-lg border border-slate-300 bg-white h-9 overflow-hidden">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => updateCfg({ quantity: sanitizeQuantity(config.quantity - 1) })}
                  className="px-2.5 h-full hover:bg-[#EAF6FC] cursor-pointer"
                >
                  <Minus className="h-3 w-3" />
                </button>
                <span className="w-8 text-center text-xs font-bold tabular-nums">
                  {config.quantity}
                </span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => updateCfg({ quantity: sanitizeQuantity(config.quantity + 1) })}
                  className="px-2.5 h-full hover:bg-[#EAF6FC] cursor-pointer"
                >
                  <Plus className="h-3 w-3" />
                </button>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#082E49] mb-1">Delivery</label>
              <select
                value={config.delivery}
                onChange={(e) => updateCfg({ delivery: e.target.value as DeliveryMethod })}
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-medium text-[#102B43] min-h-[38px]"
              >
                {(Object.entries(DELIVERY_OPTIONS) as [DeliveryMethod, { label: string; charge: number }][]).map(
                  ([k, m]) => (
                    <option key={k} value={k}>
                      {m.label} {m.charge > 0 ? `(+$${m.charge})` : '($0)'}
                    </option>
                  )
                )}
              </select>
            </div>

            {/* Price Summary matching studio reference */}
            <div className="border-t border-slate-200 pt-3 space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Unit Price</span>
                <span className="font-semibold text-[#082E49] tabular-nums">
                  {formatCurrency(pricing.unitPrice)}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Subtotal ({pricing.quantity})</span>
                <span className="font-semibold text-[#082E49] tabular-nums">
                  {formatCurrency(pricing.subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Shipping</span>
                <span className="font-semibold text-[#082E49] tabular-nums">
                  {formatCurrency(pricing.shippingCharge)}
                </span>
              </div>
              <div className="mt-2 flex items-center justify-between rounded-lg bg-[#EAF6FC] px-3 py-2 text-sm font-extrabold text-[#082E49]">
                <span>Estimated Total</span>
                <span className="tabular-nums text-[#087BAF]">
                  {formatCurrency(pricing.estimatedTotal)}
                </span>
              </div>
              <p className="flex items-start gap-1 text-[10px] italic text-slate-500 pt-1">
                <Info className="h-3 w-3 shrink-0 mt-0.5 text-[#087BAF]" />
                <span>{DEMO_PRICING_DISCLAIMER}</span>
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Pinned Bottom Studio Actions */}
      <div className="border-t border-slate-200 bg-white p-3 space-y-2 shrink-0">
        <button
          type="button"
          onClick={onAddToCart}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#082E49] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#06496D] transition-colors min-h-[42px] cursor-pointer"
        >
          <ShoppingCart className="h-3.5 w-3.5" />
          <span>Add to Cart</span>
        </button>
        <button
          type="button"
          onClick={onRequestQuote}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#087BAF]/40 bg-white px-4 py-2 text-xs font-bold text-[#087BAF] hover:bg-[#EAF6FC] transition-colors min-h-[40px] cursor-pointer"
        >
          <Send className="h-3.5 w-3.5" />
          <span>Request a Quote</span>
        </button>
      </div>
    </div>
  );
};
