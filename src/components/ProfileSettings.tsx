import { useState } from 'react';
import { ArrowLeft, Check, Trash2 } from 'lucide-react';
import type { StyleTrack, UserProgress, UserSettings } from '../types/lesson';
import { MAX_AI_REVIEWS_PER_DAY } from '../utils/storage';

interface ProfileSettingsProps {
  progress: UserProgress;
  onBack: () => void;
  onUpdateSettings: (settings: UserSettings) => void;
  onDeleteAllData: () => void;
}

const TRACKS: { id: StyleTrack; title: string; detail: string }[] = [
  {
    id: 'realism',
    title: 'Realism and portraits',
    detail: 'Likeness, skin and hair values, edges, lighting setups',
  },
  {
    id: 'anime',
    title: 'Anime and manga',
    detail: 'Stylised proportions, expressions, clothing folds, panels and inking',
  },
  {
    id: 'digital',
    title: 'Digital illustration',
    detail: 'Layers, brushes, colour and light, backgrounds, rendering',
  },
];

const DAILY_GOALS = [10, 20, 30, 45];

export function ProfileSettings({
  progress,
  onBack,
  onUpdateSettings,
  onDeleteAllData,
}: ProfileSettingsProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <div className="min-h-screen bg-[#F2F3F5] pb-14">
      <header className="bg-white border-b border-[#181A1F]/8 sticky top-0 z-20">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-sm text-[#525866] hover:text-[#181A1F] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>
          <span className="text-xs font-medium text-[#181A1F]">
            Profile & settings
          </span>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        {/* Style track */}
        <section className="bg-white border border-[#181A1F]/10 rounded-2xl p-5 space-y-3">
          <div>
            <h2 className="text-sm font-semibold text-[#181A1F]">
              Target style track
            </h2>
            <p className="text-xs text-[#525866] mt-0.5">
              Levels 1–3 build shared fundamentals. Track-specific work begins at Level 4.
            </p>
          </div>

          <div className="space-y-2">
            {TRACKS.map((track) => {
              const selected = progress.settings.styleTrack === track.id;
              return (
                <button
                  key={track.id}
                  type="button"
                  onClick={() =>
                    onUpdateSettings({ ...progress.settings, styleTrack: track.id })
                  }
                  className={`w-full text-left p-3.5 rounded-xl border flex items-start justify-between gap-3 cursor-pointer transition-colors ${
                    selected
                      ? 'bg-[#EBF1FC]/60 border-[#1D5BD6]/50'
                      : 'bg-[#F8F9FA] border-transparent hover:border-[#181A1F]/12'
                  }`}
                >
                  <div>
                    <div className="text-sm font-medium text-[#181A1F]">
                      {track.title}
                    </div>
                    <div className="text-xs text-[#525866] mt-0.5">{track.detail}</div>
                  </div>
                  {selected && <Check className="w-4 h-4 text-[#1D5BD6] shrink-0 mt-0.5" />}
                </button>
              );
            })}
          </div>
        </section>

        {/* Daily goal */}
        <section className="bg-white border border-[#181A1F]/10 rounded-2xl p-5 space-y-3">
          <h2 className="text-sm font-semibold text-[#181A1F]">Daily practice goal</h2>
          <div className="grid grid-cols-4 gap-2">
            {DAILY_GOALS.map((mins) => {
              const active = progress.settings.dailyGoalMinutes === mins;
              return (
                <button
                  key={mins}
                  type="button"
                  onClick={() =>
                    onUpdateSettings({ ...progress.settings, dailyGoalMinutes: mins })
                  }
                  className={`py-2.5 rounded-xl text-xs font-medium border cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#181A1F] text-white border-[#181A1F]'
                      : 'bg-[#F8F9FA] text-[#525866] border-transparent hover:text-[#181A1F]'
                  }`}
                >
                  {mins} min
                </button>
              );
            })}
          </div>
        </section>

        {/* AI usage & Privacy */}
        <section className="bg-white border border-[#181A1F]/10 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-[#181A1F]">
                AI paper reviews today
              </h2>
              <p className="text-xs text-[#525866] mt-0.5">
                Capped daily to keep vision model costs predictable.
              </p>
            </div>
            <span className="text-sm font-mono-num font-medium text-[#181A1F]">
              {progress.aiReviewsToday} / {MAX_AI_REVIEWS_PER_DAY}
            </span>
          </div>

          <div className="border-t border-[#181A1F]/8 pt-4">
            <h3 className="text-sm font-semibold text-[#181A1F]">Privacy & local data</h3>
            <p className="text-xs text-[#525866] mt-0.5">
              All guest progress and saved drawings are stored locally on this device.
            </p>

            {!confirmDelete ? (
              <button
                type="button"
                onClick={() => setConfirmDelete(true)}
                className="mt-3 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-red-200 text-red-700 hover:bg-red-50 text-xs font-medium cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete all local data</span>
              </button>
            ) : (
              <div className="mt-3 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onDeleteAllData();
                    setConfirmDelete(false);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-medium cursor-pointer"
                >
                  Confirm delete
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  className="px-3.5 py-2 rounded-xl bg-[#F8F9FA] text-xs font-medium text-[#525866] cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
