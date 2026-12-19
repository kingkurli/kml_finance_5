import { useMemo, useState, useEffect } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  FileText,
  Info,
  Calculator,
  Landmark
} from 'lucide-react';
import type { LoanCategoryType } from '../types';
import BankInterestRatesModal from './BankInterestRatesModal';

export type CalculatorLoanKey = 'home' | 'lap' | 'car' | 'gold' | 'personal';
export type ApplicantCategory = 'salaried' | 'self-employed';

export interface EligibilityApplyPayload {
  loanType: LoanCategoryType;
  occupation: 'Salary' | 'Business';
  income: string;
  eligibleAmount: number;
  monthlyEmi: number;
  tenure: number;
  interestRate: number;
  applicantName?: string;
  applicantPhone?: string;
}

interface LoanConfig {
  key: CalculatorLoanKey;
  label: string;
  shortLabel: string;
  formLoanType: LoanCategoryType;
  defaultRate: number;
  minRate: number;
  maxRate: number;
  defaultTenure: number;
  minTenure: number;
  maxTenure: number;
  baseFoirSalaried: number;
  baseFoirSelfEmployed: number;
  maxFoirCap: number;
  ltvNote: string;
  processingFee: string;
  typicalApproval: string;
  extraDocs: string[];
}

export const LOAN_CONFIGS: Record<CalculatorLoanKey, LoanConfig> = {
  home: {
    key: 'home',
    label: 'Home Loan',
    shortLabel: 'Home',
    formLoanType: 'Home Loan',
    defaultRate: 8.5,
    minRate: 6.5,
    maxRate: 15,
    defaultTenure: 20,
    minTenure: 1,
    maxTenure: 30,
    baseFoirSalaried: 0.55,
    baseFoirSelfEmployed: 0.50,
    maxFoirCap: 0.65,
    ltvNote: 'Up to 80–90% of registered property value',
    processingFee: '0.25% – 0.50% (plus legal/valuation)',
    typicalApproval: '5 – 10 working days',
    extraDocs: [
      'Property title chain & sale agreement / allotment letter',
      'Approved building plan & NOC from builder/society',
      'Property valuation & legal verification (arranged via bank)'
    ]
  },
  lap: {
    key: 'lap',
    label: 'Loan Against Property',
    shortLabel: 'LAP',
    formLoanType: 'Loan Against Property',
    defaultRate: 9.5,
    minRate: 7.5,
    maxRate: 18,
    defaultTenure: 15,
    minTenure: 1,
    maxTenure: 15,
    baseFoirSalaried: 0.55,
    baseFoirSelfEmployed: 0.50,
    maxFoirCap: 0.65,
    ltvNote: 'Up to 65–70% of current market value',
    processingFee: '0.50% – 1.00% of sanctioned amount',
    typicalApproval: '7 – 12 working days',
    extraDocs: [
      'Original title deed & past 13-year chain documents',
      'Latest municipal tax receipt & electricity bill of property',
      'Occupancy proof (self-occupied, rented, or commercial)'
    ]
  },
  car: {
    key: 'car',
    label: 'Car Loan',
    shortLabel: 'Car',
    formLoanType: 'Car Loan',
    defaultRate: 8.9,
    minRate: 7,
    maxRate: 18,
    defaultTenure: 5,
    minTenure: 1,
    maxTenure: 7,
    baseFoirSalaried: 0.50,
    baseFoirSelfEmployed: 0.45,
    maxFoirCap: 0.60,
    ltvNote: 'Up to 85–90% of ex-showroom / on-road price',
    processingFee: '0.50% or flat ₹3,500 – ₹7,500',
    typicalApproval: '1 – 3 working days',
    extraDocs: [
      'Proforma invoice / quotation from authorized car dealer',
      'Down-payment receipt (if booking already placed)',
      'Valid driving license (optional for some lenders)'
    ]
  },
  gold: {
    key: 'gold',
    label: 'Gold Loan',
    shortLabel: 'Gold',
    formLoanType: 'Gold Loan',
    defaultRate: 9.0,
    minRate: 7.5,
    maxRate: 18,
    defaultTenure: 2,
    minTenure: 1,
    maxTenure: 3,
    baseFoirSalaried: 0.60,
    baseFoirSelfEmployed: 0.55,
    maxFoirCap: 0.70,
    ltvNote: 'Up to 75% of gold market value (RBI LTV cap)',
    processingFee: '0.25% – 1.00% (or nominal flat fee)',
    typicalApproval: 'Same day / 2–4 hours',
    extraDocs: [
      'Gold ornaments / jewellery (18K–24K) for purity assay',
      'Signed ownership declaration (minimal income proof needed)',
      'Instant KYC verification for same-day disbursal'
    ]
  },
  personal: {
    key: 'personal',
    label: 'Personal Loan',
    shortLabel: 'Personal',
    formLoanType: 'Personal',
    defaultRate: 10.99,
    minRate: 8.5,
    maxRate: 28,
    defaultTenure: 5,
    minTenure: 1,
    maxTenure: 5,
    baseFoirSalaried: 0.50,
    baseFoirSelfEmployed: 0.45,
    maxFoirCap: 0.60,
    ltvNote: 'Unsecured loan · No collateral required',
    processingFee: '1.00% – 2.00% (up to lender cap)',
    typicalApproval: '24 – 48 business hours',
    extraDocs: [
      'Active loan repayment track / statement (if running EMIs)',
      'Office ID card / employment proof (Salaried)',
      'No property or vehicle security documents required'
    ]
  }
};

