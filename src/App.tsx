import { useState, FormEvent, useEffect } from 'react';
import { 
  Phone, 
  Mail, 
  Clock, 
  Globe, 
  Facebook, 
  Instagram, 
  Linkedin, 
  Menu, 
  X, 
  Timer, 
  ShieldCheck, 
  HandCoins,
  MapPin,
  CircleCheck,
  ArrowRight,
  MessageCircle,
  Calculator,
  Quote,
  Star,
  ChevronRight,
  ClipboardCheck,
  LogOut,
  Loader2,
  Settings
} from 'lucide-react';
import { googleSignIn, initAuth, logout, db } from './lib/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { saveLoanApplicationToSheets, saveConsultationToSheets, saveToGoogleAppsScript } from './lib/sheetsService';
import { LoanApplication, ConsultationApplication, LoanCategoryType } from './types';
import { User } from 'firebase/auth';

// Custom Page Tabs & Calculator
import LoansTab from './components/LoansTab';
import AboutTab from './components/AboutTab';
import ContactTab from './components/ContactTab';
import LoanEligibilityCalculator, {
  type CalculatorLoanKey,
  type EligibilityApplyPayload,
  formatINR
} from './components/LoanEligibilityCalculator';
import {
  LenderComparisonSection,
  DsaProcessAndFaqSection
} from './components/LoanDsaSections';
import heroLoanBackdrop from './assets/images/hero_loan_backdrop_1797668936216.jpg';

