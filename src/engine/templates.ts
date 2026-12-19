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
import { BRAND_ASSETS, BRAND_COLORS } from '../data/assets';

export interface DesignTemplateMeta {
  id: string;
  name: string;
  subtitle: string;
  category: string;
  previewBg: string;
  previewAccent: string;
  previewTitle: string;
  previewTextColor: string;
  build: (canvas: Canvas, width: number, height: number) => Promise<void>;
}

/**
 * Helper to load the authoritative Epic Signs logo as an independent editable FabricImage object.
 * Never alters, distorts, or recolors the supplied image.
 */
export async function loadOfficialLogoForCanvas(
  targetWidth: number,
  options: { left: number; top: number; originX?: 'left' | 'center'; originY?: 'top' | 'center' }
): Promise<FabricImage | null> {
  try {
    const img = await FabricImage.fromURL(BRAND_ASSETS.logo, { crossOrigin: 'anonymous' });
    const natW = img.width || 300;
    const scale = targetWidth / natW;
    img.set({
      left: options.left,
      top: options.top,
      originX: options.originX ?? 'center',
      originY: options.originY ?? 'center',
      scaleX: scale,
      scaleY: scale,
      objectCaching: false,
    });
    return img;
  } catch {
    return null;
  }
}

function addAll(canvas: Canvas, objects: FabricObject[]): void {
  objects.forEach((obj) => canvas.add(obj));
}

/**
 * 1. EPIC SIGNS DEMONSTRATION BANNER
 * Recreated strictly from individual editable shapes, typography, and the official logo image
 * based on the supplied reference artwork (03-editable-banner-artwork-reference.png).
 */
