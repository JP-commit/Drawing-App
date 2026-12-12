import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Camera, Contrast, RotateCw, Send, Upload } from 'lucide-react';
import type { Lesson, LessonFeedback } from '../types/lesson';
import { MAX_AI_REVIEWS_PER_DAY } from '../utils/storage';

interface PaperUploadProps {
  lesson: Lesson;
  aiReviewsToday: number;
  onBack: () => void;
  onSubmitPaper: (imageDataUrl: string, feedback: LessonFeedback, usedAi: boolean) => void;
}

export function PaperUpload({
  lesson,
  aiReviewsToday,
  onBack,
  onSubmitPaper,
}: PaperUploadProps) {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [rotationDeg, setRotationDeg] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [highContrast, setHighContrast] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const loadedImgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    if (!imageSrc) return;
    const img = new Image();
    img.onload = () => {
      loadedImgRef.current = img;
      drawCropped();
    };
    img.src = imageSrc;
  }, [imageSrc]);

  const drawCropped = () => {
    const canvas = previewCanvasRef.current;
    const img = loadedImgRef.current;
    if (!canvas || !img) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = 800;
    const h = 600;
    canvas.width = w;
    canvas.height = h;

    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, w, h);

    if (highContrast) {
      ctx.filter = 'grayscale(100%) contrast(125%) brightness(105%)';
    }

    ctx.translate(w / 2, h / 2);
    ctx.rotate((rotationDeg * Math.PI) / 180);

    const coverScale = Math.max(w / img.width, h / img.height) * zoom;
    const drawW = img.width * coverScale;
    const drawH = img.height * coverScale;
    ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.restore();
  };

  useEffect(() => {
    drawCropped();
  }, [rotationDeg, zoom, highContrast]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImageSrc(reader.result);
        setRotationDeg(0);
        setZoom(1);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSendForReview = async () => {
    const canvas = previewCanvasRef.current;
    if (!canvas) return;
    setSubmitting(true);
    setErrorMsg(null);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.88);

    if (aiReviewsToday >= MAX_AI_REVIEWS_PER_DAY) {
      onSubmitPaper(
        dataUrl,
        {
          strength: `Saved your ${lesson.title} paper drawing to the gallery.`,
          fixes: [
            `Daily AI review cap (${MAX_AI_REVIEWS_PER_DAY}/day) reached—compare against the guide visually or try AI review again tomorrow.`,
          ],
          passed: true,
          source: 'offline-fallback',
        },
        false,
      );
      setSubmitting(false);
      return;
    }

    try {
      const resp = await fetch('/api/review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: dataUrl,
          mimeType: 'image/jpeg',
          lessonTitle: lesson.title,
          skillTag: lesson.skillTag,
          summary: lesson.summary,
          tips: lesson.tips,
        }),
      });

      if (!resp.ok) {
        throw new Error(`Review server returned ${resp.status}`);
      }

      const data = (await resp.json()) as LessonFeedback;
      onSubmitPaper(dataUrl, data, data.source === 'gemini');
    } catch {
      onSubmitPaper(
        dataUrl,
        {
          strength: `Your ${lesson.title} paper photo is straightened, cropped, and saved.`,
          fixes: [
            'Could not reach the AI review server (run `npm run server` with GEMINI_API_KEY set for live Gemini 4 critique).',
          ],
          passed: true,
          source: 'offline-fallback',
        },
        false,
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F2F3F5] flex flex-col">
      <header className="bg-white border-b border-[#181A1F]/8">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-sm text-[#525866] hover:text-[#181A1F] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>
          <span className="text-xs font-medium text-[#1D5BD6]">
            Paper upload · {aiReviewsToday}/{MAX_AI_REVIEWS_PER_DAY} AI reviews today
          </span>
        </div>
      </header>

      <main className="max-w-3xl w-full mx-auto px-4 sm:px-6 py-6 space-y-5">
        <div>
          <div className="text-xs text-[#525866]">{lesson.title}</div>
          <h1 className="text-2xl font-semibold text-[#181A1F] mt-0.5">
            Upload paper drawing
          </h1>
          <p className="text-sm text-[#525866] mt-1">
            Take a photo or choose an image, straighten the page, then send it for AI rubric feedback.
          </p>
        </div>

        {!imageSrc ? (
          <div className="bg-white border border-dashed border-[#181A1F]/20 rounded-2xl p-8 text-center space-y-4">
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <label className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#1D5BD6] hover:bg-[#1648B0] text-white text-sm font-medium cursor-pointer transition-colors">
                <Camera className="w-4 h-4" />
                <span>Take photo</span>
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>

              <label className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white border border-[#181A1F]/15 hover:bg-[#F8F9FA] text-[#181A1F] text-sm font-medium cursor-pointer transition-colors">
                <Upload className="w-4 h-4" />
                <span>Choose file</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            </div>
            <p className="text-xs text-[#8A909E]">
              Shoot in even light directly above your sketchbook page.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="bg-white border border-[#181A1F]/10 rounded-2xl p-3">
              <div className="aspect-[4/3] w-full rounded-xl overflow-hidden border border-[#181A1F]/8 bg-white">
                <canvas ref={previewCanvasRef} className="w-full h-full object-contain" />
              </div>
            </div>

            <div className="bg-white border border-[#181A1F]/10 rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
              <div>
                <div className="flex items-center justify-between text-xs text-[#525866] mb-1">
                  <span className="inline-flex items-center gap-1">
                    <RotateCw className="w-3.5 h-3.5" />
                    <span>Straighten</span>
                  </span>
                  <span className="font-mono-num">{rotationDeg}°</span>
                </div>
                <input
                  type="range"
                  min={-15}
                  max={15}
                  step={0.5}
                  value={rotationDeg}
                  onChange={(e) => setRotationDeg(Number(e.target.value))}
                  className="w-full accent-[#1D5BD6]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-xs text-[#525866] mb-1">
                  <span>Crop zoom</span>
                  <span className="font-mono-num">{zoom.toFixed(1)}x</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={2.2}
                  step={0.1}
                  value={zoom}
                  onChange={(e) => setZoom(Number(e.target.value))}
                  className="w-full accent-[#1D5BD6]"
                />
              </div>

              <button
                type="button"
                onClick={() => setHighContrast((v) => !v)}
                className={`inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-medium border cursor-pointer ${
                  highContrast
                    ? 'bg-[#EBF1FC] border-[#1D5BD6]/40 text-[#1D5BD6]'
                    : 'bg-[#F8F9FA] border-transparent text-[#525866]'
                }`}
              >
                <Contrast className="w-3.5 h-3.5" />
                <span>Paper contrast {highContrast ? 'on' : 'off'}</span>
              </button>
            </div>

            {errorMsg && (
              <div className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl p-3">
                {errorMsg}
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={handleSendForReview}
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#1D5BD6] hover:bg-[#1648B0] disabled:opacity-60 text-white text-sm font-medium cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>{submitting ? 'Reviewing…' : 'Send for review'}</span>
              </button>

              <button
                type="button"
                onClick={() => setImageSrc(null)}
                className="inline-flex items-center justify-center px-5 py-3 rounded-xl bg-white border border-[#181A1F]/15 hover:bg-[#F8F9FA] text-sm font-medium text-[#181A1F] cursor-pointer"
              >
                Choose another photo
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