export default function App() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'home' | 'loans' | 'about' | 'contact'>('home');
  const [homeCalcLoanKey, setHomeCalcLoanKey] = useState<CalculatorLoanKey>('home');
  const [calcSummary, setCalcSummary] = useState<EligibilityApplyPayload | null>(null);
  
  // Google Auth & Sheets integration states
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isAuthChecking, setIsAuthChecking] = useState(true);
  
  // Apply Loan Modal state
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);
  const [loanForm, setLoanForm] = useState({
    name: '',
    age: '',
    contactNo: '',
    occupation: 'Salary' as 'Salary' | 'Business',
    loanType: 'Home Loan' as LoanCategoryType,
    income: ''
  });
  const [isSubmittingLoan, setIsSubmittingLoan] = useState(false);
  const [sheetStatusMsg, setSheetStatusMsg] = useState('');
  const [sheetUrl, setSheetUrl] = useState('');
  const [loanSubmitted, setLoanSubmitted] = useState(false);
  
  // Consultation Form state
  const [isSubmittingLead, setIsSubmittingLead] = useState(false);
  const [leadStatusMsg, setLeadStatusMsg] = useState('');

  // Google Sheets Integration Settings states
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false);
  const [googleScriptUrl, setGoogleScriptUrl] = useState(() => {
    return localStorage.getItem('kml_google_script_url') || 
           ((import.meta as any).env.VITE_GOOGLE_SCRIPT_URL as string) || 
           'https://script.google.com/macros/s/AKfycbxRr5BhogCwvuSJAU553kOKuWCtAkhEDp4K1qh85CQWMOSOCVYOUpf69qAmUAlq59b6/exec';
  });
  const [integrationMode, setIntegrationMode] = useState<'central' | 'individual'>(() => {
    const savedMode = localStorage.getItem('kml_sheets_mode');
    if (savedMode === 'central' || savedMode === 'individual') return savedMode;
    return 'central';
  });
  const [loanSpreadsheetIdOrUrl, setLoanSpreadsheetIdOrUrl] = useState(() => {
    return localStorage.getItem('kml_spreadsheet_id_loan') || '';
  });
  const [consultSpreadsheetIdOrUrl, setConsultSpreadsheetIdOrUrl] = useState(() => {
    return localStorage.getItem('kml_spreadsheet_id_consultation') || '';
  });

  // Local temporary settings state for the modal
  const [tempScriptUrl, setTempScriptUrl] = useState('');
  const [tempIntegrationMode, setTempIntegrationMode] = useState<'central' | 'individual'>('central');
  const [tempLoanSpreadsheetIdOrUrl, setTempLoanSpreadsheetIdOrUrl] = useState('');
  const [tempConsultSpreadsheetIdOrUrl, setTempConsultSpreadsheetIdOrUrl] = useState('');
  const [isCopied, setIsCopied] = useState(false);
  const [isTestingConnection, setIsTestingConnection] = useState(false);
  const [connectionTestResult, setConnectionTestResult] = useState<{ status: 'success' | 'error' | null, message: string }>({ status: null, message: '' });

  // Sync temp state with actual state when modal opens
  useEffect(() => {
    if (isSettingsModalOpen) {
      setTempScriptUrl(googleScriptUrl);
      setTempIntegrationMode(integrationMode);
      setTempLoanSpreadsheetIdOrUrl(loanSpreadsheetIdOrUrl);
      setTempConsultSpreadsheetIdOrUrl(consultSpreadsheetIdOrUrl);
      setConnectionTestResult({ status: null, message: '' });
    }
  }, [isSettingsModalOpen, googleScriptUrl, integrationMode, loanSpreadsheetIdOrUrl, consultSpreadsheetIdOrUrl]);

  const handleSaveSettings = async () => {
    if (tempIntegrationMode === 'central') {
      const cleanUrl = tempScriptUrl.trim();
      if (!cleanUrl) {
        alert("Please paste your Google Apps Script Web App URL first.");
        return;
      }
      if (cleanUrl.includes('/edit') || cleanUrl.includes('/home')) {
        alert("Wait! It looks like you pasted the Google Script Editor link (ending with '/edit'). Please redeploy and copy the 'Web App URL' ending with '/exec' from the deployment popup.");
        return;
      }
      if (!cleanUrl.startsWith('https://script.google.com/')) {
        alert("Invalid URL. The Web App URL must start with 'https://script.google.com/'. Please verify and paste the correct Web App URL ending with '/exec'.");
        return;
      }
    }
    
    const finalUrl = tempScriptUrl.trim();
    const finalLoanId = tempLoanSpreadsheetIdOrUrl.trim();
    const finalConsultId = tempConsultSpreadsheetIdOrUrl.trim();
    
    localStorage.setItem('kml_google_script_url', finalUrl);
    localStorage.setItem('kml_sheets_mode', tempIntegrationMode);
    localStorage.setItem('kml_spreadsheet_id_loan', finalLoanId);
    localStorage.setItem('kml_spreadsheet_id_consultation', finalConsultId);
    
    setGoogleScriptUrl(finalUrl);
    setIntegrationMode(tempIntegrationMode);
    setLoanSpreadsheetIdOrUrl(finalLoanId);
    setConsultSpreadsheetIdOrUrl(finalConsultId);

    // Persist to Cloud Firestore for global synchronization across all visitor browsers
    if (user && user.email === 'kml.finance.1@gmail.com') {
      try {
        const configDocRef = doc(db, 'settings', 'sheetsConfig');
        await setDoc(configDocRef, {
          googleScriptUrl: finalUrl,
          integrationMode: tempIntegrationMode,
          loanSpreadsheetIdOrUrl: finalLoanId,
          consultSpreadsheetIdOrUrl: finalConsultId,
          updatedAt: new Date().toISOString()
        }, { merge: true });
        alert("Settings successfully saved and synchronized to the Cloud Database! Visitors will now write to this sheets configuration automatically.");
      } catch (err: any) {
        console.error("Failed to sync Sheets configuration to Firestore:", err);
        alert(`Settings saved locally, but failed to sync to the Cloud Database: ${err.message || 'Permission denied'}. Make sure you are signed in with the correct Admin account (kml.finance.1@gmail.com) to save to the Cloud Database.`);
      }
    } else {
      alert("Settings saved in your browser, but NOT synced to the Cloud Database because you are not signed in as the administrator (kml.finance.1@gmail.com). Please sign in using the 'Log In with Google' button inside the Sheets Admin panel to authorize cloud synchronization for all website visitors.");
    }
    
    setIsSettingsModalOpen(false);
  };

  const handleTestConnection = async () => {
    if (!tempScriptUrl) {
      setConnectionTestResult({ status: 'error', message: 'Please enter a Google Apps Script Web App URL first.' });
      return;
    }
    
    const targetUrl = tempScriptUrl.trim();
    if (targetUrl.includes('/edit') || targetUrl.includes('/home')) {
      setConnectionTestResult({ 
        status: 'error', 
        message: 'Invalid URL. You pasted the script editor link instead of the deployed "/exec" Web App URL.' 
      });
      return;
    }
    if (!targetUrl.startsWith('https://script.google.com/')) {
      setConnectionTestResult({ 
        status: 'error', 
        message: 'Invalid URL. The URL must start with https://script.google.com/' 
      });
      return;
    }

    setIsTestingConnection(true);
    setConnectionTestResult({ status: null, message: 'Sending test ping to Google Apps Script...' });

    try {
      const response = await fetch(targetUrl, {
        method: 'POST',
        mode: 'cors',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8'
        },
        body: JSON.stringify({
          type: 'ping',
          data: {
            spreadsheetId: tempLoanSpreadsheetIdOrUrl
          }
        })
      });

      if (response.ok) {
        const resData = await response.json();
        if (resData && resData.status === 'success') {
          setConnectionTestResult({
            status: 'success',
            message: resData.message || 'Connection successful!'
          });
        } else {
          setConnectionTestResult({
            status: 'error',
            message: resData.message || 'Google Script returned an error response.'
          });
        }
      } else {
        throw new Error(`Google Web App returned error status ${response.status}: ${response.statusText}`);
      }
    } catch (err: any) {
      console.warn("CORS ping failed, attempting no-cors fallback...", err);
      try {
        await fetch(targetUrl, {
          method: 'POST',
          mode: 'no-cors',
          headers: {
            'Content-Type': 'text/plain;charset=utf-8'
          },
          body: JSON.stringify({
            type: 'ping',
            data: {}
          })
        });

        setConnectionTestResult({
          status: 'success',
          message: 'Connection ping sent successfully via fallback channel! However, standard CORS was blocked. This means either: 1. Your Google Web App is correctly receiving data but does not support direct JSON feedback (safe to use). 2. Or, you forgot to authorize "Who has access: Anyone" in the deployment settings. Please make sure "Who has access" is set to "Anyone" so visitors can write data!'
        });
      } catch (fallbackErr: any) {
        setConnectionTestResult({
          status: 'error',
          message: `Connection failed: ${err.message || 'Network error'}. Please verify you deployed with "Who has access: Anyone" and copied the correct URL ending with "/exec".`
        });
      }
    } finally {
      setIsTestingConnection(false);
    }
  };

  // Check URL query parameters to allow the admin to open Google Sheets Settings without website buttons
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('admin') === 'true' || params.get('setup') === 'true' || params.get('sheets') === 'true') {
      setIsSettingsModalOpen(true);
    }
  }, []);

  // Synchronize Google Sheets settings with cloud Firestore so that published visitors load it automatically
  useEffect(() => {
    const fetchCloudSettings = async () => {
      try {
        const configDocRef = doc(db, 'settings', 'sheetsConfig');
        const docSnap = await getDoc(configDocRef);
        if (docSnap.exists()) {
          const cloudData = docSnap.data();
          if (cloudData.googleScriptUrl) {
            setGoogleScriptUrl(cloudData.googleScriptUrl);
            localStorage.setItem('kml_google_script_url', cloudData.googleScriptUrl);
          }
          if (cloudData.integrationMode) {
            setIntegrationMode(cloudData.integrationMode);
            localStorage.setItem('kml_sheets_mode', cloudData.integrationMode);
          }
          if (cloudData.loanSpreadsheetIdOrUrl) {
            setLoanSpreadsheetIdOrUrl(cloudData.loanSpreadsheetIdOrUrl);
            localStorage.setItem('kml_spreadsheet_id_loan', cloudData.loanSpreadsheetIdOrUrl);
          }
          if (cloudData.consultSpreadsheetIdOrUrl) {
            setConsultSpreadsheetIdOrUrl(cloudData.consultSpreadsheetIdOrUrl);
            localStorage.setItem('kml_spreadsheet_id_consultation', cloudData.consultSpreadsheetIdOrUrl);
          }
        }
      } catch (err) {
        console.warn("Failed to load Google Sheets config from Firestore. Falling back to localStorage:", err);
      }
    };
    fetchCloudSettings();
  }, []);

  useEffect(() => {
    // Safety fallback timeout to prevent getting stuck in checking state inside iframe
    const fallbackTimer = setTimeout(() => {
      setIsAuthChecking(false);
    }, 1500);

    const unsubscribe = initAuth(
      (currentUser, token) => {
        clearTimeout(fallbackTimer);
        setUser(currentUser);
        setAccessToken(token);
        setIsAuthChecking(false);
      },
      () => {
        clearTimeout(fallbackTimer);
        setUser(null);
        setAccessToken(null);
        setIsAuthChecking(false);
      }
    );
    return () => {
      clearTimeout(fallbackTimer);
      unsubscribe();
    };
  }, []);

  const handleGoogleLogin = async () => {
    try {
      const result = await googleSignIn();
      if (result) {
        setUser(result.user);
        setAccessToken(result.accessToken);
      }
    } catch (err) {
      console.error("Login failed:", err);
      alert("Failed to sign in with Google. Please try again.");
    }
  };

  const handleGoogleLogout = async () => {
    try {
      await logout();
      setUser(null);
      setAccessToken(null);
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  const handleLoanSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!loanForm.name || !loanForm.age || !loanForm.contactNo || !loanForm.income) {
      alert("Please fill in all the required fields.");
      return;
    }

    const application: LoanApplication = {
      name: loanForm.name,
      age: Number(loanForm.age),
      contactNo: loanForm.contactNo,
      occupation: loanForm.occupation,
      loanType: loanForm.loanType,
      income: Number(loanForm.income),
      enquiredDate: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })
    };

    setIsSubmittingLoan(true);
    setSheetStatusMsg("Submitting application...");
    setSheetUrl("");

    try {
      if (integrationMode === 'central') {
        if (!googleScriptUrl) {
          throw new Error("Google Sheets integration is not configured yet. Click the 'Sheets Admin' button in the very bottom footer (or add '?setup=true' to the website URL) to paste your Google Web App URL.");
        }
        const enrichedApplication = {
          ...application,
          spreadsheetId: loanSpreadsheetIdOrUrl
        };
        await saveToGoogleAppsScript('loan', enrichedApplication, googleScriptUrl);
        setSheetStatusMsg("Loan application details saved successfully!");
      } else {
        if (!user || !accessToken) {
          throw new Error("Please connect your Google Account first to store details in Google Sheets.");
        }
        setSheetStatusMsg("Locating or updating Google Sheet...");
        const result = await saveLoanApplicationToSheets(application, accessToken, loanSpreadsheetIdOrUrl);
        setSheetStatusMsg("Loan application details saved successfully!");
        if (result.webViewLink) {
          setSheetUrl(result.webViewLink);
        }
      }
      
      setLoanSubmitted(true);
      
      // Clear form
      setLoanForm({
        name: '',
        age: '',
        contactNo: '',
        occupation: 'Salary',
        loanType: 'Home Loan',
        income: ''
      });
      setCalcSummary(null);
    } catch (err: any) {
      console.error("Failed to save loan application:", err);
      setSheetStatusMsg(`Error: ${err.message || 'Failed to save application to Google Sheet'}`);
    } finally {
      setIsSubmittingLoan(false);
    }
  };

  // Lead Form State
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [leadForm, setLeadForm] = useState({
    name: '',
    phone: '',
    service: '',
    city: ''
  });
  const [leadEmployment, setLeadEmployment] = useState('');
  const [leadAmountRange, setLeadAmountRange] = useState('');
  const [leadFormError, setLeadFormError] = useState('');

  const openApplyWithLoan = (
    loanType: LoanCategoryType,
    payload?: EligibilityApplyPayload
  ) => {
    setLoanForm((prev) => ({
      ...prev,
      loanType,
      name: payload?.applicantName ?? prev.name,
      contactNo: payload?.applicantPhone ?? prev.contactNo,
      occupation: payload?.occupation ?? prev.occupation,
      income: payload?.income ?? prev.income
    }));
    setCalcSummary(payload ?? null);
    setLoanSubmitted(false);
    setSheetStatusMsg('');
    setIsApplyModalOpen(true);
  };

  const handleBankRateLead = async (lead: {
    name: string;
    phone: string;
    loanType: LoanCategoryType;
  }) => {
    const consultation: ConsultationApplication = {
      name: lead.name,
      phone: lead.phone,
      service: `${lead.loanType} (Bank Rates Check)`,
      city: 'Bank Rate Check',
      enquiredDate: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })
    };

    try {
      if (integrationMode === 'central' && googleScriptUrl) {
        await saveToGoogleAppsScript(
          'consultation',
          { ...consultation, spreadsheetId: consultSpreadsheetIdOrUrl },
          googleScriptUrl
        );
      } else if (user && accessToken) {
        await saveConsultationToSheets(consultation, accessToken, consultSpreadsheetIdOrUrl);
      }
    } catch (err) {
      console.error('Failed to log bank rate inquiry:', err);
    }
  };

  const jumpToCalculator = (key: CalculatorLoanKey) => {
    setHomeCalcLoanKey(key);
    setActiveTab('home');
    setMobileMenuOpen(false);
    setTimeout(() => {
      const el = document.getElementById('home-eligibility-calculator');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 60);
  };

  const jumpToEnquiry = (loanType: string, calcKey?: CalculatorLoanKey) => {
    setLeadForm((prev) => ({ ...prev, service: loanType }));
    if (calcKey) {
      setHomeCalcLoanKey(calcKey);
    }
    setActiveTab('home');
    setMobileMenuOpen(false);
    setTimeout(() => {
      const el = document.getElementById('contact');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 60);
  };

  const handleLeadSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const trimmedName = leadForm.name.trim();
    const cleanPhone = leadForm.phone.replace(/\D/g, '');
    if (trimmedName.length < 2) {
      setLeadFormError('Please enter your full name.');
      return;
    }
    if (!/^[6-9]\d{9}$/.test(cleanPhone) && cleanPhone.length < 10) {
      setLeadFormError('Please enter a valid 10-digit mobile number.');
      return;
    }
    setLeadFormError('');

    const serviceParts = [
      leadForm.service || 'General Loan Enquiry',
      leadEmployment,
      leadAmountRange
    ].filter(Boolean);

    const consultation: ConsultationApplication = {
      name: trimmedName,
      phone: cleanPhone,
      service: serviceParts.join(' · '),
      city: leadForm.city.trim() || 'N/A',
      enquiredDate: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })
    };

    setIsSubmittingLead(true);
    setLeadStatusMsg("Submitting requirements...");

    try {
      if (integrationMode === 'central') {
        if (!googleScriptUrl) {
          throw new Error("Google Sheets integration is not configured yet. Click the 'Sheets Admin' button in the very bottom footer (or add '?setup=true' to the website URL) to paste your Google Web App URL.");
        }
        const enrichedConsultation = {
          ...consultation,
          spreadsheetId: consultSpreadsheetIdOrUrl
        };
        await saveToGoogleAppsScript('consultation', enrichedConsultation, googleScriptUrl);
      } else {
        if (!user || !accessToken) {
          throw new Error("Please connect your Google Account first to store details in Google Sheets.");
        }
        setLeadStatusMsg("Locating or updating Google Sheet...");
        await saveConsultationToSheets(consultation, accessToken, consultSpreadsheetIdOrUrl);
      }
      
      setFormSubmitted(true);
      setLeadStatusMsg("Details submitted successfully!");
      setLeadForm({ name: '', phone: '', service: '', city: '' });
      setLeadEmployment('');
      setLeadAmountRange('');
      setTimeout(() => {
        setFormSubmitted(false);
        setLeadStatusMsg("");
      }, 6000);
    } catch (err: any) {
      console.error("Failed to save consultation:", err);
      setLeadStatusMsg(`Error: ${err.message || 'Failed to save application to Google Sheet'}`);
      setTimeout(() => {
        setLeadStatusMsg("");
      }, 7000);
    } finally {
      setIsSubmittingLead(false);
    }
  };

  const handleTabChange = (tabName: 'home' | 'loans' | 'about' | 'contact') => {
    setActiveTab(tabName);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setMobileMenuOpen(false);
  };

  const selectLoanService = (loanLabel: string) => {
    setLeadForm((prev) => ({ ...prev, service: loanLabel }));
    if (loanLabel === 'Home Loan') {
      jumpToCalculator('home');
    } else if (loanLabel === 'Loan Against Property') {
      jumpToCalculator('lap');
    } else if (loanLabel === 'Car Loan') {
      jumpToCalculator('car');
    } else if (loanLabel === 'Gold Loan') {
      jumpToCalculator('gold');
    } else if (loanLabel === 'Personal Loan') {
      jumpToCalculator('personal');
    } else {
      handleTabChange('loans');
    }
  };

  const testimonials = [
    {
      id: 1,
      name: "Girish Jangid",
      location: "Sikar · Home Loan",
      initials: "GJ",
      text: "The eligibility check gave us a clear picture before visiting any bank. Our home loan was sanctioned quickly with a great rate."
    },
    {
      id: 2,
      name: "Nishant Nehra",
      location: "Jaipur · Loan Against Property",
      initials: "NN",
      text: "Smooth documentation and honest rate comparison. KML Finance helped me unlock property funding for my business expansion."
    },
    {
      id: 3,
      name: "Mishal Tripathi",
      location: "Sikar · Car Loan",
      initials: "MT",
      text: "Fast approval and zero hidden fees. Got my car loan processed in just two days with complete guidance from their team."
    }
  ];

  const socialLinks = [
    { icon: Facebook, href: "https://facebook.com", label: "Facebook" },
    { icon: Instagram, href: "https://instagram.com", label: "Instagram" },
    { icon: Linkedin, href: "https://linkedin.com", label: "LinkedIn" },
    { icon: MessageCircle, href: "https://wa.me/917977479299", label: "WhatsApp" }
  ];

  const navItems: { id: 'home' | 'loans' | 'about' | 'contact'; name: string }[] = [
    { id: 'home', name: 'Home' },
    { id: 'loans', name: 'Loans' },
    { id: 'about', name: 'About Us' },
    { id: 'contact', name: 'Contact Us' }
  ];

  return (
    <div className="min-h-screen flex flex-col w-full overflow-x-hidden antialiased text-gray-900 bg-white font-sans selection:bg-brand-gold selection:text-brand-blue">
      
      {/* 1. TOPBAR (Desktop only) */}
      <div className="bg-[#070d20] text-gray-300 py-2 text-xs hidden md:block border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex justify-between items-center">
          <div className="flex items-center space-x-6">
            <a href="tel:+917977479299" className="flex items-center space-x-2 hover:text-brand-gold transition-colors">
              <Phone size={13} className="text-brand-gold" />
              <span>+91 79774 79299</span>
            </a>
            <a href="mailto:kml.finance.1@gmail.com" className="flex items-center space-x-2 hover:text-brand-gold transition-colors">
              <Mail size={13} className="text-brand-gold" />
              <span>kml.finance.1@gmail.com</span>
            </a>
          </div>
          <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-2">
              <Clock size={13} className="text-brand-gold" />
              <span>Mon – Sat: 9:00 AM – 7:00 PM</span>
            </div>
            <div className="flex items-center space-x-2">
              {socialLinks.map((social, idx) => {
                const Icon = social.icon;
                return (
                  <a 
                    key={idx} 
                    href={social.href} 
                    target="_blank" 
                    rel="noreferrer" 
                    aria-label={social.label}
                    className="hover:text-brand-gold transition-colors p-1"
                  >
                    <Icon size={13} />
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* 2. NAVBAR */}
      <nav className="bg-brand-blue text-white sticky top-0 z-50 border-b border-white/10 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center gap-4 h-16 md:h-20">
            {/* Brand Wordmark */}
            <button
              onClick={() => handleTabChange('home')}
              className="flex items-center gap-2.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold rounded-lg cursor-pointer shrink-0 whitespace-nowrap"
            >
              <div className="w-9 h-9 md:w-10 md:h-10 bg-transparent border-2 border-brand-gold rounded-full flex items-center justify-center relative overflow-hidden shrink-0">
                <div className="w-4 h-4 border-b-2 border-r-2 border-brand-gold transform rotate-[-45deg] -translate-y-[2px]" />
              </div>
              <span className="font-display text-lg md:text-xl font-extrabold tracking-tight text-white">
                <span className="text-brand-gold">KML</span> Finance
              </span>
            </button>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-7">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleTabChange(item.id)}
                  className={`text-sm font-medium hover:text-brand-gold cursor-pointer transition-colors relative py-1 whitespace-nowrap shrink-0 ${
                    activeTab === item.id
                      ? "text-brand-gold after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-full after:h-0.5 after:bg-brand-gold"
                      : 'text-gray-200'
                  }`}
                >
                  {item.name}
                </button>
              ))}
            </div>

            {/* Primary CTA (Desktop) */}
            <div className="hidden md:flex items-center shrink-0">
              <button
                onClick={() => openApplyWithLoan('Home Loan')}
                className="bg-brand-gold hover:bg-yellow-400 text-brand-blue font-bold py-2.5 px-5 rounded-lg transition-colors active:scale-[0.98] text-sm cursor-pointer whitespace-nowrap shrink-0"
              >
                Apply Now
              </button>
            </div>

            {/* Mobile controls */}
            <div className="md:hidden flex items-center gap-2 shrink-0">
              <button
                onClick={() => openApplyWithLoan('Home Loan')}
                className="bg-brand-gold text-brand-blue font-bold text-xs px-3.5 py-2 rounded-lg min-h-[40px] cursor-pointer whitespace-nowrap"
              >
                Apply
              </button>
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
                aria-expanded={mobileMenuOpen}
                className="text-gray-200 hover:text-white focus:outline-none p-2 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg hover:bg-white/10 cursor-pointer"
              >
                {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu Drawer */}
        {mobileMenuOpen && (
          <>
            <div
              className="fixed inset-0 top-16 bg-black/50 md:hidden z-40"
              onClick={() => setMobileMenuOpen(false)}
              aria-hidden="true"
            />
            <div className="md:hidden bg-brand-blue border-t border-white/10 absolute w-full left-0 shadow-2xl z-50">
              <div className="px-4 pt-3 pb-6 space-y-4">
                <div className="space-y-1">
                  {navItems.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => handleTabChange(item.id)}
                      className={`flex items-center w-full min-h-[44px] text-left px-3.5 py-2.5 rounded-lg text-base font-medium transition-colors cursor-pointer ${
                        activeTab === item.id
                          ? 'bg-white/10 text-brand-gold font-semibold'
                          : 'text-white hover:bg-white/5 hover:text-brand-gold'
                      }`}
                    >
                      {item.name}
                    </button>
                  ))}
                </div>
                <div className="pt-4 border-t border-white/10 space-y-3">
                  <button
                    onClick={() => jumpToCalculator(homeCalcLoanKey)}
                    className="w-full min-h-[44px] bg-brand-gold hover:bg-yellow-400 text-brand-blue font-bold py-3 px-4 rounded-lg transition-colors text-center text-sm cursor-pointer flex items-center justify-center gap-2"
                  >
                    <Calculator size={16} />
                    <span>Check Loan Eligibility</span>
                  </button>
                  <div className="flex items-center justify-between text-xs text-gray-300 px-1 pt-1">
                    <a href="tel:+917977479299" className="inline-flex items-center gap-1.5 hover:text-brand-gold min-h-[36px]">
                      <Phone size={14} className="text-brand-gold" />
                      +91 79774 79299
                    </a>
                    <span className="text-gray-400">Mon–Sat · 9AM–7PM</span>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </nav>

      <main className="flex-grow">
        {activeTab === 'home' && (
          <>
            {/* 3. HERO + LOAN ELIGIBILITY CALCULATOR */}
            <section className="relative bg-brand-blue overflow-hidden">
              <div className="absolute inset-0 z-0">
                <img
                  src={heroLoanBackdrop}
                  alt="Modern home and city skyline at dusk"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center opacity-50"
                />
                <div className="absolute inset-0 bg-gradient-to-b lg:bg-gradient-to-r from-brand-blue/95 via-brand-blue/88 to-brand-blue/75 z-10" />
              </div>

              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-20 py-10 sm:py-14 lg:py-20 w-full">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
                  {/* Left Column: Hero Copy */}
                  <div className="lg:col-span-5 text-white space-y-6 text-left lg:sticky lg:top-28">
                    <p className="text-xs sm:text-sm font-semibold text-brand-gold">
                      Home Loan · LAP · Car Loan · Gold Loan · Personal Loan
                    </p>
                    <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold leading-[1.15] tracking-tight text-balance">
                      Know Your Exact <span className="text-brand-gold">Loan Eligibility</span> Before You Apply
                    </h1>

                    <ol className="space-y-3.5 pt-4 border-t border-white/15 max-w-md text-sm text-gray-200">
                      <li className="flex items-start gap-3">
                        <span className="font-bold text-brand-gold tabular-nums shrink-0">01.</span>
                        <span>Calculate your borrowing power without affecting your CIBIL score.</span>
                      </li>
                      <li className="flex items-start gap-3">
                        <span className="font-bold text-brand-gold tabular-nums shrink-0">02.</span>
                        <span>Compare suitable public banks, private banks, and NBFCs for your profile.</span>
                      </li>
                      <li className="flex items-start gap-3">
                        <span className="font-bold text-brand-gold tabular-nums shrink-0">03.</span>
                        <span>Submit one free enquiry and get guided support till disbursal.</span>
                      </li>
                    </ol>

                    <p className="text-xs text-gray-300 pt-1">
                      Independent Loan DSA · Serving Sikar, Jaipur &amp; Rajasthan
                    </p>
                  </div>

                  {/* Right Column: New Loan Eligibility Calculator */}
                  <div className="lg:col-span-7 w-full">
                    <LoanEligibilityCalculator
                      id="home-eligibility-calculator"
                      selectedLoanKey={homeCalcLoanKey}
                      onApplyClick={(payload) => openApplyWithLoan(payload.loanType, payload)}
                      onBankRateLead={handleBankRateLead}
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* 4. SMART LENDER MATCHING + BALANCE TRANSFER HOOK */}
            <LenderComparisonSection onSelectIntent={jumpToEnquiry} />

            {/* 5. QUICK CALLBACK / CONSULTATION FORM */}
            <section id="contact" className="py-14 sm:py-20 bg-white">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="bg-white rounded-2xl border border-gray-200 shadow-lg overflow-hidden flex flex-col lg:flex-row">
                  {/* Left Column */}
                  <div className="p-6 sm:p-10 lg:p-12 lg:w-2/5 flex flex-col justify-center bg-brand-blue text-white text-left">
                    <div className="space-y-5">
                      <p className="text-brand-gold font-semibold text-xs sm:text-sm">
                        Free Loan Consultation
                      </p>
                      <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight text-white text-balance">
                        Need Help Picking the Right Loan?
                      </h2>
                      <p className="text-gray-300 text-sm sm:text-base leading-relaxed">
                        Leave your number and preferred loan type. Our Sikar loan desk will call back within 2 business hours with matching lender options.
                      </p>

                      <div className="pt-4 border-t border-white/10 space-y-3 text-xs sm:text-sm text-gray-200">
                        <div className="flex items-center gap-3">
                          <Timer size={16} className="text-brand-gold shrink-0" />
                          <span>Callback within 2 business hours</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <ShieldCheck size={16} className="text-brand-gold shrink-0" />
                          <span>Safe, confidential eligibility review</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Column Form */}
                  <div className="p-6 sm:p-10 lg:p-12 lg:w-3/5 bg-slate-50 flex flex-col justify-center">
                    {formSubmitted ? (
                      <div className="text-center py-10 space-y-4">
                        <div className="w-14 h-14 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center mx-auto">
                          <CircleCheck size={32} />
                        </div>
                        <h3 className="text-2xl font-bold text-brand-blue">Thank You!</h3>
                        <p className="text-gray-600 max-w-md mx-auto text-sm leading-relaxed">
                          Your loan enquiry has been submitted successfully. A KML Finance advisor will contact you shortly.
                        </p>
                      </div>
                    ) : (
                      <form onSubmit={handleLeadSubmit} className="w-full space-y-4 text-left">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="space-y-1.5">
                            <label htmlFor="lead-name" className="text-xs font-semibold text-gray-700 block">Your Name *</label>
                            <input
                              id="lead-name"
                              type="text"
                              autoComplete="name"
                              required
                              placeholder="Enter your full name"
                              value={leadForm.name}
                              onChange={(e) => {
                                setLeadForm((prev) => ({ ...prev, name: e.target.value }));
                                if (leadFormError) setLeadFormError('');
                              }}
                              className="w-full min-h-[44px] px-4 py-2.5 border border-gray-300 rounded-lg bg-white focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/15 outline-none transition-colors text-sm"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <label htmlFor="lead-phone" className="text-xs font-semibold text-gray-700 block">Mobile Number *</label>
                            <input
                              id="lead-phone"
                              type="tel"
                              inputMode="numeric"
                              autoComplete="tel"
                              maxLength={10}
                              required
                              placeholder="10-digit mobile number"
                              value={leadForm.phone}
                              onChange={(e) => {
                                const digits = e.target.value.replace(/\D/g, '').slice(0, 10);
                                setLeadForm((prev) => ({ ...prev, phone: digits }));
                                if (leadFormError) setLeadFormError('');
                              }}
                              className="w-full min-h-[44px] px-4 py-2.5 border border-gray-300 rounded-lg bg-white focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/15 outline-none transition-colors text-sm tabular-nums"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <label htmlFor="lead-service" className="text-xs font-semibold text-gray-700 block">Loan Type</label>
                            <div className="relative">
                              <select
                                id="lead-service"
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
                                <option value="Balance Transfer / Top-Up">Balance Transfer / Top-Up</option>
                              </select>
                              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-500">
                                <ChevronRight className="transform rotate-90" size={16} />
                              </div>
                            </div>
                          </div>

                          <div className="space-y-1.5">
                            <label htmlFor="lead-employment" className="text-xs font-semibold text-gray-700 block">Employment Type</label>
                            <div className="relative">
                              <select
                                id="lead-employment"
                                value={leadEmployment}
                                onChange={(e) => setLeadEmployment(e.target.value)}
                                className="w-full min-h-[44px] px-4 py-2.5 border border-gray-300 rounded-lg bg-white focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/15 outline-none transition-colors appearance-none text-gray-800 text-sm font-medium pr-10"
                              >
                                <option value="">Select Category</option>
                                <option value="Salaried">Salaried</option>
                                <option value="Self-Employed">Self-Employed / Business</option>
                              </select>
                              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-500">
                                <ChevronRight className="transform rotate-90" size={16} />
                              </div>
                            </div>
                          </div>

                          <div className="space-y-1.5">
                            <label htmlFor="lead-amount" className="text-xs font-semibold text-gray-700 block">Approx. Loan Requirement</label>
                            <div className="relative">
                              <select
                                id="lead-amount"
                                value={leadAmountRange}
                                onChange={(e) => setLeadAmountRange(e.target.value)}
                                className="w-full min-h-[44px] px-4 py-2.5 border border-gray-300 rounded-lg bg-white focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/15 outline-none transition-colors appearance-none text-gray-800 text-sm font-medium pr-10"
                              >
                                <option value="">Select Range</option>
                                <option value="Under ₹5 Lakh">Under ₹5 Lakh</option>
                                <option value="₹5–15 Lakh">₹5–15 Lakh</option>
                                <option value="₹15–35 Lakh">₹15–35 Lakh</option>
                                <option value="₹35–75 Lakh">₹35–75 Lakh</option>
                                <option value="₹75 Lakh+">₹75 Lakh+</option>
                              </select>
                              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-500">
                                <ChevronRight className="transform rotate-90" size={16} />
                              </div>
                            </div>
                          </div>

                          <div className="space-y-1.5">
                            <label htmlFor="lead-city" className="text-xs font-semibold text-gray-700 block">City</label>
                            <input
                              id="lead-city"
                              type="text"
                              placeholder="Your city (e.g. Sikar)"
                              value={leadForm.city}
                              onChange={(e) => setLeadForm((prev) => ({ ...prev, city: e.target.value }))}
                              className="w-full min-h-[44px] px-4 py-2.5 border border-gray-300 rounded-lg bg-white focus:border-brand-blue focus:ring-2 focus:ring-brand-blue/15 outline-none transition-colors text-sm"
                            />
                          </div>
                        </div>

                        {leadFormError && (
                          <p className="text-xs font-semibold text-red-600">{leadFormError}</p>
                        )}

                        <button
                          type="submit"
                          disabled={isSubmittingLead}
                          className="w-full min-h-[48px] bg-brand-gold hover:bg-yellow-400 disabled:bg-slate-300 disabled:text-slate-500 disabled:cursor-not-allowed text-brand-blue font-bold py-3.5 rounded-xl mt-2 flex items-center justify-center gap-2 transition-colors active:scale-[0.99] cursor-pointer text-sm sm:text-base"
                        >
                          {isSubmittingLead ? (
                            <>
                              <Loader2 className="animate-spin text-brand-blue" size={18} />
                              <span>Submitting...</span>
                            </>
                          ) : (
                            <>
                              <span>Request Free Advisor Callback</span>
                              <ClipboardCheck size={18} />
                            </>
                          )}
                        </button>

                        <p className="text-center text-xs text-gray-600 pt-1">
                          Prefer instant chat?{' '}
                          <a
                            href={`https://wa.me/917977479299?text=${encodeURIComponent(
                              `Hi KML Finance, I'd like help comparing ${leadForm.service || 'loan'} options.`
                            )}`}
                            target="_blank"
                            rel="noreferrer"
                            className="font-semibold text-emerald-700 hover:text-emerald-800 underline underline-offset-2"
                          >
                            Message our Sikar advisor on WhatsApp
                          </a>
                        </p>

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
                </div>
              </div>
            </section>

            {/* 7. TESTIMONIALS */}
            <section className="py-14 sm:py-20 bg-[#F8F9FB] border-t border-gray-200">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-left sm:text-center mb-10 sm:mb-14">
                  <p className="text-brand-orange font-semibold text-xs sm:text-sm">Borrower Reviews</p>
                  <h2 className="text-2xl sm:text-3xl font-bold text-brand-blue mt-1.5 text-balance">
                    Trusted by Borrowers Across Rajasthan
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
                  {testimonials.map((test) => (
                    <div
                      key={test.id}
                      className="bg-white p-6 sm:p-7 rounded-2xl border border-gray-200 flex flex-col justify-between text-left"
                    >
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <div className="flex gap-1" aria-label="5 out of 5 stars">
                            {[...Array(5)].map((_, i) => (
                              <Star key={i} size={15} className="fill-brand-gold text-brand-gold" />
                            ))}
                          </div>
                          <Quote size={20} className="text-gray-200" />
                        </div>

                        <p className="text-gray-700 text-sm leading-relaxed">
                          &ldquo;{test.text}&rdquo;
                        </p>
                      </div>

                      <div className="flex items-center gap-3.5 border-t border-gray-100 pt-4 mt-5">
                        <div className="w-10 h-10 rounded-full bg-brand-blue text-brand-gold font-bold text-xs flex items-center justify-center shrink-0">
                          {test.initials}
                        </div>
                        <div className="min-w-0">
                          <h4 className="font-bold text-brand-blue text-sm leading-tight truncate">
                            {test.name}
                          </h4>
                          <p className="text-xs text-gray-500 mt-0.5 truncate">{test.location}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* 7. HOW IT WORKS & BORROWER FAQs */}
            <DsaProcessAndFaqSection />
          </>
        )}

        {activeTab === 'loans' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
            <LoansTab
              selectedCalcKey={homeCalcLoanKey}
              onApplyClick={(type, payload) => openApplyWithLoan(type, payload)}
              onBankRateLead={handleBankRateLead}
            />
          </div>
        )}

        {activeTab === 'about' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
            <AboutTab />
          </div>
        )}

        {activeTab === 'contact' && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
            <ContactTab
              leadForm={leadForm}
              setLeadForm={setLeadForm}
              isSubmittingLead={isSubmittingLead}
              leadStatusMsg={leadStatusMsg}
              formSubmitted={formSubmitted}
              handleLeadSubmit={handleLeadSubmit}
            />
          </div>
        )}
      </main>

      {/* 8. FOOTER */}
      <footer className="bg-brand-blue text-white pt-14 border-t-4 border-brand-gold relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-10 text-left">
            {/* Brand Info */}
            <div className="sm:col-span-2 lg:col-span-2 space-y-5">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 bg-transparent border-2 border-brand-gold rounded-full flex items-center justify-center shrink-0">
                  <div className="w-4 h-4 border-b-2 border-r-2 border-brand-gold transform rotate-[-45deg] -translate-y-[2px]" />
                </div>
                <span className="font-display text-xl font-extrabold tracking-tight text-white">
                  <span className="text-brand-gold">KML</span> Finance
                </span>
              </div>

              <p className="text-gray-300 text-sm leading-relaxed max-w-sm">
                Dedicated loan advisory for Home Loans, Loan Against Property, Car Loans, Gold Loans, and Personal Loans. Transparent guidance from eligibility check to disbursal.
              </p>

              <div className="flex gap-2.5">
                {socialLinks.map((social, idx) => {
                  const Icon = social.icon;
                  return (
                    <a
                      key={idx}
                      href={social.href}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={social.label}
                      className="bg-white/10 hover:bg-brand-gold hover:text-brand-blue w-10 h-10 rounded-full flex items-center justify-center transition-colors"
                    >
                      <Icon size={16} />
                    </a>
                  );
                })}
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h3 className="text-brand-gold font-bold text-sm mb-4">Quick Links</h3>
              <ul className="space-y-2.5">
                {navItems.map((link) => (
                  <li key={link.id}>
                    <button
                      onClick={() => handleTabChange(link.id)}
                      className="text-gray-300 hover:text-white text-sm transition-colors cursor-pointer text-left min-h-[32px]"
                    >
                      {link.name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Loan Products */}
            <div>
              <h3 className="text-brand-gold font-bold text-sm mb-4">Loan Products</h3>
              <ul className="space-y-2.5 text-gray-300 text-sm">
                {[
                  'Home Loan',
                  'Loan Against Property',
                  'Car Loan',
                  'Gold Loan',
                  'Personal Loan',
                  'Business Loan',
                  'Education Loan'
                ].map((srv) => (
                  <li key={srv}>
                    <button
                      onClick={() => selectLoanService(srv)}
                      className="hover:text-white transition-colors text-left cursor-pointer min-h-[32px]"
                    >
                      {srv}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact Info */}
            <div className="space-y-5">
              <div>
                <h3 className="text-brand-gold font-bold text-sm mb-4">Contact Us</h3>
                <ul className="space-y-3 text-gray-300 text-sm">
                  <li className="flex items-start gap-2.5">
                    <MapPin size={16} className="text-brand-gold shrink-0 mt-1" />
                    <span>First Floor, Shop No 7, Near Allen Coaching, Piprali Road, Sikar Rajasthan-332001</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Phone size={16} className="text-brand-gold shrink-0" />
                    <a href="tel:+917977479299" className="hover:text-white transition-colors">
                      +91 79774 79299
                    </a>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Mail size={16} className="text-brand-gold shrink-0" />
                    <a href="mailto:kml.finance.1@gmail.com" className="hover:text-white transition-colors break-all">
                      kml.finance.1@gmail.com
                    </a>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Globe size={16} className="text-brand-gold shrink-0" />
                    <span>www.kmlfinance.com</span>
                  </li>
                </ul>
              </div>

              <a
                href="https://wa.me/917977479299"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 bg-[#1e9e4e] hover:bg-[#198742] text-white font-semibold py-2.5 px-4 text-xs rounded-lg transition-colors min-h-[40px]"
              >
                <MessageCircle size={15} />
                <span>Chat on WhatsApp</span>
              </a>
            </div>
          </div>
        </div>

        {/* Footer bottom bar */}
        <div className="border-t border-white/10 py-5 pb-20 md:pb-5 bg-[#070d20]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-gray-400">
            <p className="text-center sm:text-left">© 2026 KML Finance. All Rights Reserved.</p>
            <div className="flex items-center gap-3">
              <a href="#contact" onClick={(e) => { e.preventDefault(); handleTabChange('contact'); }} className="hover:text-white transition-colors">
                Privacy Policy
              </a>
              <span aria-hidden="true">·</span>
              <a href="#contact" onClick={(e) => { e.preventDefault(); handleTabChange('contact'); }} className="hover:text-white transition-colors">
                Terms
              </a>
              {user && user.email === 'kml.finance.1@gmail.com' && (
                <>
                  <span aria-hidden="true">·</span>
                  <button
                    onClick={() => setIsSettingsModalOpen(true)}
                    className="hover:text-brand-gold text-gray-300 font-semibold flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <Settings size={13} className="text-brand-gold" />
                    <span>Sheets Admin</span>
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Desktop Floating WhatsApp Button */}
        <a
          href="https://wa.me/917977479299"
          target="_blank"
          rel="noreferrer"
          aria-label="Chat on WhatsApp"
          className="hidden md:flex fixed bottom-6 right-6 w-14 h-14 bg-[#25D366] rounded-full shadow-lg items-center justify-center text-white hover:bg-[#1ebd5a] hover:scale-105 active:scale-95 transition-transform z-40"
        >
          <MessageCircle size={26} />
        </a>

        {/* Compact Mobile Sticky Action Bar (56px) */}
        <div className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#070d20]/95 backdrop-blur-sm border-t border-white/15 grid grid-cols-3 h-14 text-xs font-semibold">
          <a
            href="tel:+917977479299"
            className="flex items-center justify-center gap-1.5 text-white hover:text-brand-gold active:bg-white/10 transition-colors"
          >
            <Phone size={16} className="text-brand-gold shrink-0" />
            <span>Call</span>
          </a>
          <a
            href="https://wa.me/917977479299"
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-center gap-1.5 text-white border-x border-white/10 hover:text-emerald-400 active:bg-white/10 transition-colors"
          >
            <MessageCircle size={16} className="text-emerald-400 shrink-0" />
            <span>WhatsApp</span>
          </a>
          <button
            type="button"
            onClick={() => jumpToEnquiry(leadForm.service || 'Home Loan')}
            className="flex items-center justify-center gap-1.5 bg-brand-gold text-brand-blue font-bold active:bg-yellow-400 transition-colors cursor-pointer"
          >
            <ClipboardCheck size={16} className="shrink-0" />
            <span>Get Callback</span>
          </button>
        </div>
      </footer>

      {/* Loan Application Modal */}
      {isApplyModalOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-sm">
          <div className="relative bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl max-w-lg w-full max-h-[92dvh] overflow-y-auto border border-gray-100">
            {/* Header */}
            <div className="bg-brand-blue text-white px-5 sm:px-6 py-4 sm:py-5 flex justify-between items-center sticky top-0 z-10 border-b-2 border-brand-gold">
              <div>
                <h3 className="text-lg sm:text-xl font-bold text-white flex items-center gap-2">
                  <ClipboardCheck className="text-brand-gold" size={20} />
                  Apply for Loan
                </h3>
                <p className="text-xs text-gray-300 mt-0.5">Get quick lender matching &amp; callback</p>
              </div>
              <button
                onClick={() => setIsApplyModalOpen(false)}
                aria-label="Close modal"
                className="text-gray-200 hover:text-white bg-white/10 hover:bg-white/20 p-2 min-w-[40px] min-h-[40px] flex items-center justify-center rounded-full transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Body */}
            <div className="p-5 sm:p-7">
              {loanSubmitted ? (
                <div className="text-center py-6 space-y-4">
                  <div className="inline-flex items-center justify-center w-14 h-14 bg-emerald-100 text-emerald-700 rounded-full mb-1">
                    <CircleCheck size={34} />
                  </div>
                  <h4 className="text-xl font-bold text-gray-900">Application Submitted!</h4>
                  <p className="text-sm text-gray-600 max-w-sm mx-auto leading-relaxed">
                    Thank you for applying. Your details have been logged and a KML Finance advisor will contact you shortly.
                  </p>

                  <div className="pt-4 flex flex-col sm:flex-row gap-3 justify-center">
                    <button
                      onClick={() => {
                        setLoanSubmitted(false);
                        setSheetUrl('');
                      }}
                      className="min-h-[44px] text-sm bg-gray-100 hover:bg-gray-200 text-gray-800 font-semibold py-2.5 px-5 rounded-lg transition-colors cursor-pointer"
                    >
                      Submit Another
                    </button>
                    <button
                      onClick={() => setIsApplyModalOpen(false)}
                      className="min-h-[44px] text-sm bg-brand-blue hover:bg-blue-900 text-white font-semibold py-2.5 px-6 rounded-lg transition-colors cursor-pointer"
                    >
                      Close Window
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleLoanSubmit} className="space-y-4">
                  {/* Optional Eligibility Snapshot */}
                  {calcSummary && calcSummary.eligibleAmount > 0 && (
                    <div className="bg-blue-50 border border-blue-200 rounded-xl p-3.5 text-left flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div>
                        <span className="text-blue-900 font-semibold block">
                          Estimated Eligibility: {formatINR(calcSummary.eligibleAmount)}
                        </span>
                        <span className="text-blue-700 tabular-nums">
                          EMI ~{formatINR(calcSummary.monthlyEmi)}/mo · {calcSummary.tenure} yrs @ {calcSummary.interestRate}%
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Form Fields */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1 sm:col-span-2 text-left">
                      <label className="text-xs font-semibold text-gray-700 block">Full Name *</label>
                      <input
                        type="text"
                        required
                        placeholder="Enter your full name"
                        value={loanForm.name}
                        onChange={(e) => setLoanForm((prev) => ({ ...prev, name: e.target.value }))}
                        className="w-full min-h-[44px] border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue transition-all"
                      />
                    </div>

                    <div className="space-y-1 text-left">
                      <label className="text-xs font-semibold text-gray-700 block">Age *</label>
                      <input
                        type="number"
                        inputMode="numeric"
                        required
                        min="18"
                        max="100"
                        placeholder="e.g. 30"
                        value={loanForm.age}
                        onChange={(e) => setLoanForm((prev) => ({ ...prev, age: e.target.value }))}
                        className="w-full min-h-[44px] border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue transition-all"
                      />
                    </div>

                    <div className="space-y-1 text-left">
                      <label className="text-xs font-semibold text-gray-700 block">Contact Number *</label>
                      <input
                        type="tel"
                        inputMode="tel"
                        required
                        placeholder="e.g. +91 9876543210"
                        value={loanForm.contactNo}
                        onChange={(e) => setLoanForm((prev) => ({ ...prev, contactNo: e.target.value }))}
                        className="w-full min-h-[44px] border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue transition-all"
                      />
                    </div>

                    <div className="space-y-1 text-left">
                      <label className="text-xs font-semibold text-gray-700 block">Applicant Category *</label>
                      <select
                        value={loanForm.occupation}
                        onChange={(e) =>
                          setLoanForm((prev) => ({
                            ...prev,
                            occupation: e.target.value as 'Salary' | 'Business'
                          }))
                        }
                        className="w-full min-h-[44px] border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue transition-all bg-white"
                      >
                        <option value="Salary">Salaried</option>
                        <option value="Business">Self-Employed / Business</option>
                      </select>
                    </div>

                    <div className="space-y-1 text-left">
                      <label className="text-xs font-semibold text-gray-700 block">Type of Loan *</label>
                      <select
                        value={loanForm.loanType}
                        onChange={(e) =>
                          setLoanForm((prev) => ({
                            ...prev,
                            loanType: e.target.value as LoanCategoryType
                          }))
                        }
                        className="w-full min-h-[44px] border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue transition-all bg-white"
                      >
                        <option value="Home Loan">Home Loan</option>
                        <option value="Loan Against Property">Loan Against Property</option>
                        <option value="Car Loan">Car Loan</option>
                        <option value="Gold Loan">Gold Loan</option>
                        <option value="Personal">Personal Loan</option>
                        <option value="Business">Business Loan</option>
                        <option value="Education">Education Loan</option>
                      </select>
                    </div>

                    <div className="space-y-1 sm:col-span-2 text-left">
                      <label className="text-xs font-semibold text-gray-700 block">Monthly Income (INR) *</label>
                      <input
                        type="number"
                        inputMode="numeric"
                        required
                        placeholder="e.g. 75000"
                        value={loanForm.income}
                        onChange={(e) => setLoanForm((prev) => ({ ...prev, income: e.target.value }))}
                        className="w-full min-h-[44px] border border-gray-300 rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue transition-all tabular-nums"
                      />
                    </div>
                  </div>

                  {/* Submit Section */}
                  <div className="pt-4 border-t border-gray-100 flex flex-col sm:flex-row sm:justify-between items-center gap-3">
                    <div className="text-left w-full sm:w-auto">
                      {isSubmittingLoan && (
                        <div className="flex items-center gap-2 text-xs text-brand-blue font-medium">
                          <Loader2 className="animate-spin text-brand-gold" size={14} />
                          <span>{sheetStatusMsg}</span>
                        </div>
                      )}
                      {!isSubmittingLoan && sheetStatusMsg && !loanSubmitted && (
                        <p className="text-xs text-red-600 font-medium">{sheetStatusMsg}</p>
                      )}
                    </div>

                    <div className="flex gap-3 w-full sm:w-auto justify-end">
                      <button
                        type="button"
                        onClick={() => setIsApplyModalOpen(false)}
                        disabled={isSubmittingLoan}
                        className="flex-1 sm:flex-none min-h-[44px] text-sm border border-gray-300 hover:bg-gray-50 text-gray-700 font-semibold py-2.5 px-5 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={isSubmittingLoan}
                        className="flex-1 sm:flex-none min-h-[44px] text-sm bg-brand-blue hover:bg-blue-900 disabled:bg-slate-300 disabled:text-slate-500 disabled:cursor-not-allowed text-white font-semibold py-2.5 px-6 rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
                      >
                        {isSubmittingLoan ? 'Submitting...' : 'Submit Application'}
                      </button>
                    </div>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Sheets Integration Settings Modal */}
      {isSettingsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm overflow-y-auto">
          <div className="relative bg-white rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden border border-gray-100 my-8 flex flex-col max-h-[90vh]">
            {/* Header */}
            <div className="bg-brand-blue text-white px-6 py-5 flex justify-between items-center relative shrink-0">
              <div className="absolute top-0 left-0 w-full h-1 bg-brand-gold" />
              <div>
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  <Settings className="text-brand-gold" size={22} />
                  Google Sheets Settings
                </h3>
                <p className="text-xs text-gray-300 mt-1">Configure where visitor enquiries are stored</p>
              </div>
              <button 
                onClick={() => setIsSettingsModalOpen(false)}
                className="text-gray-300 hover:text-white bg-white/10 hover:bg-white/20 p-2 rounded-full transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 sm:p-8 space-y-6 overflow-y-auto text-left text-sm text-gray-700">
              {/* Iframe warning notice for Google Sign in popup */}
              {!user && (
                <div className="bg-amber-50 border border-amber-200 p-4 rounded-xl text-xs text-amber-800 space-y-2">
                  <p className="font-bold flex items-center gap-1.5 text-amber-900">
                    <span>⚠️ Google Sign-In Popup Muted / Blocked?</span>
                  </p>
                  <p className="leading-relaxed">
                    If clicking <strong>"Connect Admin Google"</strong> below does not open the Google login popup, it is because <strong>web browsers block authentication popups inside embedded preview frames (iframes)</strong>.
                  </p>
                  <p className="font-semibold text-amber-950">
                    👉 To log in successfully: Please open the application in a <strong>new browser tab</strong> by clicking the <strong>"Open in new tab"</strong> button/icon at the top-right of the preview panel, then try logging in there! Once authenticated, your settings will sync globally.
                  </p>
                </div>
              )}

              {/* Admin Cloud Authentication Banner */}
              <div className="p-4 rounded-xl border border-gray-200 bg-gray-50 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-left flex-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-brand-gold bg-yellow-500/10 px-2 py-0.5 rounded-full mb-1 inline-block">Cloud Sync Connection</span>
                  {isAuthChecking ? (
                    <p className="text-xs text-gray-500 flex items-center gap-1.5 mt-1">
                      <Loader2 className="animate-spin text-brand-blue" size={14} />
                      Checking admin connection status...
                    </p>
                  ) : user ? (
                    <div>
                      <p className="font-bold text-gray-800 leading-snug text-xs sm:text-sm">Connected as Admin</p>
                      <p className="text-xs text-emerald-600 font-medium flex items-center gap-1 mt-0.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block animate-pulse" />
                        {user.email} (Ready to sync to cloud)
                      </p>
                    </div>
                  ) : (
                    <div>
                      <p className="font-bold text-gray-800 leading-snug text-xs sm:text-sm">Browser-Only / Offline Mode</p>
                      <p className="text-xs text-gray-500 mt-0.5 leading-normal">Settings will only be saved in your browser, and visitor submissions on the published site may fail. Log in to synchronize configurations globally.</p>
                    </div>
                  )}
                </div>
                {!isAuthChecking && (
                  user ? (
                    <button 
                      type="button"
                      onClick={handleGoogleLogout}
                      className="w-full sm:w-auto text-[11px] font-bold bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 hover:border-red-300 py-2 px-3 rounded-lg transition-all shadow-sm cursor-pointer whitespace-nowrap shrink-0"
                    >
                      Disconnect
                    </button>
                  ) : (
                    <button 
                      type="button"
                      onClick={handleGoogleLogin}
                      className="w-full sm:w-auto flex items-center justify-center gap-2 text-[11px] font-bold bg-white hover:bg-gray-50 text-gray-700 border border-gray-300 hover:border-gray-400 py-2 px-3.5 rounded-lg transition-all shadow-sm cursor-pointer active:scale-[0.98] whitespace-nowrap shrink-0"
                    >
                      <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05" />
                        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335" />
                      </svg>
                      <span>Connect Admin Google</span>
                    </button>
                  )
                )}
              </div>

              {/* Integration Mode selection */}
              <div className="space-y-3">
                <label className="text-xs font-bold uppercase tracking-wider text-gray-500 block">Integration Mode</label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Mode 1 Option */}
                  <button
                    type="button"
                    onClick={() => setTempIntegrationMode('central')}
                    className={`p-4 rounded-xl border text-left flex flex-col gap-2 transition-all cursor-pointer ${
                      tempIntegrationMode === 'central' 
                        ? 'border-brand-gold bg-yellow-50/20 shadow-md shadow-brand-gold/5 ring-1 ring-brand-gold' 
                        : 'border-gray-200 hover:border-gray-300 bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <div className={`w-4.5 h-4.5 rounded-full border flex items-center justify-center ${
                        tempIntegrationMode === 'central' ? 'border-brand-gold text-brand-gold' : 'border-gray-300'
                      }`}>
                        {tempIntegrationMode === 'central' && <div className="w-2.5 h-2.5 rounded-full bg-brand-gold" />}
                      </div>
                      <span className="font-bold text-brand-blue text-sm">Option 1: Central Mode</span>
                    </div>
                    <p className="text-xs text-gray-500 leading-relaxed pl-6.5">
                      Saves all enquiries automatically into a single company spreadsheet. <strong>Highly recommended for production websites.</strong> Visitors do not need to log in!
                    </p>
                  </button>

                  {/* Mode 2 Option */}
                  <button
                    type="button"
                    onClick={() => setTempIntegrationMode('individual')}
                    className={`p-4 rounded-xl border text-left flex flex-col gap-2 transition-all cursor-pointer ${
                      tempIntegrationMode === 'individual' 
                        ? 'border-brand-gold bg-yellow-50/20 shadow-md shadow-brand-gold/5 ring-1 ring-brand-gold' 
                        : 'border-gray-200 hover:border-gray-300 bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <div className={`w-4.5 h-4.5 rounded-full border flex items-center justify-center ${
                        tempIntegrationMode === 'individual' ? 'border-brand-gold text-brand-gold' : 'border-gray-300'
                      }`}>
                        {tempIntegrationMode === 'individual' && <div className="w-2.5 h-2.5 rounded-full bg-brand-gold" />}
                      </div>
                      <span className="font-bold text-brand-blue text-sm">Option 2: Individual Mode</span>
                    </div>
                    <p className="text-xs text-gray-500 leading-relaxed pl-6.5">
                      Each visitor connects their own personal Google Account. The website writes enquiries directly to their Google Sheets space. Good for local testing.
                    </p>
                  </button>
                </div>
              </div>

              {/* Spreadsheet ID / URL inputs */}
              <div className="space-y-4 border-t border-gray-100 pt-5">
                <label className="text-xs font-bold uppercase tracking-wider text-gray-500 block">
                  Target Spreadsheet Links or IDs (Optional but Highly Recommended)
                </label>
                <p className="text-xs text-gray-500 leading-normal">
                  Providing these URLs ensures the app writes 100% reliably to your exact Google Sheets, bypassing any fuzzy filename search issues. Paste the full browser URL or ID of your sheets:
                </p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Loan Spreadsheet */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-gray-700">Loan Enquiries Spreadsheet URL / ID</label>
                    <input 
                      type="text"
                      placeholder="e.g. https://docs.google.com/spreadsheets/d/.../edit"
                      value={tempLoanSpreadsheetIdOrUrl}
                      onChange={(e) => setTempLoanSpreadsheetIdOrUrl(e.target.value)}
                      className="w-full border border-gray-300 rounded-lg px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue transition-all"
                    />
                  </div>

                  {/* Consultation Spreadsheet */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-gray-700">Consultations Spreadsheet URL / ID</label>
                    <input 
                      type="text"
                      placeholder="e.g. https://docs.google.com/spreadsheets/d/.../edit"
                      value={tempConsultSpreadsheetIdOrUrl}
                      onChange={(e) => setTempConsultSpreadsheetIdOrUrl(e.target.value)}
                      className="w-full border border-gray-300 rounded-lg px-3.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue transition-all"
                    />
                  </div>
                </div>
              </div>

              {/* Mode Specific Inputs */}
              {tempIntegrationMode === 'central' && (
                <div className="space-y-4 border-t border-gray-100 pt-5 animate-fadeIn">
                  {/* Google Web App URL */}
                  <div className="space-y-2">
                    <label className="text-xs font-bold uppercase tracking-wider text-gray-500 flex justify-between">
                      <span>Google Apps Script Web App URL</span>
                      <span className="text-brand-gold text-[10px] normal-case font-semibold">Requires Anyone setup</span>
                    </label>
                    <div className="flex flex-col sm:flex-row gap-2">
                      <input 
                        type="url"
                        placeholder="https://script.google.com/macros/s/.../exec"
                        value={tempScriptUrl}
                        onChange={(e) => setTempScriptUrl(e.target.value)}
                        className="flex-1 border border-gray-300 rounded-lg px-4 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue transition-all"
                      />
                      <button
                        type="button"
                        onClick={handleTestConnection}
                        disabled={isTestingConnection}
                        className="bg-brand-blue hover:bg-blue-900 text-white text-xs font-semibold px-4 py-2.5 rounded-lg transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
                      >
                        {isTestingConnection ? (
                          <>
                            <Loader2 className="animate-spin" size={14} />
                            Testing...
                          </>
                        ) : 'Test Connection'}
                      </button>
                    </div>

                    {/* Test result status message */}
                    {connectionTestResult.message && (
                      <div className={`p-3.5 rounded-lg text-xs leading-relaxed border animate-fadeIn ${
                        connectionTestResult.status === 'success'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : connectionTestResult.status === 'error'
                          ? 'bg-rose-50 text-rose-800 border-rose-200'
                          : 'bg-amber-50 text-amber-700 border-amber-200'
                      }`}>
                        <strong>{connectionTestResult.status === 'success' ? '✓ ' : connectionTestResult.status === 'error' ? '✗ ' : '⚡ '} </strong> 
                        {connectionTestResult.message}
                      </div>
                    )}
                  </div>

                    {/* How-to Setup Segment */}
                    <div className="p-4 rounded-xl bg-gray-50 border border-gray-150 space-y-3.5">
                      <h4 className="font-bold text-brand-blue text-xs flex items-center gap-1.5 uppercase tracking-wider">
                        <div className="w-1.5 h-3 bg-brand-gold rounded-full" />
                        Step-by-step Setup Guide (2 Minutes)
                      </h4>
                      <ol className="list-decimal pl-5 space-y-2 text-xs text-gray-600 leading-relaxed text-left">
                        <li>Create or locate two Google Sheets in your Google Drive named:
                          <ul className="list-disc pl-5 mt-1 font-semibold text-gray-700 space-y-1">
                            <li><code className="bg-white px-1 py-0.5 rounded border text-brand-blue">KML_Finance _Loan_Enquiries</code> (or <code className="bg-white px-1 py-0.5 rounded border text-brand-blue">KML_Finance_Loan_Enquiries</code>)</li>
                            <li><code className="bg-white px-1 py-0.5 rounded border text-brand-blue">KML_Finance_Consultations</code></li>
                          </ul>
                        </li>
                        <li>Go to Google Sheets or <a href="https://script.google.com" target="_blank" rel="noreferrer" className="text-brand-blue underline font-semibold">script.google.com</a>, create an Apps Script project.</li>
                        <li>Delete any default code, paste the script below, and save:</li>
                      </ol>

                      {/* Code Snip Container */}
                      <div className="relative rounded-lg overflow-hidden border border-gray-200">
                        <div className="bg-gray-800 px-4 py-2 flex justify-between items-center text-[11px] text-gray-400 font-mono">
                          <span>apps_script.js</span>
                          <button 
                            type="button"
                            onClick={() => {
                              navigator.clipboard.writeText(`function doPost(e) {
  try {
    // 1. Extract raw contents
    var postDataContents = "";
    if (e && e.postData && e.postData.contents) {
      postDataContents = e.postData.contents;
    }
    
    // 2. Parse JSON or fallback to parameters
    var data = {};
    if (postDataContents) {
      // Remove trailing '=' if it's treated as urlencoded key with empty value
      if (postDataContents.slice(-1) === '=') {
        var stripped = postDataContents.slice(0, -1);
        try {
          data = JSON.parse(stripped);
        } catch (err) {
          try {
            data = JSON.parse(decodeURIComponent(stripped));
          } catch (decErr) {
            try {
              data = JSON.parse(decodeURIComponent(postDataContents));
            } catch (origDecErr) {}
          }
        }
      }
      
      // Standard parsing
      if (!data || Object.keys(data).length === 0) {
        try {
          data = JSON.parse(postDataContents);
          if (typeof data === "string") {
            data = JSON.parse(data);
          }
        } catch (parseError) {
          try {
            var decoded = decodeURIComponent(postDataContents);
            data = JSON.parse(decoded);
          } catch (decodedError) {
            data = {};
          }
        }
      }
    }
    
    // Fallback: merge with e.parameter (useful if parsed as URL query parameters)
    if (e && e.parameter) {
      for (var key in e.parameter) {
        if (!data[key]) {
          data[key] = e.parameter[key];
        }
      }
    }

    // 3. Extract type and payload
    var type = data.type || "";
    var payload = data.data || data; // if flat JSON, payload is the root data object
    
    // Handle stringified payload
    if (typeof payload === "string") {
      try {
        payload = JSON.parse(payload);
      } catch (e) {}
    }

    // Auto-detect type if missing
    if (!type) {
      if (payload.loanType || payload.income || payload.occupation) {
        type = "loan";
      } else if (payload.service || payload.phone || payload.city) {
        type = "consultation";
      } else if (data.name) {
        type = "consultation";
      }
    }
    
    // Normalize type
    type = String(type).toLowerCase().trim();

    if (type === "ping") {
      return ContentService.createTextOutput(JSON.stringify({ 
        status: "success", 
        message: "Connection test successful! Your Google Apps Script Web App is online and configured correctly." 
      })).setMimeType(ContentService.MimeType.JSON);
    }
    
    if (!payload || Object.keys(payload).length === 0) {
      throw new Error("Missing payload data inside POST request. Received keys: " + Object.keys(data).join(", "));
    }
    
    var fileNamesToTry = [];
    var headers = [];
    var rowData = [];
    
    if (type === "loan") {
      fileNamesToTry = ["KML_Finance_Loan_Enquiries", "KML_Finance _Loan_Enquiries", "KML Finance Loan Enquiries"];
      headers = ['Name', 'Age', 'Contact Number', 'Occupation', 'Loan Type', 'Monthly Income (₹)', 'Enquiry Date'];
      rowData = [
        payload.name || payload.Name || "N/A",
        payload.age || payload.Age || "N/A",
        payload.contactNo || payload.contact || payload.phone || "N/A",
        payload.occupation || "N/A",
        payload.loanType || "N/A",
        payload.income || "N/A",
        payload.enquiredDate || new Date().toLocaleString()
      ];
    } else if (type === "consultation") {
      fileNamesToTry = ["KML_Finance_Consultations", "KML_Finance _Consultations", "KML Finance Consultations"];
      headers = ['Name', 'Phone Number', 'Service Required', 'City', 'Enquiry Date'];
      rowData = [
        payload.name || payload.Name || "N/A",
        payload.phone || payload.Phone || payload.contactNo || "N/A",
        payload.service || payload.Service || "General",
        payload.city || payload.City || "N/A",
        payload.enquiredDate || new Date().toLocaleString()
      ];
    } else {
      throw new Error("Invalid or unrecognized application type: '" + type + "'. Expected 'loan' or 'consultation'. Received keys: " + Object.keys(data).join(", "));
    }
    
    if (rowData.length === 0) {
      throw new Error("Row data to append is empty for type: '" + type + "'");
    }
    
    // Check if an explicit spreadsheet ID or URL was provided
    var explicitTarget = payload.spreadsheetId || data.spreadsheetId || "";
    var ss = null;
    var spreadsheetName = fileNamesToTry[0];
    
    if (explicitTarget) {
      var sheetId = explicitTarget.trim();
      var matches = sheetId.match(/\\/spreadsheets\\/d\\/([a-zA-Z0-9-_]+)/);
      if (matches && matches[1]) {
        sheetId = matches[1];
      }
      try {
        ss = SpreadsheetApp.openById(sheetId);
        spreadsheetName = ss.getName();
      } catch (openErr) {
        Logger.log("Failed to open spreadsheet by ID: " + openErr.toString());
      }
    }
    
    // Fallback: search by filenames
    if (!ss) {
      for (var i = 0; i < fileNamesToTry.length; i++) {
        var files = DriveApp.getFilesByName(fileNamesToTry[i]);
        if (files.hasNext()) {
          var file = files.next();
          ss = SpreadsheetApp.open(file);
          spreadsheetName = fileNamesToTry[i];
          break;
        }
      }
    }
    
    if (!ss) {
      ss = SpreadsheetApp.create(spreadsheetName);
    }
    
    var sheet = ss.getSheets()[0];
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(headers);
    }
    sheet.appendRow(rowData);
    
    return ContentService.createTextOutput(JSON.stringify({ 
      status: "success", 
      message: "Data successfully saved to spreadsheet: " + spreadsheetName 
    })).setMimeType(ContentService.MimeType.JSON);
    
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({ 
      status: "error", 
      message: error.toString() 
    })).setMimeType(ContentService.MimeType.JSON);
  }
}`);
                              setIsCopied(true);
                              setTimeout(() => setIsCopied(false), 2000);
                            }}
                            className="text-brand-gold hover:text-yellow-400 cursor-pointer font-bold focus:outline-none"
                          >
                            {isCopied ? 'Copied ✓' : 'Copy Code'}
                          </button>
                        </div>
                        <pre className="p-3 bg-gray-950 text-gray-300 font-mono text-[10px] overflow-x-auto max-h-40 leading-relaxed text-left">
{`function doPost(e) {
  try {
    // 1. Extract raw contents
    var postDataContents = "";
    if (e && e.postData && e.postData.contents) {
      postDataContents = e.postData.contents;
    }
    
    // 2. Parse JSON or fallback to parameters
    var data = {};
    if (postDataContents) {
      // Remove trailing '=' if it's treated as urlencoded key with empty value
      if (postDataContents.slice(-1) === '=') {
        var stripped = postDataContents.slice(0, -1);
        try {
          data = JSON.parse(stripped);
        } catch (err) {
          try {
            data = JSON.parse(decodeURIComponent(stripped));
          } catch (decErr) {
            try {
              data = JSON.parse(decodeURIComponent(postDataContents));
            } catch (origDecErr) {}
          }
        }
      }
      
      // Standard parsing
      if (!data || Object.keys(data).length === 0) {
        try {
          data = JSON.parse(postDataContents);
          if (typeof data === "string") {
            data = JSON.parse(data);
          }
        } catch (parseError) {
          try {
            var decoded = decodeURIComponent(postDataContents);
            data = JSON.parse(decoded);
          } catch (decodedError) {
            data = {};
          }
        }
      }
    }
    
    // Fallback: merge with e.parameter (useful if parsed as URL query parameters)
    if (e && e.parameter) {
      for (var key in e.parameter) {
        if (!data[key]) {
          data[key] = e.parameter[key];
        }
      }
    }

    // 3. Extract type and payload
    var type = data.type || "";
    var payload = data.data || data; // if flat JSON, payload is the root data object
    
    // Handle stringified payload
    if (typeof payload === "string") {
      try {
        payload = JSON.parse(payload);
      } catch (e) {}
    }

    // Auto-detect type if missing
    if (!type) {
      if (payload.loanType || payload.income || payload.occupation) {
        type = "loan";
      } else if (payload.service || payload.phone || payload.city) {
        type = "consultation";
      } else if (data.name) {
        type = "consultation";
      }
    }
    
    // Normalize type
    type = String(type).toLowerCase().trim();

    if (type === "ping") {
      return ContentService.createTextOutput(JSON.stringify({ 
        status: "success", 
        message: "Connection test successful! Your Google Apps Script Web App is online and configured correctly." 
      })).setMimeType(ContentService.MimeType.JSON);
    }
    
    if (!payload || Object.keys(payload).length === 0) {
      throw new Error("Missing payload data inside POST request. Received keys: " + Object.keys(data).join(", "));
    }
    
    var fileNamesToTry = [];
    var headers = [];
    var rowData = [];
    
    if (type === "loan") {
      fileNamesToTry = ["KML_Finance_Loan_Enquiries", "KML_Finance _Loan_Enquiries", "KML Finance Loan Enquiries"];
      headers = ['Name', 'Age', 'Contact Number', 'Occupation', 'Loan Type', 'Monthly Income (₹)', 'Enquiry Date'];
      rowData = [
        payload.name || payload.Name || "N/A",
        payload.age || payload.Age || "N/A",
        payload.contactNo || payload.contact || payload.phone || "N/A",
        payload.occupation || "N/A",
        payload.loanType || "N/A",
        payload.income || "N/A",
        payload.enquiredDate || new Date().toLocaleString()
      ];
    } else if (type === "consultation") {
      fileNamesToTry = ["KML_Finance_Consultations", "KML_Finance _Consultations", "KML Finance Consultations"];
      headers = ['Name', 'Phone Number', 'Service Required', 'City', 'Enquiry Date'];
      rowData = [
        payload.name || payload.Name || "N/A",
        payload.phone || payload.Phone || payload.contactNo || "N/A",
        payload.service || payload.Service || "General",
        payload.city || payload.City || "N/A",
        payload.enquiredDate || new Date().toLocaleString()
      ];
    } else {
      throw new Error("Invalid or unrecognized application type: '" + type + "'. Expected 'loan' or 'consultation'. Received keys: " + Object.keys(data).join(", "));
    }
    
    if (rowData.length === 0) {
      throw new Error("Row data to append is empty for type: '" + type + "'");
    }
    
    // Check if an explicit spreadsheet ID or URL was provided
    var explicitTarget = payload.spreadsheetId || data.spreadsheetId || "";
    var ss = null;
    var spreadsheetName = fileNamesToTry[0];
    
    if (explicitTarget) {
      var sheetId = explicitTarget.trim();
      var matches = sheetId.match(/\\/spreadsheets\\/d\\/([a-zA-Z0-9-_]+)/);
      if (matches && matches[1]) {
        sheetId = matches[1];
      }
      try {
        ss = SpreadsheetApp.openById(sheetId);
        spreadsheetName = ss.getName();
      } catch (openErr) {
        Logger.log("Failed to open spreadsheet by ID: " + openErr.toString());
      }
    }
    
    // Fallback: search by filenames
    if (!ss) {
      for (var i = 0; i < fileNamesToTry.length; i++) {
        var files = DriveApp.getFilesByName(fileNamesToTry[i]);
        if (files.hasNext()) {
          var file = files.next();
          ss = SpreadsheetApp.open(file);
          spreadsheetName = fileNamesToTry[i];
          break;
        }
      }
    }
    
    if (!ss) {
      ss = SpreadsheetApp.create(spreadsheetName);
    }
    
    var sheet = ss.getSheets()[0];
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(headers);
    }
    sheet.appendRow(rowData);
    
    return ContentService.createTextOutput(JSON.stringify({ 
      status: "success", 
      message: "Data successfully saved to spreadsheet: " + spreadsheetName 
    })).setMimeType(ContentService.MimeType.JSON);
    
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({ 
      status: "error", 
      message: error.toString() 
    })).setMimeType(ContentService.MimeType.JSON);
  }
}`}
                        </pre>
                      </div>

                      <ol className="list-decimal pl-5 space-y-3 text-xs text-gray-600 leading-relaxed text-left" start={4}>
                        <li>Click the <strong>Deploy</strong> button in top-right, and select <strong>New Deployment</strong>.</li>
                        <li>Click the gear icon (Select type) next to "Deploy", choose <strong>Web App</strong>.</li>
                        <li>Set <em>Execute as:</em> <strong>Me (your-email@gmail.com)</strong>.</li>
                        <li>
                          Set <em>Who has access:</em> <strong>Anyone</strong>.
                          <div className="mt-2 bg-amber-50 p-3.5 border border-amber-200 rounded-lg text-xs text-amber-800 space-y-1">
                            <p className="font-bold">⚠️ Cannot see the "Anyone" option?</p>
                            <p>If you are logged into a Google Workspace / Business account, your company's IT administrator has restricted external access. To fix this:</p>
                            <ul className="list-disc pl-4 space-y-1 mt-1">
                              <li>Deploy using a <strong>personal @gmail.com account</strong> instead (this is highly recommended!), OR</li>
                              <li>Ask your Google Workspace IT administrator to enable external sharing for Apps Script.</li>
                            </ul>
                          </div>
                        </li>
                        <li>Click <strong>Deploy</strong>, authorize required permissions (if Google warns you, click <em>Advanced</em> &rarr; <em>Go to Untitled project (unsafe)</em>), and copy the <strong>Web App URL</strong> (which must end with <code className="bg-white px-1 py-0.5 rounded border text-red-600 font-mono">/exec</code>).</li>
                      </ol>
                  </div>
                </div>
              )}

              {tempIntegrationMode === 'individual' && (
                <div className="space-y-4 animate-fadeIn border-t border-gray-100 pt-5">
                  <div className="p-4 rounded-xl bg-blue-50/40 border border-blue-100 space-y-3">
                    <h4 className="font-bold text-brand-blue text-xs uppercase tracking-wider flex items-center gap-1.5">
                      💡 Individual Mode Authorization
                    </h4>
                    <p className="text-xs text-gray-600 leading-relaxed text-left">
                      Under individual mode, please connect your Google account directly using the <strong>Cloud Sync Connection</strong> banner at the top of this panel. This website will then securely search for and save records to your pre-created sheets inside your connected Google Drive:
                    </p>
                    <ul className="list-disc list-inside text-xs text-gray-600 pl-2 font-semibold space-y-1 text-left">
                      <li>KML_Finance _Loan_Enquiries (or KML_Finance_Loan_Enquiries)</li>
                      <li>KML_Finance_Consultations</li>
                    </ul>
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-5 border-t border-gray-100 flex justify-end gap-3 bg-gray-50 shrink-0">
              <button 
                type="button"
                onClick={() => setIsSettingsModalOpen(false)}
                className="text-xs font-semibold border border-gray-300 hover:bg-gray-100 text-gray-700 py-2.5 px-4 rounded-lg transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button 
                type="button"
                onClick={handleSaveSettings}
                className="text-xs font-bold bg-brand-blue hover:bg-blue-900 text-white py-2.5 px-5 rounded-lg transition-colors shadow-md cursor-pointer"
              >
                Save Settings
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
