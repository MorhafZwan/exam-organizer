import { supabase } from './supabase';

export async function getColleges() {
  const { data, error } = await supabase
    .from('colleges')
    .select('*')
    .order('name');
  if (error) throw error;
  return data || [];
}

export async function getYears(collegeId) {
  const { data, error } = await supabase
    .from('years')
    .select('*')
    .eq('college_id', collegeId)
    .order('number');
  if (error) throw error;
  return data || [];
}

export async function getSemesters(yearId) {
  const { data, error } = await supabase
    .from('semesters')
    .select('*')
    .eq('year_id', yearId)
    .order('number');
  if (error) throw error;
  return data || [];
}

export async function getSubjects(semesterId) {
  const { data, error } = await supabase
    .from('subjects')
    .select('*')
    .eq('semester_id', semesterId)
    .order('name');
  if (error) throw error;
  return data || [];
}

export async function getSubject(subjectId) {
  const { data, error } = await supabase
    .from('subjects')
    .select('*')
    .eq('id', subjectId)
    .single();
  if (error) throw error;
  return data;
}

export async function getLectures(subjectId) {
  const { data, error } = await supabase
    .from('lectures')
    .select('*')
    .eq('subject_id', subjectId)
    .order('order');
  if (error) throw error;
  return data || [];
}

export function getPdfPublicUrl(pdfUrl) {
  if (!pdfUrl) return null;
  if (pdfUrl.startsWith('http')) return pdfUrl;
  const { data } = supabase.storage.from('pdfs').getPublicUrl(pdfUrl);
  return data.publicUrl;
}

export async function uploadPdf(file, path) {
  const { data, error } = await supabase.storage
    .from('pdfs')
    .upload(path, file, { upsert: true });
  if (error) throw error;
  return data.path;
}

// ===== Tracks =====
export async function getTracks(yearId) {
  const { data, error } = await supabase
    .from('tracks')
    .select('*')
    .eq('year_id', yearId)
    .order('name');
  if (error) throw error;
  return data || [];
}

export async function getSemestersByTrack(trackId) {
  const { data, error } = await supabase
    .from('semesters')
    .select('*')
    .eq('track_id', trackId)
    .order('number');
  if (error) throw error;
  return data || [];
}

export async function getSemestersByYearNoTrack(yearId) {
  const { data, error } = await supabase
    .from('semesters')
    .select('*')
    .eq('year_id', yearId)
    .is('track_id', null)
    .order('number');
  if (error) throw error;
  return data || [];
}

// ===== Full Subject =====
export async function getSubjectFull(subjectId) {
  const { data: subject, error: e1 } = await supabase
    .from('subjects')
    .select('*')
    .eq('id', subjectId)
    .single();
  if (e1) throw e1;

  const { data: semester, error: e2 } = await supabase
    .from('semesters')
    .select('*')
    .eq('id', subject.semester_id)
    .single();
  if (e2) throw e2;

  let year = null;
  if (semester.year_id) {
    const { data: y, error: e3 } = await supabase
      .from('years')
      .select('*')
      .eq('id', semester.year_id)
      .single();
    if (e3) throw e3;
    year = y;
  }

  let track = null;
  if (semester.track_id) {
    const { data: t, error: e4 } = await supabase
      .from('tracks')
      .select('*')
      .eq('id', semester.track_id)
      .single();
    if (e4) throw e4;
    track = t;
  }

  return { subject, semester, year, track };
}
// ===== Real-time subscriptions =====
export function subscribeToTable(table, callback) {
  const channel = supabase
    .channel(`realtime-${table}`)
    .on('postgres_changes', { event: '*', schema: 'public', table }, () => {
      callback();
    })
    .subscribe();
  return () => supabase.removeChannel(channel);
}
