import type { LanguageOption } from '../types/analysis';

export interface SampleMessageItem {
  id: string;
  title: string;
  tag: string;
  tagTone: 'primary' | 'secondary' | 'warning' | 'safe';
  description: string;
  language: LanguageOption;
  message: string;
}

export const ANALYZER_SAMPLES: SampleMessageItem[] = [
  {
    id: 'job',
    title: 'Fake Job / Internship Offer',
    tag: 'English',
    tagTone: 'primary',
    description: 'Remote internship demanding Rs. 1,499 registration fee within 2 hours.',
    language: 'English',
    message:
      'Congratulations! You have been selected for our Remote Data Analyst Internship (Stipend Rs. 35,000/mo). To confirm your onboarding kit, pay a refundable Rs. 1,499 registration fee within 2 hours at https://bit.ly/hr-onboard-pay.',
  },
  {
    id: 'otp',
    title: 'Suspicious OTP Message',
    tag: 'Hinglish',
    tagTone: 'secondary',
    description: 'Aapka bank KYC expire ho raha hai—urgent OTP and link verification scam.',
    language: 'Hinglish',
    message:
      'Urgent Notice: Aapka SBI YONO KYC aaj raat 11:30 PM par suspend ho jayega. Account active rakhne ke liye turant is link par click karein http://sbi-kyc-update.xyz aur apna 6-digit OTP verify karein.',
  },
  {
    id: 'payment',
    title: 'Fake Payment Notification',
    tag: 'UPI / Hindi',
    tagTone: 'warning',
    description: 'Fake Rs. 15,000 credit alert asking to scan QR / enter UPI PIN to refund.',
    language: 'auto',
    message:
      'Alert: Rs. 15,000 credited to your UPI by mistake. Turant refund karne ke liye is collect request par click karke apna UPI PIN enter karein, warna aapka account freeze ho jayega: https://tinyurl.com/upi-refund-now',
  },
  {
    id: 'normal',
    title: 'Normal Everyday Message',
    tag: 'Safe Baseline',
    tagTone: 'safe',
    description: 'Standard university portal announcement with no payment or credential request.',
    language: 'English',
    message:
      'Reminder from Academic Office: End-semester examination schedules for B.Tech CSE are now available on the official student portal. No action or payment is required.',
  },
];

export const DASHBOARD_QUICK_SAMPLES = {
  internship: ANALYZER_SAMPLES[0].message,
  upi: ANALYZER_SAMPLES[1].message,
};
