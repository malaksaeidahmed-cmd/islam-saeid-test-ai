import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FileDown, Globe, Printer, X } from 'lucide-react';
import type { Lang } from '../data/content';
import { MediaKitPages } from './MediaKitPrintSheet';

interface MediaKitModalProps {
  isOpen: boolean;
  lang: Lang;
  previewLang: Lang;
  onChangePreviewLang: (next: Lang) => void;
  onClose: () => void;
  onPrint: () => void;
}

const A4_WIDTH_PX = 794;
const A4_HEIGHT_PX = 1123;

export const MediaKitModal: React.FC<MediaKitModalProps> = ({
  isOpen,
  lang,
  previewLang,
  onChangePreviewLang,
  onClose,
  onPrint,
}) => {
  const isAr = lang === 'ar';
  const stageRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  // Lock body scroll & support Escape to close
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  // Responsive A4 preview scaling so mobile & tablet viewports never horizontally overflow
  useEffect(() => {
    if (!isOpen) return;

    const updateScale = () => {
      const containerWidth = stageRef.current?.clientWidth ?? window.innerWidth;
      const available = Math.max(280, containerWidth - 32);
      setScale(Math.min(1, available / A4_WIDTH_PX));
    };

    updateScale();
    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, [isOpen]);

  const scaledHeightTotal = Math.round((A4_HEIGHT_PX * 2 + 28) * scale);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={isAr ? 'معاينة الملف التعريفي PDF' : 'Media Kit PDF Preview'}
          data-testid="mediakit-modal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-[80] bg-black/88 backdrop-blur-md flex flex-col print:hidden"
        >
          {/* Sticky Studio Toolbar */}
          <div className="shrink-0 bg-[#141519]/95 border-b border-[#262A31] px-4 sm:px-6 py-3">
            <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-8 h-8 rounded-lg bg-brand-gradient flex items-center justify-center shrink-0">
                  <FileDown className="w-4 h-4 text-white" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-extrabold text-[#F5F5F7] truncate">
                    {isAr ? 'معاينة الملف التعريفي (A4 · صفحتين)' : 'Executive Media Kit Preview (A4 · 2 Pages)'}
                  </p>
                  <p className="text-[11px] text-[#9CA3AF] truncate">
                    {isAr
                      ? 'راجع التصميم ثم اضغط "حفظ / طباعة PDF" واختر Save as PDF'
                      : 'Review both A4 pages, then click Save / Print PDF and choose Save as PDF'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {/* Preview Language Switcher */}
                <div
                  className="inline-flex items-center bg-[#18191C] border border-[#262A31] rounded-lg p-0.5"
                  role="group"
                  aria-label={isAr ? 'لغة ملف PDF' : 'PDF document language'}
                >
                  <Globe className="w-3.5 h-3.5 text-[#9CA3AF] mx-2 hidden sm:block" aria-hidden="true" />
                  <button
                    type="button"
                    data-testid="mediakit-lang-ar"
                    onClick={() => onChangePreviewLang('ar')}
                    className={`px-2.5 py-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                      previewLang === 'ar'
                        ? 'bg-[#262A31] text-white'
                        : 'text-[#9CA3AF] hover:text-white'
                    }`}
                  >
                    عربي
                  </button>
                  <button
                    type="button"
                    data-testid="mediakit-lang-en"
                    onClick={() => onChangePreviewLang('en')}
                    className={`px-2.5 py-1.5 rounded-md text-xs font-bold transition-colors cursor-pointer ${
                      previewLang === 'en'
                        ? 'bg-[#262A31] text-white'
                        : 'text-[#9CA3AF] hover:text-white'
                    }`}
                  >
                    EN
                  </button>
                </div>

                {/* Print / Save as PDF */}
                <button
                  type="button"
                  data-testid="mediakit-print-btn"
                  onClick={onPrint}
                  className="inline-flex items-center gap-2 bg-brand-gradient hover:brightness-110 text-white font-bold text-xs sm:text-sm px-4 py-2 rounded-lg transition-all cursor-pointer shadow-lg shadow-[#F20089]/25"
                >
                  <Printer className="w-4 h-4" aria-hidden="true" />
                  <span>{isAr ? 'حفظ / طباعة PDF' : 'Save / Print PDF'}</span>
                </button>

                {/* Close */}
                <button
                  type="button"
                  data-testid="mediakit-close-btn"
                  onClick={onClose}
                  aria-label={isAr ? 'إغلاق المعاينة' : 'Close preview'}
                  className="w-9 h-9 rounded-lg bg-[#18191C] border border-[#262A31] text-[#9CA3AF] hover:text-white hover:border-[#FF3B9A]/50 flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* Scrollable Scaled A4 Magazine Spread Stage */}
          <div
            ref={stageRef}
            onClick={(e) => {
              if (e.target === e.currentTarget) onClose();
            }}
            className="flex-1 overflow-y-auto overflow-x-hidden py-6 sm:py-8 px-4 flex justify-center"
          >
            <div
              dir="ltr"
              style={{
                width: Math.round(A4_WIDTH_PX * scale),
                height: scaledHeightTotal,
              }}
              className="relative shrink-0"
            >
              <div
                style={{
                  transform: `scale(${scale})`,
                  transformOrigin: 'top left',
                  width: A4_WIDTH_PX,
                }}
                className="[&>div]:flex [&>div]:flex-col [&>div]:gap-7"
              >
                <MediaKitPages lang={previewLang} mode="preview" />
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
