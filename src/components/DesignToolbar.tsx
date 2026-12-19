import React from 'react';
import {
  Download,
  Eye,
  Grid,
  Maximize2,
  Redo2,
  RotateCcw,
  Save,
  Undo2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';

interface DesignToolbarProps {
  canUndo: boolean;
  canRedo: boolean;
  zoomPercent: number;
  showGuides: boolean;
  isSaving: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onZoomOut: () => void;
  onZoomIn: () => void;
  onFitToScreen: () => void;
  onToggleGuides: () => void;
  onPreview: () => void;
  onSave: () => void;
  onReset: () => void;
  onDownload: () => void;
}

export const DesignToolbar: React.FC<DesignToolbarProps> = ({
  canUndo,
  canRedo,
  zoomPercent,
  showGuides,
  isSaving,
  onUndo,
  onRedo,
  onZoomOut,
  onZoomIn,
  onFitToScreen,
  onToggleGuides,
  onPreview,
  onSave,
  onReset,
  onDownload,
}) => {
  const btnBase =
    'inline-flex items-center justify-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-white/90 hover:bg-white/15 hover:text-white transition-colors whitespace-nowrap shrink-0 min-h-[36px] disabled:opacity-40 disabled:pointer-events-none cursor-pointer';

  return (
    <div className="flex items-center justify-between gap-2 overflow-x-auto no-scrollbar rounded-t-xl bg-[#082E49] px-2.5 py-1.5 text-white border-b border-[#06496D]">
      <div className="flex items-center gap-1 shrink-0">
        <button type="button" onClick={onUndo} disabled={!canUndo} title="Undo" className={btnBase}>
          <Undo2 className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Undo</span>
        </button>
        <button type="button" onClick={onRedo} disabled={!canRedo} title="Redo" className={btnBase}>
          <Redo2 className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Redo</span>
        </button>

        <span className="mx-1 h-4 w-px bg-white/20" aria-hidden="true" />

        <button type="button" onClick={onZoomOut} title="Zoom Out" className={btnBase}>
          <ZoomOut className="h-3.5 w-3.5" />
          <span className="hidden xl:inline">Zoom Out</span>
        </button>
        <span className="px-1 text-[11px] font-mono tabular-nums text-[#38B9E9] min-w-[40px] text-center">
          {zoomPercent}%
        </span>
        <button type="button" onClick={onZoomIn} title="Zoom In" className={btnBase}>
          <ZoomIn className="h-3.5 w-3.5" />
          <span className="hidden xl:inline">Zoom In</span>
        </button>
        <button type="button" onClick={onFitToScreen} title="Fit to Screen" className={btnBase}>
          <Maximize2 className="h-3.5 w-3.5" />
          <span className="hidden md:inline">Fit</span>
        </button>
        <button
          type="button"
          onClick={onToggleGuides}
          title="Toggle Safe Area Guides"
          className={`${btnBase} ${showGuides ? 'bg-[#087BAF] text-white' : ''}`}
        >
          <Grid className="h-3.5 w-3.5" />
          <span className="hidden xl:inline">Guides</span>
        </button>
      </div>

      <div className="flex items-center gap-1 shrink-0">
        <button type="button" onClick={onPreview} title="Full Preview" className={btnBase}>
          <Eye className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Preview</span>
        </button>
        <button type="button" onClick={onSave} disabled={isSaving} title="Save Design" className={btnBase}>
          <Save className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">{isSaving ? 'Saving...' : 'Save'}</span>
        </button>
        <button type="button" onClick={onReset} title="Reset Design" className={btnBase}>
          <RotateCcw className="h-3.5 w-3.5" />
          <span className="hidden md:inline">Reset</span>
        </button>
        <button
          type="button"
          onClick={onDownload}
          title="Download Artwork PNG"
          className="inline-flex items-center justify-center gap-1.5 rounded-md bg-[#087BAF] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#38B9E9] hover:text-[#082E49] transition-colors whitespace-nowrap shrink-0 min-h-[36px] cursor-pointer"
        >
          <Download className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Download</span>
        </button>
      </div>
    </div>
  );
};
