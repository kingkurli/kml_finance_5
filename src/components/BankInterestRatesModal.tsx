import { useState, useEffect, FormEvent, useMemo } from 'react';
import {
  X,
  Landmark,
  ChevronDown,
  Lock,
  ArrowRight,
  Loader2,
  CheckCircle2,
  ShieldCheck,
  AlertCircle
} from 'lucide-react';
import type { LoanCategoryType } from '../types';
import {
  LOAN_CONFIGS,
  formatINR,
  type CalculatorLoanKey
} from './LoanEligibilityCalculator';

interface BankRateEntry {
  bank: string;
  initials: string;
  type: 'Public Bank' | 'Private Bank';
  rate: number;
  processingFee: string;
  badgeColor: string;
}

const BANK_RATES_BY_LOAN: Record<CalculatorLoanKey, BankRateEntry[]> = {
  home: [
    { bank: 'Bank of Baroda', initials: 'BoB', type: 'Public Bank', rate: 7.4, processingFee: 'Nil – 0.50%', badgeColor: 'bg-orange-100 text-orange-800' },
    { bank: 'State Bank of India', initials: 'SBI', type: 'Public Bank', rate: 7.5, processingFee: '0.35% + GST', badgeColor: 'bg-sky-100 text-sky-800' },
    { bank: 'Kotak Mahindra Bank', initials: 'KM', type: 'Private Bank', rate: 7.6, processingFee: 'Up to 0.50%', badgeColor: 'bg-red-100 text-red-800' },
    { bank: 'Punjab National Bank', initials: 'PNB', type: 'Public Bank', rate: 7.95, processingFee: '0.35% + GST', badgeColor: 'bg-amber-100 text-amber-800' },
    { bank: 'HDFC Bank', initials: 'HD', type: 'Private Bank', rate: 8.0, processingFee: 'Up to 0.50%', badgeColor: 'bg-blue-100 text-blue-800' },
    { bank: 'ICICI Bank', initials: 'IC', type: 'Private Bank', rate: 8.0, processingFee: 'Up to 0.50%', badgeColor: 'bg-orange-100 text-orange-900' },
    { bank: 'Axis Bank', initials: 'AX', type: 'Private Bank', rate: 8.0, processingFee: 'Up to 1.00%', badgeColor: 'bg-rose-100 text-rose-800' }
  ],
  lap: [
    { bank: 'HDFC Bank', initials: 'HD', type: 'Private Bank', rate: 8.3, processingFee: 'Up to 1.00%', badgeColor: 'bg-blue-100 text-blue-800' },
    { bank: 'Punjab National Bank', initials: 'PNB', type: 'Public Bank', rate: 8.75, processingFee: '0.50% – 1.00%', badgeColor: 'bg-amber-100 text-amber-800' },
    { bank: 'State Bank of India', initials: 'SBI', type: 'Public Bank', rate: 9.15, processingFee: '1.00% + GST', badgeColor: 'bg-sky-100 text-sky-800' },
    { bank: 'Bank of Baroda', initials: 'BoB', type: 'Public Bank', rate: 9.15, processingFee: 'Up to 1.00%', badgeColor: 'bg-orange-100 text-orange-800' },
    { bank: 'Axis Bank', initials: 'AX', type: 'Private Bank', rate: 9.15, processingFee: 'Up to 1.00%', badgeColor: 'bg-rose-100 text-rose-800' },
    { bank: 'Kotak Mahindra Bank', initials: 'KM', type: 'Private Bank', rate: 9.5, processingFee: 'Up to 1.00%', badgeColor: 'bg-red-100 text-red-800' },
    { bank: 'ICICI Bank', initials: 'IC', type: 'Private Bank', rate: 9.6, processingFee: 'Up to 1.00%', badgeColor: 'bg-orange-100 text-orange-900' }
  ],
  car: [
    { bank: 'Punjab National Bank', initials: 'PNB', type: 'Public Bank', rate: 7.6, processingFee: '0.25% – 0.50%', badgeColor: 'bg-amber-100 text-amber-800' },
    { bank: 'Bank of Baroda', initials: 'BoB', type: 'Public Bank', rate: 8.5, processingFee: '₹1,500 + GST', badgeColor: 'bg-orange-100 text-orange-800' },
    { bank: 'State Bank of India', initials: 'SBI', type: 'Public Bank', rate: 8.7, processingFee: 'Nil – ₹1,500', badgeColor: 'bg-sky-100 text-sky-800' },
    { bank: 'HDFC Bank', initials: 'HD', type: 'Private Bank', rate: 8.7, processingFee: 'Up to 0.50%', badgeColor: 'bg-blue-100 text-blue-800' },
    { bank: 'Kotak Mahindra Bank', initials: 'KM', type: 'Private Bank', rate: 8.7, processingFee: 'Up to 0.50%', badgeColor: 'bg-red-100 text-red-800' },
    { bank: 'ICICI Bank', initials: 'IC', type: 'Private Bank', rate: 8.75, processingFee: 'Up to 0.50%', badgeColor: 'bg-orange-100 text-orange-900' },
    { bank: 'Axis Bank', initials: 'AX', type: 'Private Bank', rate: 8.75, processingFee: '₹3,500 – ₹7,000', badgeColor: 'bg-rose-100 text-rose-800' }
  ],
  gold: [
    { bank: 'Punjab National Bank', initials: 'PNB', type: 'Public Bank', rate: 8.5, processingFee: '0.25% + GST', badgeColor: 'bg-amber-100 text-amber-800' },
    { bank: 'State Bank of India', initials: 'SBI', type: 'Public Bank', rate: 8.7, processingFee: '0.50% + GST', badgeColor: 'bg-sky-100 text-sky-800' },
    { bank: 'Bank of Baroda', initials: 'BoB', type: 'Public Bank', rate: 8.9, processingFee: 'Nil – 0.50%', badgeColor: 'bg-orange-100 text-orange-800' },
    { bank: 'ICICI Bank', initials: 'IC', type: 'Private Bank', rate: 9.0, processingFee: 'Up to 1.00%', badgeColor: 'bg-orange-100 text-orange-900' },
    { bank: 'Kotak Mahindra Bank', initials: 'KM', type: 'Private Bank', rate: 9.0, processingFee: 'Up to 1.00%', badgeColor: 'bg-red-100 text-red-800' },
    { bank: 'HDFC Bank', initials: 'HD', type: 'Private Bank', rate: 9.01, processingFee: 'Up to 1.00%', badgeColor: 'bg-blue-100 text-blue-800' },
    { bank: 'Axis Bank', initials: 'AX', type: 'Private Bank', rate: 9.75, processingFee: 'Up to 1.00%', badgeColor: 'bg-rose-100 text-rose-800' }
  ],
  personal: [
    { bank: 'Punjab National Bank', initials: 'PNB', type: 'Public Bank', rate: 9.8, processingFee: 'Up to 1.00%', badgeColor: 'bg-amber-100 text-amber-800' },
    { bank: 'HDFC Bank', initials: 'HD', type: 'Private Bank', rate: 9.99, processingFee: 'Up to ₹6,500', badgeColor: 'bg-blue-100 text-blue-800' },
    { bank: 'ICICI Bank', initials: 'IC', type: 'Private Bank', rate: 9.99, processingFee: 'Up to 2.00%', badgeColor: 'bg-orange-100 text-orange-900' },
    { bank: 'State Bank of India', initials: 'SBI', type: 'Public Bank', rate: 10.0, processingFee: 'Up to 1.50%', badgeColor: 'bg-sky-100 text-sky-800' },
    { bank: 'Bank of Baroda', initials: 'BoB', type: 'Public Bank', rate: 10.1, processingFee: '1.00% – 2.00%', badgeColor: 'bg-orange-100 text-orange-800' },
    { bank: 'Kotak Mahindra Bank', initials: 'KM', type: 'Private Bank', rate: 10.1, processingFee: 'Up to 3.00%', badgeColor: 'bg-red-100 text-red-800' },
    { bank: 'Axis Bank', initials: 'AX', type: 'Private Bank', rate: 10.24, processingFee: 'Up to 2.00%', badgeColor: 'bg-rose-100 text-rose-800' }
  ]
};

