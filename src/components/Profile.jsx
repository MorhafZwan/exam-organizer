import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { GraduationCap, BookOpen, Trophy, AlertTriangle, CheckCircle2, Clock } from 'lucide-react';
import {
  groupByYear, groupBySemester, calcYearAverage, getYearStatus,
  readYearSettings, isFailedSubject, calcLetterGrade
} from '../lib/helpers';
import YearSettingsModal from './YearSettingsModal';
import AcademicYear from './AcademicYear';

export default function Profile({ materials }) {
  const [settings, setSettings] = useState(readYearSettings);
  const [editingYear, setEditingYear] = useState(null);

  const byYear = useMemo(() => groupByYear(materials), [materials]);
  const years = Object.keys(byYear).map(Number).sort((a, b) => a - b);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start gap-3">
        <div>
          <h1 className="text-2xl font-extrabold font-display">الملف الشخصي</h1>
          <p className="muted text-sm">سجلك الأكاديمي الكامل</p>
        </div>
        <GraduationCap className="gold" size={36} />
      </div>

      {!years.length ? (
        <div className="card rounded-2xl p-8 text-center muted text-sm">
          أضف موادك أولًا (مع السنة والفصل) لتظهر هنا.
        </div>
      ) : (
        <div className="space-y-4">
          {years.map((year) => {
            const yearMaterials = byYear[year];
            const status = getYearStatus(yearMaterials, year, settings);
            const average = calcYearAverage(yearMaterials);
            const bySemester = groupBySemester(yearMaterials);

            return (
              <motion.div
                key={year}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <AcademicYear
                  year={year}
                  materials={yearMaterials}
                  status={status}
                  average={average}
                  bySemester={bySemester}
                  onEditSettings={() => setEditingYear(year)}
                />
              </motion.div>
            );
          })}
        </div>
      )}

      {editingYear !== null && (
        <YearSettingsModal
          year={editingYear}
          settings={settings}
          onClose={() => setEditingYear(null)}
          onSave={(newSettings) => {
            setSettings(newSettings);
            setEditingYear(null);
          }}
        />
      )}
    </div>
  );
}
