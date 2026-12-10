export const FREE_DELIVERY_THRESHOLD = 999;
export const STANDARD_DELIVERY_FEE = 79;

const inrFormatter = new Intl.NumberFormat('en-IN', {
  maximumFractionDigits: 0,
});

export function formatINR(amount: number): string {
  return `₹${inrFormatter.format(Math.max(0, Math.round(amount)))}`;
}

export function getDiscountPercent(price: number, mrp: number): number {
  if (mrp <= 0 || price >= mrp) return 0;
  return Math.round(((mrp - price) / mrp) * 100);
}

export interface DeliveryEstimate {
  valid: boolean;
  cityHint: string;
  dateLabel: string;
  days: number;
  codAvailable: boolean;
  message?: string;
}

const PIN_REGIONS: Record<string, { city: string; days: number }> = {
  '1': { city: 'Delhi NCR', days: 2 },
  '2': { city: 'Uttar Pradesh', days: 3 },
  '3': { city: 'Ahmedabad & West', days: 3 },
  '4': { city: 'Mumbai & Pune', days: 2 },
  '5': { city: 'Bengaluru & Hyderabad', days: 2 },
  '6': { city: 'Chennai & Kochi', days: 2 },
  '7': { city: 'Kolkata & East', days: 3 },
  '8': { city: 'Patna & Ranchi', days: 4 },
};

export function getDeliveryEstimate(rawPin: string): DeliveryEstimate {
  const cleaned = rawPin.trim();
  if (!/^\d{5,6}$/.test(cleaned)) {
    return {
      valid: false,
      cityHint: '',
      dateLabel: '',
      days: 0,
      codAvailable: false,
      message: 'Enter a valid 6-digit PIN code.',
    };
  }

  const region = PIN_REGIONS[cleaned[0]] ?? { city: 'Standard Zone', days: 4 };
  const exactMap: Record<string, { city: string; days: number }> = {
    '560001': { city: 'Bengaluru', days: 2 },
    '560034': { city: 'Bengaluru', days: 1 },
    '400001': { city: 'Mumbai', days: 2 },
    '110001': { city: 'New Delhi', days: 2 },
    '500001': { city: 'Hyderabad', days: 2 },
    '600001': { city: 'Chennai', days: 2 },
    '411001': { city: 'Pune', days: 2 },
    '700001': { city: 'Kolkata', days: 3 },
  };

  const resolved = exactMap[cleaned] ?? region;
  const target = new Date();
  target.setDate(target.getDate() + resolved.days);

  const dateLabel = target.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  });

  return {
    valid: true,
    cityHint: resolved.city,
    dateLabel,
    days: resolved.days,
    codAvailable: true,
  };
}

export interface PromoValidation {
  valid: boolean;
  code: string;
  discount: number;
  message: string;
}

export function validatePromoCode(rawCode: string, subtotal: number): PromoValidation {
  const code = rawCode.trim().toUpperCase();
  if (!code) {
    return { valid: false, code: '', discount: 0, message: 'Enter a coupon code to apply.' };
  }

  if (code === 'KART500') {
    if (subtotal < 2999) {
      const remaining = 2999 - subtotal;
      return {
        valid: false,
        code,
        discount: 0,
        message: `Add ${formatINR(remaining)} more to unlock KART500.`,
      };
    }
    return {
      valid: true,
      code,
      discount: 500,
      message: '₹500 instant coupon savings applied.',
    };
  }

  if (code === 'WELCOME10') {
    const discount = Math.min(1500, Math.round(subtotal * 0.1));
    return {
      valid: true,
      code,
      discount,
      message: `10% savings (${formatINR(discount)}) applied.`,
    };
  }

  return {
    valid: false,
    code,
    discount: 0,
    message: 'Unrecognized code. Try KART500 or WELCOME10.',
  };
}