const REFERENCE_AMOUNTS: Record<CalculatorLoanKey, number> = {
  home: 2500000,
  lap: 1500000,
  car: 800000,
  gold: 300000,
  personal: 500000
};

const LOAN_KEYS: CalculatorLoanKey[] = ['home', 'lap', 'car', 'gold', 'personal'];
const STORAGE_KEY = 'kml_bank_rates_lead';

function calculateSampleEmi(principal: number, annualRate: number, years: number): number {
  const months = Math.max(1, Math.round(years * 12));
  const r = annualRate / 12 / 100;
  if (r <= 0) return Math.round(principal / months);
  const factor = Math.pow(1 + r, months);
  return Math.round((principal * r * factor) / (factor - 1));
}

function formatShortINR(num: number): string {
  if (num >= 10000000) return `₹${(num / 10000000).toFixed(2)} Cr`;
  if (num >= 100000) return `₹${(num / 100000).toFixed(2)} L`;
  return formatINR(num);
}

interface StoredLead {
  name: string;
  phone: string;
}

interface BankInterestRatesModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialLoanKey: CalculatorLoanKey;
  eligibleAmount: number;
  tenureYears: number;
  onLeadCapture?: (lead: { name: string; phone: string; loanType: LoanCategoryType }) => Promise<void> | void;
  onSelectBankApply: (details: { loanKey: CalculatorLoanKey; name: string; phone: string }) => void;
}

