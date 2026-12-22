import React, { useState } from 'react';
import { Download, Share, WifiOff, X } from 'lucide-react';
import type { Lang } from '../data/content';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';
import { playMicroSound } from '../utils/sound';

interface PWAInstallButtonProps {
  lang: Lang;
  variant?: 'navbar' | 'footer';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ lang, variant = 'navbar' }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  const baseClass =
    variant === 'navbar'
      ? 'h-11 px-3 rounded-lg bg-[#18191C] border border-white/[0.1] hover:border-[#FF3B9A] text-[#F5F5F7] hover:text-[#FF3B9A] inline-flex items-center gap-1.5 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer'
      : 'inline-flex items-center gap-1.5 text-sm font-bold text-[#FF3B9A] hover:text-[#FF9E1B] transition-colors min-h-[40px] cursor-pointer';

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={async () => {
          playMicroSound('open');
          await install();
        }}
        aria-label={lang === 'ar' ? 'تثبيت التطبيق على جهازك' : 'Install app on your device'}
        className={baseClass}
      >
        <Download className="w-4 h-4 text-[#FF3B9A] shrink-0" aria-hidden="true" />
        <span className="hidden xl:inline">{lang === 'ar' ? 'تثبيت التطبيق' : 'Install App'}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => {
            playMicroSound('open');
            setShowIOSGuide(true);
          }}
          className={baseClass}
        >
          <Download className="w-4 h-4 text-[#FF3B9A] shrink-0" aria-hidden="true" />
          <span>{lang === 'ar' ? 'إضافة للشاشة' : 'Add to Home'}</span>
        </button>

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-[70] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={(e) => {
              if (e.target === e.currentTarget) setShowIOSGuide(false);
            }}
          >
            <div className="w-full max-w-sm rounded-2xl bg-[#18191C] border border-white/[0.12] p-6">
              <div className="flex items-center justify-between gap-3 mb-3">
                <h3 className="text-base font-black text-[#F5F5F7]">
                  {lang === 'ar' ? 'حفظ البورتفوليو على الآيفون' : 'Install on iPhone / iPad'}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label={lang === 'ar' ? 'إغلاق' : 'Close'}
                  className="w-8 h-8 rounded-lg border border-white/[0.1] text-[#F5F5F7] grid place-items-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-sm text-[#9CA3AF] leading-relaxed">
                {lang === 'ar' ? (
                  <>
                    1. اضغط على زر <strong className="text-[#F5F5F7]">المشاركة (Share)</strong> أسفل Safari.
                    <br />
                    2. اختر <strong className="text-[#FF3B9A]">إضافة إلى الشاشة الرئيسية (Add to Home Screen)</strong>.
                  </>
                ) : (
                  <>
                    1. Tap the <Share className="inline w-3.5 h-3.5 mx-0.5 text-[#FF3B9A]" />{' '}
                    <strong className="text-[#F5F5F7]">Share</strong> button in Safari.
                    <br />
                    2. Tap <strong className="text-[#FF3B9A]">Add to Home Screen</strong>.
                  </>
                )}
              </p>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

export const OfflineIndicator: React.FC<{ lang: Lang }> = ({ lang }) => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-20 start-5 z-50 flex items-center gap-2 rounded-xl bg-[#18191C] border border-[#FF3B9A]/50 px-3.5 py-2 text-xs font-bold text-[#F5F5F7] shadow-xl"
    >
      <WifiOff className="w-3.5 h-3.5 text-[#FF3B9A]" aria-hidden="true" />
      <span>
        {lang === 'ar'
          ? 'وضع عدم الاتصال — يتم العرض من الذاكرة المحلية'
          : 'Offline Mode — Viewing cached portfolio'}
      </span>
    </div>
  );
};
