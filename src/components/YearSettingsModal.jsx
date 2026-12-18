import React, { useState } from 'react';
import { Modal, Field } from './ui';
import { saveYearSettings } from '../lib/helpers';

export default function YearSettingsModal({ year, settings, onClose, onSave }) {
  const current = settings?.[year] || {};
  const [maxFailed, setMaxFailed] = useState(current.maxFailed ?? 4);
  const [adminPromote, setAdminPromote] = useState(current.adminPromote ?? 0);

  const handleSave = () => {
    const newSettings = {
      ...settings,
      [year]: {
        maxFailed: +maxFailed || 4,
        adminPromote: +adminPromote || 0,
      },
    };
    saveYearSettings(newSettings);
    onSave(newSettings);
  };

  return (
    <Modal open={true} onClose={onClose} title={`إعدادات السنة ${year}`} maxWidth="28rem">
      <div className="space-y-4 mt-6">
        <Field
          label="الحد الأقصى للمواد المحمّلة (افتراضي 4)"
          type="number"
          value={maxFailed}
          change={setMaxFailed}
        />
        <Field
          label="ترفع إداري — الحد الأقصى (0 = لا يوجد)"
          type="number"
          value={adminPromote}
          change={setAdminPromote}
        />
        <p className="muted text-xs">
          الترفع الإداري يسمح بالانتقال للسنة التالية رغم رسوب أكثر من 4 مواد (مثل: 6 أو 8).
        </p>
        <div className="flex gap-2 justify-end pt-2">
          <button className="btn ghost" onClick={onClose}>إلغاء</button>
          <button className="btn primary" onClick={handleSave}>حفظ</button>
        </div>
      </div>
    </Modal>
  );
}
