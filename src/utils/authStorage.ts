export interface StudentProfile {
  username: string;
  fullName: string;
  className: string;
  pinHash: string;
  createdAt: number;
  lastLoginAt: number;
}

export interface LockoutRecord {
  failedAttempts: number;
  lockedUntil: number | null;
}

export type PinStrengthTier = 'invalid' | 'weak' | 'medium' | 'strong';

export interface PinStrengthResult {
  tier: PinStrengthTier;
  score: 0 | 1 | 2 | 3;
  label: string;
  hint: string;
  isAcceptable: boolean;
}

const PROFILES_KEY = 'dialy11_kttx_profiles_v1';
const ACTIVE_USER_KEY = 'dialy11_kttx_active_user_v1';
const LOCKOUTS_KEY = 'dialy11_kttx_lockouts_v1';
const THEME_KEY = 'dialy11_kttx_theme_v1';

export const MAX_FAILED_ATTEMPTS = 5;
export const LOCKOUT_DURATION_MS = 30_000;

export function stripVietnameseAccents(input: string): string {
  return input
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

export function normalizeClassInput(raw: string): string {
  return raw.toUpperCase().replace(/\s+/g, '');
}

/**
 * Generates an accent-free lowercase username slug from Full Name + Class.
 * Example: "Nguyễn Minh Anh" + "12A1" -> "minhanh_12a1"
 */
export function generateUsernameSlug(fullName: string, className: string): string {
  const cleanName = stripVietnameseAccents(fullName)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .trim();

  const words = cleanName.split(/\s+/).filter(Boolean);
  let namePart = '';
  if (words.length === 1) {
    namePart = words[0];
  } else if (words.length >= 2) {
    namePart = words.slice(-2).join('');
  }

  const cleanClass = stripVietnameseAccents(className)
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');

  let combined = '';
  if (namePart && cleanClass) {
    combined = `${namePart}_${cleanClass}`;
  } else if (namePart) {
    combined = namePart;
  } else if (cleanClass) {
    combined = `hs_${cleanClass}`;
  }

  combined = combined.replace(/[^a-z0-9_.-]/g, '').slice(0, 24);
  return combined;
}

export function validateFullName(fullName: string): { valid: boolean; error?: string } {
  const trimmed = fullName.trim();
  if (!trimmed) {
    return { valid: false, error: 'Vui lòng nhập họ và tên học sinh.' };
  }
  if (trimmed.length < 2) {
    return { valid: false, error: 'Họ và tên cần tối thiểu 2 ký tự.' };
  }
  return { valid: true };
}

export function validateClassName(className: string): { valid: boolean; error?: string } {
  const normalized = normalizeClassInput(className).trim();
  if (!normalized) {
    return { valid: false, error: 'Vui lòng nhập tên lớp (ví dụ: 11A1).' };
  }
  if (normalized.length < 2 || normalized.length > 12) {
    return { valid: false, error: 'Tên lớp gồm 2–12 ký tự (ví dụ: 11A1).' };
  }
  return { valid: true };
}

export function validateUsernameFormat(username: string): {
  valid: boolean;
  reason?: string;
} {
  const trimmed = username.trim();
  if (!trimmed) {
    return { valid: false, reason: 'Vui lòng nhập tên đăng nhập.' };
  }
  if (trimmed.length < 3 || trimmed.length > 24) {
    return { valid: false, reason: 'Tên đăng nhập phải từ 3 đến 24 ký tự.' };
  }
  if (!/^[a-z0-9_.-]+$/.test(trimmed)) {
    return {
      valid: false,
      reason: 'Chỉ dùng chữ thường không dấu (a-z), số (0-9) hoặc _ . -'
    };
  }
  return { valid: true };
}

function isTrivialPin(pin: string): boolean {
  const lower = pin.toLowerCase();
  // All identical characters e.g. 1111, 0000, aaaa
  if (/^(.)\1+$/.test(lower)) return true;

  // Common trivial patterns
  const common = new Set([
    '1234',
    '12345',
    '123456',
    '1234567',
    '12345678',
    '4321',
    '54321',
    '654321',
    '0123',
    '012345',
    '1122',
    '1212',
    '2580',
    'abcd',
    'abcdef',
    'qwerty',
    'password'
  ]);
  if (common.has(lower)) return true;

  // Ascending or descending consecutive ASCII steps across entire string
  let asc = true;
  let desc = true;
  for (let i = 1; i < lower.length; i++) {
    const diff = lower.charCodeAt(i) - lower.charCodeAt(i - 1);
    if (diff !== 1) asc = false;
    if (diff !== -1) desc = false;
  }
  if (asc || desc) return true;

  return false;
}

export function evaluatePinStrength(pin: string): PinStrengthResult {
  if (pin.length === 0) {
    return {
      tier: 'invalid',
      score: 0,
      label: 'Chưa nhập',
      hint: 'Tối thiểu 4 ký tự (khuyên dùng chữ + số từ 6 ký tự).',
      isAcceptable: false
    };
  }

  if (pin.length < 4) {
    return {
      tier: 'invalid',
      score: 0,
      label: 'Quá ngắn',
      hint: 'Mã PIN / mật khẩu phải có ít nhất 4 ký tự.',
      isAcceptable: false
    };
  }

  if (isTrivialPin(pin)) {
    return {
      tier: 'weak',
      score: 1,
      label: 'Yếu',
      hint: 'Tránh dãy số lặp hoặc liên tiếp dễ đoán (như 1111, 1234).',
      isAcceptable: true
    };
  }

  const hasLetters = /[a-zA-Z]/.test(pin);
  const hasDigits = /\d/.test(pin);

  if (pin.length >= 6 && hasLetters && hasDigits) {
    return {
      tier: 'strong',
      score: 3,
      label: 'Mạnh',
      hint: 'Kết hợp chữ và số từ 6 ký tự trở lên — độ an toàn cao.',
      isAcceptable: true
    };
  }

  return {
    tier: 'medium',
    score: 2,
    label: 'Trung bình',
    hint: 'Hợp lệ. Dùng thêm chữ cái và từ 6 ký tự để đạt mức Mạnh.',
    isAcceptable: true
  };
}

/**
 * Deterministic salted hash for local PIN verification without storing raw PINs.
 */
export function hashPin(username: string, pin: string): string {
  const input = `dialy11::${username.trim().toLowerCase()}::${pin}`;
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < input.length; i++) {
    const c = input.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= c + ((i + 1) << 3);
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  return `${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0).toString(16).padStart(8, '0')}`;
}

export function loadProfiles(): StudentProfile[] {
  try {
    const raw = localStorage.getItem(PROFILES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (p): p is StudentProfile =>
          Boolean(p && typeof p.username === 'string' && typeof p.fullName === 'string')
      )
      .sort((a, b) => (b.lastLoginAt || 0) - (a.lastLoginAt || 0));
  } catch {
    return [];
  }
}

export function saveProfiles(profiles: StudentProfile[]): void {
  try {
    localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles));
  } catch {
    // Ignore storage quota errors
  }
}

