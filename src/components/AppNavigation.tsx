import React, { useState } from 'react';
import {
  Bookmark,
  ChevronDown,
  Home,
  LayoutGrid,
  Menu,
  PenTool,
  Search,
  ShoppingCart,
  User,
  X,
} from 'lucide-react';
import { BRAND_ASSETS } from '../data/assets';
import { PRODUCTS, SERVICE_CATEGORIES } from '../data/catalog';
import type { CategoryId, ProductItem, RouteView } from '../types';
import { PWAInstallPrompt } from './PWAInstallPrompt';

interface AppNavigationProps {
  currentView: RouteView;
  activeCategory: CategoryId | 'all';
  cartCount: number;
  savedCount: number;
  onNavigate: (view: RouteView, options?: { categoryId?: CategoryId | 'all'; productId?: string }) => void;
  onQuickSearchSelect: (product: ProductItem) => void;
}

export const AppNavigation: React.FC<AppNavigationProps> = ({
  currentView,
  activeCategory,
  cartCount,
  savedCount,
  onNavigate,
  onQuickSearchSelect,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [categoriesMenuOpen, setCategoriesMenuOpen] = useState(false);

  const searchResults = searchQuery.trim()
    ? PRODUCTS.filter(
        (p) =>
          p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.shortDescription.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.categoryId.toLowerCase().includes(searchQuery.toLowerCase())
      ).slice(0, 6)
    : [];

  const handleNavClick = (view: RouteView, categoryId?: CategoryId | 'all') => {
    onNavigate(view, { categoryId });
    setMobileMenuOpen(false);
    setCategoriesMenuOpen(false);
    setSearchOpen(false);
  };

  return (
    <>
      <header className="sticky top-0 z-40 w-full bg-white border-b border-slate-200/80 shadow-[0_1px_3px_rgba(8,46,73,0.05)] pt-safe">
        {/* Primary top bar row */}
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6">
          {/* Brand Logo (official asset, preserved aspect ratio) */}
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className="flex items-center shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#087BAF] rounded"
            aria-label="Epic Signs & Graphics Home"
          >
            <img
              src={BRAND_ASSETS.logo}
              alt="Epic Signs & Graphics"
              className="h-10 sm:h-11 w-auto object-contain"
              referrerPolicy="no-referrer"
            />
          </button>

          {/* Compact Desktop Primary Nav Links (single-line, no wrap) */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center gap-5 text-[13px] font-semibold text-[#102B43]"
          >
            <button
              type="button"
              onClick={() => handleNavClick('home')}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                currentView === 'home'
                  ? 'border-[#087BAF] text-[#087BAF]'
                  : 'border-transparent hover:text-[#087BAF]'
              }`}
            >
              <Home className="h-3.5 w-3.5" />
              <span>Home</span>
            </button>

            <div
              className="relative"
              onMouseEnter={() => setCategoriesMenuOpen(true)}
              onMouseLeave={() => setCategoriesMenuOpen(false)}
            >
              <button
                type="button"
                onClick={() => handleNavClick('catalog', 'all')}
                className={`inline-flex items-center gap-1 whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                  currentView === 'catalog' && activeCategory === 'all'
                    ? 'border-[#087BAF] text-[#087BAF]'
                    : 'border-transparent hover:text-[#087BAF]'
                }`}
              >
                <span>All Products</span>
                <ChevronDown className="h-3.5 w-3.5" />
              </button>

              {categoriesMenuOpen && (
                <div className="absolute left-0 top-full pt-2 w-72 z-50">
                  <div className="rounded-xl bg-white p-2 shadow-xl border border-slate-200/90">
                    {SERVICE_CATEGORIES.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => handleNavClick('catalog', cat.id)}
                        className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-semibold text-[#102B43] hover:bg-[#EAF6FC] hover:text-[#087BAF] transition-colors cursor-pointer"
                      >
                        <span>{cat.name}</span>
                        <span className="text-[11px] font-normal text-slate-400">View</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => handleNavClick('configurator', 'large-format-printing')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                currentView === 'configurator'
                  ? 'border-[#087BAF] text-[#087BAF]'
                  : 'border-transparent hover:text-[#087BAF]'
              }`}
            >
              Banner Configurator
            </button>

            <button
              type="button"
              onClick={() => handleNavClick('studio', 'large-format-printing')}
              className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                currentView === 'studio'
                  ? 'border-[#087BAF] text-[#087BAF]'
                  : 'border-transparent hover:text-[#087BAF]'
              }`}
            >
              Design Studio
            </button>

            <button
              type="button"
              onClick={() => handleNavClick('saved')}
              className={`inline-flex items-center gap-1 whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                currentView === 'saved'
                  ? 'border-[#087BAF] text-[#087BAF]'
                  : 'border-transparent hover:text-[#087BAF]'
              }`}
            >
              <span>Saved Designs</span>
              {savedCount > 0 && (
                <span className="text-[11px] font-mono tabular-nums text-[#087BAF]">({savedCount})</span>
              )}
            </button>
          </nav>

          {/* Right Utility Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <div className="hidden xl:block">
              <PWAInstallPrompt />
            </div>

            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="Search products"
              className="flex h-10 w-10 items-center justify-center rounded-lg text-[#082E49] hover:bg-[#EAF6FC] hover:text-[#087BAF] transition-colors cursor-pointer"
            >
              <Search className="h-[18px] w-[18px]" />
            </button>

            <button
              type="button"
              onClick={() => handleNavClick('account')}
              aria-label="Account and saved drafts"
              className="hidden sm:flex h-10 w-10 items-center justify-center rounded-lg text-[#082E49] hover:bg-[#EAF6FC] hover:text-[#087BAF] transition-colors cursor-pointer"
            >
              <User className="h-[18px] w-[18px]" />
            </button>

            <button
              type="button"
              onClick={() => handleNavClick('cart')}
              aria-label={`Shopping cart with ${cartCount} items`}
              className="relative flex h-10 w-10 items-center justify-center rounded-lg text-[#082E49] hover:bg-[#EAF6FC] hover:text-[#087BAF] transition-colors cursor-pointer"
            >
              <ShoppingCart className="h-[18px] w-[18px]" />
              {cartCount > 0 && (
                <span className="absolute right-1 top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#087BAF] px-1 text-[10px] font-bold text-white tabular-nums">
                  {cartCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => handleNavClick('quote')}
              className="hidden sm:inline-flex items-center justify-center rounded-lg bg-[#082E49] px-4 py-2 text-xs font-semibold text-white hover:bg-[#06496D] transition-colors whitespace-nowrap shrink-0 min-h-[40px] cursor-pointer"
            >
              Get a Quote
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Open menu"
              className="flex lg:hidden h-10 w-10 items-center justify-center rounded-lg text-[#082E49] hover:bg-[#EAF6FC] transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Service Categories Rail (Desktop — shows all 8 official Epic Signs categories cleanly) */}
        <div className="hidden lg:block border-t border-slate-100 bg-[#F8FAFC]">
          <div className="mx-auto flex h-9 max-w-[1440px] items-center justify-between gap-2 px-6 overflow-x-auto no-scrollbar">
            {SERVICE_CATEGORIES.map((cat) => {
              const active = currentView === 'catalog' && activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleNavClick('catalog', cat.id)}
                  className={`px-2.5 py-1 rounded text-[12px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#EAF6FC] text-[#087BAF] font-semibold'
                      : 'text-[#102B43]/80 hover:text-[#087BAF] hover:bg-[#EAF6FC]/60'
                  }`}
                >
                  {cat.navLabel}
                </button>
              );
            })}
          </div>
        </div>

        {/* Inline Search Panel */}
        {searchOpen && (
          <div className="border-t border-slate-200 bg-white px-4 py-3 sm:px-6">
            <div className="mx-auto max-w-2xl">
              <div className="relative flex items-center">
                <Search className="absolute left-3 h-4 w-4 text-slate-400" />
                <input
                  type="search"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search banners, storefront signs, channel letters, vehicle wraps..."
                  className="w-full rounded-lg border border-slate-300 bg-[#F3F6F8] py-2.5 pl-10 pr-10 text-sm text-[#102B43] focus:border-[#087BAF] focus:bg-white focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute right-3 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
              {searchQuery.trim() && (
                <div className="mt-2 rounded-lg border border-slate-200 bg-white divide-y divide-slate-100 shadow-lg overflow-hidden">
                  {searchResults.length > 0 ? (
                    searchResults.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          onQuickSearchSelect(p);
                          setSearchOpen(false);
                          setSearchQuery('');
                        }}
                        className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left hover:bg-[#EAF6FC] transition-colors cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-[#082E49] truncate">{p.name}</div>
                          <div className="text-xs text-slate-500 truncate">{p.shortDescription}</div>
                        </div>
                        <span className="text-xs font-semibold text-[#087BAF] whitespace-nowrap shrink-0 tabular-nums">
                          {p.startingPriceLabel}
                        </span>
                      </button>
                    ))
                  ) : (
                    <div className="px-4 py-3 text-xs text-slate-500">
                      No products matched &ldquo;{searchQuery}&rdquo;. Try searching &ldquo;banner&rdquo;, &ldquo;acrylic&rdquo;, or &ldquo;wrap&rdquo;.
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Mobile Slide-Down Drawer Menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 top-16 z-50 lg:hidden bg-[#082E49]/40 backdrop-blur-xs">
          <div className="max-h-[calc(100vh-4rem)] overflow-y-auto bg-white px-4 pb-24 pt-4 shadow-xl border-b border-slate-200">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
              <button
                type="button"
                onClick={() => handleNavClick('quote')}
                className="flex-1 rounded-lg bg-[#082E49] px-4 py-2.5 text-sm font-semibold text-white min-h-[44px] cursor-pointer"
              >
                Get a Quote
              </button>
              <PWAInstallPrompt compact />
            </div>

            <div className="mt-4 space-y-1">
              <div className="px-2 pb-1 text-xs font-semibold text-slate-400">Navigation</div>
              <button
                type="button"
                onClick={() => handleNavClick('home')}
                className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-semibold text-[#082E49] hover:bg-[#EAF6FC] min-h-[44px] cursor-pointer"
              >
                Home
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('catalog', 'all')}
                className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-semibold text-[#082E49] hover:bg-[#EAF6FC] min-h-[44px] cursor-pointer"
              >
                All Products
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('saved')}
                className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-semibold text-[#082E49] hover:bg-[#EAF6FC] min-h-[44px] cursor-pointer"
              >
                <span>Saved Designs</span>
                <span className="text-xs font-mono text-[#087BAF] tabular-nums">{savedCount}</span>
              </button>
              <button
                type="button"
                onClick={() => handleNavClick('account')}
                className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-semibold text-[#082E49] hover:bg-[#EAF6FC] min-h-[44px] cursor-pointer"
              >
                Demo Account &amp; Quotes
              </button>
            </div>

            <div className="mt-4 space-y-1 border-t border-slate-100 pt-4">
              <div className="px-2 pb-1 text-xs font-semibold text-slate-400">Service Categories</div>
              {SERVICE_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleNavClick('catalog', cat.id)}
                  className="flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium text-[#102B43] hover:bg-[#EAF6FC] hover:text-[#087BAF] min-h-[44px] cursor-pointer"
                >
                  <span>{cat.name}</span>
                  <span className="text-xs text-slate-400">Browse</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Tab Navigation (hidden inside active Design Studio so editor bottom bar takes priority) */}
      {currentView !== 'studio' && (
        <nav
          aria-label="Mobile navigation"
          className="fixed bottom-0 left-0 right-0 z-40 grid grid-cols-5 items-center bg-white/95 backdrop-blur-md border-t border-slate-200 pb-safe lg:hidden h-16"
        >
          <button
            type="button"
            onClick={() => handleNavClick('home')}
            className={`flex flex-col items-center justify-center min-h-[44px] text-[10px] font-semibold cursor-pointer ${
              currentView === 'home' ? 'text-[#087BAF]' : 'text-slate-500'
            }`}
          >
            <Home className="h-5 w-5" />
            <span className="mt-0.5">Home</span>
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('catalog', 'all')}
            className={`flex flex-col items-center justify-center min-h-[44px] text-[10px] font-semibold cursor-pointer ${
              currentView === 'catalog' || currentView === 'product' ? 'text-[#087BAF]' : 'text-slate-500'
            }`}
          >
            <LayoutGrid className="h-5 w-5" />
            <span className="mt-0.5">Products</span>
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('studio', 'large-format-printing')}
            className="flex flex-col items-center justify-center min-h-[44px] text-[10px] font-semibold text-[#082E49] cursor-pointer"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#087BAF] text-white">
              <PenTool className="h-4 w-4" />
            </span>
            <span className="mt-0.5 text-[#087BAF]">Design</span>
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('saved')}
            className={`flex flex-col items-center justify-center min-h-[44px] text-[10px] font-semibold cursor-pointer ${
              currentView === 'saved' ? 'text-[#087BAF]' : 'text-slate-500'
            }`}
          >
            <Bookmark className="h-5 w-5" />
            <span className="mt-0.5">Saved</span>
          </button>
          <button
            type="button"
            onClick={() => handleNavClick('cart')}
            className={`relative flex flex-col items-center justify-center min-h-[44px] text-[10px] font-semibold cursor-pointer ${
              currentView === 'cart' || currentView === 'quote' ? 'text-[#087BAF]' : 'text-slate-500'
            }`}
          >
            <ShoppingCart className="h-5 w-5" />
            {cartCount > 0 && (
              <span className="absolute right-3 top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#087BAF] px-1 text-[9px] font-bold text-white tabular-nums">
                {cartCount}
              </span>
            )}
            <span className="mt-0.5">Cart</span>
          </button>
        </nav>
      )}
    </>
  );
};
