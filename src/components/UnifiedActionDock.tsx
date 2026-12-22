import React, { useState } from 'react';
import { FileText, Sparkles } from 'lucide-react';
import { UI_COPY, type Lang } from '../data/content';
import { buildWhatsAppUrl, getContextualWhatsAppMessage } from '../utils/conversion';
import { playMicroSound } from '../utils/sound';
import { WhatsAppIcon } from './Icons';
import { PitchAssistant } from './PitchAssistant';

interface UnifiedActionDockProps {
  lang: Lang;
  onDownloadMediaKit: () => void;
}

export const UnifiedActionDock: React.FC<UnifiedActionDockProps> = ({
  lang,
  onDownloadMediaKit,
}) => {
  const [pitchOpen, setPitchOpen] = useState(false);

  const whatsAppUrl = buildWhatsAppUrl(
    getContextualWhatsAppMessage(lang, { source: 'floating' })
  );

  return (
    <div
      data-testid="unified-action-dock"
      className="fixed bottom-4 inset-x-0 z-40 pointer-events-none flex flex-col items-center px-4 print:hidden"
    >
      {/* Hybrid Quick Pitch Drawer anchored neatly above the unified dock */}
      <PitchAssistant lang={lang} open={pitchOpen} onClose={() => setPitchOpen(false)} />

      {/* Compact, Thumb-Friendly Unified Floating Dock (< 10% mobile viewport height) */}
      <nav
        aria-label={lang === 'ar' ? 'إجراءات سريعة' : 'Quick actions'}
        className="pointer-events-auto inline-flex items-center gap-1.5 p-1.5 rounded-2xl bg-[#18191C]/95 backdrop-blur-md border border-white/[0.12] shadow-2xl shadow-black/75 max-w-full"
      >
        <button
          type="button"
          data-testid="pitch-assistant-trigger"
          onClick={() => {
            setPitchOpen((prev) => !prev);
            playMicroSound('open');
          }}
          aria-expanded={pitchOpen}
          className={`h-10 px-3 sm:px-3.5 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
            pitchOpen
              ? 'bg-white/[0.1] text-white'
              : 'text-[#E5E7EB] hover:bg-white/[0.06] hover:text-white'
          }`}
        >
          <Sparkles className="w-4 h-4 text-[#FF3B9A] shrink-0" aria-hidden="true" />
          <span>{lang === 'ar' ? 'اسألني سريعاً' : 'Quick Pitch'}</span>
        </button>

        <span aria-hidden="true" className="w-px h-5 bg-white/[0.1]" />

        <button
          type="button"
          data-testid="dock-mediakit-btn"
          onClick={() => {
            setPitchOpen(false);
            playMicroSound('tap');
            onDownloadMediaKit();
          }}
          className="h-10 px-3 sm:px-3.5 rounded-xl text-xs sm:text-sm font-bold text-[#E5E7EB] hover:bg-white/[0.06] hover:text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
        >
          <FileText className="w-4 h-4 text-[#FF9E1B] shrink-0" aria-hidden="true" />
          <span className="hidden xs:inline sm:inline">
            {lang === 'ar' ? 'ملف PDF' : 'Media Kit'}
          </span>
          <span className="xs:hidden sm:hidden">PDF</span>
        </button>

        <a
          data-testid="floating-whatsapp-btn"
          data-cursor="magnetic"
          href={whatsAppUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => playMicroSound('open')}
          className="h-10 px-3.5 sm:px-4 rounded-xl bg-brand-gradient hover:brightness-110 text-white font-extrabold text-xs sm:text-sm inline-flex items-center gap-1.5 transition-all shadow-md shadow-[#F20089]/30 whitespace-nowrap"
        >
          <WhatsAppIcon className="w-4 h-4 shrink-0" />
          <span>{UI_COPY.contact.primaryCta[lang]}</span>
        </a>
      </nav>
    </div>
  );
};
