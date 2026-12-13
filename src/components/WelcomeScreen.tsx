import { ArrowRight, CheckCircle2, Eye, Pencil, Repeat, SlidersHorizontal } from 'lucide-react';

interface WelcomeScreenProps {
  onStart: () => void;
  hasProgress: boolean;
}

const LOOP_STEPS = [
  { icon: Eye, label: 'Watch', detail: 'Animated stroke-by-stroke demo' },
  { icon: Pencil, label: 'Trace and draw', detail: 'Fading blueprint guides on pressure-aware paper' },
  { icon: SlidersHorizontal, label: 'Get feedback', detail: 'One strength and up to two concrete fixes' },
  { icon: Repeat, label: 'Redraw', detail: 'Apply the fix and compare both attempts' },
];

export function WelcomeScreen({ onStart, hasProgress }: WelcomeScreenProps) {
  return (
    <div className="min-h-screen bg-[#F2F3F5] flex flex-col justify-between px-4 py-6 sm:px-8 sm:py-8">
      <header className="max-w-5xl w-full mx-auto flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#181A1F] text-white flex items-center justify-center font-medium text-sm">
            D
          </div>
          <span className="font-semibold tracking-tight text-[#181A1F] text-base">
            Draftline
          </span>
        </div>
        <span className="text-xs text-[#525866] font-mono-num">
          Level 1 · Guest preview
        </span>
      </header>

      <main className="max-w-5xl w-full mx-auto my-8">
        <div className="bg-white border border-[#181A1F]/10 rounded-2xl p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7">
            <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#181A1F] leading-[1.15]">
              Learn to draw through short drills and specific feedback
            </h1>
            <p className="mt-4 text-base text-[#525866] leading-relaxed max-w-xl">
              Start with Level 1: First marks. Build steady line control, clean ellipses, and
              confident boxes before moving into perspective, light, and figure drawing.
            </p>

            <div className="mt-6 divide-y divide-[#181A1F]/8 border-y border-[#181A1F]/8">
              {LOOP_STEPS.map((step, index) => {
                const Icon = step.icon;
                return (
                  <div key={step.label} className="py-3 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-[#F8F9FA] border border-[#181A1F]/8 flex items-center justify-center shrink-0 text-[#1D5BD6]">
                      <Icon className="w-4 h-4" strokeWidth={1.6} />
                    </div>
                    <div className="min-w-0">
                      <span className="text-sm font-medium text-[#181A1F]">
                        {index + 1}. {step.label}
                      </span>
                      <span className="text-sm text-[#525866] ml-2">
                        {step.detail}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-6 flex flex-col sm:flex-row sm:items-center gap-4">
              <button
                type="button"
                onClick={onStart}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#1D5BD6] hover:bg-[#1648B0] text-white font-medium text-sm transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D5BD6]"
              >
                <span>{hasProgress ? 'Continue as guest' : 'Start Level 1 as guest'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-2 text-xs text-[#525866]">
                <CheckCircle2 className="w-4 h-4 text-[#1F7A54] shrink-0" strokeWidth={1.6} />
                <span>Works with stylus, mouse, or finger</span>
              </div>
            </div>
          </div>

          {/* Drafting sheet preview */}
          <div className="lg:col-span-5">
            <div className="bg-[#FAFBFD] border border-[#181A1F]/10 rounded-xl p-4">
              <div className="aspect-[4/3] w-full bg-white border border-[#181A1F]/8 rounded-lg overflow-hidden">
                <svg viewBox="0 0 400 300" className="w-full h-full" aria-hidden="true">
                  {/* Corner registration marks */}
                  <path d="M 16 28 L 16 16 L 28 16" fill="none" stroke="rgba(24,26,31,0.22)" strokeWidth="1.2" />
                  <path d="M 372 16 L 384 16 L 384 28" fill="none" stroke="rgba(24,26,31,0.22)" strokeWidth="1.2" />
                  <path d="M 16 272 L 16 284 L 28 284" fill="none" stroke="rgba(24,26,31,0.22)" strokeWidth="1.2" />
                  <path d="M 372 284 L 384 284 L 384 272" fill="none" stroke="rgba(24,26,31,0.22)" strokeWidth="1.2" />

                  {/* Blueprint construction lines */}
                  <line x1="55" y1="150" x2="345" y2="150" stroke="#1D5BD6" strokeOpacity="0.35" strokeWidth="1.5" strokeDasharray="5 4" />
                  <line x1="200" y1="45" x2="200" y2="255" stroke="#1D5BD6" strokeOpacity="0.35" strokeWidth="1.5" strokeDasharray="5 4" />
                  <rect x="95" y="75" width="210" height="150" fill="none" stroke="#1D5BD6" strokeOpacity="0.28" strokeWidth="1.5" strokeDasharray="4 4" />

                  {/* Hand-drawn ink ellipse & cylinder */}
                  <ellipse cx="200" cy="110" rx="75" ry="26" fill="none" stroke="#181A1F" strokeWidth="2.5" />
                  <path d="M 125 110 L 125 205 M 275 110 L 275 205" stroke="#181A1F" strokeWidth="2.5" strokeLinecap="round" />
                  <path d="M 125 205 A 75 30 0 0 0 275 205" fill="none" stroke="#181A1F" strokeWidth="2.5" strokeLinecap="round" />
                </svg>
              </div>
              <div className="mt-2.5 flex items-center justify-between text-xs text-[#525866] font-mono-num">
                <span>Cylinder construction</span>
                <span>Blueprint guide · 35%</span>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="max-w-5xl w-full mx-auto text-xs text-[#8A909E]">
        6-level curriculum · Sketching fundamentals for realism, anime, and digital illustration
      </footer>
    </div>
  );
}
