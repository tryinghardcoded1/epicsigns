import React, { useState } from 'react';
import { ArrowRight, Layers, SlidersHorizontal } from 'lucide-react';
import { getCategoryById } from '../data/catalog';
import type { ProductItem } from '../types';

interface ProductCardProps {
  product: ProductItem;
  onSelect: (product: ProductItem) => void;
  onConfigure: (product: ProductItem) => void;
  onDesign: (product: ProductItem) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onSelect,
  onConfigure,
  onDesign,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const category = getCategoryById(product.categoryId);

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl bg-white border border-slate-200/85 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      <button
        type="button"
        onClick={() => onSelect(product)}
        className="relative aspect-[4/3] w-full overflow-hidden bg-[#EAF6FC] text-left cursor-pointer"
      >
        {!imgFailed ? (
          <img
            src={product.image}
            alt={product.name}
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            referrerPolicy="no-referrer"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#082E49] to-[#087BAF] p-4 text-center text-white">
            <Layers className="h-8 w-8 text-[#38B9E9]" />
            <span className="mt-2 text-sm font-bold">{product.name}</span>
          </div>
        )}
        {/* Show crisp live banner artwork overlay on the flagship concrete wall cards */}
        {product.configMode === 'banner' && product.image.includes('mockup_concrete_wall') && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-7">
            <div className="relative flex w-full aspect-[2.1/1] flex-col items-center justify-center overflow-hidden rounded-[2px] bg-white shadow-[0_12px_28px_rgba(8,46,73,0.35)]">
              <div className="absolute -left-6 top-0 h-full w-14 -skew-x-18 bg-[#082E49]" />
              <div className="absolute -left-1 top-0 h-full w-4 -skew-x-18 bg-[#38B9E9]" />
              <div className="absolute -right-6 top-0 h-full w-14 -skew-x-18 bg-[#082E49]" />
              <div className="absolute -right-1 top-0 h-full w-4 -skew-x-18 bg-[#087BAF]" />
              <div className="relative z-10 text-center px-3">
                <div className="text-[11px] font-black italic tracking-tight text-[#082E49]">
                  EPIC SIGNS &amp; GRAPHICS
                </div>
                <div className="mt-0.5 inline-block bg-[#082E49] px-2.5 py-0.5 text-[10px] font-extrabold italic text-white -skew-x-6">
                  {product.name.toUpperCase()}
                </div>
              </div>
              <span className="absolute left-1.5 top-1.5 h-2 w-2 rounded-full border border-slate-500 bg-slate-300" />
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full border border-slate-500 bg-slate-300" />
              <span className="absolute left-1.5 bottom-1.5 h-2 w-2 rounded-full border border-slate-500 bg-slate-300" />
              <span className="absolute right-1.5 bottom-1.5 h-2 w-2 rounded-full border border-slate-500 bg-slate-300" />
            </div>
          </div>
        )}
      </button>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span>{category?.name ?? 'Signage'}</span>
          <span aria-hidden="true">·</span>
          <span>{product.leadTime}</span>
        </div>

        <button
          type="button"
          onClick={() => onSelect(product)}
          className="mt-1.5 text-left text-base font-bold text-[#082E49] hover:text-[#087BAF] transition-colors cursor-pointer"
        >
          {product.name}
        </button>

        <p className="mt-1.5 flex-1 text-sm text-slate-600 leading-relaxed line-clamp-2">
          {product.shortDescription}
        </p>

        <div className="mt-4 flex items-baseline justify-between border-t border-slate-100 pt-3">
          <span className="text-sm font-bold text-[#082E49] tabular-nums">
            {product.startingPriceLabel}
          </span>
          {product.isFullyImplemented && (
            <span className="text-xs font-semibold text-[#087BAF]">Full Studio</span>
          )}
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onConfigure(product)}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#087BAF] px-3 py-2 text-xs font-semibold text-white hover:bg-[#06496D] transition-colors min-h-[40px] cursor-pointer"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Configure</span>
          </button>
          {product.configMode === 'banner' || product.configMode === 'window-graphics' ? (
            <button
              type="button"
              onClick={() => onDesign(product)}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#082E49]/20 bg-[#EAF6FC] px-3 py-2 text-xs font-semibold text-[#082E49] hover:bg-[#082E49] hover:text-white transition-colors min-h-[40px] cursor-pointer"
            >
              <span>Design</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onSelect(product)}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#082E49] hover:bg-slate-50 transition-colors min-h-[40px] cursor-pointer"
            >
              <span>Details</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
    </article>
  );
};
