import Header from "@/components/Header";
import HeroScene from "@/components/HeroScene";
import StatsStrip from "@/components/StatsStrip";
import PainPoints from "@/components/PainPoints";
import ServicesScene from "@/components/ServicesScene";
import ProofSection from "@/components/ProofSection";
import VisionScene from "@/components/VisionScene";
import GettingStarted from "@/components/GettingStarted";
import IndustriesScene from "@/components/IndustriesScene";
import StayUpdated from "@/components/StayUpdated";
import Footer from "@/components/Footer";
import { useEffect } from "react";
import { scrollTo, HEADER_OFFSET } from "@/lib/lenis";

export default function Home() {
  useEffect(() => {
    if (window.location.hash) {
      const id = window.location.hash.replace("#", "");
      const el = document.getElementById(id);
      if (el) {
        setTimeout(() => scrollTo(el, { offset: HEADER_OFFSET }), 50);
      }
    }
  }, []);

  return (
    <div>
      <Header />
      <main>
        <HeroScene />
        <StatsStrip />
        <PainPoints />
        <ServicesScene />
        <ProofSection />
        <VisionScene />
        <GettingStarted />
        <IndustriesScene />
        <StayUpdated />
      </main>
      <Footer />
    </div>
  );
}