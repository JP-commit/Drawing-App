import { ArrowRight, CheckCircle2, Eye, Pencil, Repeat, Sparkles } from 'lucide-react';

interface WelcomeScreenProps {
  onStart: () => void;
  hasProgress: boolean;
}

const LOOP_STEPS = [
  { icon: Eye, label: 'Watch', detail: 'Short animated stroke demo' },
  { icon: Pencil, label: 'Trace & draw', detail: 'Fading guides on pressure-aware paper' },
  { icon: Sparkles, label: 'Get feedback', detail: 'One strength and up to two fixes' },
  { icon: Repeat, label: 'Redraw', detail: 'Apply the fix and compare both attempts' },
];

export function WelcomeScreen({ onStart, hasProgress }: WelcomeScreenProps) {
  return (
    <div className="min-h-screen bg-[#F2F3F5] flex flex-col justify-between px-5 py-8 sm:px-8">
      <header className="max-w-3xl w-full mx-auto flex items-center justify-between">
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

      <main className="max-w-3xl w-full mx-auto my-10">
        <div className="bg-white border border-[#181A1F]/10 rounded-2xl p-6 sm:p-10">
          <div className="max-w-xl">
            <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#181A1F] leading-tight">
              Learn to draw through short drills and specific feedback.
            </h1>
            <p className="mt-4 text-base text-[#525866] leading-relaxed">
              Start with Level 1: First marks. Build steady line control, clean ellipses, and
              confident boxes before moving into perspective, light, and figure drawing.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {LOOP_STEPS.map((step, index) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.label}
                  className="flex items-start gap-3 p-3.5 rounded-xl bg-[#F8F9FA] border border-[#181A1F]/6"
                >
                  <div className="w-8 h-8 rounded-lg bg-white border border-[#181A1F]/10 flex items-center justify-center shrink-0 text-[#1D5BD6]">
                    <Icon className="w-4 h-4" strokeWidth={1.75} />
                  </div>
                  <div>
                    <div className="text-sm font-medium text-[#181A1F]">
                      {index + 1}. {step.label}
                    </div>
                    <div className="text-xs text-[#525866] mt-0.5">{step.detail}</div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-8 flex flex-col sm:flex-row sm:items-center gap-4">
            <button
              type="button"
              onClick={onStart}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#1D5BD6] hover:bg-[#1648B0] text-white font-medium text-sm transition-colors cursor-pointer"
            >
              <span>{hasProgress ? 'Continue as guest' : 'Start Level 1 as guest'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 text-xs text-[#525866]">
              <CheckCircle2 className="w-4 h-4 text-[#1F7A54] shrink-0" />
              <span>Works with stylus, mouse, or finger. Progress saves on this device.</span>
            </div>
          </div>
        </div>
      </main>

      <footer className="max-w-3xl w-full mx-auto text-xs text-[#8A909E]">
        6-level curriculum · Sketching fundamentals for realism, anime, and digital illustration
      </footer>
    </div>
  );
}
