import React, { useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Circle,
  Hexagon,
  Image as ImageIcon,
  LayoutTemplate,
  Minus,
  Palette,
  Square,
  Star,
  Trash2,
  Triangle,
  Type,
  Upload,
} from 'lucide-react';
import { BRAND_ASSETS, BRAND_COLORS } from '../data/assets';
import { DESIGN_TEMPLATES, type DesignTemplateMeta } from '../engine/templates';
import type { UploadedAssetRecord } from '../types';

export type ShapeKind = 'rect' | 'circle' | 'triangle' | 'line' | 'star' | 'badge';

interface DesignToolsProps {
  activeSection?: 'all' | 'text' | 'images' | 'shapes' | 'background' | 'templates';
  uploadedAssets: UploadedAssetRecord[];
  canvasBg: string;
  onAddText: (kind: 'heading' | 'subtitle' | 'body') => void;
  onUploadImage: (file: File) => void;
  onInsertAsset: (dataUrl: string, label?: string) => void;
  onDeleteAsset: (id: string) => void;
  onAddShape: (kind: ShapeKind) => void;
  onChangeBackground: (color: string) => void;
  onApplyTemplate: (template: DesignTemplateMeta) => void;
  uploadError: string | null;
}

const BRAND_SWATCHES = [
  { color: '#FFFFFF', label: 'White' },
  { color: '#EAF6FC', label: 'Pale Blue' },
  { color: '#38B9E9', label: 'Light Blue' },
  { color: '#087BAF', label: 'Epic Blue' },
  { color: '#06496D', label: 'Secondary Blue' },
  { color: '#082E49', label: 'Deep Navy' },
  { color: '#102B43', label: 'Slate Text' },
  { color: '#F3F6F8', label: 'Soft Gray' },
];

