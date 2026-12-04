import { lazy, Suspense, useState } from 'react';
import ArrowRight from 'lucide-react/dist/esm/icons/arrow-right';
import BadgeAlert from 'lucide-react/dist/esm/icons/badge-alert';
import Briefcase from 'lucide-react/dist/esm/icons/briefcase';
import KeyRound from 'lucide-react/dist/esm/icons/key-round';
import Link2 from 'lucide-react/dist/esm/icons/link-2';
import QrCode from 'lucide-react/dist/esm/icons/qr-code';
import Radar from 'lucide-react/dist/esm/icons/radar';
import UserCog from 'lucide-react/dist/esm/icons/user-cog';
import { Link, useNavigate } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { AWARENESS_GUIDES, type AwarenessGuide } from '../data/awarenessGuides';

const AwarenessModal = lazy(() =>
  import('../components/AwarenessModal').then((m) => ({ default: m.AwarenessModal }))
);

interface ScamAwarenessPageProps {
  backendOnline: boolean | null;
}

const GUIDE_ICONS: Record<AwarenessGuide['id'], typeof Link2> = {
  phishing: Link2,
  jobs: Briefcase,
  otp: KeyRound,
  upi: QrCode,
  internships: BadgeAlert,
  impersonation: UserCog,
};

export function ScamAwarenessPage({ backendOnline }: ScamAwarenessPageProps) {
  const navigate = useNavigate();
  const [selectedGuide, setSelectedGuide] = useState<AwarenessGuide | null>(null);

  return (
    <Layout
      title="Scam Awareness Library"
      subtitle="Recognize common digital fraud tactics before they catch you off guard."
      maxWidthClass="max-w-[1150px]"
      backendOnline={backendOnline}
    >
      <div className="lg:hidden flex flex-col gap-1">
        <h1 className="font-display text-display-lg-mobile text-light-on-surface">
          Scam Awareness
        </h1>
        <p className="font-body text-body-md text-light-on-surface-variant">
          Recognize common digital fraud tactics before you trust them.
        </p>
      </div>

      {/* 6 Educational Cards Grid */}
      <section
        aria-label="Scam categories"
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter-md items-stretch"
      >
        {AWARENESS_GUIDES.map((guide) => {
          const Icon = GUIDE_ICONS[guide.id];
          return (
            <article
              key={guide.id}
              className="h-full bg-light-surface-container-lowest border border-light-outline-variant/60 rounded-lg p-gutter-lg flex flex-col justify-between gap-gutter-md"
            >
              <div className="flex flex-col gap-gutter-sm">
                <div className="w-10 h-10 rounded-md bg-light-surface-container flex items-center justify-center text-light-primary">
                  <Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <h2 className="font-headline text-title-lg text-light-on-surface">
                  {guide.cardTitle}
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                  {guide.cardSummary}
                </p>
              </div>
              <footer className="pt-gutter-sm border-t border-light-outline-variant/40">
                <button
                  type="button"
                  onClick={() => setSelectedGuide(guide)}
                  className="inline-flex items-center gap-1.5 font-label text-label-lg text-light-primary hover:text-electric-blue transition-colors duration-state-change"
                >
                  <span>Learn More</span>
                  <ArrowRight className="w-[18px] h-[18px]" aria-hidden="true" />
                </button>
              </footer>
            </article>
          );
        })}
      </section>

      {/* Help & Support Section */}
      <section
        id="support"
        aria-labelledby="support-heading"
        className="bg-light-surface-container-low/70 border border-light-outline-variant/60 rounded-xl p-gutter-lg flex flex-col md:flex-row items-start md:items-center justify-between gap-gutter-lg"
      >
        <div className="flex flex-col gap-1.5">
          <h2 id="support-heading" className="font-headline text-title-lg text-light-on-surface">
            Help &amp; Cybercrime Reporting
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant max-w-prose">
            Already shared financial details or transferred funds? Contact your bank immediately and file a report on the National Cyber Crime Portal (1930 in India).
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-gutter-sm shrink-0">
          <Link
            to="/help"
            className="inline-flex items-center justify-center gap-2 px-gutter-md py-3 rounded bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-lg hover:bg-light-surface-container-low transition-colors duration-state-change"
          >
            <span>Emergency Steps</span>
          </Link>
          <Link
            to="/analyze"
            className="inline-flex items-center justify-center gap-2 px-gutter-lg py-3 rounded bg-light-primary text-light-on-primary font-label text-label-lg hover:bg-light-primary-container transition-colors duration-state-change"
          >
            <Radar className="w-[18px] h-[18px]" aria-hidden="true" />
            <span>Inspect a Message</span>
          </Link>
        </div>
      </section>

      {selectedGuide && (
        <Suspense fallback={null}>
          <AwarenessModal
            guide={selectedGuide}
            onClose={() => setSelectedGuide(null)}
            onTrySample={(samplePrompt) => {
              setSelectedGuide(null);
              navigate('/analyze', { state: { prefillMessage: samplePrompt } });
            }}
          />
        </Suspense>
      )}
    </Layout>
  );
}
