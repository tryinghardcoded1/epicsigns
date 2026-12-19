import React from 'react';
import { BRAND_ASSETS } from '../data/assets';
import { SERVICE_CATEGORIES } from '../data/catalog';
import type { CategoryId, RouteView } from '../types';

interface AppFooterProps {
  onNavigate: (view: RouteView, options?: { categoryId?: CategoryId | 'all' }) => void;
}

export const AppFooter: React.FC<AppFooterProps> = ({ onNavigate }) => {
  return (
    <footer className="border-t border-slate-200 bg-[#082E49] text-[#EAF6FC] pb-20 lg:pb-0">
      <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-6">
        <div className="grid gap-8 md:grid-cols-12">
          <div className="md:col-span-4 space-y-4">
            <div className="inline-block rounded-lg bg-white px-3 py-2">
              <img
                src={BRAND_ASSETS.logo}
                alt="Epic Signs & Graphics"
                className="h-9 w-auto object-contain"
                referrerPolicy="no-referrer"
              />
            </div>
            <p className="text-sm text-[#EAF6FC]/80 leading-relaxed max-w-sm">
              Commercial storefront signs, channel letters, awnings, window graphics, vehicle wraps, and customizable large-format printing.
            </p>
          </div>

          <div className="md:col-span-5">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#38B9E9]">
              Service Categories
            </h3>
            <ul className="mt-3 grid grid-cols-2 gap-2 text-sm">
              {SERVICE_CATEGORIES.map((cat) => (
                <li key={cat.id}>
                  <button
                    type="button"
                    onClick={() => onNavigate('catalog', { categoryId: cat.id })}
                    className="text-left text-[#EAF6FC]/85 hover:text-[#38B9E9] transition-colors cursor-pointer"
                  >
                    {cat.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#38B9E9]">
              Online Tools
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('configurator')}
                  className="text-[#EAF6FC]/85 hover:text-[#38B9E9] cursor-pointer"
                >
                  Banner Configurator
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('studio')}
                  className="text-[#EAF6FC]/85 hover:text-[#38B9E9] cursor-pointer"
                >
                  Design Studio
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('saved')}
                  className="text-[#EAF6FC]/85 hover:text-[#38B9E9] cursor-pointer"
                >
                  Saved Designs
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('quote')}
                  className="text-[#EAF6FC]/85 hover:text-[#38B9E9] cursor-pointer"
                >
                  Request a Quote
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-t border-white/15 pt-6 text-xs text-[#EAF6FC]/65">
          <span>© {new Date().getFullYear()} Epic Signs &amp; Graphics. Client demonstration prototype.</span>
          <span>Demonstration pricing only. Final pricing subject to confirmation by Epic Signs &amp; Graphics.</span>
        </div>
      </div>
    </footer>
  );
};