async function buildEpicSignsShowcaseTemplate(
  canvas: Canvas,
  w: number,
  h: number
): Promise<void> {
  canvas.backgroundColor = '#FFFFFF';
  const objects: FabricObject[] = [];

  // Diagonal left ribbons (Navy, Primary Blue, Light Blue, Pale Blue)
  objects.push(
    new Polygon(
      [
        { x: 0, y: 0 },
        { x: w * 0.145, y: 0 },
        { x: 0, y: h * 0.45 },
      ],
      { fill: BRAND_COLORS.navy, originX: 'left', originY: 'top', selectable: true }
    ),
    new Polygon(
      [
        { x: w * 0.145, y: 0 },
        { x: w * 0.175, y: 0 },
        { x: 0, y: h * 0.56 },
        { x: 0, y: h * 0.45 },
      ],
      { fill: BRAND_COLORS.light, originX: 'left', originY: 'top', selectable: true }
    ),
    new Polygon(
      [
        { x: w * 0.175, y: 0 },
        { x: w * 0.22, y: 0 },
        { x: 0, y: h * 0.7 },
        { x: 0, y: h * 0.56 },
      ],
      { fill: BRAND_COLORS.primary, originX: 'left', originY: 'top', selectable: true }
    ),
    new Polygon(
      [
        { x: w * 0.22, y: 0 },
        { x: w * 0.285, y: 0 },
        { x: w * 0.03, y: h },
        { x: 0, y: h },
        { x: 0, y: h * 0.7 },
      ],
      { fill: '#D7F0FA', originX: 'left', originY: 'top', selectable: true }
    ),
    // Bottom-left deep navy corner accent
    new Polygon(
      [
        { x: 0, y: h * 0.78 },
        { x: w * 0.25, y: h },
        { x: 0, y: h },
      ],
      { fill: BRAND_COLORS.primary, originX: 'left', originY: 'top', selectable: true }
    ),
    new Polygon(
      [
        { x: 0, y: h * 0.87 },
        { x: w * 0.16, y: h },
        { x: 0, y: h },
      ],
      { fill: BRAND_COLORS.navy, originX: 'left', originY: 'top', selectable: true }
    )
  );

  // Diagonal right ribbons (mirroring reference)
  objects.push(
    new Polygon(
      [
        { x: w, y: 0 },
        { x: w * 0.82, y: 0 },
        { x: w, y: h * 0.55 },
      ],
      { fill: BRAND_COLORS.light, originX: 'left', originY: 'top', selectable: true, opacity: 0.45 }
    ),
    new Polygon(
      [
        { x: w * 0.72, y: h },
        { x: w * 0.8, y: h },
        { x: w, y: h * 0.28 },
        { x: w, y: h * 0.08 },
      ],
      { fill: '#D7F0FA', originX: 'left', originY: 'top', selectable: true }
    ),
    new Polygon(
      [
        { x: w * 0.785, y: h },
        { x: w * 0.84, y: h },
        { x: w, y: h * 0.36 },
        { x: w, y: h * 0.18 },
      ],
      { fill: BRAND_COLORS.light, originX: 'left', originY: 'top', selectable: true }
    ),
    new Polygon(
      [
        { x: w * 0.84, y: h },
        { x: w * 0.9, y: h },
        { x: w, y: h * 0.52 },
        { x: w, y: h * 0.36 },
      ],
      { fill: BRAND_COLORS.primary, originX: 'left', originY: 'top', selectable: true }
    ),
    new Polygon(
      [
        { x: w * 0.9, y: h },
        { x: w, y: h },
        { x: w, y: h * 0.52 },
      ],
      { fill: BRAND_COLORS.navy, originX: 'left', originY: 'top', selectable: true }
    )
  );

  // Official Logo (separate editable FabricImage object)
  const logo = await loadOfficialLogoForCanvas(w * 0.21, {
    left: w * 0.5,
    top: h * 0.2,
    originX: 'center',
    originY: 'center',
  });
  if (logo) {
    objects.push(logo);
  } else {
    objects.push(
      new Textbox('EPIC SIGNS & GRAPHICS', {
        left: w * 0.5,
        top: h * 0.18,
        originX: 'center',
        originY: 'center',
        width: w * 0.5,
        fontSize: Math.round(h * 0.08),
        fontFamily: 'Montserrat',
        fontWeight: '800',
        fill: BRAND_COLORS.navy,
        textAlign: 'center',
      })
    );
  }

  // "MAKE YOUR BRAND" (separate editable italic navy headline)
  objects.push(
    new Textbox('MAKE YOUR BRAND', {
      left: w * 0.5,
      top: h * 0.445,
      originX: 'center',
      originY: 'center',
      width: w * 0.72,
      fontSize: Math.round(h * 0.12),
      fontFamily: 'Montserrat',
      fontWeight: '900',
      fontStyle: 'italic',
      fill: BRAND_COLORS.navy,
      textAlign: 'center',
      charSpacing: 15,
    })
  );

  // Slanted navy ribbon bar behind "IMPOSSIBLE TO MISS"
  const barTop = h * 0.505;
  const barBottom = h * 0.695;
  const skew = w * 0.022;
  objects.push(
    new Polygon(
      [
        { x: w * 0.085 + skew, y: barTop },
        { x: w * 0.915 + skew, y: barTop },
        { x: w * 0.915, y: barBottom },
        { x: w * 0.085, y: barBottom },
      ],
      { fill: BRAND_COLORS.navy, originX: 'left', originY: 'top' }
    ),
    // Left decorative blue slashes flanking the navy ribbon
    new Polygon(
      [
        { x: w * 0.056 + skew, y: barTop },
        { x: w * 0.072 + skew, y: barTop },
        { x: w * 0.072, y: barBottom },
        { x: w * 0.056, y: barBottom },
      ],
      { fill: BRAND_COLORS.primary, originX: 'left', originY: 'top' }
    ),
    new Polygon(
      [
        { x: w * 0.04 + skew, y: barTop },
        { x: w * 0.05 + skew, y: barTop },
        { x: w * 0.05, y: barBottom },
        { x: w * 0.04, y: barBottom },
      ],
      { fill: BRAND_COLORS.light, originX: 'left', originY: 'top' }
    ),
    // Right decorative blue slashes flanking the navy ribbon
    new Polygon(
      [
        { x: w * 0.928 + skew, y: barTop },
        { x: w * 0.944 + skew, y: barTop },
        { x: w * 0.944, y: barBottom },
        { x: w * 0.928, y: barBottom },
      ],
      { fill: BRAND_COLORS.primary, originX: 'left', originY: 'top' }
    ),
    new Polygon(
      [
        { x: w * 0.95 + skew, y: barTop },
        { x: w * 0.96 + skew, y: barTop },
        { x: w * 0.96, y: barBottom },
        { x: w * 0.95, y: barBottom },
      ],
      { fill: BRAND_COLORS.light, originX: 'left', originY: 'top' }
    )
  );

  // "IMPOSSIBLE TO MISS" headline
  objects.push(
    new Textbox('IMPOSSIBLE TO MISS', {
      left: w * 0.51,
      top: h * 0.602,
      originX: 'center',
      originY: 'center',
      width: w * 0.82,
      fontSize: Math.round(h * 0.142),
      fontFamily: 'Montserrat',
      fontWeight: '900',
      fontStyle: 'italic',
      fill: '#FFFFFF',
      textAlign: 'center',
      charSpacing: 10,
    })
  );

  // Subline services text
  objects.push(
    new Textbox('CUSTOM SIGNS  •  BANNERS  •  VEHICLE GRAPHICS', {
      left: w * 0.5,
      top: h * 0.758,
      originX: 'center',
      originY: 'center',
      width: w * 0.84,
      fontSize: Math.round(h * 0.068),
      fontFamily: 'Montserrat',
      fontWeight: '800',
      fill: BRAND_COLORS.navy,
      textAlign: 'center',
      charSpacing: 18,
    })
  );

  // Flanking blue horizontal accent lines
  objects.push(
    new Line([w * 0.16, h * 0.875, w * 0.315, h * 0.875], {
      stroke: BRAND_COLORS.primary,
      strokeWidth: Math.max(2, Math.round(h * 0.008)),
      originX: 'left',
      originY: 'top',
    }),
    new Line([w * 0.685, h * 0.875, w * 0.84, h * 0.875], {
      stroke: BRAND_COLORS.primary,
      strokeWidth: Math.max(2, Math.round(h * 0.008)),
      originX: 'left',
      originY: 'top',
    })
  );

  // Rounded blue CTA button rectangle + editable button label
  const btnW = w * 0.34;
  const btnH = h * 0.125;
  objects.push(
    new Rect({
      left: w * 0.5,
      top: h * 0.875,
      originX: 'center',
      originY: 'center',
      width: btnW,
      height: btnH,
      rx: btnH * 0.3,
      ry: btnH * 0.3,
      fill: BRAND_COLORS.primary,
    }),
    new Textbox('GET A FREE QUOTE  ›', {
      left: w * 0.5,
      top: h * 0.875,
      originX: 'center',
      originY: 'center',
      width: btnW * 0.94,
      fontSize: Math.round(h * 0.062),
      fontFamily: 'Montserrat',
      fontWeight: '800',
      fill: '#FFFFFF',
      textAlign: 'center',
      charSpacing: 12,
    })
  );

  addAll(canvas, objects);
  canvas.renderAll();
}

