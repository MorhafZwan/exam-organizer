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
