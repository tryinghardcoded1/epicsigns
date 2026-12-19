import React from 'react';
import { BRAND_ASSETS } from '../data/assets';
import type { ProductConfiguration, ProductItem } from '../types';

interface ProductMockupProps {
  artworkDataUrl: string | null;
  config: ProductConfiguration;
  productMode: ProductItem['configMode'];
  productName: string;
  compact?: boolean;
}

/**
 * Renders a photorealistic architectural mockup using the live exported artwork
 * from Fabric.js. Dynamically reflects dimensions, hems, grommets, and pole pockets.
 */
export const ProductMockup: React.FC<ProductMockupProps> = ({
  artworkDataUrl,
  config,
  productMode,
  productName,
  compact = false,
}) => {
  const aspect = Math.max(0.4, Math.min(4.2, config.widthInches / Math.max(1, config.heightInches)));

  // Determine exact grommet coordinates based on customer selection
  const grommetPositions: { top: string; left: string }[] = [];
  if (config.grommets === 'four-corners') {
    grommetPositions.push(
      { top: '3.5%', left: '2.2%' },
      { top: '3.5%', left: '97.8%' },
      { top: '96.5%', left: '2.2%' },
      { top: '96.5%', left: '97.8%' }
    );
  } else if (config.grommets === 'three-top-bottom') {
    grommetPositions.push(
      { top: '3.5%', left: '2.2%' },
      { top: '3.5%', left: '50%' },
      { top: '3.5%', left: '97.8%' },
      { top: '96.5%', left: '2.2%' },
      { top: '96.5%', left: '50%' },
      { top: '96.5%', left: '97.8%' }
    );
  } else if (config.grommets === 'custom-spacing') {
    grommetPositions.push(
      { top: '3.5%', left: '2.2%' },
      { top: '3.5%', left: '26%' },
      { top: '3.5%', left: '50%' },
      { top: '3.5%', left: '74%' },
      { top: '3.5%', left: '97.8%' },
      { top: '96.5%', left: '2.2%' },
      { top: '96.5%', left: '26%' },
      { top: '96.5%', left: '50%' },
      { top: '96.5%', left: '74%' },
      { top: '96.5%', left: '97.8%' }
    );
  }

  const hasHemAll = config.hemType === 'hem-all-sides';
  const hasHemTB = config.hemType === 'hem-top-bottom';
  const hasPocketTop = config.polePockets === 'top' || config.polePockets === 'top-and-bottom';
  const hasPocketBottom = config.polePockets === 'bottom' || config.polePockets === 'top-and-bottom';

  const backdropByMode: Record<ProductItem['configMode'], string> = {
    banner: BRAND_ASSETS.mockupConcreteWall,
    storefront: BRAND_ASSETS.heroStorefront,
    'channel-letters': BRAND_ASSETS.channelLetters,
    awning: BRAND_ASSETS.awningsWindows,
    'window-graphics': BRAND_ASSETS.awningsWindows,
    'vehicle-wrap': BRAND_ASSETS.vehicleWrap,
    interior: BRAND_ASSETS.interiorSignage,
    custom: BRAND_ASSETS.mockupConcreteWall,
  };

  const isNonBannerDemo =
    productMode !== 'banner' && productMode !== 'custom';

  return (
    <div className="relative w-full overflow-hidden rounded-xl border border-slate-200 bg-[#DCE3E8]">
      {/* Architectural photographic backdrop */}
      <div
        className={`relative flex w-full items-center justify-center overflow-hidden ${
          compact ? 'min-h-[210px] p-6 sm:p-8' : 'min-h-[280px] sm:min-h-[380px] p-8 sm:p-14'
        }`}
      >
        <img
          src={backdropByMode[productMode]}
          alt="Realistic sign mounting environment"
          className="absolute inset-0 h-full w-full object-cover"
          referrerPolicy="no-referrer"
        />

        {/* Subtle wall ambient darkening for non-wall demos so overlay stays legible */}
        {isNonBannerDemo && (
          <div className="absolute inset-0 bg-[#082E49]/25 backdrop-blur-[1px]" />
        )}

        {/* Mounted Live Artwork */}
        <div
          className="relative z-10 flex items-center justify-center transition-all duration-200"
          style={{
            width: aspect >= 1.5 ? '82%' : aspect >= 1 ? '64%' : '42%',
            maxWidth: '680px',
            aspectRatio: `${aspect}`,
          }}
        >
          {/* Realistic wall cast drop shadow */}
          <div
            aria-hidden="true"
            className="absolute inset-0 translate-y-2 translate-x-1 rounded-[2px] bg-[#082E49]/40 blur-md"
          />

          {/* Actual Vinyl Banner Surface */}
          <div
            className={`relative h-full w-full overflow-hidden bg-white shadow-[0_6px_18px_rgba(8,46,73,0.38)] ${
              hasHemAll
                ? 'ring-2 ring-inset ring-black/15'
                : hasHemTB
                ? 'border-y-2 border-black/15'
                : ''
            } ${productMode === 'interior' ? 'rounded-md ring-1 ring-white/60' : 'rounded-[2px]'}`}
          >
            {artworkDataUrl ? (
              <img
                src={artworkDataUrl}
                alt={`Live mockup preview of ${productName}`}
                className="h-full w-full object-fill select-none"
                draggable={false}
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#EAF6FC] to-white p-4 text-center">
                <img
                  src={BRAND_ASSETS.logo}
                  alt="Epic Signs & Graphics"
                  className="h-10 w-auto object-contain opacity-90"
                  referrerPolicy="no-referrer"
                />
                <div className="mt-2 text-xs font-bold text-[#082E49]">
                  {productName}
                </div>
                <div className="mt-0.5 text-[11px] text-slate-500 tabular-nums">
                  {config.widthInches}&quot; × {config.heightInches}&quot; Preview
                </div>
              </div>
            )}

            {/* Mesh subtle texture */}
            {config.material === 'mesh-vinyl' && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-20"
                style={{
                  backgroundImage:
                    'radial-gradient(circle, rgba(8,46,73,0.45) 0.7px, transparent 0.7px)',
                  backgroundSize: '4px 4px',
                }}
              />
            )}

            {/* Realistic fabric folds & sheen */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 vinyl-sheen" />
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 vinyl-folds" />

            {/* Stitched hem seam lines */}
            {hasHemAll && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-[6px] border border-dashed border-black/15"
              />
            )}
            {hasHemTB && !hasHemAll && (
              <>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-[6px] border-t border-dashed border-black/20"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-[6px] border-b border-dashed border-black/20"
                />
              </>
            )}

            {/* Pole pocket welded seam shading */}
            {hasPocketTop && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[10%] border-b border-black/20 bg-gradient-to-b from-black/20 to-black/5"
              />
            )}
            {hasPocketBottom && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-[10%] border-t border-black/20 bg-gradient-to-t from-black/20 to-black/5"
              />
            )}

            {/* Interior acrylic stainless standoffs */}
            {productMode === 'interior' && (
              <>
                {[
                  { top: '6%', left: '4%' },
                  { top: '6%', left: '96%' },
                  { top: '94%', left: '4%' },
                  { top: '94%', left: '96%' },
                ].map((pos, i) => (
                  <span
                    key={i}
                    aria-hidden="true"
                    style={{ top: pos.top, left: pos.left }}
                    className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 h-3.5 w-3.5 rounded-full bg-gradient-to-br from-slate-100 via-slate-300 to-slate-500 shadow border border-slate-500/70"
                  />
                ))}
              </>
            )}

            {/* Dynamic metallic grommets */}
            {productMode === 'banner' &&
              grommetPositions.map((pos, i) => (
                <span
                  key={i}
                  aria-hidden="true"
                  style={{ top: pos.top, left: pos.left }}
                  className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 flex h-3.5 w-3.5 sm:h-4 sm:w-4 items-center justify-center rounded-full border border-[#475569] bg-gradient-to-br from-[#F8FAFC] via-[#94A3B8] to-[#334155] shadow-[0_1px_2px_rgba(0,0,0,0.5)]"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-[#334155] shadow-inner" />
                </span>
              ))}
          </div>
        </div>
      </div>

      {/* Subtle caption strip underneath mockup */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-white px-4 py-2 text-[11px] text-slate-600 border-t border-slate-100">
        <span className="font-semibold text-[#082E49]">
          {isNonBannerDemo
            ? `${productName} · Demonstration Template Mockup`
            : `Live Wall Mockup · ${productName}`}
        </span>
        <span className="tabular-nums">
          {config.widthInches}&quot; W × {config.heightInches}&quot; H
          {config.grommets !== 'no-grommets' && productMode === 'banner'
            ? ` · ${grommetPositions.length} grommets`
            : ''}
        </span>
      </div>
    </div>
  );
};
