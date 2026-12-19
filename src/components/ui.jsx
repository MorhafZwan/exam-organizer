import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, CheckCircle2, Info, X, Inbox } from 'lucide-react';

export function Field({ label, value, change, type = 'text', area = false, ...props }) {
  return (
    <label className="block text-xs muted space-y-2">
      {label}
      {area ? (
        <textarea
          className="field min-h-24"
          value={value ?? ''}
          onChange={(e) => change(e.target.value)}
          {...props}
        />
      ) : (
        <input
          className="field"
          type={type}
          value={value ?? ''}
          onChange={(e) => change(e.target.value)}
          {...props}
        />
      )}
    </label>
  );
}

export function Stat({ icon, label, value, sub }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="card rounded-2xl p-4 flex items-center gap-3"
    >
      <span className="w-11 h-11 rounded-xl bg-[var(--gold-soft)] gold grid place-items-center shrink-0">
        {icon}
      </span>
      <div className="min-w-0">
        <small className="muted">{label}</small>
        <b className="block text-xl truncate font-display">{value}</b>
        {sub && <small className="muted truncate block">{sub}</small>}
      </div>
    </motion.div>
  );
}

export function Modal({ open, onClose, title, children, maxWidth = '42rem' }) {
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
            className="modal card rounded-3xl p-6"
            style={{ maxWidth }}
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 300, damping: 28 }}
          >
            <div className="flex justify-between items-center mb-6 sticky top-0 bg-[var(--card-bg)] backdrop-blur-xl pb-3 -mx-6 px-6 -mt-6 pt-6 border-b border-[var(--card-border)] z-20 rounded-t-3xl">
              <h3 className="font-bold text-xl font-display">{title}</h3>
              <button
                type="button"
                onClick={onClose}
                className="btn ghost !p-2 !min-h-0"
                aria-label="إغلاق"
              >
                <X size={18} />
              </button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function ConfirmModal({ open, onClose, onConfirm, title, message, danger = true }) {
  return (
    <Modal open={open} onClose={onClose} title={title} maxWidth="28rem">
      <p className="muted text-sm mb-5">{message}</p>
      <div className="flex gap-2 justify-end">
        <button className="btn ghost" onClick={onClose}>إلغاء</button>
        <button
          className={`btn ${danger ? 'danger' : 'primary'}`}
          onClick={() => {
            onConfirm();
            onClose();
          }}
        >
          تأكيد
        </button>
      </div>
    </Modal>
  );
}

export function Toast({ toast, onClose }) {
  if (!toast) return null;
  const Icon = toast.type === 'error' ? AlertCircle : toast.type === 'success' ? CheckCircle2 : Info;
  const borderColor =
    toast.type === 'error'
      ? 'border-red-500/40'
      : toast.type === 'success'
      ? 'border-green-500/40'
      : 'border-[var(--gold)]/40';

  return (
    <motion.div
      role="status"
      initial={{ opacity: 0, y: 30, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.95 }}
      transition={{ type: 'spring', stiffness: 300, damping: 25 }}
      className={`fixed bottom-4 left-4 right-4 sm:left-auto sm:right-5 sm:max-w-md z-[200] card rounded-2xl p-4 flex gap-3 items-start shadow-glow border ${borderColor}`}
    >
      <Icon
        className={
          toast.type === 'error'
            ? 'text-red-400'
            : toast.type === 'success'
            ? 'text-green-400'
            : 'gold'
        }
        size={20}
      />
      <span className="text-sm flex-1 leading-7">{toast.message}</span>
      <button
        onClick={onClose}
        className="btn ghost !p-1 !min-h-0 shrink-0"
        aria-label="إغلاق"
      >
        <X size={16} />
      </button>
      <motion.div
        initial={{ width: '100%' }}
        animate={{ width: 0 }}
        transition={{ duration: 4, ease: 'linear' }}
        className={`absolute bottom-0 right-0 h-0.5 ${
          toast.type === 'error'
            ? 'bg-red-400'
            : toast.type === 'success'
            ? 'bg-green-400'
            : 'bg-[var(--gold)]'
        }`}
      />
    </motion.div>
  );
}

export function Progress({ value }) {
  return (
    <div className="track">
      <div className="fill" style={{ width: `${value}%` }} />
    </div>
  );
}

export function EmptyState({ icon, title, description, action }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className="card rounded-3xl p-10 text-center"
    >
      <div className="gold mx-auto mb-4 grid place-items-center">{icon || <Inbox size={44} />}</div>
      <h3 className="font-bold text-lg font-display">{title}</h3>
      {description && <p className="muted text-sm my-3">{description}</p>}
      {action}
    </motion.div>
  );
}

export function SkeletonCard() {
  return (
    <div className="card rounded-2xl p-5 space-y-3">
      <div className="skeleton h-4 w-1/2" />
      <div className="skeleton h-3 w-1/3" />
      <div className="skeleton h-12 w-full" />
      <div className="skeleton h-2 w-full" />
      <div className="skeleton h-8 w-full" />
    </div>
  );
}
export function SkeletonRow() {
  return (
    <div className="card rounded-2xl p-4 flex items-center gap-3">
      <div className="skeleton w-10 h-10 rounded-xl" />
      <div className="flex-1 space-y-2">
        <div className="skeleton h-3 w-2/3" />
        <div className="skeleton h-2 w-1/3" />
      </div>
    </div>
  );
}

export function SkeletonList({ count = 3 }) {
  return (
    <div className="space-y-2">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonRow key={i} />
      ))}
    </div>
  );
}

export function SkeletonGrid({ count = 4 }) {
  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
      {Array.from({ length: count }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
}
