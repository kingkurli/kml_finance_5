import {
  TrendingUp,
  ShieldCheck,
  MapPin,
  Mail,
  Phone,
  Clock,
  Building,
  Target,
  Award
} from 'lucide-react';

export default function AboutTab() {
  const milestones = [
    { label: 'Years of Advisory', value: '5+ Years' },
    { label: 'Borrowers Guided', value: '1,500+' },
    { label: 'Total Loan Disbursals', value: '₹50 Cr+' },
    { label: 'Bank & NBFC Partners', value: '25+ Lenders' }
  ];

  const values = [
    {
      icon: ShieldCheck,
      title: 'Absolute Integrity',
      desc: 'Complete transparency on interest rates, processing fees, and repayment terms—no hidden charges or false promises.'
    },
    {
      icon: TrendingUp,
      title: 'Tailored Loan Structuring',
      desc: 'We match your monthly income, existing EMIs, and tenure goals to the right lender so your approval odds stay strong.'
    },
    {
      icon: Clock,
      title: 'Fast Turnaround',
      desc: 'Streamlined paperwork and direct lender coordination reduce delays so your funds are disbursed on schedule.'
    }
  ];

  return (
    <div id="about-tab-view" className="space-y-12 sm:space-y-16 py-4 sm:py-8">
      {/* Header */}
      <div className="rounded-2xl bg-brand-blue text-white p-6 sm:p-10 md:p-12 shadow-lg">
        <div className="max-w-3xl space-y-4 text-left">
          <p className="text-xs sm:text-sm font-semibold text-brand-gold">
            Established in Sikar, Rajasthan
          </p>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-balance">
            About KML Finance
          </h1>
          <p className="text-gray-300 text-sm sm:text-base md:text-lg leading-relaxed">
            A dedicated loan advisory built for families, salaried professionals, and business owners. We simplify Home Loans, Loan Against Property, Car Loans, and Personal Loans under one roof.
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {milestones.map((st, idx) => (
          <div
            key={idx}
            className="bg-white border border-gray-200 p-5 sm:p-6 rounded-2xl text-center"
          >
            <span className="text-2xl sm:text-3xl font-extrabold text-brand-blue block tabular-nums">
              {st.value}
            </span>
            <span className="text-xs text-gray-600 font-medium mt-1.5 block">{st.label}</span>
          </div>
        ))}
      </div>

      {/* Background & Mission */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-start">
        <div className="space-y-5 text-left">
          <p className="text-brand-orange font-semibold text-xs sm:text-sm">Our Background</p>
          <h2 className="text-2xl sm:text-3xl font-bold text-brand-blue leading-tight text-balance">
            Focused Exclusively on Smarter Borrowing.
          </h2>
          <p className="text-gray-600 text-sm sm:text-base leading-relaxed">
            Applying for a loan often means visiting multiple bank branches, comparing fine-print interest rates, and facing unnecessary credit inquiries. KML Finance brings clarity to the process by evaluating your eligibility upfront before a single file is submitted.
          </p>
          <p className="text-gray-600 text-sm sm:text-base leading-relaxed">
            Through partnerships with leading public sector banks, private banks, and NBFCs, we connect salaried and self-employed borrowers in Sikar and across Rajasthan with the most suitable loan option, guided end-to-end by an experienced advisor.
          </p>
        </div>

        <div className="bg-slate-50 rounded-2xl p-6 sm:p-8 border border-gray-200 space-y-6 text-left">
          <div className="flex gap-4">
            <div className="w-11 h-11 rounded-xl bg-blue-100 text-brand-blue flex items-center justify-center shrink-0">
              <Target size={22} />
            </div>
            <div>
              <h3 className="font-bold text-brand-blue text-lg">Our Mission</h3>
              <p className="text-sm text-gray-600 mt-1.5 leading-relaxed">
                To make responsible credit transparent and accessible—helping households buy homes, unlock property equity, purchase vehicles, and meet personal milestones without confusion.
              </p>
            </div>
          </div>

          <div className="flex gap-4 pt-6 border-t border-gray-200">
            <div className="w-11 h-11 rounded-xl bg-emerald-100 text-brand-green flex items-center justify-center shrink-0">
              <Award size={22} />
            </div>
            <div>
              <h3 className="font-bold text-brand-blue text-lg">Our Vision</h3>
              <p className="text-sm text-gray-600 mt-1.5 leading-relaxed">
                To be Rajasthan’s most trusted loan advisory desk, recognized for honest eligibility guidance, competitive lender matching, and prompt personal support.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Core Values */}
      <div className="space-y-8">
        <div className="text-left sm:text-center max-w-2xl sm:mx-auto">
          <h2 className="text-2xl sm:text-3xl font-bold text-brand-blue">Our Core Values</h2>
          <p className="text-gray-600 mt-2 text-sm sm:text-base">
            Principles that guide every borrower consultation.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
          {values.map((vl, idx) => {
            const Icon = vl.icon;
            return (
              <div
                key={idx}
                className="bg-white border border-gray-200 p-6 sm:p-8 rounded-2xl"
              >
                <div className="w-11 h-11 rounded-xl bg-blue-50 text-brand-blue flex items-center justify-center mb-5">
                  <Icon size={22} />
                </div>
                <h3 className="font-bold text-brand-blue text-lg mb-2.5 leading-tight">{vl.title}</h3>
                <p className="text-sm text-gray-600 leading-relaxed">{vl.desc}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Sikar Office */}
      <div className="bg-brand-blue text-white p-6 sm:p-10 md:p-12 rounded-2xl flex flex-col lg:flex-row gap-8 lg:gap-10 items-start lg:items-center justify-between text-left">
        <div className="space-y-3 max-w-xl">
          <p className="text-xs sm:text-sm text-brand-gold font-semibold inline-flex items-center gap-1.5">
            <Building size={15} /> Visit Our Regional Office
          </p>
          <h3 className="text-2xl font-bold leading-tight">Sikar Head Office</h3>
          <p className="text-gray-300 text-sm leading-relaxed">
            Prefer a face-to-face discussion or have documents ready for review? Visit our office on Piprali Road, Sikar, Monday through Saturday.
          </p>
        </div>

        <div className="bg-white/5 border border-white/10 p-5 sm:p-6 rounded-xl space-y-4 shrink-0 w-full lg:w-96 text-xs sm:text-sm text-gray-200">
          <div className="flex items-start gap-3">
            <MapPin size={16} className="text-brand-gold shrink-0 mt-0.5" />
            <span>First Floor, Shop No 7, Near Allen Coaching, Piprali Road, Sikar Rajasthan-332001</span>
          </div>
          <div className="flex items-center gap-3 border-t border-white/10 pt-3">
            <Phone size={16} className="text-brand-gold shrink-0" />
            <a href="tel:+917977479299" className="hover:text-brand-gold transition-colors">
              +91 79774 79299
            </a>
          </div>
          <div className="flex items-center gap-3 border-t border-white/10 pt-3">
            <Mail size={16} className="text-brand-gold shrink-0" />
            <a href="mailto:kml.finance.1@gmail.com" className="hover:text-brand-gold transition-colors break-all">
              kml.finance.1@gmail.com
            </a>
          </div>
          <div className="flex items-center gap-3 border-t border-white/10 pt-3 text-xs text-gray-300">
            <Clock size={16} className="text-brand-gold shrink-0" />
            <span>Mon – Sat: 9:00 AM – 7:00 PM (Sunday Closed)</span>
          </div>
        </div>
      </div>
    </div>
  );
}
