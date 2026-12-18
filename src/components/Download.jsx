import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Download as DownloadIcon, Smartphone, ArrowRight, CheckCircle2,
  Share, Plus, Home, AlertCircle
} from 'lucide-react';

export default function Download() {
  const nav = useNavigate();
  const [installPrompt, setInstallPrompt] = useState(null);
  const [installed, setInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isAndroid, setIsAndroid] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);

  useEffect(() => {
    // كشف النظام
    const ua = navigator.userAgent;
    setIsIOS(/iPad|iPhone|iPod/.test(ua));
    setIsAndroid(/Android/.test(ua));

    // كشف إذا كان مثبتًا
    setIsStandalone(window.matchMedia('(display-mode: standalone)').matches);

    // استقبال حدث التثبيت
    const handler = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener('beforeinstallprompt', handler);

    // كشف التثبيت
    window.addEventListener('appinstalled', () => setInstalled(true));

    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstall = async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === 'accepted') setInstalled(true);
    setInstallPrompt(null);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Hero */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="card rounded-3xl p-8 text-center space-y-4"
      >
        {/* شعار */}
        <div className="mx-auto w-24 h-24 rounded-3xl overflow-hidden shadow-glow">
          <img
            src="/favicon.svg"
            alt="المساعد الامتحاني"
            className="w-full h-full"
          />
        </div>

        <h1 className="text-3xl font-extrabold font-display">المساعد الامتحاني</h1>
        <p className="muted text-sm leading-7">
          نظّم موادك، تابع تقدمك، واستعد لامتحاناتك بذكاء — كتطبيق على جهازك.
        </p>

        {/* زر التثبيت */}
        {isStandalone ? (
          <div className="p-3 rounded-xl bg-green-500/10 border border-green-500/30 text-green-500 text-sm flex items-center justify-center gap-2">
            <CheckCircle2 size={18} /> التطبيق مثبّت بالفعل على جهازك
          </div>
        ) : installed ? (
          <div className="p-3 rounded-xl bg-green-500/10 border border-green-500/30 text-green-500 text-sm flex items-center justify-center gap-2">
            <CheckCircle2 size={18} /> تم التثبيت بنجاح
          </div>
        ) : (
          <>
            {installPrompt && (
              <button
                onClick={handleInstall}
                className="btn primary mx-auto text-base !py-3 !px-6"
              >
                <DownloadIcon size={18} /> تثبيت التطبيق
              </button>
            )}

            {!installPrompt && isIOS && (
              <div className="p-4 rounded-xl bg-black/5 dark:bg-white/5 text-sm text-right space-y-2">
                <b className="flex items-center gap-2 mb-2">
                  <Smartphone size={16} className="gold" /> تعليمات iOS:
                </b>
                <ol className="space-y-2 muted text-xs">
                  <li className="flex items-start gap-2">
                    <span className="gold font-bold">1.</span>
                    <span>اضغط زر المشاركة <Share size={14} className="inline mx-1" /> في Safari.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="gold font-bold">2.</span>
                    <span>اختر "إضافة إلى الشاشة الرئيسية" <Plus size={14} className="inline mx-1" />.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="gold font-bold">3.</span>
                    <span>اضغط "إضافة".</span>
                  </li>
                </ol>
              </div>
            )}

            {!installPrompt && isAndroid && (
              <div className="p-4 rounded-xl bg-black/5 dark:bg-white/5 text-sm text-right space-y-2">
                <b className="flex items-center gap-2 mb-2">
                  <Smartphone size={16} className="gold" /> تعليمات Android:
                </b>
                <ol className="space-y-2 muted text-xs">
                  <li className="flex items-start gap-2">
                    <span className="gold font-bold">1.</span>
                    <span>اضغط قائمة المتصفح (⋮).</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="gold font-bold">2.</span>
                    <span>اختر "Add to Home screen" أو "Install app".</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="gold font-bold">3.</span>
                    <span>اضغط "Install".</span>
                  </li>
                </ol>
              </div>
            )}

            {!installPrompt && !isIOS && !isAndroid && (
              <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-500 text-sm">
                <AlertCircle size={18} className="inline mr-2" />
                افتح هذه الصفحة من متصفح الجوال (Chrome أو Safari) لتثبيت التطبيق.
              </div>
            )}
          </>
        )}

        <button
          onClick={() => nav('/')}
          className="btn ghost mx-auto text-xs"
        >
          <ArrowRight size={14} /> العودة للرئيسية
        </button>
      </motion.section>

      {/* المميزات */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="card rounded-3xl p-6 space-y-3"
      >
        <h2 className="font-bold font-display text-lg text-center mb-3">مميزات التطبيق</h2>
        <div className="grid sm:grid-cols-2 gap-3">
          {[
            { icon: <Smartphone size={18} className="gold" />, title: 'أيقونة على الشاشة', desc: 'افتحه بلمسة واحدة' },
            { icon: <DownloadIcon size={18} className="gold" />, title: 'يعمل دون إنترنت', desc: 'يمكنك الدراسة في أي وقت' },
            { icon: <Home size={18} className="gold" />, title: 'تجربة كالتطبيقات', desc: 'بدون شريط المتصفح' },
            { icon: <CheckCircle2 size={18} className="gold" />, title: 'تحديثات تلقائية', desc: 'دائمًا النسخة الأحدث' },
          ].map((f, i) => (
            <div key={i} className="p-3 rounded-xl bg-black/5 dark:bg-white/5 flex items-center gap-3">
              {f.icon}
              <div>
                <b className="text-sm block">{f.title}</b>
                <small className="muted text-xs">{f.desc}</small>
              </div>
            </div>
          ))}
        </div>
      </motion.section>
    </div>
  );
}
