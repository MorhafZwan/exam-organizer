import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Mail, Instagram, ArrowRight, HelpCircle, ChevronDown,
  Send, LifeBuoy, Clock, ShieldCheck
} from 'lucide-react';

const SUPPORT_EMAIL = 'codeforcesmorhaf@gmail.com';
const INSTAGRAM_URL = 'https://www.instagram.com/morhafzwan';

const faqs = [
  {
    q: 'هل بياناتي محفوظة على الموقع؟',
    a: 'لا، بياناتك تُحفظ محليًا في متصفحك فقط (localStorage). لا نرسلها إلى أي خادم. هذا يعني أنك المسؤول الوحيد عن نسخك الاحتياطية، ونوصي بالتصدير الدوري من الإعدادات.'
  },
  {
    q: 'كيف أنقل بياناتي من جهاز لآخر؟',
    a: 'من الإعدادات اضغط "تصدير JSON"، ثم انقل الملف إلى الجهاز الآخر، وهناك اضغط "استيراد JSON". بهذه الطريقة تنتقل كل موادك ومحاضراتك.'
  },
  {
    q: 'لماذا لا يعمل "اشرح لي" أو "ولّد اختبارًا"؟',
    a: 'تأكد من أنك أضفت نص المحاضرة في حقل "نص المحاضرة / المحتوى"، وأن اتصالك بالإنترنت جيد. إذا استمرت المشكلة، أرسل لنا بريدًا مع اسم المادة ونص الخطأ إن وُجد.'
  },
  {
    q: 'هل يمكنني رفع ملف PDF؟',
    a: 'نعم، داخل نافذة إضافة المحاضرة اضغط "رفع ملف PDF". إذا كان الملف ممسوحًا (صورة) فلن يُستخرج النص تلقائيًا، ويجب لصقه يدويًا.'
  },
  {
    q: 'هل الموقع آمن؟',
    a: 'الموقع يعمل بالكامل في متصفحك، ولا يشارك بياناتك مع أي طرف خارجي. لا تحتاج إلى تسجيل دخول. ننصح بعدم استخدام أجهزة مشتركة إذا كانت بياناتك حساسة.'
  },
  {
    q: 'كيف أقترح ميزة أو أبلغ عن مشكلة؟',
    a: 'استخدم النموذج أعلاه في هذه الصفحة، أو أرسل بريدًا مباشرًا إلى ' + SUPPORT_EMAIL + '. كل اقتراح مرحّب به.'
  },
];