/**
 * 2. GRAND OPENING
 */
async function buildGrandOpeningTemplate(canvas: Canvas, w: number, h: number): Promise<void> {
  canvas.backgroundColor = BRAND_COLORS.navy;
  const objects: FabricObject[] = [
    new Polygon(
      [
        { x: 0, y: 0 },
        { x: w * 0.38, y: 0 },
        { x: w * 0.22, y: h },
        { x: 0, y: h },
      ],
      { fill: BRAND_COLORS.primary, originX: 'left', originY: 'top' }
    ),
    new Polygon(
      [
        { x: w * 0.22, y: h },
        { x: w * 0.26, y: h },
        { x: w * 0.42, y: 0 },
        { x: w * 0.38, y: 0 },
      ],
      { fill: BRAND_COLORS.light, originX: 'left', originY: 'top' }
    ),
    new Polygon(
      [
        { x: w * 0.86, y: 0 },
        { x: w, y: 0 },
        { x: w, y: h * 0.5 },
      ],
      { fill: BRAND_COLORS.secondary, originX: 'left', originY: 'top' }
    ),
    new Rect({
      left: w * 0.5,
      top: h * 0.19,
      originX: 'center',
      originY: 'center',
      width: w * 0.28,
      height: h * 0.11,
      rx: h * 0.02,
      ry: h * 0.02,
      fill: BRAND_COLORS.light,
    }),
    new Textbox('NOW OPEN TO SERVE YOU', {
      left: w * 0.5,
      top: h * 0.19,
      originX: 'center',
      originY: 'center',
      width: w * 0.26,
      fontSize: Math.round(h * 0.045),
      fontFamily: 'Montserrat',
      fontWeight: '800',
      fill: BRAND_COLORS.navy,
      textAlign: 'center',
    }),
    new Textbox('GRAND OPENING', {
      left: w * 0.5,
      top: h * 0.44,
      originX: 'center',
      originY: 'center',
      width: w * 0.86,
      fontSize: Math.round(h * 0.19),
      fontFamily: 'Barlow Condensed',
      fontWeight: '800',
      fill: '#FFFFFF',
      textAlign: 'center',
      charSpacing: 30,
    }),
    new Line([w * 0.25, h * 0.61, w * 0.75, h * 0.61], {
      stroke: BRAND_COLORS.light,
      strokeWidth: Math.max(2, Math.round(h * 0.01)),
      originX: 'left',
      originY: 'top',
    }),
    new Textbox('JOIN US FOR EXCLUSIVE LAUNCH OFFERS & REFRESHMENTS', {
      left: w * 0.5,
      top: h * 0.71,
      originX: 'center',
      originY: 'center',
      width: w * 0.76,
      fontSize: Math.round(h * 0.062),
      fontFamily: 'Plus Jakarta Sans',
      fontWeight: '700',
      fill: '#EAF6FC',
      textAlign: 'center',
    }),
    new Textbox('123 MAIN STREET  ·  MON–SAT 9AM–6PM  ·  YOURWEBSITE.COM', {
      left: w * 0.5,
      top: h * 0.86,
      originX: 'center',
      originY: 'center',
      width: w * 0.8,
      fontSize: Math.round(h * 0.045),
      fontFamily: 'Plus Jakarta Sans',
      fontWeight: '600',
      fill: BRAND_COLORS.light,
      textAlign: 'center',
    }),
  ];
  addAll(canvas, objects);
  canvas.renderAll();
}

