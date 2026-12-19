import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Canvas,
  Circle,
  FabricImage,
  Line,
  Polygon,
  Rect,
  Textbox,
  Triangle,
  type FabricObject,
} from 'fabric';
import {
  ArrowLeft,
  Download,
  Eye,
  Image as ImageIcon,
  LayoutTemplate,
  Palette,
  PenTool,
  Save,
  SlidersHorizontal,
  Square,
  Type,
  X,
} from 'lucide-react';
import { BRAND_COLORS } from '../data/assets';
import { getCategoryById } from '../data/catalog';
import {
  exportArtworkToDataUrl,
  generateArtworkThumbnail,
  triggerDataUrlDownload,
} from '../engine/artworkExporter';
import { calculatePrice, formatCurrency } from '../engine/pricingEngine';
import {
  deleteUploadedAsset,
  listUploadedAssets,
  loadPreferences,
  savePreferences,
  saveUploadedAsset,
} from '../engine/storage';
import { DESIGN_TEMPLATES, type DesignTemplateMeta } from '../engine/templates';
import type {
  ProductConfiguration,
  ProductItem,
  SavedDesignRecord,
  UploadedAssetRecord,
} from '../types';
import { DesignProperties, type SelectedObjectState } from './DesignProperties';
import { DesignToolbar } from './DesignToolbar';
import { DesignTools, type ShapeKind } from './DesignTools';
import { ProductMockup } from './ProductMockup';

interface DesignStudioProps {
  product: ProductItem;
  config: ProductConfiguration;
  initialTemplateId?: string;
  loadedDesign?: SavedDesignRecord | null;
  onChangeConfig: (next: ProductConfiguration) => void;
  onArtworkPreviewChange: (dataUrl: string) => void;
  onSaveDesign: (record: {
    id?: string;
    name: string;
    canvasJson: Record<string, unknown>;
    thumbnailDataUrl: string;
  }) => Promise<void>;
  onAddToCartWithArtwork: (payload: {
    canvasJson: Record<string, unknown>;
    thumbnailDataUrl: string;
    designName: string;
  }) => void;
  onRequestQuoteWithArtwork: (payload: {
    canvasJson: Record<string, unknown>;
    thumbnailDataUrl: string;
    designName: string;
  }) => void;
  onBackToConfigurator: () => void;
}

const LOGICAL_BASE = 1200;
const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
const ALLOWED_MIME = new Set(['image/png', 'image/jpeg', 'image/webp']);

function computeLogicalSize(widthIn: number, heightIn: number): { w: number; h: number } {
  const safeW = Math.max(1, widthIn);
  const safeH = Math.max(1, heightIn);
  const ratio = safeW / safeH;
  if (ratio >= 1) {
    const w = LOGICAL_BASE;
    const h = Math.max(260, Math.round(LOGICAL_BASE / ratio));
    return { w, h };
  }
  const h = 900;
  const w = Math.max(260, Math.round(h * ratio));
  return { w, h };
}

function createStarPoints(cx: number, cy: number, spikes: number, outerR: number, innerR: number) {
  const pts: { x: number; y: number }[] = [];
  let rot = (Math.PI / 2) * 3;
  const step = Math.PI / spikes;
  for (let i = 0; i < spikes; i++) {
    pts.push({ x: cx + Math.cos(rot) * outerR, y: cy + Math.sin(rot) * outerR });
    rot += step;
    pts.push({ x: cx + Math.cos(rot) * innerR, y: cy + Math.sin(rot) * innerR });
    rot += step;
  }
  return pts;
}

function readObjectState(obj: FabricObject | undefined): SelectedObjectState | null {
  if (!obj) return null;
  const objType = obj.type;
  if (objType === 'textbox' || objType === 'i-text' || objType === 'text') {
    const t = obj as Textbox;
    return {
      type: 'text',
      label: 'Text',
      text: t.text ?? '',
      fontFamily: t.fontFamily ?? 'Montserrat',
      fontSize: t.fontSize ?? 48,
      fill: typeof t.fill === 'string' ? t.fill : BRAND_COLORS.navy,
      fontWeight: String(t.fontWeight ?? 'normal'),
      fontStyle: t.fontStyle ?? 'normal',
      underline: Boolean(t.underline),
      textAlign: (t.textAlign as 'left' | 'center' | 'right') ?? 'left',
      charSpacing: t.charSpacing ?? 0,
      opacity: t.opacity ?? 1,
      angle: t.angle ?? 0,
    };
  }
  if (objType === 'image') {
    return {
      type: 'image',
      label: 'Image',
      width: (obj.width ?? 100) * (obj.scaleX ?? 1),
      height: (obj.height ?? 100) * (obj.scaleY ?? 1),
      angle: obj.angle ?? 0,
      opacity: obj.opacity ?? 1,
    };
  }
  return {
    type: 'shape',
    label: 'Shape',
    fill: typeof obj.fill === 'string' ? obj.fill : BRAND_COLORS.primary,
    stroke: typeof obj.stroke === 'string' ? obj.stroke : '',
    strokeWidth: obj.strokeWidth ?? 0,
    opacity: obj.opacity ?? 1,
    angle: obj.angle ?? 0,
  };
}

type MobileDrawerTab =
  | null
  | 'text'
  | 'images'
  | 'shapes'
  | 'templates'
  | 'background'
  | 'specs'
  | 'props';