const LOAN_ORDER: CalculatorLoanKey[] = ['home', 'lap', 'car', 'gold', 'personal'];

export function formatINR(num: number): string {
  const safe = Number.isFinite(num) ? Math.max(0, Math.round(num)) : 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(safe);
}

function formatIndianShort(num: number): string {
  if (!Number.isFinite(num) || num <= 0) return '₹0';
  if (num >= 10000000) return `₹${(num / 10000000).toFixed(2)} Cr`;
  if (num >= 100000) return `₹${(num / 100000).toFixed(2)} Lakh`;
  return formatINR(num);
}

function calculateMaxPrincipal(monthlyEmi: number, annualRate: number, years: number): number {
  const months = Math.max(0, Math.round(years * 12));
  if (monthlyEmi <= 0 || months <= 0) return 0;
  const r = annualRate / 12 / 100;
  if (r <= 0) return Math.round(monthlyEmi * months);
  const factor = Math.pow(1 + r, months);
  return Math.round(monthlyEmi * ((factor - 1) / (r * factor)));
}

interface LoanEligibilityCalculatorProps {
  selectedLoanKey?: CalculatorLoanKey;
  onApplyClick: (payload: EligibilityApplyPayload) => void;
  onBankRateLead?: (lead: { name: string; phone: string; loanType: LoanCategoryType }) => Promise<void> | void;
  compactHeader?: boolean;
  id?: string;
}

