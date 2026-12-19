import React from 'react';
import {
  ArrowRight,
  Info,
  Minus,
  PenTool,
  Plus,
  ShoppingCart as CartIcon,
  Trash2,
} from 'lucide-react';
import {
  DELIVERY_OPTIONS,
  DEMO_PRICING_DISCLAIMER,
  formatCurrency,
  GROMMET_OPTIONS,
  HEM_OPTIONS,
  MATERIAL_RATES_PER_SQFT,
  POLE_POCKET_OPTIONS,
} from '../engine/pricingEngine';
import type { CartItem } from '../types';

interface ShoppingCartProps {
  items: CartItem[];
  onUpdateQuantity: (id: string, nextQty: number) => void;
  onRemoveItem: (id: string) => void;
  onEditItemDesign: (item: CartItem) => void;
  onProceedToQuote: () => void;
  onBrowseCatalog: () => void;
}

export const ShoppingCart: React.FC<ShoppingCartProps> = ({
  items,
  onUpdateQuantity,
  onRemoveItem,
  onEditItemDesign,
  onProceedToQuote,
  onBrowseCatalog,
}) => {
  const subtotal = items.reduce((sum, item) => sum + item.pricing.subtotal, 0);
  const shipping = items.reduce((sum, item) => sum + item.pricing.shippingCharge, 0);
  const grandTotal = subtotal + shipping;

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 pb-24 sm:px-6 lg:pb-16">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <p className="text-xs font-semibold text-[#087BAF]">Demonstration Order Cart</p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-[#082E49]">
            Shopping Cart ({items.reduce((sum, i) => sum + i.config.quantity, 0)})
          </h1>
        </div>
        <button
          type="button"
          onClick={onBrowseCatalog}
          className="text-sm font-semibold text-[#087BAF] hover:text-[#082E49] cursor-pointer"
        >
          Continue Browsing
        </button>
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200 p-12 text-center shadow-xs">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-[#EAF6FC] text-[#087BAF]">
            <CartIcon className="h-7 w-7" />
          </div>
          <h2 className="mt-4 text-lg font-bold text-[#082E49]">Your cart is empty</h2>
          <p className="mt-1.5 text-sm text-slate-600 max-w-md mx-auto">
            Configure a custom banner or launch the Design Studio to add your finished signage specs here.
          </p>
          <button
            type="button"
            onClick={onBrowseCatalog}
            className="mt-6 rounded-lg bg-[#087BAF] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#06496D] cursor-pointer"
          >
            Explore Products
          </button>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12 items-start">
          {/* Items List */}
          <div className="lg:col-span-8 space-y-4">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex flex-col sm:flex-row gap-4 rounded-2xl bg-white p-4 sm:p-5 border border-slate-200/85 shadow-xs"
              >
                {/* Artwork Thumbnail */}
                <div className="relative h-32 w-full sm:w-48 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-[#F3F6F8] flex items-center justify-center">
                  <img
                    src={item.artworkThumbnail || item.image}
                    alt={item.designName || item.productName}
                    className="h-full w-full object-contain p-1.5"
                    referrerPolicy="no-referrer"
                  />
                </div>

                {/* Specifications */}
                <div className="flex flex-1 flex-col justify-between gap-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h2 className="text-base font-bold text-[#082E49]">{item.productName}</h2>
                      {item.designName && (
                        <p className="text-xs font-medium text-[#087BAF]">
                          Artwork: {item.designName}
                        </p>
                      )}
                    </div>
                    <div className="text-right">
                      <div className="text-base font-extrabold text-[#082E49] tabular-nums">
                        {formatCurrency(item.pricing.estimatedTotal)}
                      </div>
                      <div className="text-[11px] text-slate-500 tabular-nums">
                        {formatCurrency(item.pricing.unitPrice)} each
                      </div>
                    </div>
                  </div>

                  <dl className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-1.5 text-xs text-slate-600 bg-[#F8FAFC] rounded-lg p-3">
                    <div>
                      <dt className="text-[10px] font-semibold uppercase text-slate-400">Size</dt>
                      <dd className="font-semibold text-[#102B43] tabular-nums">
                        {item.config.widthInches}&quot; × {item.config.heightInches}&quot;
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[10px] font-semibold uppercase text-slate-400">Material</dt>
                      <dd className="font-semibold text-[#102B43]">
                        {MATERIAL_RATES_PER_SQFT[item.config.material].label}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[10px] font-semibold uppercase text-slate-400">Finishing</dt>
                      <dd className="font-semibold text-[#102B43]">
                        {HEM_OPTIONS[item.config.hemType].label}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[10px] font-semibold uppercase text-slate-400">Grommets</dt>
                      <dd className="font-semibold text-[#102B43]">
                        {GROMMET_OPTIONS[item.config.grommets].label}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[10px] font-semibold uppercase text-slate-400">Pole Pockets</dt>
                      <dd className="font-semibold text-[#102B43]">
                        {POLE_POCKET_OPTIONS[item.config.polePockets].label}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[10px] font-semibold uppercase text-slate-400">Delivery</dt>
                      <dd className="font-semibold text-[#102B43]">
                        {DELIVERY_OPTIONS[item.config.delivery].label}
                      </dd>
                    </div>
                  </dl>

                  {/* Controls */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <div className="flex items-center rounded-lg border border-slate-300 bg-white h-9 overflow-hidden">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        onClick={() => onUpdateQuantity(item.id, Math.max(1, item.config.quantity - 1))}
                        className="px-2.5 h-full hover:bg-[#EAF6FC] cursor-pointer"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-9 text-center text-xs font-bold tabular-nums">
                        {item.config.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        onClick={() => onUpdateQuantity(item.id, Math.min(999, item.config.quantity + 1))}
                        className="px-2.5 h-full hover:bg-[#EAF6FC] cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onEditItemDesign(item)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#087BAF]/30 bg-[#EAF6FC] px-3 py-1.5 text-xs font-semibold text-[#082E49] hover:bg-[#087BAF] hover:text-white transition-colors min-h-[36px] cursor-pointer"
                      >
                        <PenTool className="h-3.5 w-3.5" />
                        <span>Edit Design</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 min-h-[36px] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <aside className="lg:col-span-4 rounded-2xl bg-white p-6 border border-slate-200/85 shadow-sm lg:sticky lg:top-[120px]">
            <h2 className="text-lg font-bold text-[#082E49]">Order Summary</h2>
            <div className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-semibold text-[#082E49] tabular-nums">
                  {formatCurrency(subtotal)}
                </span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Delivery / Shipping</span>
                <span className="font-semibold text-[#082E49] tabular-nums">
                  {formatCurrency(shipping)}
                </span>
              </div>
              <div className="mt-3 flex items-center justify-between rounded-lg bg-[#EAF6FC] px-3.5 py-3 text-base font-extrabold text-[#082E49]">
                <span>Estimated Total</span>
                <span className="text-[#087BAF] tabular-nums">{formatCurrency(grandTotal)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={onProceedToQuote}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-[#087BAF] px-5 py-3 text-sm font-bold text-white hover:bg-[#06496D] transition-colors min-h-[46px] cursor-pointer"
            >
              <span>Continue to Quotation</span>
              <ArrowRight className="h-4 w-4" />
            </button>

            <p className="mt-4 flex items-start gap-1.5 text-[11px] text-slate-500">
              <Info className="h-3.5 w-3.5 shrink-0 text-[#087BAF] mt-0.5" />
              <span>
                {DEMO_PRICING_DISCLAIMER} No payment is processed in this demonstration prototype.
              </span>
            </p>
          </aside>
        </div>
      )}
    </div>
  );
};
