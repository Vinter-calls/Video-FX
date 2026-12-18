import React from 'react';
import { PricingSection } from '../components/PricingSection';
import { FaqSection } from '../components/FaqSection';
import { HOME_FAQS } from '../data/indianData';

export const PricingPage: React.FC = () => {
  return (
    <main className="bg-[#05070d] text-white min-h-[80vh]">
      <PricingSection showExtendedNotes headingAs="h1" />
      <FaqSection items={HOME_FAQS} />
    </main>
  );
};
