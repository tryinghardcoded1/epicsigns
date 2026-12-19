import React, { useState } from 'react';
import { CheckCircle2, Info, Send, WifiOff } from 'lucide-react';
import { DEMO_PRICING_DISCLAIMER, formatCurrency } from '../engine/pricingEngine';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import type { CartItem, QuoteCustomerInfo, QuoteRequestRecord } from '../types';

interface QuoteRequestProps {
  items: CartItem[];
  onSubmitQuote: (customer: QuoteCustomerInfo) => Promise<QuoteRequestRecord>;
  onDoneNavigateHome: () => void;
  onBackToCart: () => void;
}

export const QuoteRequest: React.FC<QuoteRequestProps> = ({
  items,
  onSubmitQuote,
  onDoneNavigateHome,
  onBackToCart,
}) => {
  const isOnline = useOnlineStatus();
  const [customer, setCustomer] = useState<QuoteCustomerInfo>({
    fullName: '',
    email: '',
    phone: '',
    companyName: '',
    specialInstructions: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedQuote, setSubmittedQuote] = useState<QuoteRequestRecord | null>(null);

  const estimatedTotal = items.reduce((sum, i) => sum + i.pricing.estimatedTotal, 0);

  const validate = (): boolean => {
    const next: Record<string, string> = {};
    if (!customer.fullName.trim()) next.fullName = 'Full name is required.';
    if (!customer.email.trim()) {
      next.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (!customer.phone.trim()) next.phone = 'Phone number is required.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isOnline) {
      setErrors({
        form: 'You appear to be offline. Quote submission is paused until connectivity returns so your request is never falsely marked sent.',
      });
      return;
    }
    if (!validate()) return;
    setSubmitting(true);
    try {
      const record = await onSubmitQuote({
        fullName: customer.fullName.trim(),
        email: customer.email.trim(),
        phone: customer.phone.trim(),
        companyName: customer.companyName.trim(),
        specialInstructions: customer.specialInstructions.trim(),
      });
      setSubmittedQuote(record);
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedQuote) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 pb-24 sm:px-6">
        <div className="rounded-2xl bg-white p-7 sm:p-10 border border-slate-200 shadow-sm text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#EAF6FC] text-[#087BAF]">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h1 className="mt-4 text-2xl font-bold text-[#082E49]">
            Quote Request Recorded (Demo)
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Reference <strong className="font-mono text-[#082E49]">{submittedQuote.referenceNumber}</strong> has been saved locally in this browser demonstration.
          </p>

          <div className="mt-6 rounded-xl bg-[#F8FAFC] border border-slate-200 p-4 text-left text-xs space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-500">Contact</span>
              <span className="font-semibold text-[#082E49]">{submittedQuote.customer.fullName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Email</span>
              <span className="font-semibold text-[#082E49]">{submittedQuote.customer.email}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Configured Items</span>
              <span className="font-semibold text-[#082E49] tabular-nums">
                {submittedQuote.items.length} item{submittedQuote.items.length === 1 ? '' : 's'}
              </span>
            </div>
            <div className="flex justify-between pt-2 border-t border-slate-200 text-sm font-bold text-[#087BAF]">
              <span>Estimated Total (Demo)</span>
              <span className="tabular-nums">{formatCurrency(submittedQuote.estimatedTotal)}</span>
            </div>
          </div>

          <p className="mt-5 rounded-lg bg-[#EAF6FC] px-4 py-3 text-xs text-[#082E49] text-left">
            <strong>Prototype Notice:</strong> This demonstration stores quotation records locally in IndexedDB and simulates submission. No email was transmitted and no real order or payment was placed.
          </p>

          <button
            type="button"
            onClick={onDoneNavigateHome}
            className="mt-6 rounded-lg bg-[#082E49] px-6 py-3 text-sm font-bold text-white hover:bg-[#06496D] cursor-pointer"
          >
            Return to Homepage
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 pb-24 sm:px-6 lg:pb-16">
      <div className="mb-6 border-b border-slate-200 pb-5">
        <p className="text-xs font-semibold text-[#087BAF]">Epic Signs &amp; Graphics</p>
        <h1 className="mt-1 text-2xl sm:text-3xl font-bold text-[#082E49]">Request a Quote</h1>
        <p className="mt-1 text-sm text-slate-600">
          Share your contact details along with your configured signage specs and proof artwork.
        </p>
      </div>

      {!isOnline && (
        <div className="mb-6 flex items-center gap-2.5 rounded-xl bg-amber-50 border border-amber-300 px-4 py-3 text-sm font-medium text-amber-900">
          <WifiOff className="h-4 w-4 shrink-0" />
          <span>
            You are currently offline. You can fill in your details now and submit once your connection returns.
          </span>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12 items-start">
        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="lg:col-span-7 rounded-2xl bg-white p-6 sm:p-7 border border-slate-200/85 shadow-sm space-y-4"
        >
          {errors.form && (
            <div className="rounded-lg bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-semibold text-rose-700">
              {errors.form}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="q-name" className="block text-xs font-bold text-[#082E49] mb-1.5">
                Full Name *
              </label>
              <input
                id="q-name"
                type="text"
                value={customer.fullName}
                onChange={(e) => setCustomer({ ...customer, fullName: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#087BAF] focus:outline-none min-h-[44px]"
              />
              {errors.fullName && (
                <p className="mt-1 text-xs text-rose-600">{errors.fullName}</p>
              )}
            </div>

            <div>
              <label htmlFor="q-company" className="block text-xs font-bold text-[#082E49] mb-1.5">
                Company Name
              </label>
              <input
                id="q-company"
                type="text"
                value={customer.companyName}
                onChange={(e) => setCustomer({ ...customer, companyName: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#087BAF] focus:outline-none min-h-[44px]"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="q-email" className="block text-xs font-bold text-[#082E49] mb-1.5">
                Email Address *
              </label>
              <input
                id="q-email"
                type="email"
                value={customer.email}
                onChange={(e) => setCustomer({ ...customer, email: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#087BAF] focus:outline-none min-h-[44px]"
              />
              {errors.email && (
                <p className="mt-1 text-xs text-rose-600">{errors.email}</p>
              )}
            </div>

            <div>
              <label htmlFor="q-phone" className="block text-xs font-bold text-[#082E49] mb-1.5">
                Phone Number *
              </label>
              <input
                id="q-phone"
                type="tel"
                value={customer.phone}
                onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#087BAF] focus:outline-none min-h-[44px]"
              />
              {errors.phone && (
                <p className="mt-1 text-xs text-rose-600">{errors.phone}</p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="q-notes" className="block text-xs font-bold text-[#082E49] mb-1.5">
              Special Instructions &amp; Installation Details
            </label>
            <textarea
              id="q-notes"
              rows={4}
              value={customer.specialInstructions}
              onChange={(e) =>
                setCustomer({ ...customer, specialInstructions: e.target.value })
              }
              placeholder="Include mounting notes, custom grommet spacing, target date, or delivery instructions..."
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#087BAF] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={onBackToCart}
              className="text-sm font-semibold text-slate-600 hover:text-[#082E49] cursor-pointer"
            >
              Back to Cart
            </button>
            <button
              type="submit"
              disabled={submitting || !isOnline}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#087BAF] px-6 py-3 text-sm font-bold text-white hover:bg-[#06496D] disabled:opacity-50 min-h-[46px] cursor-pointer"
            >
              <Send className="h-4 w-4" />
              <span>{submitting ? 'Saving Quote...' : 'Submit Quote Request'}</span>
            </button>
          </div>
        </form>

        {/* Attached Products Summary */}
        <aside className="lg:col-span-5 rounded-2xl bg-white p-6 border border-slate-200/85 shadow-sm">
          <h2 className="text-base font-bold text-[#082E49]">
            Included Specifications ({items.length})
          </h2>

          {items.length === 0 ? (
            <p className="mt-3 text-xs text-slate-500">
              No configured items are in your cart yet — you can still submit a general inquiry above!
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-3 rounded-lg border border-slate-100 bg-[#F8FAFC] p-2.5"
                >
                  <img
                    src={item.artworkThumbnail || item.image}
                    alt={item.productName}
                    className="h-14 w-20 shrink-0 rounded object-contain bg-white border border-slate-200"
                    referrerPolicy="no-referrer"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold text-[#082E49] truncate">
                      {item.productName}
                    </div>
                    <div className="text-[11px] text-slate-500 tabular-nums">
                      {item.config.widthInches}&quot;×{item.config.heightInches}&quot; · Qty {item.config.quantity}
                    </div>
                  </div>
                  <div className="text-xs font-bold text-[#087BAF] tabular-nums">
                    {formatCurrency(item.pricing.estimatedTotal)}
                  </div>
                </div>
              ))}

              <div className="mt-3 flex items-center justify-between rounded-lg bg-[#EAF6FC] px-3.5 py-2.5 text-sm font-extrabold text-[#082E49]">
                <span>Estimated Total</span>
                <span className="text-[#087BAF] tabular-nums">{formatCurrency(estimatedTotal)}</span>
              </div>
            </div>
          )}

          <p className="mt-4 flex items-start gap-1.5 text-[11px] text-slate-500">
            <Info className="h-3.5 w-3.5 shrink-0 text-[#087BAF] mt-0.5" />
            <span>
              {DEMO_PRICING_DISCLAIMER} Quote requests in this prototype are stored locally and simulated.
            </span>
          </p>
        </aside>
      </div>
    </div>
  );
};
