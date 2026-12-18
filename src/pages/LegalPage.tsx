import React from 'react';
import { Link } from 'react-router-dom';

interface LegalPageProps {
  type: 'terms' | 'privacy' | 'refunds';
}

export const LegalPage: React.FC<LegalPageProps> = ({ type }) => {
  const content = {
    terms: {
      eyebrow: 'LEGAL · INDIA',
      title: 'TERMS OF SERVICE',
      updated: 'Effective December 2026',
      sections: [
        {
          heading: '1. Service Overview',
          body: 'VideoFX India (videofx.in) provides AI-powered video and image editing tools tailored for motorcycles, scooters, electric two-wheelers, and passenger vehicles. Users may upload short vertical or landscape clips up to 30 seconds for Background Swap, Bike Swap, Character Swap, and Image Generation.',
        },
        {
          heading: '2. Commercial Rights & Ownership',
          body: 'You retain 100% ownership and commercial rights to every video and image generated using your credits, including posting on Instagram Reels, YouTube Shorts, Moj, Josh, sponsored brand collaborations, and dealership promotions.',
        },
        {
          heading: '3. Acceptable Content',
          body: 'You must hold rights to the vehicle footage and reference images you upload. Uploading unlawful, non-consensual, or deceptive content violating Indian IT Rules or applicable law is prohibited and may result in account termination.',
        },
        {
          heading: '4. Billing & Subscriptions (INR)',
          body: 'Subscriptions renew monthly in Indian Rupees (INR, inclusive of GST) via Razorpay, UPI AutoPay, RuPay, and supported debit/credit cards. You may cancel anytime from your account before the next billing cycle.',
        },
      ],
    },
    privacy: {
      eyebrow: 'LEGAL · DPDP ACT COMPLIANT',
      title: 'PRIVACY POLICY',
      updated: 'Effective December 2026',
      sections: [
        {
          heading: '1. Data We Collect',
          body: 'We collect your account email, payment confirmation metadata (processed securely via Razorpay; we never store raw UPI PINs or full card numbers), and the media clips/images you upload for AI rendering.',
        },
        {
          heading: '2. Storage & Infrastructure',
          body: 'Authentication, asset storage, and transactional emails operate over encrypted cloud pipelines. Uploaded source videos and generated outputs remain accessible in your workspace for download and can be deleted anytime.',
        },
        {
          heading: '3. Contact & Deletion Requests',
          body: 'Under India’s Digital Personal Data Protection (DPDP) framework, you can request access, correction, or complete deletion of your account and media by emailing support@videofx.in.',
        },
      ],
    },
    refunds: {
      eyebrow: 'BILLING & CREDITS',
      title: 'REFUND POLICY',
      updated: 'Effective December 2026',
      sections: [
        {
          heading: '1. Automatic Failed Render Refunds',
          body: 'If an AI video or image render fails to complete due to a processing error, 100% of the credits deducted for that job are automatically refunded back to your VideoFX India credit balance.',
        },
        {
          heading: '2. Final Sales on Completed Renders',
          body: 'Because every AI render consumes dedicated GPU compute time, completed generations and consumed credits are non-refundable. AI output fidelity can vary based on source clip stability and lighting.',
        },
        {
          heading: '3. Cancelling Monthly Plans',
          body: 'You can cancel your monthly Rider, Basic, or Creator plan at any time in 2 clicks. You retain access and remaining monthly credits until the end of your current paid billing period.',
        },
      ],
    },
  }[type];

  return (
    <main className="min-h-[75vh] bg-[#05070d] text-white py-16 sm:py-24">
      <div className="mx-auto max-w-3xl px-5">
        <div className="h-label text-[#00e5ff] mb-2">{content.eyebrow}</div>
        <h1 className="h-display chrome-text text-4xl sm:text-5xl">{content.title}</h1>
        <p className="mt-2 text-[13px] text-white/45">{content.updated}</p>

        <div className="mt-10 space-y-6">
          {content.sections.map((sec) => (
            <section key={sec.heading} className="card rounded-2xl p-6">
              <h2 className="h-section text-lg text-white">{sec.heading}</h2>
              <p className="mt-2.5 text-[14px] leading-relaxed text-white/65">{sec.body}</p>
            </section>
          ))}
        </div>

        <div className="mt-10 pt-6 border-t border-white/10 text-[13px] text-white/55 flex flex-wrap gap-5">
          <Link to="/" className="hover:text-white underline">
            ← Back to Home
          </Link>
          <a href="mailto:support@videofx.in" className="hover:text-white underline">
            support@videofx.in
          </a>
        </div>
      </div>
    </main>
  );
};
