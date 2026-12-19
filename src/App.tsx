import { useCallback, useEffect, useState } from 'react';
import { AccountDemoView } from './components/AccountDemoView';
import { AppFooter } from './components/AppFooter';
import { AppNavigation } from './components/AppNavigation';
import { DesignStudio } from './components/DesignStudio';
import { HomePage } from './components/HomePage';
import { OfflineIndicator } from './components/OfflineIndicator';
import { ProductCatalog } from './components/ProductCatalog';
import { ProductConfigurator } from './components/ProductConfigurator';
import { ProductDetails } from './components/ProductDetails';
import { QuoteRequest } from './components/QuoteRequest';
import { SavedDesignsView } from './components/SavedDesignsView';
import { ShoppingCart } from './components/ShoppingCart';
import { getProductById, PRODUCTS } from './data/catalog';
import { calculatePrice } from './engine/pricingEngine';
import {
  clearCartStore,
  deleteSavedDesign,
  listQuoteRecords,
  listSavedDesigns,
  loadCartItems,
  putCartItem,
  removeCartItem,
  saveDesign,
  savePreferences,
  saveQuoteRecord,
} from './engine/storage';
import type {
  CartItem,
  CategoryId,
  ProductConfiguration,
  ProductItem,
  QuoteCustomerInfo,
  QuoteRequestRecord,
  RouteView,
  SavedDesignRecord,
} from './types';

const DEFAULT_PRODUCT =
  getProductById('premium-single-sided-banner') ?? PRODUCTS[0];