export default function Support() {
  const [openIdx, setOpenIdx] = useState(null);
  const [name, setName] = useState('');
  const [msg, setMsg] = useState('');
  const [topic, setTopic] = useState('استفسار');

  const sendMail = (e) => {
    e.preventDefault();
    const subject = encodeURIComponent(`[المساعد الامتحاني] ${topic}`);
    const body = encodeURIComponent(
      `الاسم: ${name || 'غير محدد'}\n\nالرسالة:\n${msg}\n\n— أُرسلت من صفحة الدعم`
    );
    window.location.href = `mailto:${SUPPORT_EMAIL}?subject=${subject}&body=${body}`;
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* HERO */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-3xl p-8 sm:p-10 hero-bg relative overflow-hidden"
      >
        <div className="relative z-10 max-w-xl">
          <span className="gold text-xs font-bold tracking-wider uppercase">مركز المساعدة</span>
          <h1 className="text-3xl sm:text-4xl font-extrabold my-3 font-display">
            نحن هنا لمساعدتك<span className="gradient-text">.</span>
          </h1>
          <p className="hero-sub text-sm sm:text-base leading-relaxed">
            أي سؤال أو اقتراح أو مشكلة تقنية؟ راسلنا وسنرد عليك بأقرب وقت.
          </p>
        </div>
        <LifeBuoy className="hero-icon absolute left-5 top-6" size={170} />
      </motion.section>

      {/* CARDS */}
      <div className="grid sm:grid-cols-2 gap-3">
        <motion.a
          href={`mailto:${SUPPORT_EMAIL}`}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="card rounded-2xl p-5 flex items-center gap-4 hover:shadow-glow transition-all"
        >
          <span className="w-12 h-12 rounded-xl bg-[var(--gold-soft)] grid place-items-center gold shrink-0">
            <Mail size={22} />
          </span>
          <div className="min-w-0 flex-1">
            <b className="font-display block mb-1">البريد الإلكتروني</b>
            <small className="muted font-mono text-[11px] block break-all leading-5">
              {SUPPORT_EMAIL}
            </small>
          </div>
        </motion.a>

        <motion.a
          href={INSTAGRAM_URL}
          target="_blank"
          rel="noopener noreferrer"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="card rounded-2xl p-5 flex items-center gap-4 hover:shadow-glow transition-all"
        >
          <span className="w-12 h-12 rounded-xl bg-[var(--gold-soft)] grid place-items-center gold shrink-0">
            <Instagram size={22} />
          </span>
          <div className="min-w-0 flex-1">
            <b className="font-display block mb-1">إنستغرام</b>
            <small className="muted text-[11px] block">المطور</small>
          </div>
        </motion.a>
      </div>

      {/* FORM */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="card rounded-2xl p-6 space-y-4"
      >
        <div className="flex items-center gap-2">
          <Send size={18} className="gold" />
          <h2 className="font-bold font-display text-lg">أرسل رسالة</h2>
        </div>
        <p className="muted text-xs">
          سيُفتح تطبيق البريد لديك مع الرسالة جاهزة — اضغط إرسال فقط.
        </p>

        <form onSubmit={sendMail} className="space-y-3">
          <label className="block text-xs muted space-y-2">
            الاسم (اختياري)
            <input
              className="field"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="اسمك"
            />
          </label>

          <label className="block text-xs muted space-y-2">
            نوع الرسالة
            <select className="field" value={topic} onChange={(e) => setTopic(e.target.value)}>
              <option>استفسار</option>
              <option>مشكلة تقنية</option>
              <option>اقتراح</option>
              <option>أخرى</option>
            </select>
          </label>

          <label className="block text-xs muted space-y-2">
            الرسالة
            <textarea
              className="field min-h-28"
              value={msg}
              onChange={(e) => setMsg(e.target.value)}
              placeholder="اكتب رسالتك هنا..."
              required
            />
          </label>

          <button type="submit" className="btn primary w-full">
            <Mail size={16} /> إرسال عبر البريد
          </button>
        </form>
      </motion.section>

      {/* FAQ */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="card rounded-2xl p-6"
      >
        <div className="flex items-center gap-2 mb-4">
          <HelpCircle size={18} className="gold" />
          <h2 className="font-bold font-display text-lg">الأسئلة الشائعة</h2>
        </div>
        <div className="space-y-2">
          {faqs.map((f, i) => {
            const open = openIdx === i;
            return (
              <div key={i} className="rounded-xl border border-[var(--card-border)] overflow-hidden">
                <button
                  onClick={() => setOpenIdx(open ? null : i)}
                  className="w-full flex justify-between items-center p-3 text-right hover:bg-[var(--gold-soft)] transition-colors"
                  aria-expanded={open}
                >
                  <b className="text-sm font-display">{f.q}</b>
                  <ChevronDown
                    size={16}
                    className={`gold transition-transform shrink-0 ml-2 ${open ? 'rotate-180' : ''}`}
                  />
                </button>
                {open && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    className="px-3 pb-3 text-sm muted leading-7"
                  >
                    {f.a}
                  </motion.div>
                )}
              </div>
            );
          })}
        </div>
      </motion.section>

      {/* INFO */}
      <div className="grid sm:grid-cols-2 gap-3">
        <div className="card rounded-2xl p-4 flex items-center gap-3">
          <Clock size={18} className="gold" />
          <div>
            <b className="text-sm font-display block">وقت الرد</b>
            <small className="muted text-xs">عادة خلال 24–48 ساعة.</small>
          </div>
        </div>
        <div className="card rounded-2xl p-4 flex items-center gap-3">
          <ShieldCheck size={18} className="gold" />
          <div>
            <b className="text-sm font-display block">خصوصيتك</b>
            <small className="muted text-xs">لا نشارك بياناتك مع أي طرف.</small>
          </div>
        </div>
      </div>

      <Link to="/" className="btn ghost mx-auto">
        <ArrowRight size={16} /> العودة للرئيسية
      </Link>
    </div>
  );
}
