import React from 'react';
import { FolderOpen, PenTool, Trash2 } from 'lucide-react';
import { formatCurrency } from '../engine/pricingEngine';
import type { SavedDesignRecord } from '../types';

interface SavedDesignsViewProps {
  designs: SavedDesignRecord[];
  onOpenDesign: (design: SavedDesignRecord) => void;
  onDeleteDesign: (id: string) => void;
  onStartNew: () => void;
}

export const SavedDesignsView: React.FC<SavedDesignsViewProps> = ({
  designs,
  onOpenDesign,
  onDeleteDesign,
  onStartNew,
}) => {
  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 pb-24 sm:px-6 lg:pb-16">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <p className="text-xs font-semibold text-[#087BAF]">Stored Locally in IndexedDB</p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-[#082E49]">
            Saved Designs ({designs.length})
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            All canvas layers, uploaded images, fonts, colors, and product configurations stay editable when reopened.
          </p>
        </div>
        <button
          type="button"
          onClick={onStartNew}
          className="inline-flex items-center gap-2 rounded-lg bg-[#087BAF] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#06496D] min-h-[42px] cursor-pointer"
        >
          <PenTool className="h-4 w-4" />
          <span>New Banner Design</span>
        </button>
      </div>

      {designs.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200 p-12 text-center shadow-xs">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-[#EAF6FC] text-[#087BAF]">
            <FolderOpen className="h-7 w-7" />
          </div>
          <h2 className="mt-4 text-lg font-bold text-[#082E49]">No saved designs yet</h2>
          <p className="mt-1.5 text-sm text-slate-600 max-w-md mx-auto">
            Click <strong>Save</strong> inside the Design Studio to store editable drafts locally on this device — available even when offline.
          </p>
          <button
            type="button"
            onClick={onStartNew}
            className="mt-6 rounded-lg bg-[#087BAF] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#06496D] cursor-pointer"
          >
            Start Designing
          </button>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {designs.map((design) => (
            <article
              key={design.id}
              className="flex flex-col overflow-hidden rounded-xl bg-white border border-slate-200/85 shadow-xs"
            >
              <button
                type="button"
                onClick={() => onOpenDesign(design)}
                className="flex aspect-[16/9] w-full items-center justify-center overflow-hidden bg-[#F3F6F8] p-3 cursor-pointer"
              >
                <img
                  src={design.thumbnailDataUrl}
                  alt={design.name}
                  className="max-h-full max-w-full object-contain shadow-sm"
                />
              </button>
              <div className="flex flex-1 flex-col p-4">
                <h2 className="text-sm font-bold text-[#082E49] truncate">{design.name}</h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  {design.productName} · {design.config.widthInches}&quot; × {design.config.heightInches}&quot;
                </p>
                <div className="mt-2 flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#087BAF] tabular-nums">
                    {formatCurrency(design.pricing.estimatedTotal)}
                  </span>
                  <span className="text-[11px] text-slate-400">
                    {new Date(design.updatedAt).toLocaleDateString()}
                  </span>
                </div>
                <div className="mt-4 flex items-center gap-2 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => onOpenDesign(design)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#082E49] px-3 py-2 text-xs font-semibold text-white hover:bg-[#06496D] min-h-[38px] cursor-pointer"
                  >
                    <PenTool className="h-3.5 w-3.5" />
                    <span>Reopen &amp; Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteDesign(design.id)}
                    aria-label={`Delete ${design.name}`}
                    className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 min-h-[38px] cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
