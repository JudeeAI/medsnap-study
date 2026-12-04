import { useState } from 'react';
import { Maximize2, X } from 'lucide-react';

interface InfographicCardProps {
  src: string;
  alt: string;
}

export function InfographicCard({ src, alt }: InfographicCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [failed, setFailed] = useState(false);

  if (failed) return null;

  return (
    <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
      <div className="flex items-center justify-between border-b border-slate-100 px-3.5 py-2 dark:border-slate-800">
        <span className="text-xs font-semibold uppercase tracking-wide text-teal-700 dark:text-teal-400">
          MedSnap Sketchnote
        </span>
        <button
          type="button"
          onClick={() => setExpanded(true)}
          className="flex min-h-[36px] items-center gap-1 rounded-lg px-2 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          aria-label="Zoom infographic"
        >
          <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
          Zoom
        </button>
      </div>
      <button
        type="button"
        onClick={() => setExpanded(true)}
        className="block w-full focus-visible:outline-none"
        aria-label={`View larger ${alt}`}
      >
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
          className="h-auto w-full object-contain"
        />
      </button>

      {expanded && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={alt}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-3"
          onClick={() => setExpanded(false)}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-2xl overflow-auto rounded-2xl bg-white p-2 dark:bg-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setExpanded(false)}
              aria-label="Close zoomed infographic"
              className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full bg-slate-900/80 text-white hover:bg-slate-900"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
            <img src={src} alt={alt} className="h-auto w-full rounded-xl object-contain" />
          </div>
        </div>
      )}
    </div>
  );
}
