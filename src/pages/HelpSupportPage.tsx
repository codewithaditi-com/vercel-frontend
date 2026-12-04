import { useState, type FormEvent } from 'react';
import ChevronDown from 'lucide-react/dist/esm/icons/chevron-down';
import Siren from 'lucide-react/dist/esm/icons/siren';
import { Layout } from '../components/Layout';
import { HELP_FAQS } from '../data/awarenessGuides';

interface HelpSupportPageProps {
  backendOnline: boolean | null;
}

export function HelpSupportPage({ backendOnline }: HelpSupportPageProps) {
  const [topic, setTopic] = useState('Report a missed scam');
  const [details, setDetails] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!details.trim()) return;
    setSubmitted(true);
    setDetails('');
  };

  return (
    <Layout
      title="Help & Support"
      subtitle="Emergency fraud response steps, FAQs, and feedback channels."
      maxWidthClass="max-w-[1050px]"
      backendOnline={backendOnline}
    >
      <div className="lg:hidden flex flex-col gap-1">
        <h1 className="font-display text-display-lg-mobile text-light-on-surface">
          Help &amp; Support
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant">
          Emergency fraud response steps, FAQs, and feedback.
        </p>
      </div>

      {/* Emergency Cybercrime Response Card */}
      <section
        aria-labelledby="emergency-heading"
        className="bg-light-surface-container-lowest border border-light-error/25 rounded-xl p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-md"
      >
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-light-error-container text-light-on-error-container">
              <Siren className="w-5 h-5" aria-hidden="true" />
            </span>
            <div>
              <h2 id="emergency-heading" className="font-headline text-title-lg text-light-on-surface">
                Already Shared an OTP or Transferred Money?
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Take these immediate steps within the first 30 minutes to maximize recovery.
              </p>
            </div>
          </div>
          <span className="font-mono text-label-sm text-light-on-error-container bg-light-error-container px-3 py-1 rounded-full">
            Helpline: 1930
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
          <div className="p-gutter-md rounded-md bg-light-surface-container-low/60 border border-light-outline-variant/50 flex flex-col gap-1.5">
            <span className="font-label text-label-lg text-light-on-surface">
              1. Call 1930 Immediately
            </span>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Dial India&apos;s National Cyber Crime Helpline (1930) or report at cybercrime.gov.in to freeze disputed funds.
            </p>
          </div>
          <div className="p-gutter-md rounded-md bg-light-surface-container-low/60 border border-light-outline-variant/50 flex flex-col gap-1.5">
            <span className="font-label text-label-lg text-light-on-surface">
              2. Block Card &amp; UPI
            </span>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Use your banking app to temporarily disable UPI, net banking, and debit cards.
            </p>
          </div>
          <div className="p-gutter-md rounded-md bg-light-surface-container-low/60 border border-light-outline-variant/50 flex flex-col gap-1.5">
            <span className="font-label text-label-lg text-light-on-surface">
              3. Preserve Evidence
            </span>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Keep screenshots of the chat, sender phone number, UPI ID, and transaction reference ID.
            </p>
          </div>
        </div>
      </section>

      {/* Two-Column Grid: FAQs + Contact/Feedback */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg items-start">
        <section
          aria-labelledby="faq-heading"
          className="lg:col-span-7 bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-lg p-gutter-lg flex flex-col gap-gutter-md"
        >
          <h2 id="faq-heading" className="font-headline text-title-lg text-light-on-surface">
            Frequently Asked Questions
          </h2>

          <div className="flex flex-col divide-y divide-light-outline-variant/40">
            {HELP_FAQS.map((faq) => (
              <details key={faq.question} className="py-3 first:pt-0 last:pb-0 group" open={faq.defaultOpen}>
                <summary className="flex items-center justify-between gap-2 cursor-pointer font-label text-label-lg text-light-on-surface list-none">
                  <span>{faq.question}</span>
                  <ChevronDown
                    className="w-5 h-5 text-light-on-surface-variant group-open:rotate-180 transition-transform duration-state-change shrink-0"
                    aria-hidden="true"
                  />
                </summary>
                <p className="font-body text-body-md text-light-on-surface-variant mt-2 text-pretty">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </section>

        <section
          aria-labelledby="feedback-heading"
          className="lg:col-span-5 bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-lg p-gutter-lg flex flex-col gap-gutter-md"
        >
          <div>
            <h2 id="feedback-heading" className="font-headline text-title-lg text-light-on-surface">
              Contact &amp; Feedback
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Report a missed scam pattern or false positive.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">Topic</span>
              <select
                value={topic}
                onChange={(e) => {
                  setTopic(e.target.value);
                  setSubmitted(false);
                }}
                className="rounded bg-light-surface-container-low/40 border border-light-outline-variant text-body-md text-light-on-surface px-3.5 py-2.5 focus:border-electric-blue focus:ring-2 focus:ring-electric-blue/20 focus:outline-none"
              >
                <option>Report a missed scam</option>
                <option>False positive feedback</option>
                <option>Bug or UI issue</option>
                <option>General inquiry</option>
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-light-on-surface">Details</span>
              <textarea
                rows={4}
                required
                value={details}
                onChange={(e) => {
                  setDetails(e.target.value);
                  setSubmitted(false);
                }}
                placeholder="Describe what happened or paste the anonymized example..."
                className="w-full rounded bg-light-surface-container-low/40 border border-light-outline-variant text-body-md text-light-on-surface placeholder:text-light-on-surface-variant/70 p-3 focus:bg-light-surface-container-lowest focus:border-electric-blue focus:ring-2 focus:ring-electric-blue/20 focus:outline-none resize-y"
              />
            </label>

            <button
              type="submit"
              disabled={submitted}
              className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container disabled:opacity-75 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-blue transition-colors duration-state-change ease-state-change"
            >
              <span>{submitted ? 'Feedback Noted Locally' : 'Send Feedback'}</span>
            </button>
          </form>
        </section>
      </div>
    </Layout>
  );
}
