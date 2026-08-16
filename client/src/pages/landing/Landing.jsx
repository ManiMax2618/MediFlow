import LandingNavbar from "../../components/landing/LandingNavbar";
import HeroSection from "../../components/landing/HeroSection";
import TrustStats from "../../components/landing/TrustStats";
import WhyChooseUs from "../../components/landing/WhyChooseUs";
import OurModules from "../../components/landing/OurModules";
import HowItWorks from "../../components/landing/HowItWorks";
import Testimonials from "../../components/landing/Testimonials";
import CTASection from "../../components/landing/CTASection";
import LandingFooter from "../../components/landing/LandingFooter";

export default function Landing() {
  return (
    <>
      <LandingNavbar />

      <main className="overflow-x-hidden bg-slate-50">
        <HeroSection />

        <TrustStats />

        <WhyChooseUs />

        <OurModules />

        <HowItWorks />

        <Testimonials />

        <CTASection />

        <LandingFooter />
      </main>
    </>
  );
}