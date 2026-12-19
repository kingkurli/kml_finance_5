import { useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Landmark,
  Building2,
  Briefcase,
  Repeat2
} from 'lucide-react';
import type { CalculatorLoanKey } from './LoanEligibilityCalculator';

type BorrowerProfileFilter = 'all' | 'salaried' | 'self-employed' | 'bt' | 'urgent';

interface LenderCategory {
  id: string;
  icon: typeof Landmark;
  title: string;
  examples: string;
  bestFor: string;
  approvalSpeed: string;
  rateProfile: string;
  incomeFlexibility: string;
  profiles: BorrowerProfileFilter[];
  suggestedLoan: string;
  calcKey: CalculatorLoanKey;
}

const FILTER_OPTIONS: { id: BorrowerProfileFilter; label: string }[] = [
  { id: 'all', label: 'All Borrowers' },
  { id: 'salaried', label: 'Salaried' },
  { id: 'self-employed', label: 'Self-Employed' },
  { id: 'bt', label: 'Lower My EMI' },
  { id: 'urgent', label: 'Urgent Funding' }
];

const LENDER_CATEGORIES: LenderCategory[] = [
  {
    id: 'psu',
    icon: Landmark,
    title: 'Public Sector Banks',
    examples: 'SBI, Bank of Baroda, PNB & more',
    bestFor: 'Salaried applicants seeking lowest long-term interest rates & zero prepayment charges on floating home loans.',
    approvalSpeed: '7 – 12 working days',
    rateProfile: 'Lowest starting rates',
    incomeFlexibility: 'Standard ITR / salary norms',
    profiles: ['all', 'salaried', 'bt'],
    suggestedLoan: 'Home Loan',
    calcKey: 'home'
  },
  {
    id: 'private',
    icon: Building2,
    title: 'Private Sector Banks',
    examples: 'HDFC Bank, ICICI Bank, Axis, Kotak & more',
    bestFor: 'Fast digital sanctions, smooth balance transfers, car loans, and higher eligibility caps for strong CIBIL profiles.',
    approvalSpeed: '2 – 6 working days',
    rateProfile: 'Competitive + relationship discounts',
    incomeFlexibility: 'Flexible for high-income & professionals',
    profiles: ['all', 'salaried', 'self-employed', 'bt', 'urgent'],
    suggestedLoan: 'Loan Against Property',
    calcKey: 'lap'
  },
  {
    id: 'nbfc',
    icon: Briefcase,
    title: 'Housing Finance & NBFCs',
    examples: 'Leading HFCs, gold & business loan NBFCs',
    bestFor: 'Self-employed owners, cash-flow/banking-based assessment, higher LTV on property, and same-day gold loans.',
    approvalSpeed: 'Same day – 4 working days',
    rateProfile: 'Tailored to profile & collateral',
    incomeFlexibility: 'Assesses GST, bank statements & assets',
    profiles: ['all', 'self-employed', 'urgent'],
    suggestedLoan: 'Gold Loan',
    calcKey: 'gold'
  }
];

const PROCESS_STEPS = [
  {
    num: '01.',
    title: 'Check Eligibility First',
    desc: 'Use our calculator to estimate your borrowing power before submitting any formal bank application.'
  },
  {
    num: '02.',
    title: 'Match Right Lenders',
    desc: 'We shortlist 2–3 suitable public banks, private banks, or NBFCs so you avoid unnecessary CIBIL rejections.'
  },
  {
    num: '03.',
    title: 'One Clean Document File',
    desc: 'Submit your KYC and income papers once. Our team coordinates verification, legal checks, and queries.'
  },
  {
    num: '04.',
    title: 'Sanction & Disbursal',
    desc: 'Review final rate, fees, and EMI terms transparently before signing with your chosen lender.'
  }
];