/**
 * 3. BUSINESS PROMOTION
 */
async function buildBusinessPromotionTemplate(canvas: Canvas, w: number, h: number): Promise<void> {
  canvas.backgroundColor = '#FFFFFF';
  const objects: FabricObject[] = [
    new Rect({
      left: 0,
      top: 0,
      originX: 'left',
      originY: 'top',
      width: w * 0.03,
      height: h,
      fill: BRAND_COLORS.primary,
    }),
    new Polygon(
      [
        { x: w * 0.62, y: 0 },
        { x: w, y: 0 },
        { x: w, y: h },
        { x: w * 0.48, y: h },
      ],
      { fill: BRAND_COLORS.navy, originX: 'left', originY: 'top' }
    ),
    new Polygon(
      [
        { x: w * 0.59, y: 0 },
        { x: w * 0.62, y: 0 },
        { x: w * 0.48, y: h },
        { x: w * 0.45, y: h },
      ],
      { fill: BRAND_COLORS.light, originX: 'left', originY: 'top' }
    ),
    new Textbox('PROFESSIONAL SERVICES', {
      left: w * 0.08,
      top: h * 0.21,
      originX: 'left',
      originY: 'center',
      width: w * 0.48,
      fontSize: Math.round(h * 0.048),
      fontFamily: 'Plus Jakarta Sans',
      fontWeight: '800',
      fill: BRAND_COLORS.primary,
      charSpacing: 30,
    }),
    new Textbox('Grow Your\nBusiness Today', {
      left: w * 0.08,
      top: h * 0.48,
      originX: 'left',
      originY: 'center',
      width: w * 0.46,
      fontSize: Math.round(h * 0.145),
      fontFamily: 'Montserrat',
      fontWeight: '800',
      fill: BRAND_COLORS.navy,
      lineHeight: 1.05,
    }),
    new Textbox('Fast turnaround, trusted local expertise, and custom solutions tailored to your goals.', {
      left: w * 0.08,
      top: h * 0.78,
      originX: 'left',
      originY: 'center',
      width: w * 0.42,
      fontSize: Math.round(h * 0.052),
      fontFamily: 'Plus Jakarta Sans',
      fontWeight: '500',
      fill: '#334E68',
      lineHeight: 1.35,
    }),
    new Textbox('BOOK A FREE\nCONSULTATION', {
      left: w * 0.77,
      top: h * 0.4,
      originX: 'center',
      originY: 'center',
      width: w * 0.36,
      fontSize: Math.round(h * 0.095),
      fontFamily: 'Barlow Condensed',
      fontWeight: '800',
      fill: '#FFFFFF',
      textAlign: 'center',
      lineHeight: 1.08,
    }),
    new Rect({
      left: w * 0.77,
      top: h * 0.67,
      originX: 'center',
      originY: 'center',
      width: w * 0.3,
      height: h * 0.13,
      rx: h * 0.065,
      ry: h * 0.065,
      fill: BRAND_COLORS.light,
    }),
    new Textbox('(555) 123-4567', {
      left: w * 0.77,
      top: h * 0.67,
      originX: 'center',
      originY: 'center',
      width: w * 0.28,
      fontSize: Math.round(h * 0.066),
      fontFamily: 'Montserrat',
      fontWeight: '800',
      fill: BRAND_COLORS.navy,
      textAlign: 'center',
    }),
    new Textbox('WWW.YOURCOMPANY.COM', {
      left: w * 0.77,
      top: h * 0.84,
      originX: 'center',
      originY: 'center',
      width: w * 0.36,
      fontSize: Math.round(h * 0.044),
      fontFamily: 'Plus Jakarta Sans',
      fontWeight: '600',
      fill: '#EAF6FC',
      textAlign: 'center',
    }),
  ];
  addAll(canvas, objects);
  canvas.renderAll();
}

