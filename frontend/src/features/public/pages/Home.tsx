import { HeroSection } from "../components/HeroSection"
import { EcosystemOverviewSection } from "../components/EcosystemOverviewSection"
import { SeeratFaedaShowcaseSection } from "../components/SeeratFaedaShowcaseSection"
import { InteractiveRoleExperienceSection } from "../components/InteractiveRoleExperienceSection"
import { ProfessionalJourneySection } from "../components/ProfessionalJourneySection"
import { MarketValueShowcaseSection } from "../components/MarketValueShowcaseSection"
import { FeaturedJobsSection } from "../components/FeaturedJobsSection"
import { ApplicationJourneySection } from "../components/ApplicationJourneySection"
import { TeamMarketplaceSection } from "../components/TeamMarketplaceSection"
import { AIExperienceSection } from "../components/AIExperienceSection"
import { WhyFaedaSection } from "../components/WhyFaedaSection"
import { CommunitySection } from "../components/CommunitySection"
import { DynamicShowcaseSection } from "../components/DynamicShowcaseSection"
import { EcosystemCtaSection } from "../components/EcosystemCtaSection"

import { BackPageWatermark } from "@/components/shared/BackPageWatermark"

export function Home() {
  return (
    <div className="flex flex-col w-full bg-[#061329] min-h-screen relative overflow-x-hidden">
      <BackPageWatermark />

      {/* 01. Hero Section (Presenter WebM video preserved) */}
      <HeroSection />

      {/* 02. What is Faeda? (Disconnected Tools vs. Faeda Ecosystem Diagram) */}
      <EcosystemOverviewSection />

      {/* 03. Seerat Faeda & The Smart Stand (Physical Hardware meets Digital ATS) */}
      <SeeratFaedaShowcaseSection />

      {/* 04. Who is it for? (Interactive Perspective Role Selector & Product UI Transformation) */}
      <InteractiveRoleExperienceSection />

      {/* 05. How does it work? (Professional Journey Step Timeline with Controlled 4s Auto-Advance) */}
      <ProfessionalJourneySection />

      {/* 06. Market Value Showcase & Interactive Factor Breakdown */}
      <MarketValueShowcaseSection />

      {/* 07. Opportunity Discovery (Single Primary Job Preview Card 1/3) */}
      <FeaturedJobsSection />

      {/* 08. Transparent Application Journey (Horizontal Visual Pipeline Bar) */}
      <ApplicationJourneySection />

      {/* 09. Specialized Teams Capability Visualization */}
      <TeamMarketplaceSection />

      {/* 10. Integrated Assistive AI ("الذكاء يساعدك، والقرار لك" — AI Workspace Demo) */}
      <AIExperienceSection />

      {/* 11. Why Choose Faeda? (4 Core Differentiators around Faeda Hub) */}
      <WhyFaedaSection />

      {/* 12. Compact Professional Knowledge Strip */}
      <CommunitySection />

      {/* 12b. Live Admin-Managed Editorial & Design Showcase */}
      <DynamicShowcaseSection />

      {/* 13. Simple Start / Join Ecosystem CTA */}
      <EcosystemCtaSection />
    </div>
  )
}
