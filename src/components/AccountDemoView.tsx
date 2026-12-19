import React from 'react';
import { Bookmark, FileText, Shield } from 'lucide-react';
import { formatCurrency } from '../engine/pricingEngine';
import type { QuoteRequestRecord } from '../types';
import { PWAInstallPrompt } from './PWAInstallPrompt';

interface AccountDemoViewProps {
  savedCount: number;
  quotes: QuoteRequestRecord[];
  onOpenSaved: () => void;
}

export const AccountDemoView: React.FC<AccountDemoViewProps> = ({
  savedCount,
  quotes,
  onOpenSaved,
}) => {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 pb-24 sm:px-6 lg:pb-16 space-y-6">
      <div className="rounded-2xl bg-white p-6 sm:p-8 border border-slate-200/85 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-[#087BAF]">No Registration Required for Demo</p>
            <h1 className="mt-1 text-2xl font-bold text-[#082E49]">Guest Studio Workspace</h1>
            <p className="mt-1.5 max-w-xl text-sm text-slate-600">
              All designs, uploaded image assets, cart items, and demonstration quote requests are saved privately inside this browser&apos;s IndexedDB storage. Future cloud sync with user accounts is architecturally ready.
            </p>
          </div>
          <PWAInstallPrompt />
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <button
            type="button"
            onClick={onOpenSaved}
            className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 text-left hover:border-[#087BAF] transition-colors cursor-pointer"
          >
            <Bookmark className="h-5 w-5 text-[#087BAF]" />
            <div className="mt-2 text-2xl font-extrabold text-[#082E49] tabular-nums">
              {savedCount}
            </div>
            <div className="text-xs font-medium text-slate-600">Saved Local Drafts</div>
          </button>

          <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
            <FileText className="h-5 w-5 text-[#087BAF]" />
            <div className="mt-2 text-2xl font-extrabold text-[#082E49] tabular-nums">
              {quotes.length}
            </div>
            <div className="text-xs font-medium text-slate-600">Recorded Demo Quotes</div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
            <Shield className="h-5 w-5 text-[#087BAF]" />
            <div className="mt-2 text-sm font-bold text-[#082E49]">Local Prototype</div>
            <div className="text-xs text-slate-600">Offline drafts supported</div>
          </div>
        </div>
      </div>

      <div className="rounded-2xl bg-white p-6 border border-slate-200/85 shadow-xs">
        <h2 className="text-lg font-bold text-[#082E49]">Recent Quote Requests (Demo History)</h2>
        {quotes.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">
            No quote requests submitted yet. Configure a sign or banner and complete the quote form to see records here.
          </p>
        ) : (
          <div className="mt-4 divide-y divide-slate-100">
            {quotes.map((q) => (
              <div key={q.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                <div>
                  <div className="font-bold text-[#082E49]">
                    <span className="font-mono text-[#087BAF]">{q.referenceNumber}</span> · {q.customer.fullName}
                  </div>
                  <div className="text-xs text-slate-500">
                    {q.customer.email} · {q.items.length} item{q.items.length === 1 ? '' : 's'} ·{' '}
                    {new Date(q.createdAt).toLocaleString()}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-[#082E49] tabular-nums">
                    {formatCurrency(q.estimatedTotal)}
                  </div>
                  <div className="text-[11px] text-slate-500">Stored locally (demo)</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