/**
 * 4. SPECIAL SALE
 */
async function buildSpecialSaleTemplate(canvas: Canvas, w: number, h: number): Promise<void> {
  canvas.backgroundColor = BRAND_COLORS.primary;
  const objects: FabricObject[] = [
    new Circle({
      left: w * 0.5,
      top: h * 0.5,
      originX: 'center',
      originY: 'center',
      radius: h * 0.78,
      fill: BRAND_COLORS.secondary,
    }),
    new Circle({
      left: w * 0.5,
      top: h * 0.5,
      originX: 'center',
      originY: 'center',
      radius: h * 0.62,
      fill: BRAND_COLORS.navy,
    }),
    new Triangle({
      left: w * 0.11,
      top: h * 0.2,
      originX: 'center',
      originY: 'center',
      width: h * 0.18,
      height: h * 0.16,
      fill: BRAND_COLORS.light,
      angle: 18,
    }),
    new Triangle({
      left: w * 0.89,
      top: h * 0.8,
      originX: 'center',
      originY: 'center',
      width: h * 0.2,
      height: h * 0.18,
      fill: BRAND_COLORS.light,
      angle: -20,
    }),
    new Textbox('LIMITED TIME OFFER', {
      left: w * 0.5,
      top: h * 0.18,
      originX: 'center',
      originY: 'center',
      width: w * 0.56,
      fontSize: Math.round(h * 0.056),
      fontFamily: 'Montserrat',
      fontWeight: '800',
      fill: BRAND_COLORS.light,
      textAlign: 'center',
      charSpacing: 45,
    }),
    new Textbox('SPECIAL SALE', {
      left: w * 0.5,
      top: h * 0.42,
      originX: 'center',
      originY: 'center',
      width: w * 0.82,
      fontSize: Math.round(h * 0.21),
      fontFamily: 'Barlow Condensed',
      fontWeight: '800',
      fill: '#FFFFFF',
      textAlign: 'center',
      charSpacing: 20,
    }),
    new Rect({
      left: w * 0.5,
      top: h * 0.66,
      originX: 'center',
      originY: 'center',
      width: w * 0.46,
      height: h * 0.18,
      rx: h * 0.025,
      ry: h * 0.025,
      fill: BRAND_COLORS.light,
    }),
    new Textbox('UP TO 50% OFF', {
      left: w * 0.5,
      top: h * 0.66,
      originX: 'center',
      originY: 'center',
      width: w * 0.44,
      fontSize: Math.round(h * 0.095),
      fontFamily: 'Montserrat',
      fontWeight: '900',
      fill: BRAND_COLORS.navy,
      textAlign: 'center',
    }),
    new Textbox('SHOP IN-STORE & ONLINE WHILE SUPPLIES LAST', {
      left: w * 0.5,
      top: h * 0.85,
      originX: 'center',
      originY: 'center',
      width: w * 0.78,
      fontSize: Math.round(h * 0.048),
      fontFamily: 'Plus Jakarta Sans',
      fontWeight: '700',
      fill: '#EAF6FC',
      textAlign: 'center',
    }),
  ];
  addAll(canvas, objects);
  canvas.renderAll();
}

