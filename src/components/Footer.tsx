import { X } from 'lucide-react';
import { Department, InfoModalTopic } from '../types/store';

interface FooterProps {
  infoTopic: InfoModalTopic;
  onSelectDepartment: (department: Department | 'all') => void;
  onOpenOrders: (tab: 'orders' | 'saved') => void;
  onOpenInfo: (topic: InfoModalTopic) => void;
}

const INFO_COPY: Record<Exclude<InfoModalTopic, null>, { title: string; body: string[] }> = {
  returns: {
    title: 'Returns and exchanges',
    body: [
      'Clothing, footwear, lighting, kitchenware, and accessories are eligible for free doorstep return or size exchange within 10 days of delivery.',
      'Smartphones and laptops include a 7-day brand-authorized service replacement window for hardware defects or shipping damage.',
      'Refunds for UPI and card orders are initiated to the original method once pickup inspection completes.',
    ],
  },
  shipping: {
    title: 'Shipping and delivery',
    body: [
      'Orders totaling ₹999 or more qualify for complimentary standard shipping across serviceable PIN codes. Orders below ₹999 carry a flat ₹79 shipping fee.',
      'Metro areas including Bengaluru, Mumbai, New Delhi, Hyderabad, Pune, and Chennai typically receive deliveries within 1–2 business days.',
      'Use the PIN selector in the storefront bar or on any product page to inspect exact dates and Cash on Delivery eligibility before checkout.',
    ],
  },
  help: {
    title: 'Customer support',
    body: [
      'Need to modify a newly placed order? Open Orders in the top navigation bar to cancel any shipment still in Preparing status or inspect your full receipt summary.',
      'Support desk hours: Monday through Saturday, 9:00 AM to 8:00 PM IST.',
      'Reach order care directly at support@kartbay.example with your KB order reference number.',
    ],
  },
  about: {
    title: 'About KartBay',
    body: [
      'KartBay brings multi-department shopping across electronics, clothing, footwear, and homeware into one disciplined storefront built around clear specs, verified sellers, and transparent totals.',
      'Every product listing separates real specifications, pricing discounts, and delivery commitments without intrusive popups or hidden checkout fees.',
    ],
  },
};

export function Footer({
  infoTopic,
  onSelectDepartment,
  onOpenOrders,
  onOpenInfo,
}: FooterProps) {
  return (
    <>
      <footer className="mt-16 border-t border-slate-800 bg-[#0F172A] text-slate-300">
        <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            <div className="col-span-2 sm:col-span-1">
              <p className="font-display text-lg font-bold tracking-tight text-white">KartBay</p>
              <p className="mt-2.5 max-w-xs text-xs leading-relaxed tracking-[0.01em] text-slate-400">
                Electronics, clothing, footwear, and modern home essentials fulfilled by verified
                sellers across India.
              </p>
            </div>

            <div>
              <h3 className="font-display text-xs font-semibold tracking-[0.01em] text-white">
                Collections
              </h3>
              <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                {(
                  [
                    ['fashion', 'Fashion'],
                    ['mobiles', 'Mobiles'],
                    ['electronics', 'Electronics'],
                    ['beauty', 'Beauty'],
                    ['toys', 'Toys'],
                    ['appliances', 'Appliances'],
                    ['furniture', 'Furniture'],
                    ['books', 'Books'],
                  ] as const
                ).map(([dep, label]) => (
                  <li key={dep}>
                    <button
                      type="button"
                      onClick={() => onSelectDepartment(dep)}
                      className="cursor-pointer text-slate-400 transition-colors hover:text-[#FB641B]"
                    >
                      {label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-display text-xs font-semibold tracking-[0.01em] text-white">
                Account
              </h3>
              <ul className="mt-3 space-y-2 text-xs">
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenOrders('orders')}
                    className="cursor-pointer text-slate-400 transition-colors hover:text-white"
                  >
                    Track orders
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenOrders('saved')}
                    className="cursor-pointer text-slate-400 transition-colors hover:text-white"
                  >
                    Saved items
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-display text-xs font-semibold tracking-[0.01em] text-white">
                Policies &amp; help
              </h3>
              <ul className="mt-3 space-y-2 text-xs">
                {(
                  [
                    ['shipping', 'Shipping & delivery'],
                    ['returns', 'Returns & exchanges'],
                    ['help', 'Customer support'],
                    ['about', 'About KartBay'],
                  ] as const
                ).map(([topic, label]) => (
                  <li key={topic}>
                    <button
                      type="button"
                      onClick={() => onOpenInfo(topic)}
                      className="cursor-pointer text-slate-400 transition-colors hover:text-white"
                    >
                      {label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-start justify-between gap-2 border-t border-slate-800 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center">
            <p>© 2026 KartBay Commerce. All rights reserved.</p>
            <p>Payments accepted: UPI · Cards · Cash on Delivery</p>
          </div>
        </div>
      </footer>

      {infoTopic && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={INFO_COPY[infoTopic].title}
          onClick={() => onOpenInfo(null)}
        >
          <div
            className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4">
              <h2 className="font-display text-lg font-bold text-slate-950">
                {INFO_COPY[infoTopic].title}
              </h2>
              <button
                type="button"
                aria-label="Close dialog"
                onClick={() => onOpenInfo(null)}
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-md text-slate-500 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-3 space-y-3 text-sm leading-relaxed text-slate-600">
              {INFO_COPY[infoTopic].body.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => onOpenInfo(null)}
                className="h-9 cursor-pointer rounded-md bg-slate-900 px-4 text-xs font-medium text-white hover:bg-slate-800"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
