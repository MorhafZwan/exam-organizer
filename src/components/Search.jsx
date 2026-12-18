import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search as SearchIcon, X, BookOpen, FileText } from 'lucide-react';

export default function Search({ open, onClose, materials }) {
  const [q, setQ] = useState('');

  const results = useMemo(() => {
    if (!q.trim()) return { materials: [], lectures: [] };
    const query = q.trim().toLowerCase();

    const matResults = materials.filter(
      (m) =>
        m.name.toLowerCase().includes(query) ||
        (m.code || '').toLowerCase().includes(query)
    );

    const lecResults = materials.flatMap((m) =>
      [...m.lectures, ...m.practicals]
        .filter(
          (l) =>
            l.title.toLowerCase().includes(query) ||
            (l.content || '').toLowerCase().includes(query) ||
            (l.notes || '').toLowerCase().includes(query)
        )
        .map((l) => ({ ...l, materialName: m.name, materialId: m.id }))
    );

    return { materials: matResults, lectures: lecResults };
  }, [q, materials]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="modalback"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(e) => e.target === e.currentTarget && onClose()}
        >
          <motion.div
            className="modal card rounded-3xl p-5 max-w-2xl"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
          >
            <div className="flex gap-2 items-center mb-4">
              <SearchIcon size={20} className="gold" />
              <input
                autoFocus
                className="field flex-1"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="ابحث في المواد والمحاضرات..."
              />
              <button
                onClick={onClose}
                className="btn ghost !p-2 !min-h-0"
                aria-label="إغلاق"
              >
                <X size={18} />
              </button>
            </div>

            {q.trim() && (
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {results.materials.length > 0 && (
                  <div>
                    <h4 className="text-xs muted mb-2 flex items-center gap-2">
                      <BookOpen size={14} /> المواد ({results.materials.length})
                    </h4>
                    <div className="space-y-1">
                      {results.materials.map((m) => (
                        <Link
                          key={m.id}
                          to={`/material/${m.id}`}
                          onClick={onClose}
                          className="block p-2 rounded-xl hover:bg-[var(--gold-soft)] transition-colors"
                        >
                          <b className="text-sm">{m.name}</b>
                          <span className="muted text-xs mr-2">{m.code}</span>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {results.lectures.length > 0 && (
                  <div>
                    <h4 className="text-xs muted mb-2 flex items-center gap-2">
                      <FileText size={14} /> المحاضرات ({results.lectures.length})
                    </h4>
                    <div className="space-y-1">
                      {results.lectures.map((l) => (
                        <Link
                          key={l.id}
                          to={`/material/${l.materialId}`}
                          onClick={onClose}
                          className="block p-2 rounded-xl hover:bg-[var(--gold-soft)] transition-colors"
                        >
                          <b className="text-sm block">{l.title}</b>
                          <span className="muted text-xs">{l.materialName}</span>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}

                {results.materials.length === 0 && results.lectures.length === 0 && (
                  <p className="muted text-sm text-center py-6">لا توجد نتائج.</p>
                )}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