/**
 * 5. RESTAURANT PROMOTION
 */
async function buildRestaurantTemplate(canvas: Canvas, w: number, h: number): Promise<void> {
  canvas.backgroundColor = '#F3F6F8';
  const objects: FabricObject[] = [
    new Rect({
      left: 0,
      top: 0,
      originX: 'left',
      originY: 'top',
      width: w,
      height: h,
      fill: '#FFFFFF',
    }),
    new Rect({
      left: w * 0.03,
      top: h * 0.055,
      originX: 'left',
      originY: 'top',
      width: w * 0.94,
      height: h * 0.89,
      fill: 'transparent',
      stroke: BRAND_COLORS.navy,
      strokeWidth: Math.max(2, Math.round(h * 0.012)),
    }),
    new Rect({
      left: w * 0.042,
      top: h * 0.078,
      originX: 'left',
      originY: 'top',
      width: w * 0.916,
      height: h * 0.844,
      fill: 'transparent',
      stroke: BRAND_COLORS.primary,
      strokeWidth: Math.max(1, Math.round(h * 0.004)),
    }),
    new Textbox('FRESH · LOCAL · MADE TO ORDER', {
      left: w * 0.5,
      top: h * 0.22,
      originX: 'center',
      originY: 'center',
      width: w * 0.65,
      fontSize: Math.round(h * 0.048),
      fontFamily: 'Montserrat',
      fontWeight: '700',
      fill: BRAND_COLORS.primary,
      textAlign: 'center',
      charSpacing: 45,
    }),
    new Textbox('Harbor Bistro & Kitchen', {
      left: w * 0.5,
      top: h * 0.45,
      originX: 'center',
      originY: 'center',
      width: w * 0.82,
      fontSize: Math.round(h * 0.145),
      fontFamily: 'Playfair Display',
      fontWeight: '700',
      fontStyle: 'italic',
      fill: BRAND_COLORS.navy,
      textAlign: 'center',
    }),
    new Line([w * 0.35, h * 0.6, w * 0.65, h * 0.6], {
      stroke: BRAND_COLORS.light,
      strokeWidth: Math.max(2, Math.round(h * 0.009)),
      originX: 'left',
      originY: 'top',
    }),
    new Textbox('Daily Chef Specials  ·  Lunch & Dinner  ·  Takeout Available', {
      left: w * 0.5,
      top: h * 0.71,
      originX: 'center',
      originY: 'center',
      width: w * 0.76,
      fontSize: Math.round(h * 0.056),
      fontFamily: 'Plus Jakarta Sans',
      fontWeight: '600',
      fill: '#102B43',
      textAlign: 'center',
    }),
    new Textbox('ORDER ONLINE: HARBORBISTRO.COM  ·  OPEN DAILY 11AM – 10PM', {
      left: w * 0.5,
      top: h * 0.83,
      originX: 'center',
      originY: 'center',
      width: w * 0.78,
      fontSize: Math.round(h * 0.042),
      fontFamily: 'Montserrat',
      fontWeight: '700',
      fill: BRAND_COLORS.primary,
      textAlign: 'center',
    }),
  ];
  addAll(canvas, objects);
  canvas.renderAll();
}

/**
 * 6. CONSTRUCTION COMPANY PROMOTION
 */
