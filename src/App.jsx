import React, { useEffect, useState } from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Lock, AlertTriangle } from 'lucide-react';

import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import Material from './components/Material';
import Quiz from './components/Quiz';
import Settings from './components/Settings';
import Today from './components/Today';
import Support from './components/Support';
import Profile from './components/Profile';
import Pomodoro from './components/Pomodoro';
import Analytics from './components/Analytics';
import Library from './components/Library';
import LibrarySubject from './components/LibrarySubject';
import Admin from './components/Admin';
import AdminSubject from './components/AdminSubject';
import Download from './components/Download';
import { Toast } from './components/ui';
import { STORE, readMaterials } from './lib/helpers';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  componentDidCatch(error, info) {
    console.error('ErrorBoundary:', error, info);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen grid place-items-center p-6" dir="rtl">
          <div className="card rounded-3xl p-8 max-w-md text-center space-y-4">
            <AlertTriangle className="gold mx-auto" size={44} />
            <h1 className="text-xl font-extrabold font-display">حدث خطأ غير متوقع</h1>
            <p className="muted text-sm">
              عذرًا، حدث خطأ في الواجهة. حاول تحديث الصفحة، وإن استمرت المشكلة راسل الدعم.
            </p>
            <div className="flex gap-2 justify-center">
              <button className="btn primary" onClick={() => location.reload()}>
                تحديث الصفحة
              </button>
              <Link className="btn ghost" to="/support" onClick={() => this.setState({ hasError: false })}>
                الدعم
              </Link>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  const [materials, setMaterials] = useState(readMaterials);
  const [toast, setToast] = useState(null);
  const [password, setPassword] = useState('');
  const [locked, setLocked] = useState(false);
  const [pin, setPin] = useState('');
  const [lang, setLang] = useState('ar');

  useEffect(() => {
    localStorage.setItem(STORE, JSON.stringify(materials));
  }, [materials]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  const showToast = (message, type = 'info') => {
    if (typeof message === 'object') setToast(message);
    else setToast({ message, type });
  };

  const update = (id, fn) => setMaterials((p) => p.map((m) => (m.id === id ? fn(m) : m)));
  const add = (m) => {
    setMaterials((p) => [...p, { ...m, lectures: [], practicals: [] }]);
    showToast('تمت إضافة المادة.', 'success');
  };
  const remove = (id) => {
    setMaterials((p) => p.filter((m) => m.id !== id));
    showToast('تم حذف المادة.', 'info');
  };

  const exportData = () => {
    const a = document.createElement('a');
    const u = URL.createObjectURL(
      new Blob(
        [JSON.stringify({ app: 'المساعد الامتحاني', version: 1, materials }, null, 2)],
        { type: 'application/json' }
      )
    );
    a.href = u;
    a.download = 'exam-assistant-backup.json';
    a.click();
    URL.revokeObjectURL(u);
    showToast('تم تصدير النسخة الاحتياطية.', 'success');
  };

  const importData = async (file) => {
    try {
      const obj = JSON.parse(await file.text());
      const arr = Array.isArray(obj) ? obj : obj.materials;
      if (
        !Array.isArray(arr) ||
        arr.length > 300 ||
        !arr.every(
          (m) =>
            m &&
            typeof m.id === 'string' &&
            typeof m.name === 'string' &&
            Array.isArray(m.lectures) &&
            Array.isArray(m.practicals)
        )
      )
        throw new Error();
      setMaterials(arr);
      showToast('تم استيراد النسخة الاحتياطية.', 'success');
    } catch {
      showToast('ملف JSON غير صالح أو لا يطابق بنية التطبيق.', 'error');
    }
  };

  const ai = async (action, content, question = '', pdfBase64 = '') => {
    const r = await fetch('/api/ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, content, question, pdfBase64 }),
    });
    const d = await r.json();
    if (!r.ok) throw new Error(d.error || 'تعذر تنفيذ طلب الذكاء الاصطناعي.');
    return d.text;
  };

  if (locked) {
    return (
      <div dir="rtl" className="min-h-screen grid place-items-center p-5">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="card rounded-3xl p-8 w-full max-w-sm text-center"
        >
          <Lock className="gold mx-auto mb-3" size={36} />
          <h2 className="font-bold text-xl font-display">التطبيق مقفل</h2>
          <input
            className="field my-4"
            type="password"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            placeholder="كلمة المرور"
          />
          <button
            className="btn primary w-full"
            onClick={() => {
              if (pin === password) {
                setLocked(false);
                setPin('');
              } else {
                showToast('كلمة المرور غير صحيحة.', 'error');
              }
            }}
          >
            فتح التطبيق
          </button>
        </motion.div>
        <Toast toast={toast} onClose={() => setToast(null)} />
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <div dir={lang === 'ar' ? 'rtl' : 'ltr'}>
        <Layout materials={materials}>
          <AnimatePresence mode="wait">
            <Routes>
              <Route
                path="/"
                element={
                  <motion.div key="home" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                    <Dashboard
                      materials={materials}
                      add={add}
                      remove={remove}
                      exportData={exportData}
                      importData={importData}
                      ai={ai}
                      toast={showToast}
                    />
                  </motion.div>
                }
              />
              <Route
                path="/material/:id"
                element={
                  <motion.div key="material" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                    <Material materials={materials} update={update} ai={ai} toast={showToast} />
                  </motion.div>
                }
              />
              <Route
                path="/today"
                element={
                  <motion.div key="today" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                    <Today materials={materials} />
                  </motion.div>
                }
              />
              <Route
                path="/profile"
                element={
                  <motion.div key="profile" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                    <Profile materials={materials} />
                  </motion.div>
                }
              />
              <Route
                path="/library"
                element={
                  <motion.div key="library" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                    <Library />
                  </motion.div>
                }
              />
              <Route
                path="/library/:subjectId"
                element={
                  <motion.div key="library-subject" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                    <LibrarySubject materials={materials} addMaterial={add} />
                  </motion.div>
                }
              />
              <Route
                path="/admin"
                element={
                  <motion.div key="admin" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                    <Admin />
                  </motion.div>
                }
              />
              <Route
  path="/download"
  element={
    <motion.div key="download" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
      <Download />
    </motion.div>
  }
/>
              <Route
                path="/admin/subject/:subjectId"
                element={
                  <motion.div key="admin-subject" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                    <AdminSubject />
                  </motion.div>
                }
              />
              <Route
                path="/pomodoro"
                element={
                  <motion.div key="pomodoro" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="max-w-2xl mx-auto">
                    <h1 className="text-2xl font-extrabold font-display mb-4">مؤقت بومودورو</h1>
                    <div className="card rounded-3xl p-6">
                      <Pomodoro />
                    </div>
                  </motion.div>
                }
              />
              <Route
                path="/analytics"
                element={
                  <motion.div key="analytics" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                    <Analytics materials={materials} />
                  </motion.div>
                }
              />
              <Route
                path="/support"
                element={
                  <motion.div key="support" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                    <Support />
                  </motion.div>
                }
              />
              <Route path="/quiz" element={<Quiz />} />
              <Route
                path="/settings"
                element={
                  <motion.div key="settings" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                    <Settings
                      materials={materials}
                      setMaterials={setMaterials}
                      exportData={exportData}
                      importData={importData}
                      lang={lang}
                      setLang={setLang}
                      setPassword={setPassword}
                      setLocked={setLocked}
                      toast={showToast}
                    />
                  </motion.div>
                }
              />
              <Route
                path="*"
                element={
                  <div className="card p-8 rounded-2xl text-center">
                    الصفحة غير موجودة <Link className="gold" to="/">الرئيسية</Link>
                  </div>
                }
              />
            </Routes>
          </AnimatePresence>
        </Layout>
        <Toast toast={toast} onClose={() => setToast(null)} />
      </div>
    </ErrorBoundary>
  );
}
