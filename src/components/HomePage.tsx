import React from 'react';
import { ArrowRight, CheckCircle2, Layers, PenTool, Ruler, ShieldCheck } from 'lucide-react';
import { BRAND_ASSETS } from '../data/assets';
import { PRODUCTS, SERVICE_CATEGORIES } from '../data/catalog';
import { DESIGN_TEMPLATES } from '../engine/templates';
import type { CategoryId, ProductItem } from '../types';
import { ProductCard } from './ProductCard';

interface HomePageProps {
  onStartDesigning: (productId?: string, templateId?: string) => void;
  onExploreProducts: (categoryId?: CategoryId | 'all') => void;
  onConfigureProduct: (product: ProductItem) => void;
  onSelectProduct: (product: ProductItem) => void;
  onOpenQuote: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  onStartDesigning,
  onExploreProducts,
  onConfigureProduct,
  onSelectProduct,
  onOpenQuote,
}) => {
  const featuredProducts = PRODUCTS.filter((p) => p.isFeatured).slice(0, 6);

  return (
    <div className="space-y-16 pb-20 lg:pb-16">
      {/* HERO SECTION — mirrors uploaded Epic Signs studio reference */}
      <section className="relative overflow-hidden bg-[#082E49] text-white">
        <div className="mx-auto grid max-w-[1440px] lg:grid-cols-12 items-stretch min-h-[380px] sm:min-h-[430px]">
          {/* Left Copy Column with clean diagonal blue architectural sweep */}
          <div className="relative z-10 flex flex-col justify-center px-5 py-12 sm:px-10 lg:col-span-6 lg:py-16">
            <p className="text-xs font-semibold tracking-wider text-[#38B9E9] uppercase">
              Epic Signs &amp; Graphics · Online Studio
            </p>
            <h1 className="mt-3 text-[clamp(2.25rem,4.5vw,3.5rem)] font-extrabold leading-[1.06] tracking-tight text-balance">
              Design Your <span className="text-[#38B9E9]">Perfect</span> Sign
            </h1>
            <p className="mt-4 max-w-lg text-base sm:text-lg text-[#EAF6FC]/90 leading-relaxed">
              Customize, preview and order — it&apos;s that easy!
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onStartDesigning('premium-single-sided-banner', 'epic-signs-showcase')}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#087BAF] px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-[#38B9E9] hover:text-[#082E49] transition-colors min-h-[44px] whitespace-nowrap cursor-pointer"
              >
                <PenTool className="h-4 w-4" />
                <span>Start Designing</span>
              </button>
              <button
                type="button"
                onClick={() => onExploreProducts('all')}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/40 bg-white/10 px-6 py-3 text-sm font-semibold text-white hover:bg-white/20 transition-colors min-h-[44px] whitespace-nowrap cursor-pointer"
              >
                <span>Explore Products</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#EAF6FC]/80">
              <span>Live Pricing Configurator</span>
              <span aria-hidden="true">·</span>
              <span>Editable Layered Canvas</span>
              <span aria-hidden="true">·</span>
              <span>Instant Proof Mockup</span>
            </div>
          </div>

          {/* Right Architectural Storefront Image with angled navy scrim */}
          <div className="relative min-h-[240px] lg:col-span-6 lg:min-h-full overflow-hidden">
            <img
              src={BRAND_ASSETS.heroStorefront}
              alt="Modern illuminated commercial storefront signage at twilight"
              className="h-full w-full object-cover"
              referrerPolicy="no-referrer"
            />
            <div
              aria-hidden="true"
              className="hidden lg:block absolute inset-y-0 left-0 w-36 bg-gradient-to-r from-[#082E49] via-[#082E49]/70 to-transparent"
            />
            <div
              aria-hidden="true"
              className="lg:hidden absolute inset-0 bg-gradient-to-t from-[#082E49] via-transparent to-transparent"
            />
            {/* Subtle blue diagonal accent stripe echoing brand graphics */}
            <div
              aria-hidden="true"
              className="hidden lg:block absolute -left-8 top-0 h-full w-16 -skew-x-12 bg-[#087BAF]/45"
            />
          </div>
        </div>
      </section>

      {/* HOW IT WORKS — 3-Step Horizontal Flow */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6">
        <div className="rounded-xl bg-white p-6 sm:p-8 shadow-sm border border-slate-200/80">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-slate-100">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-[#082E49]">
                From Idea to Proof in Three Steps
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Built for speed, exact dimensions, and complete creative control on desktop or mobile.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onConfigureProduct(PRODUCTS.find((p) => p.id === 'premium-single-sided-banner')!)}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#087BAF] hover:text-[#082E49] whitespace-nowrap cursor-pointer"
            >
              <span>Configure a Banner</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-6 grid gap-6 md:grid-cols-3">
            <div className="flex gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#EAF6FC] text-[#087BAF]">
                <Ruler className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#082E49]">01. Configure Options</h3>
                <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                  Choose standard or custom dimensions, vinyl grade, hems, brass grommets, pole pockets, quantity, and delivery with instant pricing.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#EAF6FC] text-[#087BAF]">
                <Layers className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#082E49]">02. Design Your Sign</h3>
                <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                  Edit every headline, logo, shape, and color inside our layered Fabric.js Design Studio—or start from a ready-made template.
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#EAF6FC] text-[#087BAF]">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#082E49]">03. Preview &amp; Request Quote</h3>
                <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                  Inspect your artwork mounted on a live architectural wall mockup, export a PNG proof, save locally, and submit your quote request.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SERVICE CATEGORIES — All 8 official Epic Signs divisions */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#082E49]">Service Categories</h2>
            <p className="mt-1 text-sm text-slate-600">
              Complete commercial signage and printing solutions across eight dedicated divisions.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onExploreProducts('all')}
            className="hidden sm:inline-flex items-center gap-1.5 text-sm font-semibold text-[#087BAF] hover:text-[#082E49] whitespace-nowrap cursor-pointer"
          >
            <span>All Products</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {SERVICE_CATEGORIES.map((category) => (
            <button
              key={category.id}
              type="button"
              onClick={() => onExploreProducts(category.id)}
              className="group flex flex-col overflow-hidden rounded-xl bg-white border border-slate-200/80 shadow-xs text-left transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md cursor-pointer"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EAF6FC]">
                <img
                  src={category.image}
                  alt={category.name}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#082E49]/75 via-[#082E49]/15 to-transparent" />
                <div className="absolute bottom-3 left-3 right-3 text-white">
                  <div className="text-sm font-bold leading-tight">{category.name}</div>
                </div>
              </div>
              <div className="flex flex-1 flex-col justify-between p-4">
                <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                  {category.shortDescription}
                </p>
                <div className="mt-3 flex items-center justify-between text-xs font-semibold text-[#087BAF]">
                  <span>{category.editorSupportLabel}</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#082E49]">Featured Signage</h2>
            <p className="mt-1 text-sm text-slate-600">
              Start with our flagship customizable banner or configure commercial exterior displays.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onExploreProducts('large-format-printing')}
            className="hidden sm:inline-flex items-center gap-1.5 text-sm font-semibold text-[#087BAF] hover:text-[#082E49] whitespace-nowrap cursor-pointer"
          >
            <span>Large-Format Printing</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featuredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onSelect={onSelectProduct}
              onConfigure={onConfigureProduct}
              onDesign={(p) => onStartDesigning(p.id, 'epic-signs-showcase')}
            />
          ))}
        </div>
      </section>

      {/* POPULAR EDITABLE TEMPLATES */}
      <section className="bg-white border-y border-slate-200/80 py-14">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#082E49]">Popular Editable Designs</h2>
              <p className="mt-1 text-sm text-slate-600">
                Every template loads as independent editable text, shapes, and logo layers — never flattened images.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onStartDesigning('premium-single-sided-banner', 'epic-signs-showcase')}
              className="inline-flex items-center gap-2 rounded-lg bg-[#087BAF] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#06496D] transition-colors whitespace-nowrap min-h-[42px] cursor-pointer"
            >
              <PenTool className="h-4 w-4" />
              <span>Open Design Studio</span>
            </button>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {DESIGN_TEMPLATES.slice(0, 4).map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => onStartDesigning('premium-single-sided-banner', tpl.id)}
                className="group overflow-hidden rounded-xl border border-slate-200 bg-[#F3F6F8] text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-[#087BAF] hover:shadow-md cursor-pointer"
              >
                <div
                  className="relative flex aspect-[2/1] w-full flex-col items-center justify-center overflow-hidden p-4"
                  style={{ backgroundColor: tpl.previewBg }}
                >
                  <div
                    className="absolute -left-6 -top-6 h-24 w-24 rotate-45 opacity-90"
                    style={{ backgroundColor: tpl.previewAccent }}
                  />
                  <div
                    className="absolute -bottom-8 -right-6 h-24 w-24 rotate-45 opacity-80"
                    style={{ backgroundColor: '#38B9E9' }}
                  />
                  <span
                    className="relative z-10 text-center font-extrabold tracking-tight text-lg leading-tight"
                    style={{ color: tpl.previewTextColor }}
                  >
                    {tpl.previewTitle}
                  </span>
                  <span
                    className="relative z-10 mt-1 text-[10px] font-semibold tracking-wider uppercase opacity-80"
                    style={{ color: tpl.previewTextColor }}
                  >
                    Editable Layers
                  </span>
                </div>
                <div className="flex items-center justify-between bg-white px-4 py-3">
                  <div>
                    <div className="text-sm font-bold text-[#082E49]">{tpl.name}</div>
                    <div className="text-xs text-slate-500">{tpl.category}</div>
                  </div>
                  <span className="text-xs font-semibold text-[#087BAF] group-hover:underline">
                    Customize
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* QUOTE CTA */}
      <section className="mx-auto max-w-[1440px] px-4 sm:px-6">
        <div className="relative overflow-hidden rounded-2xl bg-[#082E49] px-6 py-12 text-white sm:px-12">
          <div
            aria-hidden="true"
            className="absolute -right-12 -top-12 h-64 w-64 rotate-12 bg-[#087BAF]/30"
          />
          <div
            aria-hidden="true"
            className="absolute -bottom-16 right-28 h-48 w-48 -rotate-12 bg-[#38B9E9]/15"
          />
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#38B9E9]">
                <ShieldCheck className="h-4 w-4" />
                <span>Commercial Signage Specialists · Demonstration Prototype</span>
              </div>
              <h2 className="mt-2 text-2xl sm:text-3xl font-bold leading-tight text-balance">
                Planning a Storefront, Fleet Wrap, or Multi-Site Campaign?
              </h2>
              <p className="mt-2 text-sm sm:text-base text-[#EAF6FC]/85">
                Configure your specifications online, attach your custom proof artwork, and submit a quotation brief for Epic Signs &amp; Graphics review.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={onOpenQuote}
                className="rounded-lg bg-[#38B9E9] px-6 py-3 text-sm font-bold text-[#082E49] hover:bg-white transition-colors min-h-[44px] cursor-pointer"
              >
                Request a Free Quote
              </button>
              <button
                type="button"
                onClick={() => onStartDesigning('premium-single-sided-banner', 'epic-signs-showcase')}
                className="rounded-lg border border-white/35 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10 transition-colors min-h-[44px] cursor-pointer"
              >
                Launch Studio
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