async function buildConstructionTemplate(canvas: Canvas, w: number, h: number): Promise<void> {
  canvas.backgroundColor = '#082E49';
  const objects: FabricObject[] = [
    new Polygon(
      [
        { x: 0, y: 0 },
        { x: w * 0.68, y: 0 },
        { x: w * 0.56, y: h },
        { x: 0, y: h },
      ],
      { fill: '#06496D', originX: 'left', originY: 'top' }
    ),
    // Bold industrial diagonal caution/brand stripes on right edge
    new Polygon(
      [
        { x: w * 0.72, y: 0 },
        { x: w * 0.78, y: 0 },
        { x: w * 0.66, y: h },
        { x: w * 0.6, y: h },
      ],
      { fill: BRAND_COLORS.light, originX: 'left', originY: 'top' }
    ),
    new Polygon(
      [
        { x: w * 0.82, y: 0 },
        { x: w * 0.88, y: 0 },
        { x: w * 0.76, y: h },
        { x: w * 0.7, y: h },
      ],
      { fill: BRAND_COLORS.primary, originX: 'left', originY: 'top' }
    ),
    new Polygon(
      [
        { x: w * 0.92, y: 0 },
        { x: w * 0.98, y: 0 },
        { x: w * 0.86, y: h },
        { x: w * 0.8, y: h },
      ],
      { fill: BRAND_COLORS.light, originX: 'left', originY: 'top', opacity: 0.4 }
    ),
    new Textbox('LICENSED · BONDED · INSURED', {
      left: w * 0.06,
      top: h * 0.2,
      originX: 'left',
      originY: 'center',
      width: w * 0.55,
      fontSize: Math.round(h * 0.048),
      fontFamily: 'Montserrat',
      fontWeight: '800',
      fill: BRAND_COLORS.light,
      charSpacing: 35,
    }),
    new Textbox('NORTHSTAR\nBUILDERS', {
      left: w * 0.06,
      top: h * 0.48,
      originX: 'left',
      originY: 'center',
      width: w * 0.56,
      fontSize: Math.round(h * 0.165),
      fontFamily: 'Oswald',
      fontWeight: '700',
      fill: '#FFFFFF',
      lineHeight: 0.96,
    }),
    new Textbox('Commercial Renovations · Custom Builds · Site Signage', {
      left: w * 0.06,
      top: h * 0.75,
      originX: 'left',
      originY: 'center',
      width: w * 0.54,
      fontSize: Math.round(h * 0.052),
      fontFamily: 'Plus Jakarta Sans',
      fontWeight: '600',
      fill: '#EAF6FC',
    }),
    new Rect({
      left: w * 0.06,
      top: h * 0.87,
      originX: 'left',
      originY: 'center',
      width: w * 0.36,
      height: h * 0.1,
      rx: h * 0.015,
      ry: h * 0.015,
      fill: '#FFFFFF',
    }),
    new Textbox('FREE ESTIMATES  (555) 890-2314', {
      left: w * 0.24,
      top: h * 0.87,
      originX: 'center',
      originY: 'center',
      width: w * 0.34,
      fontSize: Math.round(h * 0.044),
      fontFamily: 'Montserrat',
      fontWeight: '800',
      fill: BRAND_COLORS.navy,
      textAlign: 'center',
    }),
  ];
  addAll(canvas, objects);
  canvas.renderAll();
}

/**
 * 7. YOUR BRAND (Clean customizable starter)
 */
