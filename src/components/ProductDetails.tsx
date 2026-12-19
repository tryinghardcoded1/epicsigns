import React from 'react';
import { ArrowLeft, Check, PenTool, Ruler, SlidersHorizontal } from 'lucide-react';
import { getCategoryById } from '../data/catalog';
import type { ProductItem } from '../types';

interface ProductDetailsProps {
  product: ProductItem;
  onBack: () => void;
  onConfigure: (product: ProductItem) => void;
  onStartDesigning: (product: ProductItem) => void;
}

export const ProductDetails: React.FC<ProductDetailsProps> = ({
  product,
  onBack,
  onConfigure,
  onStartDesigning,
}) => {
  const category = getCategoryById(product.categoryId);

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 pb-24 sm:px-6 lg:pb-16">
      {/* Breadcrumb bar matching configurator reference */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white px-4 py-3 border border-slate-200/80 shadow-xs">
        <div className="flex items-center gap-2 text-xs text-slate-600 flex-wrap">
          <button
            type="button"
            onClick={onBack}
            className="font-semibold text-[#082E49] hover:text-[#087BAF] cursor-pointer"
          >
            {category?.name ?? 'Catalog'}
          </button>
          <span aria-hidden="true">/</span>
          <span className="text-[#102B43] font-medium">{product.name}</span>
        </div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#082E49] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#06496D] cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to {category?.name ?? 'Products'}</span>
        </button>
      </div>

      {/* Main Detail Split */}
      <div className="grid gap-8 lg:grid-cols-12 items-stretch rounded-2xl bg-white p-5 sm:p-8 border border-slate-200/80 shadow-sm">
        <div className="lg:col-span-6 overflow-hidden rounded-xl bg-[#EAF6FC] relative min-h-[280px]">
          <img
            src={product.image}
            alt={product.name}
            className="h-full w-full object-cover"
            referrerPolicy="no-referrer"
          />
        </div>

        <div className="lg:col-span-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className="font-semibold text-[#087BAF]">{category?.name}</span>
              <span aria-hidden="true">·</span>
              <span>Lead time: {product.leadTime}</span>
            </div>

            <h1 className="mt-2 text-2xl sm:text-3xl font-bold text-[#082E49]">
              {product.name}
            </h1>

            <div className="mt-3 text-xl font-extrabold text-[#087BAF] tabular-nums">
              {product.startingPriceLabel}
            </div>

            <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed">
              {product.description}
            </p>

            <ul className="mt-6 space-y-2.5">
              {product.highlights.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-[#102B43]">
                  <Check className="h-4 w-4 shrink-0 text-[#087BAF] mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="mt-6 border-t border-slate-100 pt-5">
              <div className="flex items-center gap-2 text-xs font-bold text-[#082E49] mb-2">
                <Ruler className="h-4 w-4 text-[#087BAF]" />
                <span>Recommended Sizes</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.recommendedSizes.map((sz) => (
                  <span
                    key={sz.id}
                    className="rounded-md bg-[#F3F6F8] px-3 py-1.5 text-xs font-medium text-[#102B43] tabular-nums"
                  >
                    {sz.label}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-col sm:flex-row gap-3 pt-6 border-t border-slate-100">
            <button
              type="button"
              onClick={() => onConfigure(product)}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-[#087BAF] px-5 py-3 text-sm font-bold text-white hover:bg-[#06496D] transition-colors min-h-[46px] cursor-pointer"
            >
              <SlidersHorizontal className="h-4 w-4" />
              <span>Configure Specifications</span>
            </button>
            <button
              type="button"
              onClick={() => onStartDesigning(product)}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-[#082E49] px-5 py-3 text-sm font-bold text-white hover:bg-[#06496D] transition-colors min-h-[46px] cursor-pointer"
            >
              <PenTool className="h-4 w-4" />
              <span>Customize in Studio</span>
            </button>
          </div>

          <p className="mt-3 text-[11px] text-slate-500">
            Demonstration pricing only. Final pricing subject to confirmation by Epic Signs &amp; Graphics.
          </p>
        </div>
      </div>
    </div>
  );
};