const BORROWER_FAQS = [
  {
    q: 'Does KML Finance charge a fee for loan consultation?',
    a: 'No. Checking eligibility, comparing lending partners, and submitting a loan enquiry through KML Finance is free for borrowers. Standard bank processing or legal fees apply only directly with the lender you choose.'
  },
  {
    q: 'Will checking my eligibility affect my CIBIL score?',
    a: 'No. Using the eligibility calculator or speaking with our advisor does not trigger a hard credit enquiry. We shortlist lenders that fit your profile first so you avoid multiple unnecessary bank rejections.'
  },
  {
    q: 'I am self-employed or have lower ITR — can I still get a loan?',
    a: 'Yes. Different banks and NBFCs use different assessment methods such as banking turnover, GST returns, business vintage, or property/gold collateral. We match your case with lenders most likely to approve.'
  },
  {
    q: 'Can you help reduce the EMI on my existing loan?',
    a: 'Yes. Through a Balance Transfer, we compare lower-rate lenders against your current rate, factoring in switching fees so you only move when the net interest savings make clear sense.'
  },
  {
    q: 'How long does loan approval usually take?',
    a: 'Gold loans can disburse the same day. Personal and car loans generally take 1–3 working days. Home loans and Loan Against Property typically take 5–12 working days depending on property verification.'
  }
];

interface LenderComparisonSectionProps {
  onSelectIntent: (loanType: string, calcKey?: CalculatorLoanKey) => void;
}

