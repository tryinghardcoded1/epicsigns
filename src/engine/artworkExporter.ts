import type { Canvas } from 'fabric';

export interface ArtworkExportOptions {
  /** Logical artwork width in canvas design coordinates */
  designWidth: number;
  /** Logical artwork height in canvas design coordinates */
  designHeight: number;
  /** Physical width in inches (for filename metadata & future PDF export specs) */
  physicalWidthInches: number;
  /** Physical height in inches */
  physicalHeightInches: number;
  /** Resolution multiplier for proof export (default 3x logical artboard) */
  multiplier?: number;
  /** Format placeholder ready for future PDF/SVG production pipeline */
  format?: 'png' | 'jpeg';
  /** Optional custom filename stem */
  fileName?: string;
}

export interface ArtworkExportResult {
  dataUrl: string;
  pixelWidth: number;
  pixelHeight: number;
  fileName: string;
  aspectRatio: number;
}

/**
 * Exports ONLY the artwork inside the logical artboard from Fabric.js.
 * Excludes selection boxes, resize handles, zoom/pan transforms, guides,
 * safe-area boundaries, and editor chrome.
 */
export function exportArtworkToDataUrl(
  canvas: Canvas,
  options: ArtworkExportOptions
): ArtworkExportResult {
  const multiplier = options.multiplier ?? 3;
  const format = options.format ?? 'png';

  const prevVpt = canvas.viewportTransform ? [...canvas.viewportTransform] : [1, 0, 0, 1, 0, 0];
  const prevActive = canvas.getActiveObject();
  const guideObjects = canvas
    .getObjects()
    .filter((obj) => (obj as unknown as { data?: { isGuide?: boolean } }).data?.isGuide);
  const prevGuideVisibility = guideObjects.map((g) => g.visible);

  try {
    // Deselect active objects & hide guides/safe area
    canvas.discardActiveObject();
    guideObjects.forEach((g) => {
      g.visible = false;
    });

    // Reset viewport transform momentarily so export strictly captures [0, 0, designWidth, designHeight]
    canvas.setViewportTransform([1, 0, 0, 1, 0, 0]);
    canvas.renderAll();

    const dataUrl = canvas.toDataURL({
      format,
      quality: 0.96,
      multiplier,
      left: 0,
      top: 0,
      width: options.designWidth,
      height: options.designHeight,
    });

    const cleanName = (options.fileName ?? 'epic-signs-artwork')
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, '-')
      .replace(/^-+|-+$/g, '');

    const fileName = `${cleanName || 'epic-signs-artwork'}-${options.physicalWidthInches}x${options.physicalHeightInches}in.${format}`;

    return {
      dataUrl,
      pixelWidth: Math.round(options.designWidth * multiplier),
      pixelHeight: Math.round(options.designHeight * multiplier),
      fileName,
      aspectRatio: options.designWidth / options.designHeight,
    };
  } finally {
    // Always restore editor viewport, guides, and active selection
    guideObjects.forEach((g, idx) => {
      g.visible = prevGuideVisibility[idx];
    });
    canvas.setViewportTransform(prevVpt as [number, number, number, number, number, number]);
    if (prevActive) {
      canvas.setActiveObject(prevActive);
    }
    canvas.requestRenderAll();
  }
}

export function triggerDataUrlDownload(dataUrl: string, fileName: string): void {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Generates a lightweight thumbnail directly from the artwork artboard for
 * cart items, live preview updates, and IndexedDB saved drafts.
 */
export function generateArtworkThumbnail(
  canvas: Canvas,
  designWidth: number,
  designHeight: number,
  maxWidth = 960
): string {
  const multiplier = Math.min(2, Math.max(0.6, maxWidth / Math.max(designWidth, 1)));
  return exportArtworkToDataUrl(canvas, {
    designWidth,
    designHeight,
    physicalWidthInches: 1,
    physicalHeightInches: 1,
    multiplier,
    format: 'png',
  }).dataUrl;
}
