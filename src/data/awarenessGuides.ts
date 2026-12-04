export interface AwarenessGuide {
  id: 'phishing' | 'jobs' | 'otp' | 'upi' | 'internships' | 'impersonation';
  cardTitle: string;
  cardSummary: string;
  modalTitle: string;
  modalBody: string;
  safetyTip: string;
  samplePrompt: string;
}

export const AWARENESS_GUIDES: AwarenessGuide[] = [
  {
    id: 'phishing',
    cardTitle: 'Phishing',
    cardSummary:
      'Lookalike links pretending to be banks, delivery services, or university portals to steal login credentials.',
    modalTitle: 'Phishing Links & Fake Portals',
    modalBody:
      'Attackers mimic bank, courier, or university domains using slight spelling changes or URL shorteners (bit.ly, tinyurl) to capture passwords and card details.',
    safetyTip:
      'Inspect the full domain before signing in. Navigate directly by typing the official website address yourself.',
    samplePrompt:
      'Your parcel could not be delivered due to incomplete address. Update details immediately at http://indiapost-track-verify.xyz/pay',
  },
  {
    id: 'jobs',
    cardTitle: 'Fake Job Offers',
    cardSummary:
      'Unsolicited high-paying remote offers or "like & subscribe" tasks that ask for security deposits or wallet top-ups.',
    modalTitle: 'Fake Job Offers',
    modalBody:
      'Scammers promise effortless daily payouts for simple tasks or remote roles, then demand refundable deposits or account activation fees.',
    safetyTip:
      'No legitimate employer requires you to pay money to receive salary or unlock tasks.',
    samplePrompt:
      'Part-time WFH offer: Earn Rs. 2,500 daily liking YouTube videos. Pay Rs. 1,000 activation fee to unlock VIP tasks.',
  },
  {
    id: 'otp',
    cardTitle: 'OTP Scams',
    cardSummary:
      'Callers or messages claiming an accidental transfer or courier delivery, pressuring you to read back a 6-digit code.',
    modalTitle: 'OTP & Verification Scams',
    modalBody:
      'A caller may claim they sent money or a parcel by mistake and ask for the 6-digit OTP sent to your phone—which actually authorizes a bank login or password reset.',
    safetyTip:
      'Never share an OTP with anyone, even if they claim to be bank support or a delivery agent.',
    samplePrompt:
      'ALERT: Your bank account will be blocked today. Share the 6-digit OTP sent to your mobile immediately to avoid suspension.',
  },
  {
    id: 'upi',
    cardTitle: 'UPI Fraud',
    cardSummary:
      'Fake "collect" requests or QR codes sent under the pretext of receiving money, refunds, or KYC updates.',
    modalTitle: 'UPI Collect & QR Fraud',
    modalBody:
      'Entering your UPI PIN is only required to SEND money, never to receive a refund, prize, or payment.',
    safetyTip:
      'Decline unexpected UPI collect requests and never scan a QR code to receive funds.',
    samplePrompt:
      'Rs. 5,000 cashback approved! Scan this QR code and enter your UPI PIN to receive the amount in your bank.',
  },
  {
    id: 'internships',
    cardTitle: 'Fake Internships',
    cardSummary:
      'Student-targeted offers using well-known tech brand names, demanding certificate or laptop-kit fees upfront.',
    modalTitle: 'Fake Internships',
    modalBody:
      'Fraudsters target college students with branded offer letters for top tech companies, requesting Rs. 999–2,500 for onboarding kits or certificates.',
    safetyTip:
      "Verify internship offers through your college placement cell or the company's official careers portal.",
    samplePrompt:
      'Congratulations! Shortlisted for Summer Remote Internship (Rs. 35,000 stipend). Pay Rs. 1,499 refundable onboarding fee within 2 hours.',
  },
  {
    id: 'impersonation',
    cardTitle: 'Social Media Impersonation',
    cardSummary:
      'Cloned profiles of friends, professors, or support teams asking for urgent emergency transfers via DM.',
    modalTitle: 'Social Media Impersonation',
    modalBody:
      "Cloned Instagram or WhatsApp accounts copy a friend's photo and ask for an urgent UPI transfer due to a supposed medical or travel emergency.",
    safetyTip:
      'Always call the person directly on their known phone number before sending money.',
    samplePrompt:
      'Hey bro my phone is broken and I am stuck at hospital, please urgently GPay Rs. 8,000 to this new number, will return tonight.',
  },
];

export const HELP_FAQS = [
  {
    question: 'How does ScamShield AI calculate the risk score?',
    answer:
      'The FastAPI backend evaluates linguistic urgency, payment or fee requests, shortened or lookalike URLs (inspected passively without opening links), and impersonation cues across English, Hindi, and Hinglish to produce a 0–100 risk indicator.',
    defaultOpen: true,
  },
  {
    question: 'Does a High Risk score guarantee a message is a scam?',
    answer:
      'No. AI classification highlights suspicious fraud indicators, not definitive legal proof. Always verify urgent requests independently through official websites or known phone numbers.',
    defaultOpen: false,
  },
  {
    question: 'Are my pasted messages stored on external servers?',
    answer:
      'Personal identifiers like phone numbers and UPI IDs are masked in previews, and the backend avoids logging raw message content by default. You can inspect or clear history anytime in Scan History or Settings.',
    defaultOpen: false,
  },
  {
    question: 'Can I analyze Hindi and Hinglish WhatsApp forwards?',
    answer:
      'Yes. The Message Analyzer auto-detects English, Devanagari Hindi, and Romanized Hinglish without requiring you to switch keyboards or modes.',
    defaultOpen: false,
  },
];