export function LenderComparisonSection({ onSelectIntent }: LenderComparisonSectionProps) {
  const [activeFilter, setActiveFilter] = useState<BorrowerProfileFilter>('all');

  const visibleLenders = LENDER_CATEGORIES.filter((item) =>
    item.profiles.includes(activeFilter)
  );

  return (
    <section id="compare-lenders" className="py-14 sm:py-20 bg-[#F8F9FB] border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Section Header + Filter Controls */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl text-left">
            <p className="text-brand-orange font-semibold text-xs sm:text-sm">
              Smart Lender Matching
            </p>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-brand-blue mt-1.5 tracking-tight text-balance">
              Choose the Right Lender Type for Your Profile
            </h2>
            <p className="text-gray-600 text-sm sm:text-base mt-2.5 leading-relaxed">
              The lowest advertised rate isn&apos;t always the easiest approval. Filter by your borrower profile to see which category of lender fits best.
            </p>
          </div>

          <div
            className="flex flex-wrap gap-1.5 p-1 bg-white border border-gray-200 rounded-xl self-start lg:self-end"
            role="tablist"
            aria-label="Filter lender types by borrower profile"
          >
            {FILTER_OPTIONS.map((opt) => {
              const isActive = activeFilter === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveFilter(opt.id)}
                  className={`px-3.5 py-2 min-h-[38px] rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-brand-blue text-white shadow-sm'
                      : 'text-gray-600 hover:text-brand-blue hover:bg-gray-50'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Comparison Table / Rows */}
        <div className="bg-white rounded-2xl border border-gray-200 divide-y divide-gray-200 overflow-hidden">
          {visibleLenders.map((lender) => {
            const Icon = lender.icon;
            return (
              <div
                key={lender.id}
                className="p-5 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6 text-left hover:bg-slate-50/70 transition-colors"
              >
                <div className="flex items-start gap-4 lg:max-w-md">
                  <div className="w-11 h-11 rounded-xl bg-brand-blue/5 text-brand-blue flex items-center justify-center shrink-0 mt-0.5">
                    <Icon size={21} />
                  </div>
                  <div className="space-y-1 min-w-0">
                    <h3 className="text-lg font-bold text-brand-blue leading-tight">
                      {lender.title}
                    </h3>
                    <p className="text-xs text-gray-500">{lender.examples}</p>
                    <p className="text-sm text-gray-700 leading-relaxed pt-1">
                      {lender.bestFor}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 lg:flex-1 lg:max-w-xl pl-[60px] lg:pl-0">
                  <div>
                    <p className="text-xs text-gray-500">Rate Approach</p>
                    <p className="text-sm font-semibold text-gray-900 mt-0.5">
                      {lender.rateProfile}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Typical Speed</p>
                    <p className="text-sm font-semibold text-gray-900 mt-0.5 tabular-nums">
                      {lender.approvalSpeed}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Income Assessment</p>
                    <p className="text-sm font-semibold text-gray-900 mt-0.5">
                      {lender.incomeFlexibility}
                    </p>
                  </div>
                </div>

                <div className="pl-[60px] lg:pl-0 shrink-0">
                  <button
                    type="button"
                    onClick={() => onSelectIntent(lender.suggestedLoan, lender.calcKey)}
                    className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 bg-brand-blue hover:bg-blue-950 text-white font-semibold text-sm rounded-xl flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Match My Profile</span>
                    <ArrowRight size={15} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Balance Transfer Lead Magnet Bar */}
        <div className="bg-brand-blue text-white rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5 text-left">
          <div className="flex items-start gap-4 max-w-2xl">
            <div className="w-11 h-11 rounded-xl bg-brand-gold/15 text-brand-gold flex items-center justify-center shrink-0 mt-0.5">
              <Repeat2 size={22} />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg sm:text-xl font-bold text-white leading-tight">
                Already Paying a High-Interest Loan?
              </h3>
              <p className="text-sm text-gray-300 leading-relaxed">
                Ask our advisor to compare Balance Transfer and Top-Up options. Even a 0.50%–1.00% rate drop on a long-tenure Home Loan or LAP can save lakhs in interest.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onSelectIntent('Balance Transfer / Top-Up')}
            className="min-h-[46px] px-6 py-3 bg-brand-gold hover:bg-yellow-400 text-brand-blue font-bold text-sm rounded-xl flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Check BT Savings</span>
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </section>
  );
}

export function DsaProcessAndFaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="py-14 sm:py-20 bg-white border-t border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* 4-Step Editorial Process */}
        <div className="space-y-8">
          <div className="max-w-2xl text-left">
            <p className="text-brand-orange font-semibold text-xs sm:text-sm">How It Works</p>
            <h2 className="text-2xl sm:text-3xl font-bold text-brand-blue mt-1.5 tracking-tight text-balance">
              One Clear Path From Enquiry to Disbursal
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 text-left">
            {PROCESS_STEPS.map((step) => (
              <div key={step.num} className="pt-5 border-t border-gray-200 space-y-2">
                <p className="text-sm font-bold text-brand-orange tabular-nums">{step.num}</p>
                <h3 className="text-base sm:text-lg font-bold text-brand-blue leading-tight">
                  {step.title}
                </h3>
                <p className="text-sm text-gray-600 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Objection-Handling FAQ Accordion */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 pt-10 border-t border-gray-200 text-left">
          <div className="lg:col-span-4 space-y-2">
            <p className="text-brand-orange font-semibold text-xs sm:text-sm">Common Questions</p>
            <h2 className="text-2xl sm:text-3xl font-bold text-brand-blue tracking-tight text-balance">
              Before You Apply, Know the Facts
            </h2>
            <p className="text-sm text-gray-600 leading-relaxed pt-1">
              Straight answers on fees, CIBIL impact, documentation, and timelines so you can enquire with confidence.
            </p>
          </div>

          <div className="lg:col-span-8 divide-y divide-gray-200 border-y border-gray-200">
            {BORROWER_FAQS.map((faq, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div key={faq.q}>
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full py-4 sm:py-5 min-h-[52px] flex items-center justify-between gap-4 text-left cursor-pointer group"
                  >
                    <span className="font-semibold text-sm sm:text-base text-brand-blue group-hover:text-brand-orange transition-colors">
                      {faq.q}
                    </span>
                    {isOpen ? (
                      <ChevronUp size={18} className="text-brand-orange shrink-0" />
                    ) : (
                      <ChevronDown size={18} className="text-gray-400 shrink-0" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="pb-5 pr-6 text-sm text-gray-600 leading-relaxed">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