export function findProfileByUsername(username: string): StudentProfile | null {
  const normalized = username.trim().toLowerCase();
  if (!normalized) return null;
  const profiles = loadProfiles();
  return profiles.find((p) => p.username.toLowerCase() === normalized) || null;
}

export function loadActiveUsername(): string | null {
  try {
    const username = localStorage.getItem(ACTIVE_USER_KEY);
    if (!username) return null;
    const profile = findProfileByUsername(username);
    return profile ? profile.username : null;
  } catch {
    return null;
  }
}

export function saveActiveUsername(username: string | null): void {
  try {
    if (!username) {
      localStorage.removeItem(ACTIVE_USER_KEY);
    } else {
      localStorage.setItem(ACTIVE_USER_KEY, username);
    }
  } catch {
    // Ignore
  }
}

export function loadAllLockouts(): Record<string, LockoutRecord> {
  try {
    const raw = localStorage.getItem(LOCKOUTS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function getLockoutRecord(username: string): LockoutRecord {
  const key = username.trim().toLowerCase();
  if (!key) return { failedAttempts: 0, lockedUntil: null };
  const all = loadAllLockouts();
  const rec = all[key];
  if (!rec) return { failedAttempts: 0, lockedUntil: null };

  // If lock has already expired, clean it lazily
  if (rec.lockedUntil && Date.now() >= rec.lockedUntil) {
    const cleared: LockoutRecord = { failedAttempts: 0, lockedUntil: null };
    setLockoutRecord(key, cleared);
    return cleared;
  }

  return {
    failedAttempts: Number(rec.failedAttempts) || 0,
    lockedUntil: typeof rec.lockedUntil === 'number' ? rec.lockedUntil : null
  };
}

export function setLockoutRecord(username: string, record: LockoutRecord): void {
  const key = username.trim().toLowerCase();
  if (!key) return;
  try {
    const all = loadAllLockouts();
    if (record.failedAttempts === 0 && !record.lockedUntil) {
      delete all[key];
    } else {
      all[key] = record;
    }
    localStorage.setItem(LOCKOUTS_KEY, JSON.stringify(all));
  } catch {
    // Ignore
  }
}

export function registerFailedLoginAttempt(username: string): LockoutRecord {
  const current = getLockoutRecord(username);
  const nextAttempts = Math.min(MAX_FAILED_ATTEMPTS, current.failedAttempts + 1);
  const lockedUntil =
    nextAttempts >= MAX_FAILED_ATTEMPTS ? Date.now() + LOCKOUT_DURATION_MS : null;
  const next: LockoutRecord = {
    failedAttempts: nextAttempts,
    lockedUntil
  };
  setLockoutRecord(username, next);
  return next;
}

export function resetLockoutRecord(username: string): void {
  setLockoutRecord(username, { failedAttempts: 0, lockedUntil: null });
}

export function registerStudentProfile(params: {
  fullName: string;
  className: string;
  username: string;
  pin: string;
}): { ok: true; profile: StudentProfile } | { ok: false; error: string } {
  const cleanName = params.fullName.trim();
  const cleanClass = normalizeClassInput(params.className).trim();
  const cleanUser = params.username.trim();

  const nameCheck = validateFullName(cleanName);
  if (!nameCheck.valid) return { ok: false, error: nameCheck.error || 'Họ tên không hợp lệ.' };

  const classCheck = validateClassName(cleanClass);
  if (!classCheck.valid) return { ok: false, error: classCheck.error || 'Lớp không hợp lệ.' };

  const userCheck = validateUsernameFormat(cleanUser);
  if (!userCheck.valid) {
    return { ok: false, error: userCheck.reason || 'Tên đăng nhập không hợp lệ.' };
  }

  if (findProfileByUsername(cleanUser)) {
    return { ok: false, error: 'Tên đăng nhập này đã tồn tại trên thiết bị.' };
  }

  const strength = evaluatePinStrength(params.pin);
  if (!strength.isAcceptable) {
    return { ok: false, error: strength.hint };
  }

  const now = Date.now();
  const profile: StudentProfile = {
    username: cleanUser,
    fullName: cleanName,
    className: cleanClass,
    pinHash: hashPin(cleanUser, params.pin),
    createdAt: now,
    lastLoginAt: now
  };

  const profiles = loadProfiles();
  saveProfiles([profile, ...profiles]);
  saveActiveUsername(profile.username);
  resetLockoutRecord(profile.username);

  return { ok: true, profile };
}

export function authenticateStudent(
  username: string,
  pin: string
):
  | { ok: true; profile: StudentProfile }
  | { ok: false; reason: 'not_found' | 'locked' | 'wrong_pin'; lockout?: LockoutRecord; message: string } {
  const cleanUser = username.trim().toLowerCase();
  const profile = findProfileByUsername(cleanUser);
  if (!profile) {
    return {
      ok: false,
      reason: 'not_found',
      message: 'Không tìm thấy tài khoản này trên thiết bị.'
    };
  }

  const lockout = getLockoutRecord(profile.username);
  if (lockout.lockedUntil && Date.now() < lockout.lockedUntil) {
    const secs = Math.max(1, Math.ceil((lockout.lockedUntil - Date.now()) / 1000));
    return {
      ok: false,
      reason: 'locked',
      lockout,
      message: `Tài khoản đang tạm khóa do nhập sai 5 lần. Vui lòng thử lại sau ${secs}s.`
    };
  }

  const expectedHash = hashPin(profile.username, pin);
  if (expectedHash !== profile.pinHash) {
    const updated = registerFailedLoginAttempt(profile.username);
    const remaining = Math.max(0, MAX_FAILED_ATTEMPTS - updated.failedAttempts);
    if (updated.lockedUntil) {
      return {
        ok: false,
        reason: 'locked',
        lockout: updated,
        message: 'Nhập sai mã PIN quá 5 lần liên tiếp. Khóa đăng nhập trong 30 giây.'
      };
    }
    return {
      ok: false,
      reason: 'wrong_pin',
      lockout: updated,
      message: `Sai mã PIN. Còn ${remaining}/${MAX_FAILED_ATTEMPTS} lần thử trước khi tạm khóa 30s.`
    };
  }

  // Success: reset lockout immediately and update lastLoginAt
  resetLockoutRecord(profile.username);
  const updatedProfile: StudentProfile = { ...profile, lastLoginAt: Date.now() };
  const profiles = loadProfiles().map((p) =>
    p.username === profile.username ? updatedProfile : p
  );
  saveProfiles(profiles);
  saveActiveUsername(profile.username);

  return { ok: true, profile: updatedProfile };
}

export function deleteStudentProfileAndData(username: string): StudentProfile[] {
  const target = username.trim().toLowerCase();
  const remaining = loadProfiles().filter((p) => p.username.toLowerCase() !== target);
  saveProfiles(remaining);

  resetLockoutRecord(target);
  if (loadActiveUsername()?.toLowerCase() === target) {
    saveActiveUsername(null);
  }

  // Clean isolated progress & exam keys for this username
  try {
    const prefixes = [
      `dialy11_kttx_u_${target}_practice_v2`,
      `dialy11_kttx_u_${target}_active_exam_v2`,
      `dialy11_kttx_u_${target}_exam_history_v2`,
      `dialy11_kttx_u_${target}_selected_mode_v2`
    ];
    prefixes.forEach((k) => localStorage.removeItem(k));
  } catch {
    // Ignore
  }

  return remaining;
}

export type AppTheme = 'light' | 'dark';

export function loadSavedTheme(): AppTheme {
  try {
    const raw = localStorage.getItem(THEME_KEY);
    return raw === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function saveTheme(theme: AppTheme): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Ignore
  }
}
