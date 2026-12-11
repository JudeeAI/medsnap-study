import { ExternalLink, Mail, Music2 } from 'lucide-react';
import { APP_CONFIG, getRequestTopicHref } from '../lib/config';

export function Footer() {
  return (
    <footer className="mx-auto w-full max-w-2xl px-4 pb-24 pt-2">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 text-center text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
          <a
            href={APP_CONFIG.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[36px] items-center gap-1 font-semibold text-teal-700 hover:underline dark:text-teal-400"
          >
            Instagram {APP_CONFIG.handle}
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
          <a
            href={APP_CONFIG.xUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[36px] items-center gap-1 font-semibold text-teal-700 hover:underline dark:text-teal-400"
          >
            X {APP_CONFIG.handle}
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
          <a
            href={APP_CONFIG.tiktokUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[36px] items-center gap-1 font-semibold text-teal-700 hover:underline dark:text-teal-400"
          >
            <Music2 className="h-3.5 w-3.5" aria-hidden="true" />
            TikTok @medsnap.daily
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
          <a
            href={getRequestTopicHref()}
            className="inline-flex min-h-[36px] items-center gap-1 font-semibold text-slate-800 hover:underline dark:text-slate-200"
          >
            <Mail className="h-3.5 w-3.5" aria-hidden="true" />
            Request a topic
          </a>
        </div>
        <p className="mt-2 leading-relaxed text-slate-500 dark:text-slate-400">
          {APP_CONFIG.disclaimer}
        </p>
      </div>
    </footer>
  );
}
