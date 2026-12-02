import { ActiveExamSession, ExamAttempt, ExamModeId, PracticeProgress } from '../types/geo';

function getKeysForUser(username: string) {
  const safeUser = username.trim().toLowerCase();
  return {
    PRACTICE: `dialy11_hk1_u_${safeUser}_practice_v3`,
    ACTIVE_EXAM: `dialy11_hk1_u_${safeUser}_active_exam_v3`,
    EXAM_HISTORY: `dialy11_hk1_u_${safeUser}_exam_history_v3`,
    SELECTED_MODE: `dialy11_hk1_u_${safeUser}_selected_mode_v3`,
    LEGACY_PRACTICE: `dialy11_kttx_u_${safeUser}_practice_v2`,
    LEGACY_ACTIVE_EXAM: `dialy11_kttx_u_${safeUser}_active_exam_v2`,
    LEGACY_EXAM_HISTORY: `dialy11_kttx_u_${safeUser}_exam_history_v2`,
    LEGACY_SELECTED_MODE: `dialy11_kttx_u_${safeUser}_selected_mode_v2`
  };
}

export const DEFAULT_PRACTICE: PracticeProgress = {
  mcSelected: {},
  mcChecked: {},
  tfSelected: {},
  tfChecked: {},
  wrongQueue: []
};

export function loadPracticeProgress(username: string): PracticeProgress {
  if (!username) return DEFAULT_PRACTICE;
  try {
    const raw = localStorage.getItem(getKeysForUser(username).PRACTICE);
    if (!raw) return DEFAULT_PRACTICE;
    const parsed = JSON.parse(raw);
    return {
      mcSelected: parsed.mcSelected || {},
      mcChecked: parsed.mcChecked || {},
      tfSelected: parsed.tfSelected || {},
      tfChecked: parsed.tfChecked || {},
      wrongQueue: Array.isArray(parsed.wrongQueue) ? parsed.wrongQueue : []
    };
  } catch {
    return DEFAULT_PRACTICE;
  }
}

export function savePracticeProgress(username: string, progress: PracticeProgress): void {
  if (!username) return;
  try {
    localStorage.setItem(getKeysForUser(username).PRACTICE, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadActiveExam(username: string): ActiveExamSession | null {
  if (!username) return null;
  try {
    const raw = localStorage.getItem(getKeysForUser(username).ACTIVE_EXAM);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as ActiveExamSession;
    if (
      !parsed ||
      !parsed.id ||
      !parsed.endsAt ||
      (parsed.mode !== 'so-gddt-hk1' && parsed.mode !== 'k12online-hk1') ||
      !Array.isArray(parsed.mcIds) ||
      !Array.isArray(parsed.tfIds)
    ) {
      return null;
    }
    return {
      ...parsed,
      mcOptionOrders: parsed.mcOptionOrders || {},
      mcAnswers: parsed.mcAnswers || {},
      tfAnswers: parsed.tfAnswers || {},
      violationLog: Array.isArray(parsed.violationLog) ? parsed.violationLog : []
    };
  } catch {
    return null;
  }
}

export function saveActiveExam(username: string, session: ActiveExamSession | null): void {
  if (!username) return;
  try {
    const key = getKeysForUser(username).ACTIVE_EXAM;
    if (!session) {
      localStorage.removeItem(key);
    } else {
      localStorage.setItem(key, JSON.stringify(session));
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function loadExamHistory(username: string): ExamAttempt[] {
  if (!username) return [];
  try {
    const raw = localStorage.getItem(getKeysForUser(username).EXAM_HISTORY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveExamHistory(username: string, history: ExamAttempt[]): void {
  if (!username) return;
  try {
    localStorage.setItem(getKeysForUser(username).EXAM_HISTORY, JSON.stringify(history));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadSelectedExamMode(username: string): ExamModeId {
  if (!username) return 'so-gddt-hk1';
  try {
    const raw = localStorage.getItem(getKeysForUser(username).SELECTED_MODE);
    if (raw === 'so-gddt-hk1' || raw === 'k12online-hk1') {
      return raw;
    }
    return 'so-gddt-hk1';
  } catch {
    return 'so-gddt-hk1';
  }
}

export function saveSelectedExamMode(username: string, mode: ExamModeId): void {
  if (!username) return;
  try {
    localStorage.setItem(getKeysForUser(username).SELECTED_MODE, mode);
  } catch {
    // Ignore
  }
}

export function resetAllSavedData(username: string): void {
  if (!username) return;
  try {
    const keys = getKeysForUser(username);
    localStorage.removeItem(keys.PRACTICE);
    localStorage.removeItem(keys.ACTIVE_EXAM);
    localStorage.removeItem(keys.EXAM_HISTORY);
    localStorage.removeItem(keys.SELECTED_MODE);
    localStorage.removeItem(keys.LEGACY_PRACTICE);
    localStorage.removeItem(keys.LEGACY_ACTIVE_EXAM);
    localStorage.removeItem(keys.LEGACY_EXAM_HISTORY);
    localStorage.removeItem(keys.LEGACY_SELECTED_MODE);
  } catch {
    // Ignore
  }
}
