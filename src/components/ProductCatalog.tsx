import React, { useMemo, useState } from 'react';
import { Search, X } from 'lucide-react';
import { getCategoryById, PRODUCTS, SERVICE_CATEGORIES } from '../data/catalog';
import type { CategoryId, ProductItem } from '../types';
import { ProductCard } from './ProductCard';

interface ProductCatalogProps {
  activeCategory: CategoryId | 'all';
  onChangeCategory: (cat: CategoryId | 'all') => void;
  onSelectProduct: (product: ProductItem) => void;
  onConfigureProduct: (product: ProductItem) => void;
  onDesignProduct: (product: ProductItem) => void;
}

export const ProductCatalog: React.FC<ProductCatalogProps> = ({
  activeCategory,
  onChangeCategory,
  onSelectProduct,
  onConfigureProduct,
  onDesignProduct,
}) => {
  const [query, setQuery] = useState('');

  const filteredProducts = useMemo(() => {
    const byCat =
      activeCategory === 'all'
        ? PRODUCTS
        : PRODUCTS.filter((p) => p.categoryId === activeCategory);
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) return byCat;
    return byCat.filter(
      (p) =>
        p.name.toLowerCase().includes(trimmed) ||
        p.shortDescription.toLowerCase().includes(trimmed) ||
        p.highlights.some((h) => h.toLowerCase().includes(trimmed))
    );
  }, [activeCategory, query]);

  const currentCatMeta =
    activeCategory === 'all' ? undefined : getCategoryById(activeCategory);

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 pb-24 sm:px-6 lg:pb-16">
      {/* Header & Search */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <p className="text-xs font-semibold text-[#087BAF]">
            Epic Signs &amp; Graphics Catalog
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-[#082E49]">
            {currentCatMeta ? currentCatMeta.name : 'All Signage & Printing Products'}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-slate-600">
            {currentCatMeta
              ? currentCatMeta.shortDescription
              : 'Browse all eight commercial service categories. Select any product to review specs, configure dimensions, or launch the Design Studio.'}
          </p>
        </div>

        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter products..."
            className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-9 text-sm text-[#102B43] focus:border-[#087BAF] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear filter"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="mt-5 flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
        <button
          type="button"
          onClick={() => onChangeCategory('all')}
          className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors min-h-[38px] cursor-pointer ${
            activeCategory === 'all'
              ? 'bg-[#082E49] text-white'
              : 'bg-white text-[#102B43] border border-slate-200 hover:border-[#087BAF] hover:text-[#087BAF]'
          }`}
        >
          All Products ({PRODUCTS.length})
        </button>
        {SERVICE_CATEGORIES.map((cat) => {
          const count = PRODUCTS.filter((p) => p.categoryId === cat.id).length;
          const active = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onChangeCategory(cat.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors min-h-[38px] cursor-pointer ${
                active
                  ? 'bg-[#087BAF] text-white'
                  : 'bg-white text-[#102B43] border border-slate-200 hover:border-[#087BAF] hover:text-[#087BAF]'
              }`}
            >
              {cat.name} ({count})
            </button>
          );
        })}
      </div>

      {/* Results Count */}
      <div className="mt-5 text-xs text-slate-500 tabular-nums">
        Showing {filteredProducts.length} product{filteredProducts.length === 1 ? '' : 's'}
        {query.trim() ? ` matching “${query.trim()}”` : ''}
      </div>

      {/* Product Grid */}
      {filteredProducts.length > 0 ? (
        <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onSelect={onSelectProduct}
              onConfigure={onConfigureProduct}
              onDesign={onDesignProduct}
            />
          ))}
        </div>
      ) : (
        <div className="mt-8 rounded-xl bg-white border border-slate-200 p-10 text-center">
          <p className="text-base font-bold text-[#082E49]">No products found</p>
          <p className="mt-1 text-sm text-slate-600">
            Try clearing your search or selecting another signage category.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              onChangeCategory('all');
            }}
            className="mt-4 rounded-lg bg-[#087BAF] px-4 py-2 text-xs font-semibold text-white hover:bg-[#06496D] cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      )}
    </div>
  );
};
