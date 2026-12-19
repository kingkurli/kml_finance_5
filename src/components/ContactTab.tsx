import React from 'react';
import {
  Phone,
  Mail,
  Clock,
  MapPin,
  MessageCircle,
  Globe,
  ClipboardCheck,
  Loader2,
  ChevronRight,
  ShieldCheck,
  Building
} from 'lucide-react';

interface ContactTabProps {
  leadForm: {
    name: string;
    phone: string;
    service: string;
    city: string;
  };
  setLeadForm: React.Dispatch<
    React.SetStateAction<{
      name: string;
      phone: string;
      service: string;
      city: string;
    }>
  >;
  isSubmittingLead: boolean;
  leadStatusMsg: string;
  formSubmitted: boolean;
  handleLeadSubmit: (e: React.FormEvent) => void;
}

export default function ContactTab({
  leadForm,
  setLeadForm,
  isSubmittingLead,
  leadStatusMsg,
  formSubmitted,
  handleLeadSubmit
}: ContactTabProps) {
  const contactMethods = [
    {
      icon: Phone,
      title: 'Call Us',
      value: '+91 79774 79299',
      href: 'tel:+917977479299',
      desc: 'Speak directly with a loan advisor',
      color: 'bg-blue-50 text-blue-700 border-blue-200'
    },
    {
      icon: MessageCircle,
      title: 'WhatsApp Chat',
      value: '+91 79774 79299',
      href: 'https://wa.me/917977479299',
      desc: 'Share basic details or document checklists',
      color: 'bg-emerald-50 text-emerald-700 border-emerald-200'
    },
    {
      icon: Mail,
      title: 'Email Assistance',
      value: 'kml.finance.1@gmail.com',
      href: 'mailto:kml.finance.1@gmail.com',
      desc: 'Send loan queries or corporate requests',
      color: 'bg-amber-50 text-amber-800 border-amber-200'
    }
  ];

  return (
    <div id="contact-tab-view" className="space-y-12 sm:space-y-16 py-4 sm:py-8">
      {/* Header */}
      <div className="rounded-2xl bg-brand-blue text-white p-6 sm:p-10 md:p-12 shadow-lg">
        <div className="max-w-3xl space-y-4 text-left">
          <p className="text-xs sm:text-sm font-semibold text-brand-gold">
            Loan Desk &amp; Support
          </p>
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-balance">
            Let&apos;s Discuss Your Loan
          </h1>
          <p className="text-gray-300 text-sm sm:text-base md:text-lg leading-relaxed">
            Have questions about interest rates, eligibility calculation, co-applicant options, or document checklists? Reach out directly or request a free callback below.
          </p>
        </div>
      </div>

      {/* Contact Channels */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 text-left">
        {contactMethods.map((cm, idx) => {
          const Icon = cm.icon;
          return (
            <a
              key={idx}
              href={cm.href}
              target={cm.href.startsWith('http') ? '_blank' : undefined}
              rel={cm.href.startsWith('http') ? 'noreferrer' : undefined}
              className={`border p-5 sm:p-6 rounded-2xl hover:shadow-md transition-shadow block ${cm.color}`}
            >
              <div className="flex items-center gap-4">
                <div className="w-11 h-11 rounded-xl bg-white flex items-center justify-center border border-current/20 shrink-0">
                  <Icon size={22} />
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-gray-900 text-base leading-tight">{cm.title}</h3>
                  <p className="font-semibold text-sm mt-1 truncate">{cm.value}</p>
                </div>
              </div>
              <p className="text-xs text-gray-600 mt-4 leading-relaxed">{cm.desc}</p>
            </a>
          );
        })}
      </div>

      {/* Enquiry Form + Location */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch text-left">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-gray-200 p-5 sm:p-8 flex flex-col justify-center">
          <div className="border-b border-gray-100 pb-4 mb-6">
            <h3 className="font-bold text-brand-blue text-lg">Send Loan Enquiry</h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Receive a callback from our loan desk within 2 business hours
            </p>
          </div>

          {formSubmitted ? (
            <div className="text-center py-10 space-y-4">
              <div className="w-14 h-14 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto">
                <ShieldCheck size={32} />
              </div>
              <h3 className="text-2xl font-bold text-brand-blue">Enquiry Received</h3>
              <p className="text-gray-600 max-w-md mx-auto text-sm leading-relaxed">
                Your loan details have been logged. A KML Finance advisor will contact you shortly with matching options.
              </p>
            </div>
          ) : (
            <form onSubmit={handleLeadSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-gray-700 block">Full Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="Enter your name"
                    value={leadForm.name}
                    onChange={(e) => setLeadForm((prev) => ({ ...prev, name: e.target.value }))}
                    className="w-full min-h-[44px] px-4 py-2.5 border border-gray-300 rounded-lg bg-white focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/15 outline-none transition-colors text-sm"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-gray-700 block">Phone Number *</label>
                  <input
                    type="tel"
                    inputMode="tel"
                    required
                    placeholder="e.g. +91 9876543210"
                    value={leadForm.phone}
                    onChange={(e) => setLeadForm((prev) => ({ ...prev, phone: e.target.value }))}
                    className="w-full min-h-[44px] px-4 py-2.5 border border-gray-300 rounded-lg bg-white focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/15 outline-none transition-colors text-sm"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-gray-700 block">Loan Type</label>
                  <div className="relative">
                    <select
                      value={leadForm.service}
                      onChange={(e) => setLeadForm((prev) => ({ ...prev, service: e.target.value }))}
                      className="w-full min-h-[44px] px-4 py-2.5 border border-gray-300 rounded-lg bg-white focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/15 outline-none transition-colors appearance-none text-gray-800 text-sm font-medium pr-10"
                    >
                      <option value="">Select Loan Type</option>
                      <option value="Home Loan">Home Loan</option>
                      <option value="Loan Against Property">Loan Against Property</option>
                      <option value="Car Loan">Car Loan</option>
                      <option value="Gold Loan">Gold Loan</option>
                      <option value="Personal Loan">Personal Loan</option>
                      <option value="Business Loan">Business Loan</option>
                      <option value="Education Loan">Education Loan</option>
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-500">
                      <ChevronRight className="transform rotate-90" size={16} />
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-gray-700 block">City</label>
                  <input
                    type="text"
                    placeholder="Your city"
                    value={leadForm.city}
                    onChange={(e) => setLeadForm((prev) => ({ ...prev, city: e.target.value }))}
                    className="w-full min-h-[44px] px-4 py-2.5 border border-gray-300 rounded-lg bg-white focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/15 outline-none transition-colors text-sm"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmittingLead}
                className="w-full min-h-[48px] bg-brand-gold hover:bg-yellow-400 disabled:bg-slate-300 disabled:text-slate-500 disabled:cursor-not-allowed text-brand-blue font-bold py-3.5 rounded-xl mt-2 flex items-center justify-center gap-2 transition-all active:scale-[0.99] text-sm cursor-pointer"
              >
                {isSubmittingLead ? (
                  <>
                    <Loader2 className="animate-spin text-brand-blue" size={18} />
                    <span>Submitting...</span>
                  </>
                ) : (
                  <>
                    <span>Request Free Callback</span>
                    <ClipboardCheck size={18} />
                  </>
                )}
              </button>

              {leadStatusMsg && (
                <p
                  className={`text-xs font-semibold mt-2 text-center ${
                    leadStatusMsg.startsWith('Error') ? 'text-red-600' : 'text-brand-blue'
                  }`}
                >
                  {leadStatusMsg}
                </p>
              )}
            </form>
          )}
        </div>

        <div className="lg:col-span-5 bg-brand-blue text-white rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
          <div className="space-y-5">
            <div className="flex items-center gap-2.5">
              <MapPin className="text-brand-gold" size={20} />
              <h3 className="font-bold text-white text-lg">Location Details</h3>
            </div>

            <div className="space-y-4 text-xs sm:text-sm text-gray-300">
              <div className="flex items-start gap-3">
                <Building size={16} className="text-brand-gold shrink-0 mt-0.5" />
                <span>
                  First Floor, Shop No 7,
                  <br />
                  Near Allen Coaching, Piprali Road,
                  <br />
                  Sikar Rajasthan-332001
                </span>
              </div>
              <div className="flex items-center gap-3 pt-3 border-t border-white/10">
                <Clock size={16} className="text-brand-gold shrink-0" />
                <span>Monday – Saturday: 9:00 AM – 7:00 PM</span>
              </div>
              <div className="flex items-center gap-3 pt-3 border-t border-white/10">
                <Globe size={16} className="text-brand-gold shrink-0" />
                <span>www.kmlfinance.com</span>
              </div>
            </div>
          </div>

          <div className="mt-8 rounded-xl border border-white/15 overflow-hidden p-6 bg-white/5 flex flex-col items-center justify-center text-center space-y-2.5">
            <div className="w-10 h-10 rounded-full bg-brand-gold text-brand-blue flex items-center justify-center">
              <MapPin size={20} />
            </div>
            <span className="text-white font-bold text-sm">KML Finance — Sikar</span>
            <span className="text-gray-300 text-xs">Piprali Road, Near Allen Coaching</span>
            <a
              href="https://maps.google.com/?q=Piprali+Road+Sikar"
              target="_blank"
              rel="noreferrer"
              className="mt-2 min-h-[40px] inline-flex items-center bg-white/10 hover:bg-white/20 border border-white/15 text-white font-semibold px-4 py-2 rounded-lg text-xs transition-colors"
            >
              Open in Google Maps
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