export default function BankInterestRatesModal({
  isOpen,
  onClose,
  initialLoanKey,
  eligibleAmount,
  tenureYears,
  onLeadCapture,
  onSelectBankApply
}: BankInterestRatesModalProps) {
  const [selectedLoanKey, setSelectedLoanKey] = useState<CalculatorLoanKey>(initialLoanKey);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [unlockedLead, setUnlockedLead] = useState<StoredLead | null>(null);

  useEffect(() => {
    setSelectedLoanKey(initialLoanKey);
  }, [initialLoanKey, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as StoredLead;
        if (parsed?.name && parsed?.phone) {
          setUnlockedLead(parsed);
          setName(parsed.name);
          setPhone(parsed.phone);
        }
      }
    } catch {
      // Ignore storage read issues
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const config = LOAN_CONFIGS[selectedLoanKey];

  const emiPrincipal = useMemo(() => {
    if (selectedLoanKey === initialLoanKey && eligibleAmount > 0) {
      return eligibleAmount;
    }
    return REFERENCE_AMOUNTS[selectedLoanKey];
  }, [selectedLoanKey, initialLoanKey, eligibleAmount]);

  const emiTenure = useMemo(() => {
    if (selectedLoanKey === initialLoanKey && tenureYears > 0) {
      return tenureYears;
    }
    return config.defaultTenure;
  }, [selectedLoanKey, initialLoanKey, tenureYears, config.defaultTenure]);

  const bankList = BANK_RATES_BY_LOAN[selectedLoanKey];

  if (!isOpen) return null;

  const handleUnlockSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const cleanPhone = phone.replace(/\D/g, '');

    if (trimmedName.length < 2) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
      setErrorMsg('Please enter a valid 10-digit Indian mobile number.');
      return;
    }

    setErrorMsg('');
    setIsSubmitting(true);

    const leadObj: StoredLead = { name: trimmedName, phone: cleanPhone };
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(leadObj));
    } catch {
      // Ignore storage write issues
    }

    try {
      if (onLeadCapture) {
        await onLeadCapture({
          name: trimmedName,
          phone: cleanPhone,
          loanType: config.formLoanType
        });
      }
    } catch {
      // Never block user from viewing bank interest rates
    } finally {
      setIsSubmitting(false);
      setUnlockedLead(leadObj);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="bank-rates-modal-title"
    >
      <div
        className="bg-white text-gray-900 w-full sm:max-w-2xl rounded-t-2xl sm:rounded-2xl shadow-2xl max-h-[92vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-brand-blue text-white px-5 py-4 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0 text-left">
            <div className="w-10 h-10 rounded-xl bg-brand-gold/15 border border-brand-gold/30 flex items-center justify-center shrink-0">
              <Landmark size={20} className="text-brand-gold" />
            </div>
            <div className="min-w-0">
              <h2 id="bank-rates-modal-title" className="text-base sm:text-lg font-bold leading-tight truncate">
                {unlockedLead
                  ? `Bank-Wise ${config.label} Rates`
                  : 'Check Bank-Wise Interest Rates'}
              </h2>
              <p className="text-xs text-gray-300 truncate">
                {unlockedLead
                  ? `Indicative starting rates for ${config.label}`
                  : `Enter your name & mobile to view ${config.label} rates`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-9 h-9 rounded-lg hover:bg-white/10 flex items-center justify-center text-gray-200 hover:text-white transition-colors cursor-pointer shrink-0"
          >
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto p-5 sm:p-6 space-y-5 text-left">
          {!unlockedLead ? (
            <form onSubmit={handleUnlockSubmit} className="space-y-4">
              <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 flex items-start gap-3">
                <Lock size={18} className="text-brand-blue shrink-0 mt-0.5" />
                <div className="text-xs sm:text-sm text-gray-700 leading-relaxed">
                  Share your name and mobile number to instantly unlock starting{' '}
                  <strong className="text-brand-blue">{config.label}</strong> interest rates from{' '}
                  <strong>{bankList.length} leading Indian banks</strong>.
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="rates-loan-select" className="text-xs font-semibold text-gray-700 block">
                  Loan Type
                </label>
                <div className="relative">
                  <select
                    id="rates-loan-select"
                    value={selectedLoanKey}
                    onChange={(e) => setSelectedLoanKey(e.target.value as CalculatorLoanKey)}
                    className="w-full min-h-[46px] appearance-none border border-gray-300 rounded-xl pl-3.5 pr-10 text-sm font-semibold text-gray-900 bg-white focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/15 outline-none"
                  >
                    {LOAN_KEYS.map((key) => (
                      <option key={key} value={key}>
                        {LOAN_CONFIGS[key].label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={17} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-500" />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="rates-user-name" className="text-xs font-semibold text-gray-700 block">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <input
                  id="rates-user-name"
                  type="text"
                  autoComplete="name"
                  required
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                  placeholder="Enter your full name"
                  className="w-full min-h-[46px] border border-gray-300 rounded-xl px-3.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/15 outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="rates-user-phone" className="text-xs font-semibold text-gray-700 block">
                  Mobile Number <span className="text-red-500">*</span>
                </label>
                <div className="flex items-center border border-gray-300 rounded-xl overflow-hidden focus-within:border-brand-blue focus-within:ring-2 focus-within:ring-brand-blue/15">
                  <span className="px-3.5 bg-gray-50 text-gray-600 font-semibold text-sm min-h-[46px] flex items-center border-r border-gray-200">
                    +91
                  </span>
                  <input
                    id="rates-user-phone"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel"
                    required
                    maxLength={10}
                    value={phone}
                    onChange={(e) => {
                      const digits = e.target.value.replace(/\D/g, '').slice(0, 10);
                      setPhone(digits);
                      if (errorMsg) setErrorMsg('');
                    }}
                    placeholder="10-digit mobile number"
                    className="w-full min-h-[46px] px-3.5 text-sm font-medium text-gray-900 placeholder:text-gray-400 outline-none tabular-nums"
                  />
                </div>
              </div>

              {errorMsg && (
                <div className="flex items-center gap-2 text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                  <AlertCircle size={15} className="shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full min-h-[48px] bg-brand-gold hover:bg-yellow-400 disabled:bg-gray-300 text-brand-blue font-bold rounded-xl py-3 px-5 flex items-center justify-center gap-2 transition-colors active:scale-[0.99] cursor-pointer text-sm sm:text-base"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    <span>Unlocking Rates...</span>
                  </>
                ) : (
                  <>
                    <span>Show Bank-Wise Interest Rates</span>
                    <ArrowRight size={18} />
                  </>
                )}
              </button>

              <p className="flex items-center justify-center gap-1.5 text-[11px] text-gray-500 text-center">
                <ShieldCheck size={13} className="text-emerald-600 shrink-0" />
                Your details are kept confidential and used only for loan assistance.
              </p>
            </form>
          ) : (
            <>
              {/* Unlocked Confirmation & Loan Switcher */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-emerald-50 border border-emerald-200 rounded-xl p-3.5">
                <div className="flex items-center gap-2 text-xs sm:text-sm text-emerald-900">
                  <CheckCircle2 size={17} className="text-emerald-600 shrink-0" />
                  <span>
                    Showing rates for <strong>{unlockedLead.name}</strong> (+91 {unlockedLead.phone})
                  </span>
                </div>
                <div className="relative sm:w-52 shrink-0">
                  <select
                    aria-label="Select Loan Type"
                    value={selectedLoanKey}
                    onChange={(e) => setSelectedLoanKey(e.target.value as CalculatorLoanKey)}
                    className="w-full min-h-[40px] appearance-none border border-emerald-300 rounded-lg pl-3 pr-8 text-xs sm:text-sm font-semibold text-brand-blue bg-white focus:border-brand-blue outline-none"
                  >
                    {LOAN_KEYS.map((key) => (
                      <option key={key} value={key}>
                        {LOAN_CONFIGS[key].label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown size={15} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-brand-blue" />
                </div>
              </div>

              <p className="text-xs text-gray-600 tabular-nums">
                Estimated EMI calculated on{' '}
                <strong className="text-gray-900">{formatShortINR(emiPrincipal)}</strong> for{' '}
                <strong className="text-gray-900">{emiTenure} {emiTenure === 1 ? 'year' : 'years'}</strong>.
              </p>

              {/* Bank List */}
              <div className="divide-y divide-gray-100 border border-gray-200 rounded-xl overflow-hidden">
                {bankList.map((item, idx) => {
                  const estEmi = calculateSampleEmi(emiPrincipal, item.rate, emiTenure);
                  const isLowest = idx === 0;
                  return (
                    <div
                      key={item.bank}
                      className={`p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                        isLowest ? 'bg-amber-50/50' : 'bg-white'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-10 h-10 rounded-lg font-bold text-xs flex items-center justify-center shrink-0 ${item.badgeColor}`}
                        >
                          {item.initials}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="font-bold text-sm text-brand-blue leading-tight">
                              {item.bank}
                            </p>
                            {isLowest && (
                              <span className="text-[10px] font-bold uppercase tracking-wide text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded">
                                Lowest Start
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-gray-500 mt-0.5">
                            {item.type} · Processing fee: {item.processingFee}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-4 pl-[52px] sm:pl-0 shrink-0">
                        <div className="text-left sm:text-right">
                          <p className="text-sm sm:text-base font-extrabold text-brand-blue tabular-nums leading-tight">
                            {item.rate.toFixed(2)}% <span className="text-xs font-medium text-gray-500">p.a.</span>
                          </p>
                          <p className="text-[11px] text-gray-500 tabular-nums mt-0.5">
                            Est. EMI {formatINR(estEmi)}/mo
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            onSelectBankApply({
                              loanKey: selectedLoanKey,
                              name: unlockedLead.name,
                              phone: unlockedLead.phone
                            });
                          }}
                          className="min-h-[38px] px-3.5 py-1.5 bg-brand-blue hover:bg-blue-950 text-white text-xs font-bold rounded-lg transition-colors cursor-pointer shrink-0"
                        >
                          Apply
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <p className="text-[11px] text-gray-500 leading-relaxed">
                Rates shown are indicative starting interest rates per annum. Final rate depends on CIBIL score, loan amount, income profile, property/vehicle valuation, and current bank schemes.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