export const DesignTools: React.FC<DesignToolsProps> = ({
  activeSection = 'all',
  uploadedAssets,
  canvasBg,
  onAddText,
  onUploadImage,
  onInsertAsset,
  onDeleteAsset,
  onAddShape,
  onChangeBackground,
  onApplyTemplate,
  uploadError,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    text: true,
    images: true,
    shapes: true,
    background: true,
    templates: true,
  });

  const toggleGroup = (key: string) => {
    setOpenGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onUploadImage(file);
    }
    e.target.value = '';
  };

  const showGroup = (key: string) => activeSection === 'all' || activeSection === key;
  const isOpen = (key: string) => activeSection !== 'all' || openGroups[key];

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-xl bg-white border border-slate-200/85 shadow-sm">
      {activeSection === 'all' && (
        <div className="flex items-center gap-2 bg-[#087BAF] px-4 py-3 text-white shrink-0">
          <Palette className="h-4 w-4 text-[#EAF6FC]" />
          <h2 className="text-sm font-bold tracking-tight">Design Tools</h2>
        </div>
      )}

      <div className="flex-1 overflow-y-auto editor-scroll divide-y divide-slate-100">
        {/* TEXT GROUP */}
        {showGroup('text') && (
          <div className="p-3.5">
            {activeSection === 'all' && (
              <button
                type="button"
                onClick={() => toggleGroup('text')}
                className="flex w-full items-center justify-between text-xs font-bold text-[#082E49] cursor-pointer"
              >
                <span className="inline-flex items-center gap-1.5">
                  <Type className="h-3.5 w-3.5 text-[#087BAF]" />
                  Text
                </span>
                {isOpen('text') ? (
                  <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                ) : (
                  <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                )}
              </button>
            )}

            {isOpen('text') && (
              <div className={`${activeSection === 'all' ? 'mt-2.5' : ''} space-y-2`}>
                <button
                  type="button"
                  onClick={() => onAddText('heading')}
                  className="flex w-full items-center gap-3 rounded-lg bg-[#EAF6FC] px-3 py-2.5 text-left text-[#082E49] hover:bg-[#087BAF] hover:text-white transition-colors min-h-[42px] cursor-pointer"
                >
                  <span className="font-black text-base w-6 text-center">T</span>
                  <span className="text-xs font-bold">Add Heading</span>
                </button>
                <button
                  type="button"
                  onClick={() => onAddText('subtitle')}
                  className="flex w-full items-center gap-3 rounded-lg bg-[#F3F6F8] px-3 py-2 text-left text-[#082E49] hover:bg-[#EAF6FC] transition-colors min-h-[40px] cursor-pointer"
                >
                  <span className="font-bold text-sm w-6 text-center">T</span>
                  <span className="text-xs font-semibold">Add Subtitle</span>
                </button>
                <button
                  type="button"
                  onClick={() => onAddText('body')}
                  className="flex w-full items-center gap-3 rounded-lg bg-[#F3F6F8] px-3 py-2 text-left text-[#102B43] hover:bg-[#EAF6FC] transition-colors min-h-[40px] cursor-pointer"
                >
                  <span className="font-medium text-xs w-6 text-center">Aa</span>
                  <span className="text-xs font-medium">Add Text</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* IMAGES GROUP */}
        {showGroup('images') && (
          <div className="p-3.5">
            {activeSection === 'all' && (
              <button
                type="button"
                onClick={() => toggleGroup('images')}
                className="flex w-full items-center justify-between text-xs font-bold text-[#082E49] cursor-pointer"
              >
                <span className="inline-flex items-center gap-1.5">
                  <ImageIcon className="h-3.5 w-3.5 text-[#087BAF]" />
                  Images
                </span>
                {isOpen('images') ? (
                  <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                ) : (
                  <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                )}
              </button>
            )}

            {isOpen('images') && (
              <div className={`${activeSection === 'all' ? 'mt-2.5' : ''} space-y-2.5`}>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-dashed border-[#087BAF]/50 bg-[#EAF6FC]/60 px-3 py-2.5 text-xs font-semibold text-[#082E49] hover:bg-[#EAF6FC] transition-colors min-h-[44px] cursor-pointer"
                >
                  <Upload className="h-4 w-4 text-[#087BAF]" />
                  <span>Upload PNG / JPG / WebP</span>
                </button>
                <p className="text-[11px] text-slate-500">Max file size 8 MB. Stored locally in IndexedDB.</p>

                {uploadError && (
                  <div className="rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-[11px] font-medium text-rose-700">
                    {uploadError}
                  </div>
                )}

                {/* Official Epic Signs Logo quick insert */}
                <button
                  type="button"
                  onClick={() => onInsertAsset(BRAND_ASSETS.logo, 'Epic Signs Official Logo')}
                  className="flex w-full items-center gap-2.5 rounded-lg border border-slate-200 bg-white p-2 text-left hover:border-[#087BAF] transition-colors cursor-pointer"
                >
                  <img
                    src={BRAND_ASSETS.logo}
                    alt="Official Epic Signs logo"
                    className="h-8 w-12 object-contain rounded bg-[#F8FAFC] p-0.5 shrink-0"
                    referrerPolicy="no-referrer"
                  />
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold text-[#082E49] truncate">
                      Epic Signs Logo
                    </div>
                    <div className="text-[10px] text-slate-500">Click to place on canvas</div>
                  </div>
                </button>

                {/* Previously Uploaded Assets */}
                {uploadedAssets.length > 0 && (
                  <div className="pt-1">
                    <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                      Your Uploads ({uploadedAssets.length})
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {uploadedAssets.map((asset) => (
                        <div
                          key={asset.id}
                          className="group relative overflow-hidden rounded-lg border border-slate-200 bg-[#F8FAFC]"
                        >
                          <button
                            type="button"
                            onClick={() => onInsertAsset(asset.dataUrl, asset.name)}
                            className="flex h-16 w-full items-center justify-center p-1 cursor-pointer"
                            title={`Insert ${asset.name}`}
                          >
                            <img
                              src={asset.dataUrl}
                              alt={asset.name}
                              className="max-h-full max-w-full object-contain"
                            />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteAsset(asset.id)}
                            aria-label={`Remove ${asset.name}`}
                            className="absolute right-1 top-1 rounded bg-white/90 p-1 text-slate-500 opacity-0 group-hover:opacity-100 hover:text-rose-600 transition-opacity cursor-pointer"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* SHAPES GROUP */}
        {showGroup('shapes') && (
          <div className="p-3.5">
            {activeSection === 'all' && (
              <button
                type="button"
                onClick={() => toggleGroup('shapes')}
                className="flex w-full items-center justify-between text-xs font-bold text-[#082E49] cursor-pointer"
              >
                <span className="inline-flex items-center gap-1.5">
                  <Square className="h-3.5 w-3.5 text-[#087BAF]" />
                  Shapes
                </span>
                {isOpen('shapes') ? (
                  <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                ) : (
                  <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                )}
              </button>
            )}

            {isOpen('shapes') && (
              <div className={`${activeSection === 'all' ? 'mt-2.5' : ''} grid grid-cols-3 gap-2`}>
                {(
                  [
                    { id: 'rect', label: 'Rect', Icon: Square },
                    { id: 'circle', label: 'Circle', Icon: Circle },
                    { id: 'triangle', label: 'Triangle', Icon: Triangle },
                    { id: 'line', label: 'Line', Icon: Minus },
                    { id: 'star', label: 'Star', Icon: Star },
                    { id: 'badge', label: 'Badge', Icon: Hexagon },
                  ] as const
                ).map(({ id, label, Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onAddShape(id)}
                    className="flex flex-col items-center justify-center gap-1 rounded-lg border border-slate-200 bg-[#F8FAFC] py-2.5 text-[#082E49] hover:border-[#087BAF] hover:bg-[#EAF6FC] hover:text-[#087BAF] transition-colors min-h-[54px] cursor-pointer"
                  >
                    <Icon className="h-4 w-4" />
                    <span className="text-[10px] font-semibold">{label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* BACKGROUND GROUP */}
        {showGroup('background') && (
          <div className="p-3.5">
            {activeSection === 'all' && (
              <button
                type="button"
                onClick={() => toggleGroup('background')}
                className="flex w-full items-center justify-between text-xs font-bold text-[#082E49] cursor-pointer"
              >
                <span className="inline-flex items-center gap-1.5">
                  <Palette className="h-3.5 w-3.5 text-[#087BAF]" />
                  Background
                </span>
                {isOpen('background') ? (
                  <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                ) : (
                  <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                )}
              </button>
            )}

            {isOpen('background') && (
              <div className={`${activeSection === 'all' ? 'mt-2.5' : ''} space-y-3`}>
                <div className="grid grid-cols-4 gap-2">
                  {BRAND_SWATCHES.map((swatch) => {
                    const active = canvasBg.toLowerCase() === swatch.color.toLowerCase();
                    return (
                      <button
                        key={swatch.color}
                        type="button"
                        onClick={() => onChangeBackground(swatch.color)}
                        title={swatch.label}
                        className={`h-9 w-full rounded-lg border transition-transform hover:scale-105 cursor-pointer ${
                          active
                            ? 'border-[#087BAF] ring-2 ring-[#38B9E9]/50'
                            : 'border-slate-300'
                        }`}
                        style={{ backgroundColor: swatch.color }}
                      />
                    );
                  })}
                </div>

                <label className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-2 text-xs font-medium text-[#102B43] cursor-pointer">
                  <span>Custom Color</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] uppercase text-slate-500">
                      {canvasBg}
                    </span>
                    <input
                      type="color"
                      value={/^#[0-9a-f]{6}$/i.test(canvasBg) ? canvasBg : BRAND_COLORS.white}
                      onChange={(e) => onChangeBackground(e.target.value)}
                      className="h-6 w-8 rounded border border-slate-300 bg-transparent cursor-pointer"
                    />
                  </div>
                </label>
              </div>
            )}
          </div>
        )}

        {/* TEMPLATES GROUP */}
        {showGroup('templates') && (
          <div className="p-3.5">
            {activeSection === 'all' && (
              <button
                type="button"
                onClick={() => toggleGroup('templates')}
                className="flex w-full items-center justify-between text-xs font-bold text-[#082E49] cursor-pointer"
              >
                <span className="inline-flex items-center gap-1.5">
                  <LayoutTemplate className="h-3.5 w-3.5 text-[#087BAF]" />
                  Templates ({DESIGN_TEMPLATES.length})
                </span>
                {isOpen('templates') ? (
                  <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                ) : (
                  <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                )}
              </button>
            )}

            {isOpen('templates') && (
              <div className={`${activeSection === 'all' ? 'mt-2.5' : ''} grid grid-cols-1 gap-2`}>
                {DESIGN_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => onApplyTemplate(tpl)}
                    className="group flex items-center gap-2.5 rounded-lg border border-slate-200 bg-white p-1.5 text-left hover:border-[#087BAF] hover:bg-[#EAF6FC]/40 transition-colors cursor-pointer"
                  >
                    <div
                      className="relative flex h-11 w-16 shrink-0 items-center justify-center overflow-hidden rounded border border-slate-200/60"
                      style={{ backgroundColor: tpl.previewBg }}
                    >
                      <span
                        className="relative z-10 px-1 text-center text-[7px] font-black leading-tight"
                        style={{ color: tpl.previewTextColor }}
                      >
                        {tpl.previewTitle}
                      </span>
                      <div
                        className="absolute -right-2 -bottom-2 h-5 w-5 rotate-45 opacity-85"
                        style={{ backgroundColor: tpl.previewAccent }}
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#082E49] truncate">
                        {tpl.name}
                      </div>
                      <div className="text-[10px] text-slate-500 truncate">{tpl.subtitle}</div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
