"use client";

import { BuiltSection } from "@/components/landing/BuiltSection";
import { CapabilitiesStrip } from "@/components/landing/CapabilitiesStrip";
import { FaqSection } from "@/components/landing/FaqSection";
import { HeroSection } from "@/components/landing/HeroSection";
import { HowItWorksSection } from "@/components/landing/HowItWorksSection";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { PortadaHeader } from "@/components/landing/PortadaHeader";
import { ShowcaseSection } from "@/components/landing/ShowcaseSection";
import { WhySection } from "@/components/landing/WhySection";

export function PortadaPage() {
  return (
    <div className="relative min-h-screen overflow-x-hidden text-slate-100">
      <PortadaHeader />
      <main>
        <HeroSection />
        <CapabilitiesStrip />
        <WhySection />
        <HowItWorksSection />
        <BuiltSection />
        <ShowcaseSection />
        <FaqSection />
      </main>
      <LandingFooter />
    </div>
  );
}
