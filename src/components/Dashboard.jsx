import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  BookOpen, Plus, Download, Upload, CalendarDays, CheckCircle2,
  Trash2, BrainCircuit, Sparkles, ArrowRight, Inbox, Search as SearchIcon
} from 'lucide-react';
import { Stat, Modal, ConfirmModal, Progress, Field, EmptyState } from './ui';
import Search from './Search';
import {
  countdownLabel, daysDiff, materialProgress, materialStats, emptyMaterial, uid
} from '../lib/helpers';

export default function Dashboard({ materials, add, remove, exportData, importData, ai, toast }) {
  const fileRef = useRef();
  const [showForm, setShowForm] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [q, setQ] = useState('');
  const [answer, setAnswer] = useState('');
  const [busy, setBusy] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const avg = materials.length
    ? Math.round(materials.reduce((s, m) => s + materialProgress(m), 0) / materials.length)
    : 0;

  const nextExam = materials
    .filter((m) => m.examDate && daysDiff(m.examDate) >= 0)
    .sort((a, b) => a.examDate.localeCompare(b.examDate))[0];

  const allContent = materials
    .flatMap((m) => [...m.lectures, ...m.practicals].map((l) => `المادة: ${m.name}\n${l.title}\n${l.content || ''}`))
    .join('\n\n')
    .slice(0, 30000);

  async function ask(e) {
    e.preventDefault();
    if (!q.trim() || busy) return;
    setBusy(true);
    try {
      const res = await ai('ask', allContent, q);
      setAnswer(res);
    } catch (err) {
      toast({ message: err.message, type: 'error' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-7">
      {/* HERO */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="rounded-3xl p-7 sm:p-10 relative overflow-hidden hero-bg"
      >
        <div className="relative z-10 max-w-2xl">
          <span className="gold text-xs font-bold tracking-wider uppercase">مساحتك الأكاديمية</span>
          <h1 className="text-3xl sm:text-5xl font-extrabold my-3 font-display leading-tight">
            خطتك تبدأ من هنا<span className="gradient-text">.</span>
          </h1>
          <p className="hero-sub mb-7 text-sm sm:text-base leading-relaxed">
            رتّب محاضراتك، راقب إنجازك، واستعد لكل امتحان بخطوات واضحة.
          </p>
          <button className="btn primary" onClick={() => setShowForm(true)}>
            <Plus size={18} /> إضافة مادة جديدة
          </button>
        </div>
        <BookOpen className="hero-icon absolute left-5 top-6" size={200} />
      </motion.section>

      {/* STATS */}
      <div className="grid sm:grid-cols-3 gap-3">
        <Stat icon={<BookOpen size={20} />} label="إجمالي المواد" value={materials.length} />
        <Stat icon={<CheckCircle2 size={20} />} label="متوسط الإنجاز" value={`${avg}%`} />
        <Stat
          icon={<CalendarDays size={20} />}
          label="أقرب امتحان"
          value={nextExam ? countdownLabel(nextExam.examDate) : 'لا يوجد'}
          sub={nextExam?.name}
        />
      </div>

      {/* HEADER + ACTIONS */}
      <div className="flex flex-wrap justify-between items-center gap-3">
        <div>
          <h2 className="font-extrabold text-xl font-display">موادي الدراسية</h2>
          <p className="muted text-xs">كل مادة ومسار تقدمها في مكان واحد</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button className="btn ghost text-sm" onClick={() => setSearchOpen(true)}>
            <SearchIcon size={16} /> بحث
          </button>
          <button className="btn ghost text-sm" onClick={exportData}>
            <Download size={16} /> تصدير JSON
          </button>
          <button className="btn ghost text-sm" onClick={() => fileRef.current.click()}>
            <Upload size={16} /> استيراد
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".json,application/json"
            hidden
            onChange={(e) => {
              if (e.target.files[0]) importData(e.target.files[0]);
              e.target.value = '';
            }}
          />
        </div>
      </div>

      {/* EMPTY STATE أو CARDS */}
      {!materials.length ? (
        <EmptyState
          icon={<Inbox size={44} />}
          title="لم تضف أي مادة بعد"
          description="ابدأ بإضافة أول مادة ثم أضف محاضراتها وجلساتها العملية."
          action={
            <button className="btn primary mx-auto" onClick={() => setShowForm(true)}>
              <Plus size={17} /> إضافة أول مادة
            </button>
          }
        />
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {materials.map((m, idx) => {
            const stats = materialStats(m);
            const dd = daysDiff(m.examDate);
            const soon = dd !== null && dd >= 0 && dd <= 7;
            return (
              <motion.article
                key={m.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.04, duration: 0.35 }}
                whileHover={{ y: -4 }}
                className="card rounded-2xl overflow-hidden relative"
              >
                <div className="h-1.5 w-full" style={{ background: m.color }} />
                <div className="p-5">
                  <div className="flex justify-between gap-3 items-start">
                    <div className="flex gap-3 min-w-0">
                      <span className="w-1.5 rounded-full" style={{ background: m.color }} />
                      <div className="min-w-0">
                        <h3 className="font-extrabold text-lg truncate font-display">{m.name}</h3>
                        <p className="muted text-xs">{m.code || 'بدون رمز'}</p>
                      </div>
                    </div>
                    <button
                      className="btn ghost !p-2 !min-h-0"
                      onClick={() => setConfirmDelete(m)}
                      aria-label="حذف المادة"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2 my-5 text-xs">
                    <div className="bg-black/5 dark:bg-white/5 rounded-xl p-3">
                      <span className="muted">موعد الامتحان</span>
                      <b className="block mt-1 font-mono text-[11px]">{m.examDate || 'غير محدد'}</b>
                    </div>
                    <div className="bg-black/5 dark:bg-white/5 rounded-xl p-3">
                      <span className="muted">العد التنازلي</span>
                      <b className={`block mt-1 ${soon ? 'text-amber-500' : 'gold'}`}>
                        {countdownLabel(m.examDate)}
                      </b>
                    </div>
                  </div>

                  <div className="flex justify-between text-xs mb-2">
                    <span className="muted">الإنجاز</span>
                    <b className="gold">{stats.progress}%</b>
                  </div>
                  <Progress value={stats.progress} />

                  <div className="flex justify-between muted text-[11px] my-3">
                    <span>{m.lectures.length} محاضرة</span>
                    <span>{m.practicals.length} جلسة عملي</span>
                  </div>

                  <Link className="btn ghost w-full" to={`/material/${m.id}`}>
                    فتح المادة <ArrowRight size={16} />
                  </Link>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}

      {/* ASK ASSISTANT */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="card rounded-2xl p-5"
      >
        <div className="flex gap-3 items-center mb-3">
          <BrainCircuit className="gold" />
          <div>
            <b className="font-display">اسأل المساعد</b>
            <p className="muted text-xs">الإجابة تعتمد على نصوص المحاضرات التي أضفتها</p>
          </div>
        </div>
        <form className="flex flex-col sm:flex-row gap-2" onSubmit={ask}>
          <input
            className="field flex-1"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="اسأل عن موضوع موجود في محاضراتك..."
          />
          <button disabled={busy} className="btn primary">
            {busy ? 'جارٍ التفكير...' : (
              <>
                <Sparkles size={16} /> اسأل الآن
              </>
            )}
          </button>
        </form>
        {answer && (
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 p-4 rounded-xl bg-black/10 dark:bg-black/20 whitespace-pre-wrap text-sm leading-8"
          >
            {answer}
          </motion.p>
        )}
      </motion.section>

      {/* MODAL: إضافة مادة */}
      <Modal open={showForm} onClose={() => setShowForm(false)} title="إضافة مادة">
        <MaterialFormInline
          onSave={(m) => {
            add(m);
            setShowForm(false);
          }}
        />
      </Modal>

      {/* CONFIRM DELETE */}
      <ConfirmModal
        open={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        onConfirm={() => remove(confirmDelete.id)}
        title="حذف المادة"
        message={`سيتم حذف "${confirmDelete?.name}" وكل محتوياتها نهائيًا. هل أنت متأكد؟`}
      />

      {/* SEARCH MODAL */}
      <Search open={searchOpen} onClose={() => setSearchOpen(false)} materials={materials} />
    </div>
  );
}

function MaterialFormInline({ onSave }) {
  const [v, setV] = useState(emptyMaterial);
  const f = (k, x) => setV((p) => ({ ...p, [k]: x }));

  return (
    <form
      className="space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (!v.name.trim()) return;
        onSave({
          ...v,
          id: uid(),
          name: v.name.trim(),
          plannedLectures: +v.plannedLectures || 0,
          plannedPracticals: +v.plannedPracticals || 0,
        });
      }}
    >
      <div className="grid sm:grid-cols-2 gap-3">
        <Field label="اسم المادة *" value={v.name} change={(x) => f('name', x)} required />
        <Field label="رمز المادة" value={v.code} change={(x) => f('code', x)} />
        <Field label="تاريخ الامتحان" type="date" value={v.examDate} change={(x) => f('examDate', x)} />
        <Field label="عدد المحاضرات المخطط" type="number" value={v.plannedLectures} change={(x) => f('plannedLectures', x)} />
        <Field label="عدد جلسات العملي" type="number" value={v.plannedPracticals} change={(x) => f('plannedPracticals', x)} />
        <label className="text-xs muted">
          لون البطاقة
          <input
            className="field h-11 mt-2"
            type="color"
            value={v.color}
            onChange={(e) => f('color', e.target.value)}
          />
        </label>
      </div>
      <Field label="ملاحظات" area value={v.notes} change={(x) => f('notes', x)} />
      <button className="btn primary w-full">حفظ المادة</button>
    </form>
  );
}
