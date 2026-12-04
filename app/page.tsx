import VenetianBlindsHero from "@/components/VenetianBlindsHero";
import SwatiStory from "@/components/SwatiStory";
import SmoothScroll from "@/components/SmoothScroll";
import { BotanicalMuralBackdrop } from "@/components/HandDrawnElements";

export default function HomePage() {
  return (
    <main className="w-full min-h-screen bg-[#0e0d11] text-[#ece7df] selection:bg-[#dfc79b] selection:text-[#0e0d11]">
      <SmoothScroll />
      <VenetianBlindsHero slatCount={24} />
      <SwatiStory />

      {/* Understated Gallery Footer with Subtle Botanical Motif */}
      <footer className="relative overflow-hidden border-t border-stone-800/80 bg-[#0a090c] py-10 sm:py-14 px-6 sm:px-12 text-xs font-serif text-pastel-dust">
        <BotanicalMuralBackdrop className="pointer-events-none absolute inset-0 w-full h-full text-pastel-ochre/[0.05]" />
        <div className="relative z-10 max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6 text-center sm:text-left">
            <img
              src="/swatik-logo.png"
              alt="SWATIKART"
              className="h-6 sm:h-7 w-auto object-contain mx-auto sm:mx-0 opacity-90"
            />
            <span className="font-script text-sm sm:text-base text-pastel-ochre">
              Licensed Full-Time Artist in Dubai, UAE · All Works 1:1 Hand-Painted
            </span>
          </div>

          <div className="flex items-center gap-6 sm:gap-12 uppercase tracking-[0.24em] sm:tracking-[0.28em] text-[10px] sm:text-[11px] font-sans font-light text-pastel-bone/75">
            <a href="#" className="hover:text-pastel-ochre transition-colors">
              Top ↑
            </a>
            <a href="#story" className="hover:text-pastel-ochre transition-colors">
              The Atelier
            </a>
            <a
              href="https://www.linkedin.com/company/swatikart/?originalSubdomain=ae"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-pastel-ochre transition-colors"
            >
              LinkedIn ↗
            </a>
          </div>
        </div>
      </footer>
    </main>
  );
}
