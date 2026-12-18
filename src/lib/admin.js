import { supabase } from './supabase';

// ===== Colleges =====
export async function addCollege(name) {
  const { data, error } = await supabase.from('colleges').insert({ name }).select().single();
  if (error) throw error;
  return data;
}
export async function deleteCollege(id) {
  const { error } = await supabase.from('colleges').delete().eq('id', id);
  if (error) throw error;
}

// ===== Years =====
export async function addYear(collegeId, number) {
  const { data, error } = await supabase
    .from('years').insert({ college_id: collegeId, number }).select().single();
  if (error) throw error;
  return data;
}
export async function deleteYear(id) {
  const { error } = await supabase.from('years').delete().eq('id', id);
  if (error) throw error;
}

// ===== Semesters =====
export async function addSemester(yearId, number, trackId = null) {
  const { data, error } = await supabase
    .from('semesters')
    .insert({ year_id: yearId, number, track_id: trackId })
    .select()
    .single();
  if (error) throw error;
  return data;
}
export async function deleteSemester(id) {
  const { error } = await supabase.from('semesters').delete().eq('id', id);
  if (error) throw error;
}

// ===== Subjects =====
export async function addSubject(semesterId, subject) {
  const { data, error } = await supabase
    .from('subjects')
    .insert({
      semester_id: semesterId,
      name: subject.name,
      code: subject.code || null,
      exam_date: subject.exam_date || null,
      notes: subject.notes || null,
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}
export async function updateSubject(id, subject) {
  const { error } = await supabase
    .from('subjects')
    .update({
      name: subject.name,
      code: subject.code || null,
      exam_date: subject.exam_date || null,
      notes: subject.notes || null,
    })
    .eq('id', id);
  if (error) throw error;
}
export async function deleteSubject(id) {
  const { error } = await supabase.from('subjects').delete().eq('id', id);
  if (error) throw error;
}

// ===== Lectures =====
export async function addLecture(subjectId, lecture) {
  const { data, error } = await supabase
    .from('lectures')
    .insert({
      subject_id: subjectId,
      title: lecture.title,
      type: lecture.type || 'lecture',
      date: lecture.date || null,
      pdf_url: lecture.pdf_url || null,
      content: lecture.content || null,
      order: lecture.order || 0,
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}
export async function updateLecture(id, lecture) {
  const { error } = await supabase
    .from('lectures')
    .update({
      title: lecture.title,
      type: lecture.type || 'lecture',
      date: lecture.date || null,
      pdf_url: lecture.pdf_url || null,
      content: lecture.content || null,
      order: lecture.order || 0,
    })
    .eq('id', id);
  if (error) throw error;
}
export async function deleteLecture(id) {
  const { error } = await supabase.from('lectures').delete().eq('id', id);
  if (error) throw error;
}

// ===== PDF Upload =====
export async function uploadPdf(file, subjectId, lectureId) {
  const ext = file.name.split('.').pop() || 'pdf';
  const path = `${subjectId}/${lectureId || Date.now()}.${ext}`;
  const { error } = await supabase.storage.from('pdfs').upload(path, file, { upsert: true });
  if (error) throw error;
  return path;
}

export async function deletePdf(path) {
  if (!path) return;
  await supabase.storage.from('pdfs').remove([path]);
}

// ===== Tracks =====
export async function addTrack(yearId, name) {
  const { data, error } = await supabase
    .from('tracks').insert({ year_id: yearId, name }).select().single();
  if (error) throw error;
  return data;
}
export async function deleteTrack(id) {
  const { error } = await supabase.from('tracks').delete().eq('id', id);
  if (error) throw error;
}