export default function App() {
  const [view, setView] = useState<RouteView>('home');
  const [activeCategory, setActiveCategory] = useState<CategoryId | 'all'>('all');
  const [activeProduct, setActiveProduct] = useState<ProductItem>(DEFAULT_PRODUCT);
  const [config, setConfig] = useState<ProductConfiguration>(DEFAULT_PRODUCT.defaultConfig);
  const [artworkPreviewUrl, setArtworkPreviewUrl] = useState<string | null>(null);
  const [initialTemplateId, setInitialTemplateId] = useState<string>('epic-signs-showcase');
  const [loadedDesign, setLoadedDesign] = useState<SavedDesignRecord | null>(null);
  const [studioKey, setStudioKey] = useState<number>(1);

  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [savedDesigns, setSavedDesigns] = useState<SavedDesignRecord[]>([]);
  const [quotes, setQuotes] = useState<QuoteRequestRecord[]>([]);
  const [globalNotice, setGlobalNotice] = useState<string | null>(null);

  const flashNotice = useCallback((msg: string) => {
    setGlobalNotice(msg);
    window.setTimeout(() => {
      setGlobalNotice((curr) => (curr === msg ? null : curr));
    }, 3000);
  }, []);

  // Hydrate persistent state from IndexedDB on boot
  useEffect(() => {
    Promise.all([loadCartItems(), listSavedDesigns(), listQuoteRecords()])
      .then(([loadedCart, loadedDesigns, loadedQuotes]) => {
        setCartItems(loadedCart);
        setSavedDesigns(loadedDesigns);
        setQuotes(loadedQuotes);
      })
      .catch(() => {
        // IndexedDB may be unavailable in restricted browsing modes
      });
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const handleNavigate = (
    nextView: RouteView,
    options?: { categoryId?: CategoryId | 'all'; productId?: string }
  ) => {
    if (options?.categoryId) {
      setActiveCategory(options.categoryId);
    }
    if (options?.productId) {
      const found = getProductById(options.productId);
      if (found) {
        setActiveProduct(found);
        setConfig(found.defaultConfig);
        setLoadedDesign(null);
      }
    }
    setView(nextView);
    scrollToTop();
  };

  const selectProduct = (product: ProductItem) => {
    setActiveProduct(product);
    setConfig(product.defaultConfig);
    setLoadedDesign(null);
    setView('product');
    scrollToTop();
  };

  const configureProduct = (product: ProductItem) => {
    setActiveProduct(product);
    if (product.id !== activeProduct.id) {
      setConfig(product.defaultConfig);
      setLoadedDesign(null);
      setArtworkPreviewUrl(null);
    }
    savePreferences({ lastActiveProductId: product.id });
    setView('configurator');
    scrollToTop();
  };

  const launchStudio = (product?: ProductItem, templateId?: string) => {
    const targetProduct = product ?? activeProduct;
    if (targetProduct.id !== activeProduct.id) {
      setActiveProduct(targetProduct);
      setConfig(targetProduct.defaultConfig);
      setArtworkPreviewUrl(null);
    }
    if (templateId) {
      setInitialTemplateId(templateId);
      setLoadedDesign(null);
    }
    setStudioKey((k) => k + 1);
    setView('studio');
    scrollToTop();
  };

  const handleSaveDesign = async (payload: {
    id?: string;
    name: string;
    canvasJson: Record<string, unknown>;
    thumbnailDataUrl: string;
  }) => {
    const pricing = calculatePrice(config, activeProduct.configMode);
    const now = new Date().toISOString();
    const record: SavedDesignRecord = {
      id: payload.id ?? `design-${Date.now()}`,
      name: payload.name,
      productId: activeProduct.id,
      productName: activeProduct.name,
      categoryId: activeProduct.categoryId,
      config: { ...config },
      pricing,
      canvasJson: payload.canvasJson,
      thumbnailDataUrl: payload.thumbnailDataUrl,
      createdAt: loadedDesign?.createdAt ?? now,
      updatedAt: now,
    };
    await saveDesign(record);
    setLoadedDesign(record);
    setArtworkPreviewUrl(payload.thumbnailDataUrl);
    const updatedList = await listSavedDesigns();
    setSavedDesigns(updatedList);
  };

  const addItemToCart = async (opts?: {
    canvasJson?: Record<string, unknown>;
    thumbnailDataUrl?: string;
    designName?: string;
  }) => {
    const pricing = calculatePrice(config, activeProduct.configMode);
    const item: CartItem = {
      id: `cart-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      productId: activeProduct.id,
      productName: activeProduct.name,
      categoryId: activeProduct.categoryId,
      image: activeProduct.image,
      config: { ...config },
      pricing,
      designId: loadedDesign?.id,
      designName: opts?.designName ?? loadedDesign?.name ?? `${activeProduct.name} Design`,
      artworkThumbnail: opts?.thumbnailDataUrl ?? artworkPreviewUrl ?? undefined,
      canvasJson: opts?.canvasJson ?? loadedDesign?.canvasJson,
      addedAt: new Date().toISOString(),
    };
    await putCartItem(item);
    setCartItems((prev) => [item, ...prev]);
    flashNotice(`Added "${activeProduct.name}" to cart`);
    return item;
  };

  const handleUpdateCartQuantity = async (id: string, nextQty: number) => {
    const target = cartItems.find((i) => i.id === id);
    if (!target) return;
    const prod = getProductById(target.productId);
    const nextConfig = { ...target.config, quantity: nextQty };
    const nextPricing = calculatePrice(nextConfig, prod?.configMode ?? 'banner');
    const updated: CartItem = {
      ...target,
      config: nextConfig,
      pricing: nextPricing,
    };
    await putCartItem(updated);
    setCartItems((prev) => prev.map((i) => (i.id === id ? updated : i)));
  };

  const handleRemoveCartItem = async (id: string) => {
    await removeCartItem(id);
    setCartItems((prev) => prev.filter((i) => i.id !== id));
    flashNotice('Item removed from cart');
  };

  const handleEditCartItemDesign = (item: CartItem) => {
    const prod = getProductById(item.productId) ?? DEFAULT_PRODUCT;
    setActiveProduct(prod);
    setConfig({ ...item.config });
    if (item.canvasJson) {
      setLoadedDesign({
        id: item.designId ?? `draft-${item.id}`,
        name: item.designName ?? `${prod.name} Design`,
        productId: prod.id,
        productName: prod.name,
        categoryId: prod.categoryId,
        config: { ...item.config },
        pricing: item.pricing,
        canvasJson: item.canvasJson,
        thumbnailDataUrl: item.artworkThumbnail ?? '',
        createdAt: item.addedAt,
        updatedAt: new Date().toISOString(),
      });
    } else {
      setLoadedDesign(null);
    }
    setArtworkPreviewUrl(item.artworkThumbnail ?? null);
    setStudioKey((k) => k + 1);
    setView('studio');
    scrollToTop();
  };

  const handleOpenSavedDesign = (design: SavedDesignRecord) => {
    const prod = getProductById(design.productId) ?? DEFAULT_PRODUCT;
    setActiveProduct(prod);
    setConfig({ ...design.config });
    setLoadedDesign(design);
    setArtworkPreviewUrl(design.thumbnailDataUrl);
    setStudioKey((k) => k + 1);
    setView('studio');
    scrollToTop();
  };

  const handleDeleteSavedDesign = async (id: string) => {
    await deleteSavedDesign(id);
    setSavedDesigns((prev) => prev.filter((d) => d.id !== id));
    if (loadedDesign?.id === id) setLoadedDesign(null);
    flashNotice('Saved design deleted');
  };

  const handleSubmitQuote = async (customer: QuoteCustomerInfo): Promise<QuoteRequestRecord> => {
    const estimatedTotal = cartItems.reduce((sum, i) => sum + i.pricing.estimatedTotal, 0);
    const refNum = `ESG-${new Date().getFullYear()}-${String(Math.floor(1000 + Math.random() * 9000))}`;
    const record: QuoteRequestRecord = {
      id: `quote-${Date.now()}`,
      referenceNumber: refNum,
      customer,
      items: cartItems,
      estimatedTotal,
      status: 'local-demo-submitted',
      createdAt: new Date().toISOString(),
    };
    await saveQuoteRecord(record);
    await clearCartStore();
    setCartItems([]);
    const refreshed = await listQuoteRecords();
    setQuotes(refreshed);
    return record;
  };

  const totalCartCount = cartItems.reduce((sum, i) => sum + i.config.quantity, 0);

  return (
    <div className="min-h-screen flex flex-col bg-[#F3F6F8] text-[#102B43]">
      <AppNavigation
        currentView={view}
        activeCategory={activeCategory}
        cartCount={totalCartCount}
        savedCount={savedDesigns.length}
        onNavigate={handleNavigate}
        onQuickSearchSelect={(p) => selectProduct(p)}
      />

      <main className="flex-1">
        {view === 'home' && (
          <HomePage
            onStartDesigning={(productId, tplId) => {
              const p = productId ? getProductById(productId) : DEFAULT_PRODUCT;
              launchStudio(p ?? DEFAULT_PRODUCT, tplId ?? 'epic-signs-showcase');
            }}
            onExploreProducts={(catId) => {
              setActiveCategory(catId ?? 'all');
              setView('catalog');
              scrollToTop();
            }}
            onConfigureProduct={configureProduct}
            onSelectProduct={selectProduct}
            onOpenQuote={() => {
              setView('quote');
              scrollToTop();
            }}
          />
        )}

        {view === 'catalog' && (
          <ProductCatalog
            activeCategory={activeCategory}
            onChangeCategory={setActiveCategory}
            onSelectProduct={selectProduct}
            onConfigureProduct={configureProduct}
            onDesignProduct={(p) => launchStudio(p, 'epic-signs-showcase')}
          />
        )}

        {view === 'product' && (
          <ProductDetails
            product={activeProduct}
            onBack={() => {
              setActiveCategory(activeProduct.categoryId);
              setView('catalog');
              scrollToTop();
            }}
            onConfigure={configureProduct}
            onStartDesigning={(p) => launchStudio(p, 'epic-signs-showcase')}
          />
        )}

        {view === 'configurator' && (
          <ProductConfigurator
            product={activeProduct}
            config={config}
            artworkPreviewUrl={artworkPreviewUrl}
            onChangeConfig={setConfig}
            onBack={() => {
              setActiveCategory(activeProduct.categoryId);
              setView('catalog');
              scrollToTop();
            }}
            onOpenStudio={() => {
              setView('studio');
              scrollToTop();
            }}
            onAddToCart={() => {
              void addItemToCart().then(() => {
                setView('cart');
                scrollToTop();
              });
            }}
            onRequestQuote={() => {
              void addItemToCart().then(() => {
                setView('quote');
                scrollToTop();
              });
            }}
          />
        )}

        {view === 'studio' && (
          <DesignStudio
            key={studioKey}
            product={activeProduct}
            config={config}
            initialTemplateId={initialTemplateId}
            loadedDesign={loadedDesign}
            onChangeConfig={setConfig}
            onArtworkPreviewChange={setArtworkPreviewUrl}
            onSaveDesign={handleSaveDesign}
            onAddToCartWithArtwork={(payload) => {
              void addItemToCart(payload).then(() => {
                setView('cart');
                scrollToTop();
              });
            }}
            onRequestQuoteWithArtwork={(payload) => {
              void addItemToCart(payload).then(() => {
                setView('quote');
                scrollToTop();
              });
            }}
            onBackToConfigurator={() => {
              setView('configurator');
              scrollToTop();
            }}
          />
        )}

        {view === 'cart' && (
          <ShoppingCart
            items={cartItems}
            onUpdateQuantity={(id, qty) => void handleUpdateCartQuantity(id, qty)}
            onRemoveItem={(id) => void handleRemoveCartItem(id)}
            onEditItemDesign={handleEditCartItemDesign}
            onProceedToQuote={() => {
              setView('quote');
              scrollToTop();
            }}
            onBrowseCatalog={() => {
              setView('catalog');
              scrollToTop();
            }}
          />
        )}

        {view === 'quote' && (
          <QuoteRequest
            items={cartItems}
            onSubmitQuote={handleSubmitQuote}
            onDoneNavigateHome={() => {
              setView('home');
              scrollToTop();
            }}
            onBackToCart={() => {
              setView('cart');
              scrollToTop();
            }}
          />
        )}

        {view === 'saved' && (
          <SavedDesignsView
            designs={savedDesigns}
            onOpenDesign={handleOpenSavedDesign}
            onDeleteDesign={(id) => void handleDeleteSavedDesign(id)}
            onStartNew={() => launchStudio(DEFAULT_PRODUCT, 'epic-signs-showcase')}
          />
        )}

        {view === 'account' && (
          <AccountDemoView
            savedCount={savedDesigns.length}
            quotes={quotes}
            onOpenSaved={() => {
              setView('saved');
              scrollToTop();
            }}
          />
        )}
      </main>

      {view !== 'studio' && <AppFooter onNavigate={handleNavigate} />}

      <OfflineIndicator />

      {globalNotice && (
        <div
          role="status"
          className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-50 rounded-lg bg-[#082E49] px-4 py-2 text-xs font-semibold text-white shadow-xl border border-[#38B9E9]/35"
        >
          {globalNotice}
        </div>
      )}
    </div>
  );
}
