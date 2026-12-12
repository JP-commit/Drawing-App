import { useState } from 'react';
import { ArrowLeft, Check, ImagePlus, Sparkles } from 'lucide-react';
import { GUIDE_CATEGORIES } from '../data/subjectGuides';
import type { GuideCategory, SubjectGuide } from '../types/lesson';

interface GuideGeneratorProps {
  onBack: () => void;
  onSaveGuide: (guide: SubjectGuide) => void;
}

export function GuideGenerator({ onBack, onSaveGuide }: GuideGeneratorProps) {
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<GuideCategory>('landscapes');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generated, setGenerated] = useState<SubjectGuide | null>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setGenerated(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleGenerate = async () => {
    if (!imageDataUrl) return;
    setLoading(true);
    setError(null);

    try {
      const resp = await fetch('/api/generate-guide', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: imageDataUrl,
          mimeType: imageDataUrl.startsWith('data:image/png') ? 'image/png' : 'image/jpeg',
          title: title.trim() || undefined,
          category,
        }),
      });

      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || `Server error ${resp.status}`);
      }
      setGenerated(data as SubjectGuide);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Could not reach the AI guide server. Run `npm run server` with GEMINI_API_KEY set.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F2F3F5] pb-14">
      <header className="bg-white border-b border-[#181A1F]/8 sticky top-0 z-20">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-sm text-[#525866] hover:text-[#181A1F] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Guides</span>
          </button>
          <span className="text-xs font-medium text-[#1D5BD6]">
            AI Picture-to-Guide
          </span>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 pt-6 space-y-5">
        <div>
          <h1 className="text-2xl font-semibold text-[#181A1F]">
            Generate a step-by-step guide from any picture
          </h1>
          <p className="text-sm text-[#525866] mt-1">
            Upload a photo, sketch, or reference image. Gemini breaks it down into progressive construction, silhouette, and detail steps you can watch and trace.
          </p>
        </div>

        <div className="bg-white border border-[#181A1F]/10 rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="Optional title (e.g. Pagoda in rain)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="px-3 py-2 rounded-xl border border-[#181A1F]/12 text-sm focus:outline-none focus:border-[#1D5BD6]"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as GuideCategory)}
              className="px-3 py-2 rounded-xl border border-[#181A1F]/12 text-sm bg-white focus:outline-none focus:border-[#1D5BD6]"
            >
              {GUIDE_CATEGORIES.filter((c) => c.id !== 'all').map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#181A1F]/15 bg-[#F8F9FA] hover:bg-[#ECEEF2] text-sm font-medium text-[#181A1F] cursor-pointer">
              <ImagePlus className="w-4 h-4" />
              <span>{imageDataUrl ? 'Change picture' : 'Choose picture'}</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleFile}
                className="hidden"
              />
            </label>

            {imageDataUrl && (
              <button
                type="button"
                disabled={loading}
                onClick={handleGenerate}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1D5BD6] hover:bg-[#1648B0] disabled:opacity-60 text-white text-sm font-medium cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>{loading ? 'Analyzing picture…' : 'Generate steps'}</span>
              </button>
            )}
          </div>

          {error && (
            <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl p-3">
              {error}
            </div>
          )}
        </div>

        {(imageDataUrl || generated) && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {imageDataUrl && (
              <div className="bg-white border border-[#181A1F]/10 rounded-2xl p-3">
                <div className="text-xs font-medium text-[#525866] mb-2 px-1">
                  Reference picture
                </div>
                <div className="aspect-[4/3] rounded-xl overflow-hidden border border-[#181A1F]/8 bg-[#FAFBFD]">
                  <img
                    src={imageDataUrl}
                    alt="Reference"
                    className="w-full h-full object-contain"
                  />
                </div>
              </div>
            )}

            {generated && (
              <div className="bg-white border border-[#1D5BD6]/30 rounded-2xl p-3 flex flex-col gap-3">
                <div className="text-xs font-medium text-[#1D5BD6] px-1">
                  Generated {generated.phases.length}-step guide: {generated.title}
                </div>
                <div className="aspect-[4/3] rounded-xl overflow-hidden border border-[#181A1F]/8 bg-[#FAFBFD]">
                  <svg viewBox="0 0 400 300" className="w-full h-full">
                    {generated.phases.map((ph, idx) =>
                      ph.strokes.map((s) => (
                        <path
                          key={`${ph.stepNumber}-${s.order}`}
                          d={s.d}
                          fill="none"
                          stroke={idx === 0 ? '#9CA3AF' : '#181A1F'}
                          strokeWidth={idx === 0 ? 1.5 : 2.2}
                          strokeDasharray={idx === 0 ? '4 4' : undefined}
                          strokeLinecap="round"
                        />
                      )),
                    )}
                  </svg>
                </div>
                <button
                  type="button"
                  onClick={() => onSaveGuide(generated)}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#1D5BD6] hover:bg-[#1648B0] text-white text-sm font-medium cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>Save & practise step by step</span>
                </button>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