async function buildYourBrandTemplate(canvas: Canvas, w: number, h: number): Promise<void> {
  canvas.backgroundColor = '#EAF6FC';
  const objects: FabricObject[] = [
    new Rect({
      left: w * 0.04,
      top: h * 0.08,
      originX: 'left',
      originY: 'top',
      width: w * 0.92,
      height: h * 0.84,
      rx: h * 0.03,
      ry: h * 0.03,
      fill: '#FFFFFF',
      stroke: '#38B9E9',
      strokeWidth: Math.max(2, Math.round(h * 0.008)),
    }),
    new Circle({
      left: w * 0.18,
      top: h * 0.5,
      originX: 'center',
      originY: 'center',
      radius: h * 0.22,
      fill: BRAND_COLORS.primary,
    }),
    new Textbox('LOGO', {
      left: w * 0.18,
      top: h * 0.5,
      originX: 'center',
      originY: 'center',
      width: h * 0.36,
      fontSize: Math.round(h * 0.085),
      fontFamily: 'Montserrat',
      fontWeight: '800',
      fill: '#FFFFFF',
      textAlign: 'center',
    }),
    new Textbox('YOUR BRAND NAME', {
      left: w * 0.33,
      top: h * 0.39,
      originX: 'left',
      originY: 'center',
      width: w * 0.58,
      fontSize: Math.round(h * 0.135),
      fontFamily: 'Montserrat',
      fontWeight: '900',
      fill: BRAND_COLORS.navy,
    }),
    new Textbox('Add your tagline, offer, or contact details right here.', {
      left: w * 0.33,
      top: h * 0.57,
      originX: 'left',
      originY: 'center',
      width: w * 0.55,
      fontSize: Math.round(h * 0.062),
      fontFamily: 'Plus Jakarta Sans',
      fontWeight: '500',
      fill: '#06496D',
    }),
    new Textbox('WWW.YOURBRAND.COM  ·  (555) 000-0000', {
      left: w * 0.33,
      top: h * 0.72,
      originX: 'left',
      originY: 'center',
      width: w * 0.55,
      fontSize: Math.round(h * 0.048),
      fontFamily: 'Plus Jakarta Sans',
      fontWeight: '700',
      fill: BRAND_COLORS.primary,
    }),
  ];
  addAll(canvas, objects);
  canvas.renderAll();
}

export const DESIGN_TEMPLATES: DesignTemplateMeta[] = [
  {
    id: 'epic-signs-showcase',
    name: 'Epic Signs Showcase',
    subtitle: 'Official editable layered banner',
    category: 'Brand Showcase',
    previewBg: '#FFFFFF',
    previewAccent: '#082E49',
    previewTitle: 'IMPOSSIBLE TO MISS',
    previewTextColor: '#082E49',
    build: buildEpicSignsShowcaseTemplate,
  },
  {
    id: 'grand-opening',
    name: 'Grand Opening',
    subtitle: 'Bold launch event layout',
    category: 'Events',
    previewBg: '#082E49',
    previewAccent: '#087BAF',
    previewTitle: 'GRAND OPENING',
    previewTextColor: '#FFFFFF',
    build: buildGrandOpeningTemplate,
  },
  {
    id: 'business-promotion',
    name: 'Business Promotion',
    subtitle: 'Split commercial service banner',
    category: 'Commercial',
    previewBg: '#FFFFFF',
    previewAccent: '#082E49',
    previewTitle: 'GROW BUSINESS',
    previewTextColor: '#082E49',
    build: buildBusinessPromotionTemplate,
  },
  {
    id: 'special-sale',
    name: 'Special Sale',
    subtitle: 'High-impact discount campaign',
    category: 'Retail',
    previewBg: '#087BAF',
    previewAccent: '#38B9E9',
    previewTitle: 'SALE 50% OFF',
    previewTextColor: '#FFFFFF',
    build: buildSpecialSaleTemplate,
  },
  {
    id: 'restaurant-promotion',
    name: 'Restaurant Promotion',
    subtitle: 'Clean framed dining banner',
    category: 'Hospitality',
    previewBg: '#EAF6FC',
    previewAccent: '#082E49',
    previewTitle: 'HARBOR BISTRO',
    previewTextColor: '#082E49',
    build: buildRestaurantTemplate,
  },
  {
    id: 'construction-promotion',
    name: 'Construction Company',
    subtitle: 'Fence & jobsite contractor layout',
    category: 'Trades',
    previewBg: '#06496D',
    previewAccent: '#38B9E9',
    previewTitle: 'NORTHSTAR',
    previewTextColor: '#FFFFFF',
    build: buildConstructionTemplate,
  },
  {
    id: 'your-brand',
    name: 'Your Brand',
    subtitle: 'Minimal starter for any logo',
    category: 'Starter',
    previewBg: '#EAF6FC',
    previewAccent: '#087BAF',
    previewTitle: 'YOUR BRAND',
    previewTextColor: '#082E49',
    build: buildYourBrandTemplate,
  },
];