export default function LoanEligibilityCalculator({
  selectedLoanKey,
  onApplyClick,
  onBankRateLead,
  compactHeader = false,
  id = 'eligibility-calculator'
}: LoanEligibilityCalculatorProps) {
  const [loanKey, setLoanKey] = useState<CalculatorLoanKey>(selectedLoanKey || 'home');
  const [category, setCategory] = useState<ApplicantCategory>('salaried');
  const [monthlyIncome, setMonthlyIncome] = useState<string>('75000');
  const [existingEmi, setExistingEmi] = useState<string>('0');
  const [interestRate, setInterestRate] = useState<string>(String(LOAN_CONFIGS.home.defaultRate));
  const [tenure, setTenure] = useState<string>(String(LOAN_CONFIGS.home.defaultTenure));
  const [showDocs, setShowDocs] = useState<boolean>(false);
  const [isBankRatesOpen, setIsBankRatesOpen] = useState<boolean>(false);

  const config = LOAN_CONFIGS[loanKey];

  // Sync external loan selection (e.g., clicking a loan card on home page)
  useEffect(() => {
    if (selectedLoanKey && selectedLoanKey !== loanKey) {
      const next = LOAN_CONFIGS[selectedLoanKey];
      setLoanKey(selectedLoanKey);
      setInterestRate(String(next.defaultRate));
      setTenure(String(next.defaultTenure));
    }
  }, [selectedLoanKey]);

  const handleSelectLoan = (nextKey: CalculatorLoanKey) => {
    const next = LOAN_CONFIGS[nextKey];
    setLoanKey(nextKey);
    setInterestRate(String(next.defaultRate));
    setTenure(String(next.defaultTenure));
  };

  const handleReset = () => {
    setCategory('salaried');
    setMonthlyIncome('');
    setExistingEmi('0');
    setInterestRate(String(config.defaultRate));
    setTenure(String(config.defaultTenure));
    setShowDocs(false);
  };

  const parsedIncome = Math.max(0, Number(monthlyIncome) || 0);
  const parsedExistingEmi = Math.max(0, Number(existingEmi) || 0);
  const parsedRate = Math.max(0, parseFloat(interestRate) || 0);
  const parsedTenure = Math.max(0, parseFloat(tenure) || 0);

  const results = useMemo(() => {
    const safeIncome = parsedIncome;
    const safeExistingEmi = parsedExistingEmi;
    const safeRate = parsedRate;
    const safeTenure = parsedTenure;

    // Realistic FOIR calculation based on loan type, applicant category, and income slab
    let foirLimit =
      category === 'salaried' ? config.baseFoirSalaried : config.baseFoirSelfEmployed;
    if (safeIncome >= 100000) {
      foirLimit = Math.min(config.maxFoirCap, foirLimit + 0.05);
    } else if (safeIncome > 0 && safeIncome < 25000) {
      foirLimit = Math.max(0.35, foirLimit - 0.05);
    }

    const maxTotalObligation = Math.floor(safeIncome * foirLimit);
    const availableEmi = Math.max(0, maxTotalObligation - safeExistingEmi);
    const eligibleLoan = calculateMaxPrincipal(availableEmi, safeRate, safeTenure);
    const months = Math.round(safeTenure * 12);
    const totalRepayment = eligibleLoan > 0 ? availableEmi * months : 0;
    const totalInterest = Math.max(0, totalRepayment - eligibleLoan);

    const existingRatio = safeIncome > 0 ? (safeExistingEmi / safeIncome) * 100 : 0;
    const newEmiRatio = safeIncome > 0 ? (availableEmi / safeIncome) * 100 : 0;
    const foirPercent = Math.round(foirLimit * 100);
    const remainingIncome = Math.max(0, safeIncome - safeExistingEmi - availableEmi);
    const emiShortfall = Math.max(0, safeExistingEmi - maxTotalObligation);

    // What-if guidance for longer tenure
    const extraIfMaxTenure =
      safeTenure > 0 && safeTenure < config.maxTenure && availableEmi > 0
        ? Math.max(0, calculateMaxPrincipal(availableEmi, safeRate, config.maxTenure) - eligibleLoan)
        : 0;

    let status: 'strong' | 'moderate' | 'tight' | 'ineligible' | 'empty' = 'strong';
    if (safeIncome <= 0 || safeTenure <= 0) {
      status = 'empty';
    } else if (availableEmi <= 0 || eligibleLoan <= 0) {
      status = 'ineligible';
    } else if (existingRatio >= foirPercent * 0.7) {
      status = 'tight';
    } else if (existingRatio >= foirPercent * 0.4) {
      status = 'moderate';
    }

    const suggestions: string[] = [];
    if (status === 'empty') {
      suggestions.push('Fill in your monthly income and loan tenure above to calculate your eligibility.');
    } else if (status === 'ineligible') {
      suggestions.push(
        `Your existing EMIs exceed the ${foirPercent}% income limit by ${formatINR(emiShortfall)}/month. Close or consolidate smaller loans first.`
      );
      suggestions.push(
        'Adding an earning co-applicant (spouse or parent) combines incomes and can quickly restore eligibility.'
      );
    } else {
      if (status === 'tight') {
        suggestions.push(
          `Existing EMIs use ${existingRatio.toFixed(0)}% of your income. Reducing them before applying can improve approval odds and rates.`
        );
      }
      if (extraIfMaxTenure >= 25000 && safeTenure < config.maxTenure) {
        suggestions.push(
          `Increasing tenure to ${config.maxTenure} years unlocks approx. ${formatIndianShort(extraIfMaxTenure)} more in loan eligibility.`
        );
      }
      if (category === 'self-employed') {
        suggestions.push(
          'Banks evaluate your last 2–3 years of ITR net profit. Keeping filings & GST returns updated helps maximize sanction.'
        );
      } else {
        suggestions.push(
          'A CIBIL score of 750+ typically qualifies for the lowest interest rate bracket and faster sanction.'
        );
      }
    }

    return {
      foirPercent,
      availableEmi,
      eligibleLoan,
      totalRepayment,
      totalInterest,
      existingRatio,
      newEmiRatio,
      remainingIncome,
      status,
      suggestions
    };
  }, [
    parsedIncome,
    parsedExistingEmi,
    parsedRate,
    parsedTenure,
    category,
    config
  ]);

  const requiredDocs = useMemo(() => {
    const common = ['PAN Card & Aadhaar Card (KYC)', 'Recent passport-size photograph'];
    const incomeProof =
      category === 'salaried'
        ? [
            'Last 3 months salary slips',
            'Last 6 months salary account bank statement',
            'Form 16 / latest ITR acknowledgement'
          ]
        : [
            'Last 2–3 years ITR with Balance Sheet & P&L',
            'Last 12 months business current bank statement',
            'GST certificate / MSME / Shop Act registration'
          ];
    return [...common, ...incomeProof, ...config.extraDocs];
  }, [category, config.extraDocs]);

  const statusMeta = {
    empty: {
      text: 'Enter Required Values to Calculate',
      className: 'bg-white/5 border-white/15 text-gray-200',
      icon: Info
    },
    strong: {
      text: 'Strong Eligibility Profile',
      className: 'bg-emerald-500/15 border-emerald-400/30 text-emerald-300',
      icon: CheckCircle2
    },
    moderate: {
      text: 'Moderate Eligibility · Room to Optimize',
      className: 'bg-amber-500/15 border-amber-400/30 text-amber-300',
      icon: Info
    },
    tight: {
      text: 'High Existing EMI · Consider Co-Applicant',
      className: 'bg-orange-500/15 border-orange-400/30 text-orange-300',
      icon: AlertCircle
    },
    ineligible: {
      text: 'Existing EMIs Exceed Max Limit',
      className: 'bg-red-500/15 border-red-400/30 text-red-300',
      icon: AlertCircle
    }
  }[results.status];

  const StatusIcon = statusMeta.icon;

  return (
    <div
      id={id}
      className="bg-[#0b132c] border border-white/12 rounded-2xl shadow-2xl overflow-hidden text-white w-full"
    >
      {/* Header */}
      <div className="bg-gradient-to-r from-[#0e1a3a] to-[#0b132c] px-4 sm:px-6 py-4 border-b border-white/10 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-brand-gold/15 border border-brand-gold/25 flex items-center justify-center shrink-0">
            <Calculator className="text-brand-gold" size={18} />
          </div>
          <div className="min-w-0 text-left">
            <h3
              className={`font-bold text-white leading-tight truncate ${
                compactHeader ? 'text-base' : 'text-base sm:text-lg'
              }`}
            >
              Loan Eligibility Calculator
            </h3>
            <p className="text-xs text-gray-300 truncate">
              Select options from dropdowns &amp; enter your values
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="text-xs font-medium text-gray-300 hover:text-brand-gold flex items-center gap-1.5 px-2.5 py-2 rounded-lg hover:bg-white/5 transition-colors cursor-pointer shrink-0 min-h-[40px]"
          title="Clear and reset fields"
        >
          <RotateCcw size={14} />
          <span className="hidden sm:inline">Reset</span>
        </button>
      </div>

      <div className="p-4 sm:p-6 space-y-5 text-left">
        {/* Dropdown Row: Loan Type & Applicant Category */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Loan Type Dropdown */}
          <div className="space-y-1.5">
            <label htmlFor={`${id}-loan-type`} className="text-xs font-semibold text-gray-200 block">
              Loan Type <span className="text-brand-gold">*</span>
            </label>
            <div className="relative">
              <select
                id={`${id}-loan-type`}
                value={loanKey}
                onChange={(e) => handleSelectLoan(e.target.value as CalculatorLoanKey)}
                className="w-full min-h-[46px] appearance-none bg-[#070d20] border border-white/20 hover:border-white/35 focus:border-brand-gold focus:ring-2 focus:ring-brand-gold/25 rounded-xl pl-3.5 pr-10 text-sm font-semibold text-white outline-none transition-colors cursor-pointer"
              >
                {LOAN_ORDER.map((key) => (
                  <option key={key} value={key} className="bg-[#0b132c] text-white">
                    {LOAN_CONFIGS[key].label}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={18}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-brand-gold"
              />
            </div>
            <p className="text-[11px] text-gray-400">{config.ltvNote}</p>
          </div>

          {/* Applicant Category Dropdown */}
          <div className="space-y-1.5">
            <label htmlFor={`${id}-category`} className="text-xs font-semibold text-gray-200 block">
              Applicant Category <span className="text-brand-gold">*</span>
            </label>
            <div className="relative">
              <select
                id={`${id}-category`}
                value={category}
                onChange={(e) => setCategory(e.target.value as ApplicantCategory)}
                className="w-full min-h-[46px] appearance-none bg-[#070d20] border border-white/20 hover:border-white/35 focus:border-brand-gold focus:ring-2 focus:ring-brand-gold/25 rounded-xl pl-3.5 pr-10 text-sm font-semibold text-white outline-none transition-colors cursor-pointer"
              >
                <option value="salaried" className="bg-[#0b132c] text-white">
                  Salaried
                </option>
                <option value="self-employed" className="bg-[#0b132c] text-white">
                  Self-Employed / Business
                </option>
              </select>
              <ChevronDown
                size={18}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-brand-gold"
              />
            </div>
            <p className="text-[11px] text-gray-400">
              Max FOIR norm: up to {Math.round(config.maxFoirCap * 100)}% of income
            </p>
          </div>
        </div>

        {/* Manual Input Fields */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Monthly Income */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor={`${id}-income`} className="text-xs font-semibold text-gray-200">
                {category === 'salaried' ? 'Monthly Income (Net)' : 'Avg. Monthly Income'}{' '}
                <span className="text-brand-gold">*</span>
              </label>
              {parsedIncome > 0 && (
                <span className="text-[11px] text-brand-gold tabular-nums">
                  {formatIndianShort(parsedIncome)}
                </span>
              )}
            </div>
            <div className="flex items-center bg-[#070d20] border border-white/20 hover:border-white/35 focus-within:border-brand-gold focus-within:ring-2 focus-within:ring-brand-gold/25 rounded-xl px-3.5 min-h-[46px] transition-colors">
              <span className="text-brand-gold font-bold text-sm mr-2">₹</span>
              <input
                id={`${id}-income`}
                type="number"
                inputMode="numeric"
                min={0}
                value={monthlyIncome}
                onChange={(e) => setMonthlyIncome(e.target.value)}
                placeholder="Enter monthly income (e.g. 75000)"
                className="w-full bg-transparent text-white placeholder:text-gray-500 font-semibold text-sm sm:text-base focus:outline-none no-spin tabular-nums"
              />
            </div>
          </div>

          {/* Existing Monthly EMIs */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor={`${id}-existing-emi`} className="text-xs font-semibold text-gray-200">
                Existing Monthly EMIs
              </label>
              {parsedExistingEmi > 0 && (
                <span className="text-[11px] text-gray-300 tabular-nums">
                  {formatINR(parsedExistingEmi)}
                </span>
              )}
            </div>
            <div className="flex items-center bg-[#070d20] border border-white/20 hover:border-white/35 focus-within:border-brand-gold focus-within:ring-2 focus-within:ring-brand-gold/25 rounded-xl px-3.5 min-h-[46px] transition-colors">
              <span className="text-brand-gold font-bold text-sm mr-2">₹</span>
              <input
                id={`${id}-existing-emi`}
                type="number"
                inputMode="numeric"
                min={0}
                value={existingEmi}
                onChange={(e) => setExistingEmi(e.target.value)}
                placeholder="Enter total EMIs (0 if none)"
                className="w-full bg-transparent text-white placeholder:text-gray-500 font-semibold text-sm sm:text-base focus:outline-none no-spin tabular-nums"
              />
            </div>
          </div>

          {/* Interest Rate */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor={`${id}-rate`} className="text-xs font-semibold text-gray-200">
                Interest Rate (p.a.) <span className="text-brand-gold">*</span>
              </label>
              <span className="text-[11px] text-gray-400 tabular-nums">
                Typical: {config.defaultRate}%
              </span>
            </div>
            <div className="flex items-center bg-[#070d20] border border-white/20 hover:border-white/35 focus-within:border-brand-gold focus-within:ring-2 focus-within:ring-brand-gold/25 rounded-xl px-3.5 min-h-[46px] transition-colors">
              <input
                id={`${id}-rate`}
                type="number"
                inputMode="decimal"
                min={0}
                max={40}
                step="0.05"
                value={interestRate}
                onChange={(e) => setInterestRate(e.target.value)}
                placeholder={`e.g. ${config.defaultRate}`}
                className="w-full bg-transparent text-white placeholder:text-gray-500 font-semibold text-sm sm:text-base focus:outline-none no-spin tabular-nums"
              />
              <span className="text-brand-gold font-bold text-sm ml-2">%</span>
            </div>
          </div>

          {/* Loan Tenure */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor={`${id}-tenure`} className="text-xs font-semibold text-gray-200">
                Loan Tenure <span className="text-brand-gold">*</span>
              </label>
              <span className="text-[11px] text-gray-400 tabular-nums">
                Up to {config.maxTenure} yrs
              </span>
            </div>
            <div className="flex items-center bg-[#070d20] border border-white/20 hover:border-white/35 focus-within:border-brand-gold focus-within:ring-2 focus-within:ring-brand-gold/25 rounded-xl px-3.5 min-h-[46px] transition-colors">
              <input
                id={`${id}-tenure`}
                type="number"
                inputMode="numeric"
                min={1}
                max={35}
                step="1"
                value={tenure}
                onChange={(e) => setTenure(e.target.value)}
                placeholder={`e.g. ${config.defaultTenure}`}
                className="w-full bg-transparent text-white placeholder:text-gray-500 font-semibold text-sm sm:text-base focus:outline-none no-spin tabular-nums"
              />
              <span className="text-brand-gold font-bold text-xs ml-2 whitespace-nowrap">Years</span>
            </div>
          </div>
        </div>

        {/* Eligibility Result Summary */}
        <div className="bg-gradient-to-br from-[#101c42] to-[#0a132e] border border-white/12 rounded-2xl p-4 sm:p-5 space-y-4">
          <div
            className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-semibold ${statusMeta.className}`}
          >
            <StatusIcon size={14} className="shrink-0" />
            <span>{statusMeta.text}</span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4 border-b border-white/10">
            <div>
              <p className="text-xs text-gray-300 font-medium">Maximum Eligible Loan Amount</p>
              <p className="text-3xl sm:text-4xl font-extrabold text-brand-gold tracking-tight tabular-nums mt-0.5 leading-none">
                {formatINR(results.eligibleLoan)}
              </p>
            </div>
            {results.eligibleLoan > 0 && (
              <p className="text-xs sm:text-sm font-semibold text-gray-200 tabular-nums">
                {formatIndianShort(results.eligibleLoan)} · {parsedTenure} yrs @ {parsedRate}%
              </p>
            )}
          </div>

          {/* Detailed Breakdown Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-left">
            <div>
              <p className="text-[11px] text-gray-400">Available EMI</p>
              <p className="text-sm sm:text-base font-bold text-white tabular-nums mt-0.5">
                {formatINR(results.availableEmi)}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-gray-400">Total Interest</p>
              <p className="text-sm sm:text-base font-bold text-white tabular-nums mt-0.5">
                {formatIndianShort(results.totalInterest)}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-gray-400">Total Repayment</p>
              <p className="text-sm sm:text-base font-bold text-white tabular-nums mt-0.5">
                {formatIndianShort(results.totalRepayment)}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-gray-400">FOIR Allowed</p>
              <p className="text-sm sm:text-base font-bold text-brand-gold tabular-nums mt-0.5">
                {results.foirPercent}%
              </p>
            </div>
          </div>

          {/* Monthly Income Allocation Bar */}
          {parsedIncome > 0 && (
            <div className="space-y-2 pt-2 border-t border-white/10">
              <div className="flex items-center justify-between text-[11px] text-gray-300">
                <span>Monthly Income Allocation</span>
                <span className="tabular-nums font-medium">{formatINR(parsedIncome)}/mo</span>
              </div>
              <div className="h-2.5 w-full bg-white/10 rounded-full overflow-hidden flex">
                <div
                  className="bg-amber-500 h-full transition-all duration-300"
                  style={{ width: `${Math.min(100, results.existingRatio)}%` }}
                  title={`Existing EMIs: ${formatINR(parsedExistingEmi)}`}
                />
                <div
                  className="bg-brand-gold h-full transition-all duration-300"
                  style={{ width: `${Math.min(100, results.newEmiRatio)}%` }}
                  title={`Eligible New EMI: ${formatINR(results.availableEmi)}`}
                />
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-gray-300 tabular-nums">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-sm bg-amber-500 shrink-0" />
                  Existing EMI: {formatINR(parsedExistingEmi)} ({results.existingRatio.toFixed(0)}%)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-sm bg-brand-gold shrink-0" />
                  New EMI: {formatINR(results.availableEmi)} ({results.newEmiRatio.toFixed(0)}%)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-sm bg-white/25 shrink-0" />
                  In-hand left: {formatINR(results.remainingIncome)}
                </span>
              </div>
            </div>
          )}

          {/* Smart Suggestions */}
          {results.suggestions.length > 0 && (
            <div className="pt-3 border-t border-white/10 space-y-1.5">
              <p className="text-xs font-semibold text-brand-gold">Advisor Insights</p>
              <ul className="space-y-1.5 text-xs text-gray-200 leading-relaxed">
                {results.suggestions.map((tip, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-brand-gold mt-0.5 shrink-0" aria-hidden="true">•</span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Terms Snapshot */}
          <div className="pt-3 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-gray-300">
            <div>
              <span className="text-gray-400">Est. Processing Fee: </span>
              <span className="text-white font-medium">{config.processingFee}</span>
            </div>
            <div>
              <span className="text-gray-400">Typical Approval: </span>
              <span className="text-white font-medium">{config.typicalApproval}</span>
            </div>
          </div>
        </div>

        {/* Expandable Required Documents */}
        <div className="border border-white/10 rounded-xl overflow-hidden bg-white/[0.02]">
          <button
            type="button"
            onClick={() => setShowDocs((prev) => !prev)}
            className="w-full px-4 py-3 min-h-[44px] flex items-center justify-between gap-2 text-left hover:bg-white/5 transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-gray-100">
              <FileText size={15} className="text-brand-gold shrink-0" />
              <span>
                Required Documents ({category === 'salaried' ? 'Salaried' : 'Self-Employed'} ·{' '}
                {config.shortLabel})
              </span>
            </span>
            {showDocs ? (
              <ChevronUp size={16} className="text-gray-300 shrink-0" />
            ) : (
              <ChevronDown size={16} className="text-gray-300 shrink-0" />
            )}
          </button>
          {showDocs && (
            <div className="px-4 pb-4 pt-1 border-t border-white/10">
              <ul className="space-y-2 text-xs text-gray-200 mt-2">
                {requiredDocs.map((docItem, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 size={14} className="text-emerald-400 shrink-0 mt-0.5" />
                    <span>{docItem}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Primary CTA */}
        <button
          type="button"
          onClick={() => setIsBankRatesOpen(true)}
          className="w-full min-h-[48px] bg-brand-gold hover:bg-yellow-400 text-brand-blue font-bold py-3.5 px-5 rounded-xl transition-all active:scale-[0.99] shadow-lg flex items-center justify-center gap-2 text-sm sm:text-base cursor-pointer"
        >
          <Landmark size={18} className="shrink-0" />
          <span>Check Bank-Wise Interest Rates ({config.shortLabel})</span>
        </button>

        <p className="text-[11px] text-gray-400 text-center leading-relaxed">
          Estimates are indicative based on standard bank FOIR norms. Final sanction depends on CIBIL score, age, property/vehicle valuation, and lender policy.
        </p>
      </div>

      <BankInterestRatesModal
        isOpen={isBankRatesOpen}
        onClose={() => setIsBankRatesOpen(false)}
        initialLoanKey={loanKey}
        eligibleAmount={results.eligibleLoan}
        tenureYears={parsedTenure}
        onLeadCapture={onBankRateLead}
        onSelectBankApply={({ loanKey: chosenKey, name, phone }) => {
          const chosenConfig = LOAN_CONFIGS[chosenKey];
          onApplyClick({
            loanType: chosenConfig.formLoanType,
            occupation: category === 'salaried' ? 'Salary' : 'Business',
            income: parsedIncome > 0 ? String(parsedIncome) : '',
            eligibleAmount: chosenKey === loanKey ? results.eligibleLoan : 0,
            monthlyEmi: chosenKey === loanKey ? results.availableEmi : 0,
            tenure: chosenKey === loanKey ? parsedTenure : chosenConfig.defaultTenure,
            interestRate: chosenKey === loanKey ? parsedRate : chosenConfig.defaultRate,
            applicantName: name,
            applicantPhone: phone
          });
        }}
      />
    </div>
  );
}
