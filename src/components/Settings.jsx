import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Download, Upload, Lock, Unlock, Trash2, Globe } from 'lucide-react';
import { ConfirmModal, Field } from './ui';

export default function Settings({
  materials,
  setMaterials,
  exportData,
  importData,
  lang,
  setLang,
  setPassword,
  setLocked,
  toast,
}) {
  const fileRef = useRef();
  const [pass, setPass] = useState('');
  const [confirmDel, setConfirmDel] = useState(null);

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold font-display">الإعدادات</h1>
        <p className="muted text-sm">إدارة بياناتك وتفضيلات التطبيق</p>
      </div>

      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="card rounded-2xl p-5 space-y-3"
      >
        <h2 className="font-bold font-display">إدارة المواد</h2>
        {!materials.length && <p className="muted text-sm">لا توجد مواد.</p>}
        {materials.map((m) => (
          <div
            key={m.id}
            className="flex justify-between items-center border-b border-white/10 pb-2 gap-2"
          >
            <span className="truncate">{m.name}</span>
            <button
              className="btn danger text-xs"
              onClick={() => setConfirmDel(m)}
              aria-label={`حذف ${m.name}`}
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}

        <div className="flex gap-2 flex-wrap pt-2">
          <button className="btn ghost" onClick={exportData}>
            <Download size={16} /> تصدير JSON
          </button>
          <button className="btn ghost" onClick={() => fileRef.current.click()}>
            <Upload size={16} /> استيراد JSON
          </button>
          <input
            hidden
            ref={fileRef}
            type="file"
            accept=".json,application/json"
            onChange={(e) => {
              if (e.target.files[0]) importData(e.target.files[0]);
              e.target.value = '';
            }}
          />
        </div>
      </motion.section>

      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="card rounded-2xl p-5 space-y-3"
      >
        <h2 className="font-bold font-display flex items-center gap-2">
          <Globe size={18} className="gold" /> اللغة
        </h2>
        <select
          className="field"
          value={lang}
          onChange={(e) => {
            setLang(e.target.value);
            toast({
              message:
                e.target.value === 'en'
                  ? 'تم اختيار الإنجليزية (جزئية).'
                  : 'تم اختيار العربية.',
              type: 'info',
            });
          }}
        >
          <option value="ar">العربية</option>
          <option value="en">English (جزئية)</option>
        </select>
        <p className="muted text-xs">
          الترجمة الإنجليزية جزئية في هذه النسخة (اتجاه فقط).
        </p>
      </motion.section>

      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="card rounded-2xl p-5 space-y-3"
      >
        <h2 className="font-bold font-display flex gap-2 items-center">
          <Lock className="gold" size={18} /> قفل اختياري
        </h2>
        <p className="muted text-xs">
          قفل واجهة محلي فقط (ليس تشفيرًا للبيانات).
        </p>
        <Field
          label="كلمة المرور"
          type="password"
          value={pass}
          change={setPass}
          placeholder="4 أحرف على الأقل"
        />
        <div className="flex gap-2">
          <button
            className="btn primary"
            onClick={() => {
              if (pass.length < 4) {
                toast({ message: 'كلمة المرور قصيرة (4 أحرف على الأقل).', type: 'error' });
                return;
              }
              setPassword(pass);
              setLocked(true);
            }}
          >
            تفعيل القفل
          </button>
          <button
            className="btn ghost"
            onClick={() => {
              setPassword('');
              setPass('');
              setLocked(false);
              toast({ message: 'تم تعطيل القفل.', type: 'success' });
            }}
          >
            <Unlock size={16} /> تعطيل
          </button>
        </div>
      </motion.section>

      <p className="muted text-xs text-center">
        البيانات تُحفظ محليًا في هذا المتصفح فقط. صدّر نسخة احتياطية دوريًا.
        حذف بيانات المتصفح قد يؤدي إلى فقدانها.
      </p>

      <ConfirmModal
        open={!!confirmDel}
        onClose={() => setConfirmDel(null)}
        onConfirm={() =>
          setMaterials((p) => p.filter((x) => x.id !== confirmDel.id))
        }
        title="حذف المادة"
        message={`سيتم حذف "${confirmDel?.name}" وكل محتوياتها نهائيًا.`}
      />
    </div>
  );
}