export const DesignStudio: React.FC<DesignStudioProps> = ({
  product,
  config,
  initialTemplateId,
  loadedDesign,
  onChangeConfig,
  onArtworkPreviewChange,
  onSaveDesign,
  onAddToCartWithArtwork,
  onRequestQuoteWithArtwork,
  onBackToConfigurator,
}) => {
  const category = getCategoryById(product.categoryId);
  const pricing = calculatePrice(config, product.configMode);

  const canvasElRef = useRef<HTMLCanvasElement | null>(null);
  const stageContainerRef = useRef<HTMLDivElement | null>(null);
  const fabricRef = useRef<Canvas | null>(null);

  const initialSize = computeLogicalSize(config.widthInches, config.heightInches);
  const logicalSizeRef = useRef(initialSize);
  const [logicalSize, setLogicalSize] = useState(initialSize);

  // History stack refs
  const historyRef = useRef<string[]>([]);
  const historyIndexRef = useRef<number>(-1);
  const restoringRef = useRef(false);
  const previewTimerRef = useRef<number | null>(null);
  const initializedRef = useRef(false);

  // UI state
  const [canUndo, setCanUndo] = useState(false);
  const [canRedo, setCanRedo] = useState(false);
  const [zoomPercent, setZoomPercent] = useState(100);
  const [userZoomFactor, setUserZoomFactor] = useState(1);
  const [showGuides, setShowGuides] = useState(() => loadPreferences().showSafeGuides);
  const [canvasBg, setCanvasBg] = useState('#FFFFFF');
  const [selected, setSelected] = useState<SelectedObjectState | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [centerTab, setCenterTab] = useState<'edit' | 'preview'>('edit');
  const [previewModalOpen, setPreviewModalOpen] = useState(false);
  const [previewModalMode, setPreviewModalMode] = useState<'mockup' | 'flat'>('mockup');
  const [uploadedAssets, setUploadedAssets] = useState<UploadedAssetRecord[]>([]);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [designName, setDesignName] = useState(
    loadedDesign?.name ?? `${product.name} Design`
  );
  const [savedDesignId, setSavedDesignId] = useState<string | undefined>(loadedDesign?.id);
  const [isSaving, setIsSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [mobileTab, setMobileTab] = useState<MobileDrawerTab>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 2800);
  }, []);

  // Load previously uploaded assets from IndexedDB
  useEffect(() => {
    listUploadedAssets()
      .then(setUploadedAssets)
      .catch(() => {});
  }, []);

  // Maintain printable / safe area guide overlay (never exported, never selectable)
  const rebuildGuides = useCallback(
    (canvas: Canvas, w: number, h: number, visible: boolean) => {
      const existing = canvas
        .getObjects()
        .filter((obj) => (obj as unknown as { data?: { isGuide?: boolean } }).data?.isGuide);
      existing.forEach((g) => canvas.remove(g));

      const margin = Math.max(24, Math.min(w, h) * 0.055);
      const outerBorder = new Rect({
        left: 0,
        top: 0,
        width: w,
        height: h,
        originX: 'left',
        originY: 'top',
        fill: 'transparent',
        stroke: '#087BAF',
        strokeWidth: 2,
        selectable: false,
        evented: false,
        excludeFromExport: true,
        visible,
      });
      (outerBorder as unknown as { data: { isGuide: boolean } }).data = { isGuide: true };

      const safeZone = new Rect({
        left: margin,
        top: margin,
        width: w - margin * 2,
        height: h - margin * 2,
        originX: 'left',
        originY: 'top',
        fill: 'transparent',
        stroke: '#38B9E9',
        strokeWidth: 1.5,
        strokeDashArray: [10, 7],
        selectable: false,
        evented: false,
        excludeFromExport: true,
        visible,
      });
      (safeZone as unknown as { data: { isGuide: boolean } }).data = { isGuide: true };

      canvas.add(outerBorder, safeZone);
      canvas.bringObjectToFront(outerBorder);
      canvas.bringObjectToFront(safeZone);
    },
    []
  );

  const schedulePreviewRefresh = useCallback(() => {
    if (previewTimerRef.current) window.clearTimeout(previewTimerRef.current);
    previewTimerRef.current = window.setTimeout(() => {
      const canvas = fabricRef.current;
      if (!canvas) return;
      try {
        const { w, h } = logicalSizeRef.current;
        const thumb = generateArtworkThumbnail(canvas, w, h, 880);
        setPreviewUrl(thumb);
        onArtworkPreviewChange(thumb);
      } catch {
        // Ignore transient render states during unmount
      }
    }, 180);
  }, [onArtworkPreviewChange]);

  const serializeCleanCanvas = useCallback((canvas: Canvas): Record<string, unknown> => {
    // Temporarily detach guides so they never pollute undo history or IndexedDB JSON
    const guides = canvas
      .getObjects()
      .filter((obj) => (obj as unknown as { data?: { isGuide?: boolean } }).data?.isGuide);
    guides.forEach((g) => canvas.remove(g));
    const json = canvas.toJSON() as Record<string, unknown>;
    guides.forEach((g) => canvas.add(g));
    return json;
  }, []);

  const pushHistory = useCallback(() => {
    const canvas = fabricRef.current;
    if (!canvas || restoringRef.current) return;
    const json = JSON.stringify(serializeCleanCanvas(canvas));
    const currIdx = historyIndexRef.current;
    if (currIdx >= 0 && historyRef.current[currIdx] === json) return;

    const sliced = historyRef.current.slice(0, currIdx + 1);
    sliced.push(json);
    if (sliced.length > 35) sliced.shift();
    historyRef.current = sliced;
    historyIndexRef.current = sliced.length - 1;
    setCanUndo(historyIndexRef.current > 0);
    setCanRedo(false);
    schedulePreviewRefresh();
  }, [schedulePreviewRefresh, serializeCleanCanvas]);

  const fitCanvasToContainer = useCallback(
    (zoomMultiplier = userZoomFactor) => {
      const canvas = fabricRef.current;
      const container = stageContainerRef.current;
      if (!canvas || !container) return;

      const { w: artW, h: artH } = logicalSizeRef.current;
      const padX = window.innerWidth < 640 ? 20 : 48;
      const padY = window.innerWidth < 640 ? 20 : 40;
      const availW = Math.max(240, container.clientWidth - padX);
      const maxH = window.innerWidth < 1024 ? 360 : 460;
      const availH = Math.max(200, Math.min(container.clientHeight - padY || maxH, maxH));

      const baseScale = Math.min(availW / artW, availH / artH);
      const effectiveScale = Math.max(0.15, Math.min(2.2, baseScale * zoomMultiplier));

      const displayW = Math.round(artW * effectiveScale);
      const displayH = Math.round(artH * effectiveScale);

      canvas.setDimensions({ width: displayW, height: displayH });
      canvas.setViewportTransform([effectiveScale, 0, 0, effectiveScale, 0, 0]);
      canvas.requestRenderAll();
      setZoomPercent(Math.round(zoomMultiplier * 100));
    },
    [userZoomFactor]
  );

  // Initialize Fabric.js Canvas once
  useEffect(() => {
    const el = canvasElRef.current;
    if (!el || initializedRef.current) return;
    initializedRef.current = true;

    const canvas = new Canvas(el, {
      width: initialSize.w,
      height: initialSize.h,
      backgroundColor: '#FFFFFF',
      preserveObjectStacking: true,
      selectionColor: 'rgba(56, 185, 233, 0.16)',
      selectionBorderColor: '#087BAF',
      selectionLineWidth: 2,
    });

    // Crisp Epic Signs blue control handles
    fabricRef.current = canvas;

    const syncSelection = () => {
      const active = canvas.getActiveObject();
      setSelected(readObjectState(active));
    };

    canvas.on('selection:created', syncSelection);
    canvas.on('selection:updated', syncSelection);
    canvas.on('selection:cleared', () => setSelected(null));
    canvas.on('object:modified', () => {
      syncSelection();
      pushHistory();
    });
    canvas.on('text:changed', () => {
      syncSelection();
      schedulePreviewRefresh();
    });

    const loadInitial = async () => {
      restoringRef.current = true;
      try {
        if (loadedDesign?.canvasJson) {
          await canvas.loadFromJSON(loadedDesign.canvasJson);
          setCanvasBg(
            typeof canvas.backgroundColor === 'string' ? canvas.backgroundColor : '#FFFFFF'
          );
        } else {
          const targetTpl =
            DESIGN_TEMPLATES.find((t) => t.id === initialTemplateId) ?? DESIGN_TEMPLATES[0];
          await targetTpl.build(canvas, initialSize.w, initialSize.h);
          setCanvasBg(
            typeof canvas.backgroundColor === 'string' ? canvas.backgroundColor : '#FFFFFF'
          );
        }

        // Apply crisp control styling to all template objects
        canvas.getObjects().forEach((obj) => {
          obj.set({
            cornerColor: '#FFFFFF',
            cornerStrokeColor: '#087BAF',
            borderColor: '#087BAF',
            cornerSize: 11,
            transparentCorners: false,
            cornerStyle: 'circle',
          });
        });

        rebuildGuides(canvas, initialSize.w, initialSize.h, showGuides);
        canvas.renderAll();
      } finally {
        restoringRef.current = false;
      }

      const initialJson = JSON.stringify(serializeCleanCanvas(canvas));
      historyRef.current = [initialJson];
      historyIndexRef.current = 0;
      setCanUndo(false);
      setCanRedo(false);
      fitCanvasToContainer(1);
      schedulePreviewRefresh();
    };

    void loadInitial();

    // Pinch-to-zoom on touch devices
    const upperEl = canvas.upperCanvasEl;
    let lastPinchDist = 0;
    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 2) {
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        lastPinchDist = Math.hypot(dx, dy);
      }
    };
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches.length === 2 && lastPinchDist > 0) {
        e.preventDefault();
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        const dist = Math.hypot(dx, dy);
        const factor = dist / lastPinchDist;
        lastPinchDist = dist;
        setUserZoomFactor((prev) => {
          const next = Math.max(0.5, Math.min(2.5, prev * factor));
          return next;
        });
      }
    };
    const onTouchEnd = () => {
      lastPinchDist = 0;
    };
    upperEl?.addEventListener('touchstart', onTouchStart, { passive: true });
    upperEl?.addEventListener('touchmove', onTouchMove, { passive: false });
    upperEl?.addEventListener('touchend', onTouchEnd, { passive: true });

    const onResize = () => fitCanvasToContainer();
    window.addEventListener('resize', onResize);

    return () => {
      window.removeEventListener('resize', onResize);
      upperEl?.removeEventListener('touchstart', onTouchStart);
      upperEl?.removeEventListener('touchmove', onTouchMove);
      upperEl?.removeEventListener('touchend', onTouchEnd);
      if (previewTimerRef.current) window.clearTimeout(previewTimerRef.current);
      void canvas.dispose();
      fabricRef.current = null;
      initializedRef.current = false;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Refit when zoom factor changes
  useEffect(() => {
    if (fabricRef.current) {
      fitCanvasToContainer(userZoomFactor);
    }
  }, [userZoomFactor, fitCanvasToContainer]);

  // Update guide visibility when toggled
  useEffect(() => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    const { w, h } = logicalSizeRef.current;
    rebuildGuides(canvas, w, h, showGuides);
    canvas.requestRenderAll();
    savePreferences({ showSafeGuides: showGuides });
  }, [showGuides, rebuildGuides]);

  // Update logical artboard proportions cleanly when product dimensions change
  useEffect(() => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    const nextSize = computeLogicalSize(config.widthInches, config.heightInches);
    const prev = logicalSizeRef.current;
    if (nextSize.w === prev.w && nextSize.h === prev.h) return;

    const scaleX = nextSize.w / prev.w;
    const scaleY = nextSize.h / prev.h;
    const uniformScale = Math.min(scaleX, scaleY);

    // Keep artwork centered and proportional without distorting text or logos
    const prevCx = prev.w / 2;
    const prevCy = prev.h / 2;
    const nextCx = nextSize.w / 2;
    const nextCy = nextSize.h / 2;

    canvas.getObjects().forEach((obj) => {
      if ((obj as unknown as { data?: { isGuide?: boolean } }).data?.isGuide) return;
      const dx = (obj.left ?? 0) - prevCx;
      const dy = (obj.top ?? 0) - prevCy;
      obj.set({
        left: nextCx + dx * uniformScale,
        top: nextCy + dy * uniformScale,
        scaleX: (obj.scaleX ?? 1) * uniformScale,
        scaleY: (obj.scaleY ?? 1) * uniformScale,
      });
      obj.setCoords();
    });

    logicalSizeRef.current = nextSize;
    setLogicalSize(nextSize);
    rebuildGuides(canvas, nextSize.w, nextSize.h, showGuides);
    fitCanvasToContainer(userZoomFactor);
    schedulePreviewRefresh();
  }, [config.widthInches, config.heightInches, fitCanvasToContainer, rebuildGuides, schedulePreviewRefresh, showGuides, userZoomFactor]);

  // Undo / Redo handlers
  const restoreFromJson = useCallback(
    async (jsonString: string) => {
      const canvas = fabricRef.current;
      if (!canvas) return;
      restoringRef.current = true;
      try {
        await canvas.loadFromJSON(JSON.parse(jsonString));
        setCanvasBg(typeof canvas.backgroundColor === 'string' ? canvas.backgroundColor : '#FFFFFF');
        const { w, h } = logicalSizeRef.current;
        rebuildGuides(canvas, w, h, showGuides);
        canvas.discardActiveObject();
        setSelected(null);
        canvas.renderAll();
      } finally {
        restoringRef.current = false;
      }
      schedulePreviewRefresh();
    },
    [rebuildGuides, schedulePreviewRefresh, showGuides]
  );

  const handleUndo = useCallback(async () => {
    if (historyIndexRef.current <= 0) return;
    historyIndexRef.current -= 1;
    await restoreFromJson(historyRef.current[historyIndexRef.current]);
    setCanUndo(historyIndexRef.current > 0);
    setCanRedo(historyIndexRef.current < historyRef.current.length - 1);
  }, [restoreFromJson]);

  const handleRedo = useCallback(async () => {
    if (historyIndexRef.current >= historyRef.current.length - 1) return;
    historyIndexRef.current += 1;
    await restoreFromJson(historyRef.current[historyIndexRef.current]);
    setCanUndo(historyIndexRef.current > 0);
    setCanRedo(historyIndexRef.current < historyRef.current.length - 1);
  }, [restoreFromJson]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT' ||
        target?.isContentEditable;
      if (inInput) return;

      const canvas = fabricRef.current;
      if (!canvas) return;
      const active = canvas.getActiveObject() as (FabricObject & { isEditing?: boolean }) | undefined;
      if (active?.isEditing) return;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) void handleRedo();
        else void handleUndo();
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        void handleRedo();
        return;
      }
      if ((e.key === 'Delete' || e.key === 'Backspace') && active) {
        e.preventDefault();
        canvas.remove(active);
        canvas.discardActiveObject();
        setSelected(null);
        canvas.requestRenderAll();
        pushHistory();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleRedo, handleUndo, pushHistory]);

  // Canvas Object Creation Actions
  const decorateControl = (obj: FabricObject) => {
    obj.set({
      cornerColor: '#FFFFFF',
      cornerStrokeColor: '#087BAF',
      borderColor: '#087BAF',
      cornerSize: 11,
      transparentCorners: false,
      cornerStyle: 'circle',
    });
  };

  const addTextObject = (kind: 'heading' | 'subtitle' | 'body') => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    const { w, h } = logicalSizeRef.current;
    const presets = {
      heading: {
        text: 'YOUR HEADLINE',
        fontSize: Math.round(h * 0.12),
        fontFamily: 'Montserrat',
        fontWeight: '800',
        fill: BRAND_COLORS.navy,
      },
      subtitle: {
        text: 'Add your supporting subtitle',
        fontSize: Math.round(h * 0.068),
        fontFamily: 'Plus Jakarta Sans',
        fontWeight: '700',
        fill: BRAND_COLORS.primary,
      },
      body: {
        text: 'Double-click to edit text details, hours, or phone number.',
        fontSize: Math.round(h * 0.048),
        fontFamily: 'Plus Jakarta Sans',
        fontWeight: '500',
        fill: BRAND_COLORS.text,
      },
    };
    const p = presets[kind];
    const tb = new Textbox(p.text, {
      left: w / 2,
      top: h / 2,
      originX: 'center',
      originY: 'center',
      width: w * 0.62,
      fontSize: p.fontSize,
      fontFamily: p.fontFamily,
      fontWeight: p.fontWeight,
      fill: p.fill,
      textAlign: 'center',
    });
    decorateControl(tb);
    canvas.add(tb);
    canvas.setActiveObject(tb);
    rebuildGuides(canvas, w, h, showGuides);
    canvas.requestRenderAll();
    setSelected(readObjectState(tb));
    pushHistory();
    if (window.innerWidth < 1024) setMobileTab('props');
  };

  const insertImageDataUrl = async (dataUrl: string, label = 'Image') => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    try {
      const img = await FabricImage.fromURL(dataUrl, { crossOrigin: 'anonymous' });
      const { w, h } = logicalSizeRef.current;
      const maxDim = Math.min(w * 0.42, h * 0.6);
      const scale = Math.min(maxDim / (img.width || 300), maxDim / (img.height || 300), 1);
      img.set({
        left: w / 2,
        top: h / 2,
        originX: 'center',
        originY: 'center',
        scaleX: scale,
        scaleY: scale,
        objectCaching: false,
      });
      decorateControl(img);
      canvas.add(img);
      canvas.setActiveObject(img);
      rebuildGuides(canvas, w, h, showGuides);
      canvas.requestRenderAll();
      setSelected(readObjectState(img));
      pushHistory();
      showToast(`Inserted ${label}`);
      if (window.innerWidth < 1024) setMobileTab(null);
    } catch {
      setUploadError('Unable to load that image onto the canvas. Please try another file.');
    }
  };

  const handleUploadImage = (file: File) => {
    setUploadError(null);
    if (!ALLOWED_MIME.has(file.type)) {
      setUploadError('Unsupported format. Please upload PNG, JPG/JPEG, or WebP images.');
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      setUploadError('Image exceeds the 8 MB limit. Please compress or resize before uploading.');
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) {
        setUploadError('Failed to read image file.');
        return;
      }
      const asset: UploadedAssetRecord = {
        id: `asset-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: file.name,
        mimeType: file.type,
        sizeBytes: file.size,
        dataUrl,
        createdAt: new Date().toISOString(),
      };
      try {
        await saveUploadedAsset(asset);
        setUploadedAssets((prev) => [asset, ...prev]);
      } catch {
        // Proceed with inserting even if local IndexedDB quota is tight
      }
      await insertImageDataUrl(dataUrl, file.name);
    };
    reader.onerror = () => setUploadError('Could not read the selected image file.');
    reader.readAsDataURL(file);
  };

  const handleDeleteUploadedAsset = async (id: string) => {
    await deleteUploadedAsset(id);
    setUploadedAssets((prev) => prev.filter((a) => a.id !== id));
  };

  const addShapeObject = (kind: ShapeKind) => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    const { w, h } = logicalSizeRef.current;
    const cx = w / 2;
    const cy = h / 2;
    const sz = Math.round(Math.min(w, h) * 0.28);

    let obj: FabricObject;
    switch (kind) {
      case 'rect':
        obj = new Rect({
          left: cx,
          top: cy,
          originX: 'center',
          originY: 'center',
          width: sz * 1.6,
          height: sz,
          rx: 12,
          ry: 12,
          fill: BRAND_COLORS.primary,
          stroke: BRAND_COLORS.navy,
          strokeWidth: 0,
        });
        break;
      case 'circle':
        obj = new Circle({
          left: cx,
          top: cy,
          originX: 'center',
          originY: 'center',
          radius: sz * 0.55,
          fill: BRAND_COLORS.light,
          stroke: BRAND_COLORS.navy,
          strokeWidth: 0,
        });
        break;
      case 'triangle':
        obj = new Triangle({
          left: cx,
          top: cy,
          originX: 'center',
          originY: 'center',
          width: sz * 1.2,
          height: sz * 1.1,
          fill: BRAND_COLORS.navy,
        });
        break;
      case 'line':
        obj = new Line([cx - sz, cy, cx + sz, cy], {
          stroke: BRAND_COLORS.primary,
          strokeWidth: 10,
          originX: 'center',
          originY: 'center',
        });
        break;
      case 'star':
        obj = new Polygon(createStarPoints(0, 0, 5, sz * 0.6, sz * 0.28), {
          left: cx,
          top: cy,
          originX: 'center',
          originY: 'center',
          fill: BRAND_COLORS.light,
          stroke: BRAND_COLORS.navy,
          strokeWidth: 2,
        });
        break;
      case 'badge':
      default:
        obj = new Polygon(
          [
            { x: -sz * 0.65, y: 0 },
            { x: -sz * 0.32, y: -sz * 0.55 },
            { x: sz * 0.32, y: -sz * 0.55 },
            { x: sz * 0.65, y: 0 },
            { x: sz * 0.32, y: sz * 0.55 },
            { x: -sz * 0.32, y: sz * 0.55 },
          ],
          {
            left: cx,
            top: cy,
            originX: 'center',
            originY: 'center',
            fill: BRAND_COLORS.secondary,
            stroke: BRAND_COLORS.light,
            strokeWidth: 4,
          }
        );
        break;
    }

    decorateControl(obj);
    canvas.add(obj);
    canvas.setActiveObject(obj);
    rebuildGuides(canvas, w, h, showGuides);
    canvas.requestRenderAll();
    setSelected(readObjectState(obj));
    pushHistory();
    if (window.innerWidth < 1024) setMobileTab('props');
  };

  const handleChangeBackground = (color: string) => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    canvas.backgroundColor = color;
    setCanvasBg(color);
    canvas.requestRenderAll();
    pushHistory();
  };

  const handleApplyTemplate = async (template: DesignTemplateMeta) => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    const { w, h } = logicalSizeRef.current;
    restoringRef.current = true;
    try {
      canvas.clear();
      await template.build(canvas, w, h);
      canvas.getObjects().forEach(decorateControl);
      setCanvasBg(typeof canvas.backgroundColor === 'string' ? canvas.backgroundColor : '#FFFFFF');
      rebuildGuides(canvas, w, h, showGuides);
      canvas.discardActiveObject();
      setSelected(null);
      canvas.renderAll();
    } finally {
      restoringRef.current = false;
    }
    pushHistory();
    showToast(`Loaded "${template.name}" template`);
    if (window.innerWidth < 1024) setMobileTab(null);
  };

  // Property Editing Handlers
  const handleUpdateSelected = (patch: Partial<SelectedObjectState>) => {
    const canvas = fabricRef.current;
    const active = canvas?.getActiveObject();
    if (!canvas || !active) return;

    if (active.type === 'image') {
      if (typeof patch.width === 'number' && active.width) {
        active.set('scaleX', patch.width / active.width);
      }
      if (typeof patch.height === 'number' && active.height) {
        active.set('scaleY', patch.height / active.height);
      }
      if (typeof patch.angle === 'number') active.set('angle', patch.angle);
      if (typeof patch.opacity === 'number') active.set('opacity', patch.opacity);
    } else if (active.type === 'textbox' || active.type === 'i-text' || active.type === 'text') {
      const tb = active as Textbox;
      if (typeof patch.text === 'string') tb.set('text', patch.text);
      if (typeof patch.fontFamily === 'string') tb.set('fontFamily', patch.fontFamily);
      if (typeof patch.fontSize === 'number') tb.set('fontSize', patch.fontSize);
      if (typeof patch.fill === 'string') tb.set('fill', patch.fill);
      if (typeof patch.fontWeight === 'string') tb.set('fontWeight', patch.fontWeight);
      if (typeof patch.fontStyle === 'string') tb.set('fontStyle', patch.fontStyle);
      if (typeof patch.underline === 'boolean') tb.set('underline', patch.underline);
      if (patch.textAlign) tb.set('textAlign', patch.textAlign);
      if (typeof patch.charSpacing === 'number') tb.set('charSpacing', patch.charSpacing);
      if (typeof patch.opacity === 'number') tb.set('opacity', patch.opacity);
    } else {
      if (typeof patch.fill === 'string') {
        if (active.type === 'line') active.set('stroke', patch.fill);
        else active.set('fill', patch.fill);
      }
      if (typeof patch.stroke === 'string') active.set('stroke', patch.stroke);
      if (typeof patch.strokeWidth === 'number') active.set('strokeWidth', patch.strokeWidth);
      if (typeof patch.opacity === 'number') active.set('opacity', patch.opacity);
    }

    active.setCoords();
    canvas.requestRenderAll();
    setSelected(readObjectState(active));
    schedulePreviewRefresh();
  };

  const handleDuplicate = async () => {
    const canvas = fabricRef.current;
    const active = canvas?.getActiveObject();
    if (!canvas || !active) return;
    const cloned = await active.clone();
    cloned.set({
      left: (active.left ?? 0) + 28,
      top: (active.top ?? 0) + 28,
    });
    decorateControl(cloned);
    canvas.add(cloned);
    canvas.setActiveObject(cloned);
    const { w, h } = logicalSizeRef.current;
    rebuildGuides(canvas, w, h, showGuides);
    canvas.requestRenderAll();
    setSelected(readObjectState(cloned));
    pushHistory();
  };

  const handleDelete = () => {
    const canvas = fabricRef.current;
    const active = canvas?.getActiveObject();
    if (!canvas || !active) return;
    canvas.remove(active);
    canvas.discardActiveObject();
    setSelected(null);
    canvas.requestRenderAll();
    pushHistory();
  };

  const handleBringForward = () => {
    const canvas = fabricRef.current;
    const active = canvas?.getActiveObject();
    if (!canvas || !active) return;
    canvas.bringObjectForward(active);
    const { w, h } = logicalSizeRef.current;
    rebuildGuides(canvas, w, h, showGuides);
    canvas.requestRenderAll();
    pushHistory();
  };

  const handleSendBackward = () => {
    const canvas = fabricRef.current;
    const active = canvas?.getActiveObject();
    if (!canvas || !active) return;
    canvas.sendObjectBackwards(active);
    canvas.requestRenderAll();
    pushHistory();
  };

  const handleResetDesign = async () => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    const { w, h } = logicalSizeRef.current;
    restoringRef.current = true;
    try {
      canvas.clear();
      await DESIGN_TEMPLATES[0].build(canvas, w, h);
      canvas.getObjects().forEach(decorateControl);
      setCanvasBg('#FFFFFF');
      rebuildGuides(canvas, w, h, showGuides);
      canvas.discardActiveObject();
      setSelected(null);
      canvas.renderAll();
    } finally {
      restoringRef.current = false;
    }
    pushHistory();
    showToast('Design reset to Epic Signs Showcase');
  };

  const handleDownloadArtwork = () => {
    const canvas = fabricRef.current;
    if (!canvas) return;
    const { w, h } = logicalSizeRef.current;
    const result = exportArtworkToDataUrl(canvas, {
      designWidth: w,
      designHeight: h,
      physicalWidthInches: config.widthInches,
      physicalHeightInches: config.heightInches,
      multiplier: 2.5,
      format: 'png',
      fileName: designName,
    });
    triggerDataUrlDownload(result.dataUrl, result.fileName);
    showToast(`Exported proof PNG (${result.pixelWidth}×${result.pixelHeight}px)`);
  };

  const capturePackage = () => {
    const canvas = fabricRef.current;
    if (!canvas) return null;
    const { w, h } = logicalSizeRef.current;
    const canvasJson = serializeCleanCanvas(canvas);
    const thumbnailDataUrl = generateArtworkThumbnail(canvas, w, h, 960);
    return { canvasJson, thumbnailDataUrl };
  };

  const handleSave = async () => {
    const pkg = capturePackage();
    if (!pkg) return;
    setIsSaving(true);
    try {
      const id = savedDesignId ?? `design-${Date.now()}`;
      await onSaveDesign({
        id,
        name: designName.trim() || `${product.name} Design`,
        canvasJson: pkg.canvasJson,
        thumbnailDataUrl: pkg.thumbnailDataUrl,
      });
      setSavedDesignId(id);
      showToast('Design saved locally to IndexedDB');
    } catch {
      showToast('Could not save design locally');
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddToCart = () => {
    const pkg = capturePackage();
    if (!pkg) return;
    onAddToCartWithArtwork({
      canvasJson: pkg.canvasJson,
      thumbnailDataUrl: pkg.thumbnailDataUrl,
      designName: designName.trim() || `${product.name} Design`,
    });
  };

  const handleRequestQuote = () => {
    const pkg = capturePackage();
    if (!pkg) return;
    onRequestQuoteWithArtwork({
      canvasJson: pkg.canvasJson,
      thumbnailDataUrl: pkg.thumbnailDataUrl,
      designName: designName.trim() || `${product.name} Design`,
    });
  };

  return (
    <div className="mx-auto max-w-[1440px] px-2.5 py-3 pb-24 sm:px-5 sm:py-4 lg:pb-10">
      {/* Compact Breadcrumb & 3-Step Bar */}
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white px-3.5 py-2.5 border border-slate-200/80 shadow-xs">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onBackToConfigurator}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#082E49] hover:text-[#087BAF] shrink-0 cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{category?.name ?? 'Configure'}</span>
          </button>
          <span className="text-slate-300 hidden sm:inline">/</span>
          <input
            type="text"
            value={designName}
            onChange={(e) => setDesignName(e.target.value)}
            aria-label="Design name"
            className="w-40 sm:w-64 rounded-md border border-transparent hover:border-slate-300 focus:border-[#087BAF] bg-transparent px-1.5 py-0.5 text-xs sm:text-sm font-bold text-[#082E49] focus:outline-none truncate"
          />
        </div>

        {/* 3-Step Desktop Indicator */}
        <div className="hidden xl:flex items-center gap-4 text-xs">
          <button
            type="button"
            onClick={onBackToConfigurator}
            className="flex items-center gap-1.5 text-slate-500 hover:text-[#087BAF] cursor-pointer"
          >
            <span className="flex h-5 w-5 items-center justify-center rounded-full border border-slate-300 text-[10px]">
              1
            </span>
            <span>Configure Options</span>
          </button>
          <span className="h-px w-5 bg-slate-200" aria-hidden="true" />
          <div className="flex items-center gap-1.5 font-bold text-[#087BAF]">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#087BAF] text-white text-[10px]">
              2
            </span>
            <span>Design Your {product.configMode === 'banner' ? 'Banner' : 'Sign'}</span>
          </div>
          <span className="h-px w-5 bg-slate-200" aria-hidden="true" />
          <button
            type="button"
            onClick={handleAddToCart}
            className="flex items-center gap-1.5 text-slate-500 hover:text-[#087BAF] cursor-pointer"
          >
            <span className="flex h-5 w-5 items-center justify-center rounded-full border border-slate-300 text-[10px]">
              3
            </span>
            <span>Review &amp; Order</span>
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs shrink-0">
          <span className="hidden sm:inline font-mono text-[11px] text-slate-500 tabular-nums">
            {config.widthInches}&quot; × {config.heightInches}&quot;
          </span>
          <span className="font-extrabold text-[#087BAF] tabular-nums">
            {formatCurrency(pricing.estimatedTotal)}
          </span>
        </div>
      </div>

      {/* Main 3-Column Desktop Layout / Stacked Touch-First Mobile Layout */}
      <div className="grid gap-3.5 lg:grid-cols-[260px_minmax(0,1fr)_280px] xl:grid-cols-[272px_minmax(0,1fr)_292px] items-start">
        {/* LEFT PANEL — Desktop Design Tools */}
        <div className="hidden lg:block h-[760px]">
          <DesignTools
            uploadedAssets={uploadedAssets}
            canvasBg={canvasBg}
            onAddText={addTextObject}
            onUploadImage={handleUploadImage}
            onInsertAsset={(url, lbl) => void insertImageDataUrl(url, lbl)}
            onDeleteAsset={(id) => void handleDeleteUploadedAsset(id)}
            onAddShape={addShapeObject}
            onChangeBackground={handleChangeBackground}
            onApplyTemplate={(tpl) => void handleApplyTemplate(tpl)}
            uploadError={uploadError}
          />
        </div>

        {/* CENTER PANEL — Toolbar + Canvas + Live Architectural Mockup */}
        <div className="flex flex-col gap-3 min-w-0">
          <div className="overflow-hidden rounded-xl bg-white border border-slate-200/85 shadow-sm">
            <DesignToolbar
              canUndo={canUndo}
              canRedo={canRedo}
              zoomPercent={zoomPercent}
              showGuides={showGuides}
              isSaving={isSaving}
              onUndo={() => void handleUndo()}
              onRedo={() => void handleRedo()}
              onZoomOut={() => setUserZoomFactor((z) => Math.max(0.5, z - 0.15))}
              onZoomIn={() => setUserZoomFactor((z) => Math.min(2.4, z + 0.15))}
              onFitToScreen={() => {
                setUserZoomFactor(1);
                fitCanvasToContainer(1);
              }}
              onToggleGuides={() => setShowGuides((g) => !g)}
              onPreview={() => {
                const pkg = capturePackage();
                if (pkg) {
                  setPreviewUrl(pkg.thumbnailDataUrl);
                  onArtworkPreviewChange(pkg.thumbnailDataUrl);
                }
                setPreviewModalMode('mockup');
                setPreviewModalOpen(true);
              }}
              onSave={() => void handleSave()}
              onReset={() => void handleResetDesign()}
              onDownload={handleDownloadArtwork}
            />

            {/* Design Canvas Stage */}
            <div
              ref={stageContainerRef}
              className="canvas-checkerboard relative flex min-h-[280px] sm:min-h-[380px] lg:min-h-[420px] w-full items-center justify-center overflow-auto p-3 sm:p-6"
            >
              <div className="relative shadow-[0_8px_28px_rgba(8,46,73,0.18)] ring-1 ring-slate-300/80 bg-white">
                <canvas ref={canvasElRef} />
              </div>
              <div className="pointer-events-none absolute bottom-2 right-3 rounded bg-white/90 px-2 py-0.5 text-[10px] font-medium text-slate-600 shadow-xs tabular-nums">
                {config.widthInches}&quot; W × {config.heightInches}&quot; H · {logicalSize.w}×{logicalSize.h} proof units
              </div>
            </div>

            {/* Edit Design / Product Preview Tab Strip (mirrors reference) */}
            <div className="flex items-center justify-between border-t border-slate-200 bg-white px-3 sm:px-4">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setCenterTab('edit')}
                  className={`inline-flex items-center gap-1.5 border-b-2 px-3 py-2.5 text-xs font-bold transition-colors cursor-pointer ${
                    centerTab === 'edit'
                      ? 'border-[#087BAF] text-[#087BAF]'
                      : 'border-transparent text-slate-500 hover:text-[#082E49]'
                  }`}
                >
                  <PenTool className="h-3.5 w-3.5" />
                  <span>Edit Design</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const pkg = capturePackage();
                    if (pkg) {
                      setPreviewUrl(pkg.thumbnailDataUrl);
                      onArtworkPreviewChange(pkg.thumbnailDataUrl);
                    }
                    setCenterTab('preview');
                  }}
                  className={`inline-flex items-center gap-1.5 border-b-2 px-3 py-2.5 text-xs font-bold transition-colors cursor-pointer ${
                    centerTab === 'preview'
                      ? 'border-[#087BAF] text-[#087BAF]'
                      : 'border-transparent text-slate-500 hover:text-[#082E49]'
                  }`}
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>Product Preview</span>
                </button>
              </div>
              <span className="hidden sm:inline text-[11px] text-slate-500">
                Click any text, logo, or shape to edit independently
              </span>
            </div>
          </div>

          {/* Live Mounted Mockup Always Visible Below Canvas on Desktop (or emphasized on preview tab) */}
          <div className={`${centerTab === 'preview' ? 'block' : 'hidden lg:block'}`}>
            <ProductMockup
              artworkDataUrl={previewUrl}
              config={config}
              productMode={product.configMode}
              productName={product.name}
              compact={centerTab === 'edit'}
            />
          </div>
        </div>

        {/* RIGHT PANEL — Desktop Contextual Properties OR Live Banner Options */}
        <div className="hidden lg:block h-[760px]">
          <DesignProperties
            selected={selected}
            product={product}
            config={config}
            onUpdateSelected={handleUpdateSelected}
            onDuplicate={() => void handleDuplicate()}
            onDelete={handleDelete}
            onBringForward={handleBringForward}
            onSendBackward={handleSendBackward}
            onDeselect={() => {
              fabricRef.current?.discardActiveObject();
              fabricRef.current?.requestRenderAll();
              setSelected(null);
            }}
            onChangeConfig={onChangeConfig}
            onAddToCart={handleAddToCart}
            onRequestQuote={handleRequestQuote}
          />
        </div>
      </div>

      {/* MOBILE BOTTOM TOOL BAR (touch-first design studio ergonomics) */}
      <div className="fixed bottom-0 left-0 right-0 z-40 grid grid-cols-6 items-center border-t border-slate-200 bg-white/95 backdrop-blur-md pb-safe lg:hidden h-16">
        {(
          [
            { id: 'text', label: 'Text', Icon: Type },
            { id: 'images', label: 'Images', Icon: ImageIcon },
            { id: 'shapes', label: 'Shapes', Icon: Square },
            { id: 'templates', label: 'Templates', Icon: LayoutTemplate },
            { id: 'background', label: 'Color', Icon: Palette },
            { id: selected ? 'props' : 'specs', label: selected ? 'Edit' : 'Specs', Icon: SlidersHorizontal },
          ] as const
        ).map(({ id, label, Icon }) => {
          const active = mobileTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setMobileTab(active ? null : id)}
              className={`flex flex-col items-center justify-center min-h-[48px] text-[10px] font-semibold cursor-pointer ${
                active ? 'text-[#087BAF]' : 'text-slate-600'
              }`}
            >
              <Icon className="h-5 w-5" />
              <span className="mt-0.5">{label}</span>
            </button>
          );
        })}
      </div>

      {/* MOBILE SLIDE-UP CONTEXTUAL BOTTOM SHEET */}
      {mobileTab && (
        <div className="fixed inset-x-0 bottom-16 z-40 max-h-[58vh] flex flex-col overflow-hidden rounded-t-2xl border-t border-slate-200 bg-white shadow-2xl lg:hidden">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-2.5 shrink-0">
            <span className="text-xs font-bold uppercase tracking-wide text-[#082E49]">
              {mobileTab === 'specs'
                ? 'Banner Options & Price'
                : mobileTab === 'props'
                ? 'Object Properties'
                : mobileTab}
            </span>
            <button
              type="button"
              onClick={() => setMobileTab(null)}
              aria-label="Close panel"
              className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto">
            {mobileTab === 'specs' || mobileTab === 'props' ? (
              <DesignProperties
                selected={mobileTab === 'specs' ? null : selected}
                product={product}
                config={config}
                onUpdateSelected={handleUpdateSelected}
                onDuplicate={() => void handleDuplicate()}
                onDelete={handleDelete}
                onBringForward={handleBringForward}
                onSendBackward={handleSendBackward}
                onDeselect={() => {
                  fabricRef.current?.discardActiveObject();
                  fabricRef.current?.requestRenderAll();
                  setSelected(null);
                  setMobileTab('specs');
                }}
                onChangeConfig={onChangeConfig}
                onAddToCart={handleAddToCart}
                onRequestQuote={handleRequestQuote}
              />
            ) : (
              <DesignTools
                activeSection={mobileTab}
                uploadedAssets={uploadedAssets}
                canvasBg={canvasBg}
                onAddText={addTextObject}
                onUploadImage={handleUploadImage}
                onInsertAsset={(url, lbl) => void insertImageDataUrl(url, lbl)}
                onDeleteAsset={(id) => void handleDeleteUploadedAsset(id)}
                onAddShape={addShapeObject}
                onChangeBackground={handleChangeBackground}
                onApplyTemplate={(tpl) => void handleApplyTemplate(tpl)}
                uploadError={uploadError}
              />
            )}
          </div>
        </div>
      )}

      {/* FULL-SCREEN PREVIEW MODAL (Flat Artwork Proof + Product Mockup) */}
      {previewModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#082E49]/75 p-3 sm:p-6 backdrop-blur-xs">
          <div className="flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 sm:px-6">
              <div>
                <h3 className="text-base font-bold text-[#082E49]">{designName}</h3>
                <p className="text-xs text-slate-500 tabular-nums">
                  {product.name} · {config.widthInches}&quot; W × {config.heightInches}&quot; H
                </p>
              </div>

              <div className="flex items-center gap-2">
                <div className="flex rounded-lg bg-[#F3F6F8] p-1">
                  <button
                    type="button"
                    onClick={() => setPreviewModalMode('mockup')}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                      previewModalMode === 'mockup'
                        ? 'bg-white text-[#082E49] shadow-xs'
                        : 'text-slate-600'
                    }`}
                  >
                    Product Mockup
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewModalMode('flat')}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold cursor-pointer ${
                      previewModalMode === 'flat'
                        ? 'bg-white text-[#082E49] shadow-xs'
                        : 'text-slate-600'
                    }`}
                  >
                    Flat Artwork
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setPreviewModalOpen(false)}
                  aria-label="Close preview"
                  className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto bg-[#F3F6F8] p-4 sm:p-6">
              {previewModalMode === 'mockup' ? (
                <ProductMockup
                  artworkDataUrl={previewUrl}
                  config={config}
                  productMode={product.configMode}
                  productName={product.name}
                />
              ) : (
                <div className="flex items-center justify-center rounded-xl border border-slate-200 bg-white p-4 sm:p-8 shadow-xs">
                  {previewUrl ? (
                    <img
                      src={previewUrl}
                      alt="Flat artwork export proof"
                      className="max-h-[60vh] w-auto object-contain shadow-md ring-1 ring-slate-200"
                    />
                  ) : (
                    <div className="py-12 text-sm text-slate-500">Generating artwork proof...</div>
                  )}
                </div>
              )}
              <p className="mt-3 text-center text-[11px] text-slate-500">
                Proof PNG preview excludes editor guides and handles. Production print PDFs and bleed specs are confirmed during order review.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-white px-4 py-3 sm:px-6">
              <button
                type="button"
                onClick={() => setPreviewModalOpen(false)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-[#102B43] hover:bg-slate-50 cursor-pointer"
              >
                Return to Editor
              </button>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => void handleSave()}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#087BAF]/40 bg-[#EAF6FC] px-4 py-2 text-xs font-semibold text-[#082E49] hover:bg-[#087BAF] hover:text-white cursor-pointer"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>Save Design</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadArtwork}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#087BAF] px-4 py-2 text-xs font-semibold text-white hover:bg-[#06496D] cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download Proof PNG</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Subtle Feedback Toast */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-20 lg:bottom-6 right-4 z-50 rounded-lg bg-[#082E49] px-4 py-2.5 text-xs font-semibold text-white shadow-xl border border-[#38B9E9]/40"
        >
          {toast}
        </div>
      )}
    </div>
  );
};
