import {
  HandCoins,
  CircleCheck,
  TrendingUp,
  ShieldCheck,
  Clock,
  ArrowRight,
  Briefcase,
  Home,
  Building2,
  Car,
  Gem,
  GraduationCap,
  FileText
} from 'lucide-react';
import LoanEligibilityCalculator, {
  type CalculatorLoanKey,
  type EligibilityApplyPayload
} from './LoanEligibilityCalculator';
import type { LoanCategoryType } from '../types';

interface LoansTabProps {
  onApplyClick: (loanType: LoanCategoryType, payload?: EligibilityApplyPayload) => void;
  onBankRateLead?: (lead: { name: string; phone: string; loanType: LoanCategoryType }) => Promise<void> | void;
  selectedCalcKey?: CalculatorLoanKey;
}

export default function LoansTab({ onApplyClick, onBankRateLead, selectedCalcKey }: LoansTabProps) {
  const loanProducts = [
    {
      id: 'Home Loan' as const,
      calcKey: 'home' as CalculatorLoanKey,
      icon: Home,
      title: 'Home Loan',
      accentText: 'text-blue-700',
      accentBg: 'bg-blue-50',
      interest: 'Starting at 8.35% p.a.',
      tenure: 'Up to 30 Years',
      description:
        'Purchase a ready flat, construct on your own plot, or transfer your existing high-interest home loan for lower monthly EMIs.',
      features: [
        'Financing up to 80–90% of property value',
        'Long repayment tenure up to 30 years',
        'Easy balance transfer & top-up options',
        'Tax benefits under Sec 24(b) & 80C'
      ]
    },
    {
      id: 'Loan Against Property' as const,
      calcKey: 'lap' as CalculatorLoanKey,
      icon: Building2,
      title: 'Loan Against Property (LAP)',
      accentText: 'text-indigo-700',
      accentBg: 'bg-indigo-50',
      interest: 'Starting at 9.25% p.a.',
      tenure: 'Up to 15 Years',
      description:
        'Unlock high-value funds by mortgaging your residential or commercial property for business growth, education, or debt consolidation.',
      features: [
        'Loan up to 65–70% of current market value',
        'Much lower rates than unsecured loans',
        'Continue using your property as usual',
        'Available for salaried & self-employed'
      ]
    },
    {
      id: 'Car Loan' as const,
      calcKey: 'car' as CalculatorLoanKey,
      icon: Car,
      title: 'Car Loan',
      accentText: 'text-emerald-700',
      accentBg: 'bg-emerald-50',
      interest: 'Starting at 8.75% p.a.',
      tenure: 'Up to 7 Years',
      description:
        'Drive home your new or pre-owned car faster with minimal down payment, fixed predictable EMIs, and quick dealer payouts.',
      features: [
        'Up to 85–90% on-road financing',
        'Fast approval in 1–3 working days',
        'Attractive rates for new & used cars',
        'Minimal paperwork & doorstep pickup'
      ]
    },
    {
      id: 'Gold Loan' as const,
      calcKey: 'gold' as CalculatorLoanKey,
      icon: Gem,
      title: 'Gold Loan',
      accentText: 'text-yellow-700',
      accentBg: 'bg-yellow-50',
      interest: 'Starting at 8.85% p.a.',
      tenure: 'Up to 3 Years',
      description:
        'Instant cash against your gold jewellery with minimal documentation, safe bank vault storage, and flexible repayment options.',
      features: [
        'Up to 75% of gold value (per RBI LTV norms)',
        'Same-day disbursal in just 2–4 hours',
        'Insured bank/NBFC locker safekeeping',
        'Zero heavy income proof requirement'
      ]
    },
    {
      id: 'Personal' as const,
      calcKey: 'personal' as CalculatorLoanKey,
      icon: HandCoins,
      title: 'Personal Loan',
      accentText: 'text-amber-700',
      accentBg: 'bg-amber-50',
      interest: 'Starting at 10.25% p.a.',
      tenure: 'Up to 5 Years',
      description:
        'Unsecured funding for medical needs, wedding expenses, home renovation, or debt consolidation with no collateral required.',
      features: [
        'No collateral or guarantor required',
        'Disbursal in 24–48 business hours',
        'Flexible tenures from 1 to 5 years',
        'Simple online eligibility check'
      ]
    },
    {
      id: 'Business' as const,
      calcKey: undefined,
      icon: Briefcase,
      title: 'Business Loan',
      accentText: 'text-slate-800',
      accentBg: 'bg-slate-100',
      interest: 'Starting at 11.00% p.a.',
      tenure: 'Up to 5 Years',
      description:
        'Expand inventory, upgrade equipment, or bridge working capital gaps with collateral-free business credit tailored to your cashflow.',
      features: [
        'Unsecured business funding up to ₹50 Lakh',
        'Repayment matched to business cashflow',
        'Minimum 1–2 years business vintage',
        'Interest expense eligible for tax deduction'
      ]
    },
    {
      id: 'Education' as const,
      calcKey: undefined,
      icon: GraduationCap,
      title: 'Education Loan',
      accentText: 'text-blue-800',
      accentBg: 'bg-blue-50',
      interest: 'Starting at 8.50% p.a.',
      tenure: 'Up to 15 Years',
      description:
        'Fund higher studies in India or abroad covering tuition fees, hostel accommodation, books, and study essentials.',
      features: [
        'Covers top Indian & overseas universities',
        'Moratorium during course duration',
        'Co-applicant options for parents/guardians',
        'Tax deduction on interest under Sec 80E'
      ]
    }
  ];

  return (
    <div id="loans-tab-view" className="space-y-12 sm:space-y-16 py-4 sm:py-8">
      {/* Header Banner */}
      <div className="rounded-2xl bg-brand-blue text-white p-6 sm:p-10 md:p-12 shadow-lg relative overflow-hidden">
        <div className="max-w-3xl space-y-4 text-left relative z-10">
          <p className="text-xs sm:text-sm font-semibold text-brand-gold">
            Dedicated Loan Advisory · Sikar &amp; Rajasthan
          </p>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-balance">
            Compare Loans &amp; Check Your Eligibility
          </h1>
          <p className="text-gray-300 text-sm sm:text-base leading-relaxed">
            We work with leading public banks, private banks, and NBFCs to help you secure competitive interest rates, transparent fees, and smooth approvals from application to disbursal.
          </p>
          <div className="flex flex-wrap gap-x-6 gap-y-2 pt-2 text-xs sm:text-sm text-gray-200">
            <span className="inline-flex items-center gap-2">
              <Clock size={16} className="text-brand-gold shrink-0" />
              24-hour eligibility assessment
            </span>
            <span className="inline-flex items-center gap-2">
              <TrendingUp size={16} className="text-brand-gold shrink-0" />
              Rates starting at 8.35% p.a.
            </span>
          </div>
        </div>
      </div>

      {/* Loan Catalog */}
      <section className="space-y-6">
        <div className="text-left sm:text-center max-w-2xl sm:mx-auto">
          <h2 className="text-2xl sm:text-3xl font-bold text-brand-blue">Our Loan Products</h2>
          <p className="text-gray-600 mt-2 text-sm sm:text-base">
            Select a loan below to apply directly or review typical rates, tenure, and benefits.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {loanProducts.map((prod) => {
            const Icon = prod.icon;
            return (
              <div
                key={prod.id}
                className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 flex flex-col justify-between text-left hover:shadow-md transition-shadow"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className={`w-11 h-11 rounded-xl ${prod.accentBg} ${prod.accentText} flex items-center justify-center shrink-0`}>
                      <Icon size={22} />
                    </div>
                    <span className="text-xs font-medium text-gray-500 tabular-nums whitespace-nowrap">
                      {prod.tenure}
                    </span>
                  </div>

                  <div>
                    <h3 className="font-bold text-brand-blue text-lg leading-tight">{prod.title}</h3>
                    <p className={`text-xs font-semibold mt-1 tabular-nums ${prod.accentText}`}>
                      {prod.interest}
                    </p>
                  </div>

                  <p className="text-gray-600 text-sm leading-relaxed">{prod.description}</p>

                  <ul className="space-y-2 text-xs text-gray-700 pt-1">
                    {prod.features.map((feat, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CircleCheck size={15} className="text-brand-gold shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-5 mt-6 border-t border-gray-100 flex items-center justify-between gap-3">
                  <span className="text-xs text-gray-500">Guided paperwork</span>
                  <button
                    type="button"
                    onClick={() => onApplyClick(prod.id)}
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-brand-blue hover:text-brand-orange transition-colors cursor-pointer min-h-[40px] whitespace-nowrap"
                  >
                    Apply Now
                    <ArrowRight size={15} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Eligibility Calculator + Document Checklist */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        <div className="lg:col-span-7">
          <LoanEligibilityCalculator
            id="loans-tab-eligibility-calculator"
            selectedLoanKey={selectedCalcKey}
            onApplyClick={(payload) => onApplyClick(payload.loanType, payload)}
            onBankRateLead={onBankRateLead}
          />
        </div>

        <div className="lg:col-span-5 bg-white rounded-2xl border border-gray-200 p-5 sm:p-7 space-y-6 text-left">
          <div className="flex items-center gap-3 border-b border-gray-100 pb-4">
            <div className="w-10 h-10 rounded-lg bg-blue-50 text-brand-blue flex items-center justify-center shrink-0">
              <FileText size={20} />
            </div>
            <div>
              <h3 className="font-bold text-brand-blue text-lg">Documentation Guide</h3>
              <p className="text-gray-500 text-xs mt-0.5">Standard checklist for faster sanction</p>
            </div>
          </div>

          <div className="space-y-5">
            <div className="space-y-2">
              <h4 className="text-sm font-bold text-gray-900">1. Basic KYC (All Applicants)</h4>
              <ul className="space-y-2 text-xs sm:text-sm text-gray-600">
                <li>PAN Card (mandatory for credit bureau check)</li>
                <li>Aadhaar Card or Passport (address proof)</li>
                <li>Recent passport-size photograph</li>
              </ul>
            </div>

            <div className="space-y-2 pt-4 border-t border-gray-100">
              <h4 className="text-sm font-bold text-gray-900">2. Salaried Applicants</h4>
              <ul className="space-y-2 text-xs sm:text-sm text-gray-600">
                <li>Salary slips for the last 3 consecutive months</li>
                <li>6 months bank statement showing salary credits</li>
                <li>Form 16 or previous year ITR filing</li>
              </ul>
            </div>

            <div className="space-y-2 pt-4 border-t border-gray-100">
              <h4 className="text-sm font-bold text-gray-900">3. Self-Employed Applicants</h4>
              <ul className="space-y-2 text-xs sm:text-sm text-gray-600">
                <li>ITR with Balance Sheet &amp; P&amp;L for last 2–3 years</li>
                <li>GST registration, MSME certificate, or shop license</li>
                <li>Last 12 months business current bank statement</li>
              </ul>
            </div>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-xs text-amber-900 flex gap-2.5 leading-relaxed">
            <ShieldCheck size={16} className="text-amber-700 shrink-0 mt-0.5" />
            <p>
              <strong>Privacy Note:</strong> Your financial documents are handled confidentially and shared only with the lender you approve.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
