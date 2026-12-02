import React, { useEffect, useMemo, useRef, useState } from 'react';
import { LayoutGroup, motion, AnimatePresence } from 'motion/react';
import {
  Compass,
  UserCheck,
  UserPlus,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Sparkles,
  Trash2,
  ArrowRight,
  Sun,
  Moon,
  ShieldAlert,
  Clock
} from 'lucide-react';
import {
  AppTheme,
  authenticateStudent,
  deleteStudentProfileAndData,
  evaluatePinStrength,
  generateUsernameSlug,
  getLockoutRecord,
  LockoutRecord,
  MAX_FAILED_ATTEMPTS,
  normalizeClassInput,
  registerStudentProfile,
  StudentProfile,
  validateClassName,
  validateFullName,
  validateUsernameFormat
} from '../utils/authStorage';

interface AuthPortalProps {
  initialProfiles: StudentProfile[];
  theme: AppTheme;
  onToggleTheme: () => void;
  onAuthenticated: (profile: StudentProfile) => void;
}

type AuthTab = 'login' | 'signup';

function getInitials(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'HS';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export const AuthPortal: React.FC<AuthPortalProps> = ({
  initialProfiles,
  theme,
  onToggleTheme,
  onAuthenticated
}) => {
  const [profiles, setProfiles] = useState<StudentProfile[]>(initialProfiles);
  const [activeTab, setActiveTab] = useState<AuthTab>(
    initialProfiles.length > 0 ? 'login' : 'signup'
  );

  // Login state
  const [loginUsername, setLoginUsername] = useState<string>(
    initialProfiles[0]?.username || ''
  );
  const [loginPin, setLoginPin] = useState('');
  const [showLoginPin, setShowLoginPin] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [lockoutState, setLockoutState] = useState<LockoutRecord>(() =>
    initialProfiles[0]?.username
      ? getLockoutRecord(initialProfiles[0].username)
      : { failedAttempts: 0, lockedUntil: null }
  );
  const [lockRemainingSec, setLockRemainingSec] = useState<number>(0);

  // Sign-Up state
  const [fullName, setFullName] = useState('');
  const [className, setClassName] = useState('');
  const [signupUsername, setSignupUsername] = useState('');
  const [isUsernameManual, setIsUsernameManual] = useState(false);
  const [signupPin, setSignupPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [showSignupPin, setShowSignupPin] = useState(false);
  const [showConfirmPin, setShowConfirmPin] = useState(false);
  const [signupSubmittedOnce, setSignupSubmittedOnce] = useState(false);
  const [signupError, setSignupError] = useState<string | null>(null);

  // Quick-switch two-step delete state
  const [confirmDeleteUsername, setConfirmDeleteUsername] = useState<string | null>(null);

  const loginPinInputRef = useRef<HTMLInputElement | null>(null);

  // Sync lockout record whenever loginUsername changes
  const normalizedLoginUsername = loginUsername.trim().toLowerCase();
  const recognizedProfile = useMemo(
    () => profiles.find((p) => p.username.toLowerCase() === normalizedLoginUsername) || null,
    [profiles, normalizedLoginUsername]
  );

  useEffect(() => {
    if (!normalizedLoginUsername) {
      setLockoutState({ failedAttempts: 0, lockedUntil: null });
      setLockRemainingSec(0);
      return;
    }
    const rec = getLockoutRecord(normalizedLoginUsername);
    setLockoutState(rec);
    if (rec.lockedUntil && rec.lockedUntil > Date.now()) {
      setLockRemainingSec(Math.ceil((rec.lockedUntil - Date.now()) / 1000));
    } else {
      setLockRemainingSec(0);
    }
  }, [normalizedLoginUsername]);

  // Live 30s lockout countdown timer
  useEffect(() => {
    if (!lockoutState.lockedUntil) {
      setLockRemainingSec(0);
      return;
    }

    const tick = () => {
      if (!lockoutState.lockedUntil) {
        setLockRemainingSec(0);
        return;
      }
      const diffMs = lockoutState.lockedUntil - Date.now();
      if (diffMs <= 0) {
        setLockRemainingSec(0);
        const refreshed = getLockoutRecord(normalizedLoginUsername);
        setLockoutState(refreshed);
        setLoginError(null);
      } else {
        setLockRemainingSec(Math.ceil(diffMs / 1000));
      }
    };

    tick();
    const timer = window.setInterval(tick, 250);
    return () => window.clearInterval(timer);
  }, [lockoutState.lockedUntil, normalizedLoginUsername]);

  // Auto-generate username slug from Full Name + Class unless manually edited
  useEffect(() => {
    if (!isUsernameManual) {
      setSignupUsername(generateUsernameSlug(fullName, className));
    }
  }, [fullName, className, isUsernameManual]);

  // Live Sign-Up validations
  const fullNameCheck = useMemo(() => validateFullName(fullName), [fullName]);
  const classCheck = useMemo(() => validateClassName(className), [className]);
  const usernameFormatCheck = useMemo(
    () => validateUsernameFormat(signupUsername),
    [signupUsername]
  );
  const isUsernameTaken = useMemo(() => {
    const clean = signupUsername.trim().toLowerCase();
    if (!clean) return false;
    return profiles.some((p) => p.username.toLowerCase() === clean);
  }, [profiles, signupUsername]);

  const pinStrength = useMemo(() => evaluatePinStrength(signupPin), [signupPin]);
  const pinsMatch = confirmPin.length > 0 && signupPin === confirmPin;
  const pinsMismatch = confirmPin.length > 0 && signupPin !== confirmPin;

  const isLockedOut = lockRemainingSec > 0;
  const remainingAttempts = Math.max(0, MAX_FAILED_ATTEMPTS - lockoutState.failedAttempts);

  const handleSelectQuickProfile = (profile: StudentProfile) => {
    setConfirmDeleteUsername(null);
    setActiveTab('login');
    setLoginUsername(profile.username);
    setLoginPin('');
    setLoginError(null);
    window.setTimeout(() => {
      loginPinInputRef.current?.focus();
    }, 60);
  };

  const handleConfirmDeleteProfile = (username: string) => {
    const updated = deleteStudentProfileAndData(username);
    setProfiles(updated);
    setConfirmDeleteUsername(null);
    if (normalizedLoginUsername === username.toLowerCase()) {
      setLoginUsername(updated[0]?.username || '');
      setLoginPin('');
      setLoginError(null);
    }
    if (updated.length === 0) {
      setActiveTab('signup');
    }
  };

  const handleSwitchToSignupWithUsername = (prefill: string) => {
    const clean = prefill
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_.-]/g, '')
      .slice(0, 24);
    setIsUsernameManual(true);
    setSignupUsername(clean);
    setSignupError(null);
    setActiveTab('signup');
  };

  const handleResetAutoUsername = () => {
    setIsUsernameManual(false);
    setSignupUsername(generateUsernameSlug(fullName, className));
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLockedOut) return;

    if (!normalizedLoginUsername) {
      setLoginError('Vui lòng nhập tên đăng nhập.');
      return;
    }
    if (!loginPin) {
      setLoginError('Vui lòng nhập mã PIN / mật khẩu.');
      return;
    }

    const res = authenticateStudent(normalizedLoginUsername, loginPin);
    if (!res.ok) {
      setLoginError(res.message);
      if (res.lockout) {
        setLockoutState(res.lockout);
        if (res.lockout.lockedUntil) {
          setLockRemainingSec(
            Math.max(1, Math.ceil((res.lockout.lockedUntil - Date.now()) / 1000))
          );
        }
      }
      return;
    }

    setLoginError(null);
    setLockoutState({ failedAttempts: 0, lockedUntil: null });
    onAuthenticated(res.profile);
  };

  const handleSignupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSignupSubmittedOnce(true);
    setSignupError(null);

    if (!fullNameCheck.valid) {
      setSignupError(fullNameCheck.error || 'Họ và tên không hợp lệ.');
      return;
    }
    if (!classCheck.valid) {
      setSignupError(classCheck.error || 'Tên lớp không hợp lệ.');
      return;
    }
    if (!usernameFormatCheck.valid) {
      setSignupError(usernameFormatCheck.reason || 'Tên đăng nhập không hợp lệ.');
      return;
    }
    if (isUsernameTaken) {
      setSignupError('Tên đăng nhập này đã tồn tại trên thiết bị.');
      return;
    }
    if (!pinStrength.isAcceptable) {
      setSignupError(pinStrength.hint);
      return;
    }
    if (signupPin !== confirmPin) {
      setSignupError('Mã PIN xác nhận không khớp.');
      return;
    }

    const result = registerStudentProfile({
      fullName,
      className,
      username: signupUsername,
      pin: signupPin
    });

    if (!result.ok) {
      setSignupError(result.error);
      return;
    }

    onAuthenticated(result.profile);
  };

  const isDark = theme === 'dark';

  return (
    <div className="relative z-10 min-h-screen flex flex-col justify-center px-4 sm:px-6 py-8">
      <div className="w-full max-w-5xl mx-auto space-y-6">
        {/* Top Brand & Theme Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-[#B45309] dark:bg-[#0D9488] text-[#FFFBEB] dark:text-[#042F2E] flex items-center justify-center shadow-sm">
              <Compass className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <p className="font-mono-tabular text-[11px] font-semibold tracking-wider text-[#B45309] dark:text-[#2DD4BF]">
                ĐỊA LÝ 11 · ÔN THI CUỐI KÌ I (SỞ GD&amp;ĐT · K12ONLINE)
              </p>
              <h1 className="font-display text-lg sm:text-xl font-bold text-[#142328] dark:text-[#E7F2F4]">
                Cổng Học Tập &amp; Phòng Thi Riêng Tư
              </h1>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-[#BFCBCE] dark:border-[#1E414B] bg-[#EFF3F4] dark:bg-[#0F2329] text-xs font-semibold text-[#142328] dark:text-[#E7F2F4] hover:bg-[#DAE2E5] dark:hover:bg-[#153139] transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
            aria-label={isDark ? 'Chuyển sang giao diện Sáng (Hổ phách ấm)' : 'Chuyển sang giao diện Tối (Xanh ngọc quang học)'}
          >
            {isDark ? (
              <>
                <Sun className="w-4 h-4 text-[#F59E0B]" aria-hidden="true" />
                <span>Sáng · Warm Amber</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-[#0F4C5C]" aria-hidden="true" />
                <span>Tối · Optical Teal</span>
              </>
            )}
          </button>
        </div>

        {/* Main Split Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Quick-Switch Device Accounts & Isolation Info */}
          <section
            aria-label="Tài khoản đã lưu trên thiết bị"
            className="lg:col-span-5 bg-[#EFF3F4]/88 dark:bg-[#0F2329]/88 backdrop-blur-md border border-[#BFCBCE] dark:border-[#1E414B] rounded-2xl p-5 sm:p-6 space-y-4 shadow-sm"
          >
            <div className="space-y-1">
              <p className="font-mono-tabular text-[11px] font-semibold text-[#B45309] dark:text-[#2DD4BF]">
                LƯU TRỮ CỤC BỘ · CÁCH LY DỮ LIỆU
              </p>
              <h2 className="font-display text-lg font-bold text-[#142328] dark:text-[#E7F2F4]">
                Hồ sơ học sinh trên thiết bị
              </h2>
              <p className="text-xs text-[#3E5259] dark:text-[#A9C4CB] leading-relaxed">
                Mỗi tài khoản lưu riêng toàn bộ tiến độ 75 câu TN, 6 bài Đúng/Sai và lịch sử thi thử HKI (Sở GD&amp;ĐT &amp; K12Online).
              </p>
            </div>

            {profiles.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#BFCBCE] dark:border-[#1E414B] bg-[#E6ECEE] dark:bg-[#0B1B20] p-5 text-center space-y-2">
                <UserPlus
                  className="w-6 h-6 mx-auto text-[#B45309] dark:text-[#2DD4BF]"
                  aria-hidden="true"
                />
                <p className="text-xs font-semibold text-[#142328] dark:text-[#E7F2F4]">
                  Chưa có hồ sơ nào trên thiết bị này
                </p>
                <p className="text-[11px] text-[#5C7077] dark:text-[#7898A1] leading-relaxed">
                  Hãy tạo hồ sơ mới ở bên cạnh để bắt đầu ôn tập và bảo vệ bài thi Cuối Kì I của riêng bạn.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-0.5">
                {profiles.map((profile) => {
                  const isSelected =
                    activeTab === 'login' &&
                    normalizedLoginUsername === profile.username.toLowerCase();
                  const isDeleting = confirmDeleteUsername === profile.username;
                  const lockInfo = getLockoutRecord(profile.username);
                  const profileLocked =
                    Boolean(lockInfo.lockedUntil && lockInfo.lockedUntil > Date.now());

                  return (
                    <div
                      key={profile.username}
                      className={`rounded-xl border p-3 transition-colors ${
                        isSelected
                          ? 'bg-[#FEF3C7]/70 dark:bg-[#134E4A]/40 border-[#D97706] dark:border-[#14B8A6]'
                          : 'bg-[#E6ECEE] dark:bg-[#0B1B20] border-[#BFCBCE] dark:border-[#1E414B] hover:border-[#D97706]/60 dark:hover:border-[#14B8A6]/60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2.5">
                        <button
                          type="button"
                          onClick={() => handleSelectQuickProfile(profile)}
                          className="flex-1 min-w-0 flex items-center gap-3 text-left cursor-pointer focus:outline-none"
                        >
                          <div
                            className={`w-10 h-10 rounded-lg font-display font-bold text-xs flex items-center justify-center shrink-0 ${
                              isSelected
                                ? 'bg-[#D97706] dark:bg-[#14B8A6] text-[#FFFBEB] dark:text-[#042F2E]'
                                : 'bg-[#DAE2E5] dark:bg-[#132C33] text-[#142328] dark:text-[#E7F2F4]'
                            }`}
                          >
                            {getInitials(profile.fullName)}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-semibold text-[#142328] dark:text-[#E7F2F4] truncate">
                                {profile.fullName}
                              </span>
                              <span className="font-mono-tabular text-[11px] font-semibold text-[#B45309] dark:text-[#2DD4BF] shrink-0">
                                {profile.className}
                              </span>
                            </div>
                            <p className="font-mono-tabular text-xs text-[#5C7077] dark:text-[#7898A1] truncate">
                              @{profile.username}
                              {profileLocked ? ' · Đang tạm khóa' : ''}
                            </p>
                          </div>
                        </button>

                        {!isDeleting ? (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteUsername(profile.username)}
                            className="p-2 rounded-lg text-[#5C7077] dark:text-[#7898A1] hover:text-[#B02A2A] dark:hover:text-[#F87171] hover:bg-[#F3DFDF]/60 dark:hover:bg-[#7F1D1D]/30 transition-colors shrink-0 cursor-pointer"
                            aria-label={`Xoá hồ sơ ${profile.fullName}`}
                            title="Xoá hồ sơ khỏi thiết bị"
                          >
                            <Trash2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        ) : (
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleConfirmDeleteProfile(profile.username)}
                              className="px-2.5 py-1.5 rounded-lg bg-[#B02A2A] hover:bg-[#922020] text-[#EFF3F4] text-xs font-semibold whitespace-nowrap cursor-pointer"
                            >
                              Xoá
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteUsername(null)}
                              className="px-2.5 py-1.5 rounded-lg bg-[#DAE2E5] dark:bg-[#132C33] text-[#142328] dark:text-[#E7F2F4] hover:bg-[#CBD5D9] dark:hover:bg-[#1E414B] text-xs font-semibold whitespace-nowrap cursor-pointer"
                            >
                              Huỷ
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="pt-2 border-t border-[#BFCBCE] dark:border-[#1E414B] flex items-start gap-2.5 text-[11px] text-[#3E5259] dark:text-[#A9C4CB]">
              <Lock className="w-4 h-4 text-[#B45309] dark:text-[#2DD4BF] shrink-0 mt-0.5" aria-hidden="true" />
              <p className="leading-relaxed">
                Cổng bảo vệ phòng thi: nhập sai mã PIN 5 lần liên tiếp sẽ tự động khóa tài khoản 30 giây để chống dò mật khẩu.
              </p>
            </div>
          </section>

          {/* Right Column: Login & Sign-Up Portal */}
          <section
            aria-label="Đăng nhập hoặc đăng ký tài khoản"
            className="lg:col-span-7 bg-[#EFF3F4]/88 dark:bg-[#0F2329]/88 backdrop-blur-md border border-[#BFCBCE] dark:border-[#1E414B] rounded-2xl p-5 sm:p-7 space-y-5 shadow-sm"
          >
            {/* Motion LayoutGroup Segmented Tabs — clean z-index (z-[1] pill, z-[2] label), zero backdrop-filter */}
            <LayoutGroup id="auth-portal-tabs">
              <div
                role="tablist"
                aria-label="Chọn đăng nhập hoặc đăng ký"
                className="relative grid grid-cols-2 p-1 rounded-xl bg-[#DAE2E5] dark:bg-[#0B1B20] border border-[#BFCBCE] dark:border-[#1E414B]"
              >
                {(
                  [
                    { id: 'login', label: 'Đăng nhập', Icon: UserCheck },
                    { id: 'signup', label: 'Đăng ký hồ sơ', Icon: UserPlus }
                  ] as const
                ).map(({ id, label, Icon }) => {
                  const selected = activeTab === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => {
                        setActiveTab(id);
                        setLoginError(null);
                        setSignupError(null);
                      }}
                      className={`relative py-2.5 px-3 rounded-lg text-xs sm:text-sm font-semibold transition-colors flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer focus:outline-none ${
                        selected
                          ? 'text-[#FFFBEB] dark:text-[#042F2E]'
                          : 'text-[#3E5259] dark:text-[#A9C4CB] hover:text-[#142328] dark:hover:text-[#E7F2F4]'
                      }`}
                    >
                      {selected && (
                        <motion.div
                          layoutId="auth-tab-pill"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 z-[1] rounded-lg bg-[#D97706] dark:bg-[#14B8A6] shadow-sm"
                        />
                      )}
                      <Icon className="relative z-[2] w-4 h-4 shrink-0" aria-hidden="true" />
                      <span className="relative z-[2]">{label}</span>
                    </button>
                  );
                })}
              </div>
            </LayoutGroup>

            <AnimatePresence mode="wait">
              {activeTab === 'login' ? (
                <motion.form
                  key="login-form"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.16 }}
                  onSubmit={handleLoginSubmit}
                  className="space-y-4"
                  noValidate
                >
                  {/* Username Field */}
                  <div className="space-y-1.5">
                    <label
                      htmlFor="login-username"
                      className="block text-xs font-semibold text-[#142328] dark:text-[#E7F2F4]"
                    >
                      Tên đăng nhập
                    </label>
                    <input
                      id="login-username"
                      type="text"
                      autoComplete="username"
                      value={loginUsername}
                      onChange={(e) => {
                        setLoginUsername(e.target.value);
                        setLoginError(null);
                      }}
                      placeholder="ví dụ: minhanh_12a1"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#E6ECEE] dark:bg-[#0B1B20] border border-[#BFCBCE] dark:border-[#1E414B] text-sm font-mono-tabular text-[#142328] dark:text-[#E7F2F4] placeholder:text-[#5C7077]/70 dark:placeholder:text-[#7898A1]/70 focus:outline-none focus:ring-2 focus:ring-[#D97706] dark:focus:ring-[#14B8A6]"
                    />

                    {/* Live Profile Recognition or Recovery Prompt */}
                    {recognizedProfile ? (
                      <div className="flex items-center gap-2 text-xs text-[#11694E] dark:text-[#2DD4BF] pt-0.5">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>
                          Đã nhận diện: <strong>{recognizedProfile.fullName}</strong> · Lớp{' '}
                          <strong className="font-mono-tabular">{recognizedProfile.className}</strong>
                        </span>
                      </div>
                    ) : normalizedLoginUsername.length >= 2 ? (
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#FEF3C7]/70 dark:bg-[#132C33] border border-[#D97706]/40 dark:border-[#1E414B] px-3 py-2 text-xs text-[#92400E] dark:text-[#A9C4CB]">
                        <span>
                          Chưa tìm thấy <strong className="font-mono-tabular">@{normalizedLoginUsername}</strong> trên thiết bị.
                        </span>
                        <button
                          type="button"
                          onClick={() => handleSwitchToSignupWithUsername(normalizedLoginUsername)}
                          className="inline-flex items-center gap-1 font-semibold text-[#B45309] dark:text-[#2DD4BF] hover:underline whitespace-nowrap cursor-pointer"
                        >
                          <span>Đăng ký tên này</span>
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    ) : null}
                  </div>

                  {/* PIN Field */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="login-pin"
                        className="block text-xs font-semibold text-[#142328] dark:text-[#E7F2F4]"
                      >
                        Mã PIN / Mật khẩu
                      </label>
                      {recognizedProfile && lockoutState.failedAttempts > 0 && !isLockedOut && (
                        <span className="font-mono-tabular text-[11px] font-semibold text-[#B45309] dark:text-[#F59E0B]">
                          Còn {remainingAttempts}/{MAX_FAILED_ATTEMPTS} lần thử
                        </span>
                      )}
                    </div>

                    <div className="relative">
                      <input
                        ref={loginPinInputRef}
                        id="login-pin"
                        type={showLoginPin ? 'text' : 'password'}
                        autoComplete="current-password"
                        value={loginPin}
                        onChange={(e) => {
                          setLoginPin(e.target.value);
                          setLoginError(null);
                        }}
                        disabled={isLockedOut}
                        placeholder="Nhập mã PIN của bạn"
                        className="w-full pl-3.5 pr-11 py-2.5 rounded-xl bg-[#E6ECEE] dark:bg-[#0B1B20] border border-[#BFCBCE] dark:border-[#1E414B] text-sm font-mono-tabular text-[#142328] dark:text-[#E7F2F4] placeholder:text-[#5C7077]/70 dark:placeholder:text-[#7898A1]/70 focus:outline-none focus:ring-2 focus:ring-[#D97706] dark:focus:ring-[#14B8A6] disabled:opacity-60"
                      />
                      <button
                        type="button"
                        onClick={() => setShowLoginPin((prev) => !prev)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-[#5C7077] dark:text-[#7898A1] hover:text-[#142328] dark:hover:text-[#E7F2F4] cursor-pointer"
                        aria-label={showLoginPin ? 'Ẩn mã PIN' : 'Hiện mã PIN'}
                      >
                        {showLoginPin ? (
                          <EyeOff className="w-4 h-4" aria-hidden="true" />
                        ) : (
                          <Eye className="w-4 h-4" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Brute-force Lockout Banner or Login Error */}
                  {isLockedOut ? (
                    <div
                      role="alert"
                      className="rounded-xl bg-[#F3DFDF] dark:bg-[#451A1A] border border-[#B02A2A]/40 dark:border-[#F87171]/40 px-3.5 py-3 flex items-center justify-between gap-3 text-xs text-[#991B1B] dark:text-[#FECACA]"
                    >
                      <div className="flex items-center gap-2">
                        <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>
                          Tạm khóa đăng nhập do nhập sai 5 lần. Vui lòng chờ hết thời gian khóa.
                        </span>
                      </div>
                      <span className="inline-flex items-center gap-1 font-mono-tabular font-bold text-sm shrink-0">
                        <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                        {lockRemainingSec}s
                      </span>
                    </div>
                  ) : (
                    loginError && (
                      <div
                        role="alert"
                        className="rounded-xl bg-[#F3DFDF] dark:bg-[#451A1A] border border-[#B02A2A]/40 dark:border-[#F87171]/40 px-3.5 py-2.5 flex items-center gap-2 text-xs text-[#991B1B] dark:text-[#FECACA]"
                      >
                        <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>{loginError}</span>
                      </div>
                    )
                  )}

                  <button
                    type="submit"
                    disabled={isLockedOut}
                    className="w-full py-3 px-4 rounded-xl bg-[#B45309] hover:bg-[#92400E] dark:bg-[#0D9488] dark:hover:bg-[#14B8A6] text-[#FFFBEB] dark:text-[#042F2E] text-sm font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer min-h-[44px]"
                  >
                    {isLockedOut
                      ? `Đang tạm khóa (${lockRemainingSec}s)`
                      : 'Đăng nhập & Vào ôn tập'}
                  </button>
                </motion.form>
              ) : (
                <motion.form
                  key="signup-form"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.16 }}
                  onSubmit={handleSignupSubmit}
                  className="space-y-4"
                  noValidate
                >
                  {/* Full Name + Class Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5">
                    <div className="sm:col-span-8 space-y-1.5">
                      <label
                        htmlFor="signup-fullname"
                        className="block text-xs font-semibold text-[#142328] dark:text-[#E7F2F4]"
                      >
                        Họ và tên học sinh
                      </label>
                      <input
                        id="signup-fullname"
                        type="text"
                        value={fullName}
                        onChange={(e) => {
                          setFullName(e.target.value);
                          setSignupError(null);
                        }}
                        placeholder="Ví dụ: Nguyễn Minh Anh"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#E6ECEE] dark:bg-[#0B1B20] border border-[#BFCBCE] dark:border-[#1E414B] text-sm text-[#142328] dark:text-[#E7F2F4] placeholder:text-[#5C7077]/70 dark:placeholder:text-[#7898A1]/70 focus:outline-none focus:ring-2 focus:ring-[#D97706] dark:focus:ring-[#14B8A6]"
                      />
                      {(signupSubmittedOnce || fullName.length > 0) && !fullNameCheck.valid && (
                        <p className="text-[11px] text-[#B02A2A] dark:text-[#FCA5A5]">
                          {fullNameCheck.error}
                        </p>
                      )}
                    </div>

                    <div className="sm:col-span-4 space-y-1.5">
                      <label
                        htmlFor="signup-class"
                        className="block text-xs font-semibold text-[#142328] dark:text-[#E7F2F4]"
                      >
                        Lớp (tự viết hoa)
                      </label>
                      <input
                        id="signup-class"
                        type="text"
                        value={className}
                        onChange={(e) => {
                          setClassName(normalizeClassInput(e.target.value));
                          setSignupError(null);
                        }}
                        placeholder="11A1"
                        maxLength={12}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#E6ECEE] dark:bg-[#0B1B20] border border-[#BFCBCE] dark:border-[#1E414B] text-sm font-mono-tabular uppercase text-[#142328] dark:text-[#E7F2F4] placeholder:text-[#5C7077]/70 dark:placeholder:text-[#7898A1]/70 focus:outline-none focus:ring-2 focus:ring-[#D97706] dark:focus:ring-[#14B8A6]"
                      />
                      {(signupSubmittedOnce || className.length > 0) && !classCheck.valid && (
                        <p className="text-[11px] text-[#B02A2A] dark:text-[#FCA5A5]">
                          {classCheck.error}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Auto-slug Username + "Tạo tự động" */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="signup-username"
                        className="block text-xs font-semibold text-[#142328] dark:text-[#E7F2F4]"
                      >
                        Tên đăng nhập (3–24 ký tự)
                      </label>
                      <button
                        type="button"
                        onClick={handleResetAutoUsername}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#B45309] dark:text-[#2DD4BF] hover:underline whitespace-nowrap cursor-pointer"
                      >
                        <Sparkles className="w-3 h-3" aria-hidden="true" />
                        <span>Tạo tự động</span>
                      </button>
                    </div>

                    <input
                      id="signup-username"
                      type="text"
                      value={signupUsername}
                      onChange={(e) => {
                        setIsUsernameManual(true);
                        setSignupUsername(e.target.value);
                        setSignupError(null);
                      }}
                      placeholder="minhanh_12a1"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#E6ECEE] dark:bg-[#0B1B20] border border-[#BFCBCE] dark:border-[#1E414B] text-sm font-mono-tabular text-[#142328] dark:text-[#E7F2F4] placeholder:text-[#5C7077]/70 dark:placeholder:text-[#7898A1]/70 focus:outline-none focus:ring-2 focus:ring-[#D97706] dark:focus:ring-[#14B8A6]"
                    />

                    {/* Live Availability & Format Status */}
                    {signupUsername.trim().length === 0 ? (
                      <p className="text-[11px] text-[#5C7077] dark:text-[#7898A1]">
                        Tự động tạo từ Họ tên + Lớp (ví dụ: minhanh_12a1), chỉ gồm a-z, 0-9, _ . -
                      </p>
                    ) : !usernameFormatCheck.valid ? (
                      <p className="flex items-center gap-1.5 text-[11px] text-[#B02A2A] dark:text-[#FCA5A5]">
                        <XCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{usernameFormatCheck.reason}</span>
                      </p>
                    ) : isUsernameTaken ? (
                      <p className="flex items-center gap-1.5 text-[11px] text-[#B02A2A] dark:text-[#FCA5A5]">
                        <XCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>Tên đăng nhập này đã được đăng ký trên thiết bị.</span>
                      </p>
                    ) : (
                      <p className="flex items-center gap-1.5 text-[11px] text-[#11694E] dark:text-[#2DD4BF]">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>
                          Hợp lệ và khả dụng (@{signupUsername.trim()})
                        </span>
                      </p>
                    )}
                  </div>

                  {/* PIN + 3-Tier Strength Meter */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="signup-pin"
                        className="block text-xs font-semibold text-[#142328] dark:text-[#E7F2F4]"
                      >
                        Mã PIN / Mật khẩu
                      </label>
                      <div className="relative">
                        <input
                          id="signup-pin"
                          type={showSignupPin ? 'text' : 'password'}
                          autoComplete="new-password"
                          value={signupPin}
                          onChange={(e) => {
                            setSignupPin(e.target.value);
                            setSignupError(null);
                          }}
                          placeholder="Ít nhất 4 ký tự"
                          className="w-full pl-3.5 pr-10 py-2.5 rounded-xl bg-[#E6ECEE] dark:bg-[#0B1B20] border border-[#BFCBCE] dark:border-[#1E414B] text-sm font-mono-tabular text-[#142328] dark:text-[#E7F2F4] placeholder:text-[#5C7077]/70 dark:placeholder:text-[#7898A1]/70 focus:outline-none focus:ring-2 focus:ring-[#D97706] dark:focus:ring-[#14B8A6]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowSignupPin((prev) => !prev)}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-[#5C7077] dark:text-[#7898A1] hover:text-[#142328] dark:hover:text-[#E7F2F4] cursor-pointer"
                          aria-label={showSignupPin ? 'Ẩn mã PIN' : 'Hiện mã PIN'}
                        >
                          {showSignupPin ? (
                            <EyeOff className="w-4 h-4" aria-hidden="true" />
                          ) : (
                            <Eye className="w-4 h-4" aria-hidden="true" />
                          )}
                        </button>
                      </div>

                      {/* 3-tier Strength Meter */}
                      <div className="space-y-1 pt-0.5">
                        <div className="grid grid-cols-3 gap-1.5" aria-hidden="true">
                          {[1, 2, 3].map((tierIdx) => {
                            const active = pinStrength.score >= tierIdx;
                            const barColor =
                              pinStrength.tier === 'strong'
                                ? 'bg-[#11694E] dark:bg-[#14B8A6]'
                                : pinStrength.tier === 'medium'
                                  ? 'bg-[#D97706] dark:bg-[#F59E0B]'
                                  : 'bg-[#B02A2A] dark:bg-[#F87171]';
                            return (
                              <div
                                key={tierIdx}
                                className={`h-1.5 rounded-full transition-colors ${
                                  active ? barColor : 'bg-[#DAE2E5] dark:bg-[#132C33]'
                                }`}
                              />
                            );
                          })}
                        </div>
                        <div className="flex items-center justify-between gap-2 text-[11px]">
                          <span
                            className={`font-semibold ${
                              pinStrength.tier === 'strong'
                                ? 'text-[#11694E] dark:text-[#2DD4BF]'
                                : pinStrength.tier === 'medium'
                                  ? 'text-[#B45309] dark:text-[#F59E0B]'
                                  : pinStrength.tier === 'weak' ||
                                      (signupPin.length > 0 && pinStrength.tier === 'invalid')
                                    ? 'text-[#B02A2A] dark:text-[#FCA5A5]'
                                    : 'text-[#5C7077] dark:text-[#7898A1]'
                            }`}
                          >
                            Độ mạnh: {pinStrength.label}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#5C7077] dark:text-[#7898A1] leading-snug">
                          {pinStrength.hint}
                        </p>
                      </div>
                    </div>

                    {/* Confirm PIN */}
                    <div className="space-y-1.5">
                      <label
                        htmlFor="signup-confirm-pin"
                        className="block text-xs font-semibold text-[#142328] dark:text-[#E7F2F4]"
                      >
                        Xác nhận mã PIN / Mật khẩu
                      </label>
                      <div className="relative">
                        <input
                          id="signup-confirm-pin"
                          type={showConfirmPin ? 'text' : 'password'}
                          autoComplete="new-password"
                          value={confirmPin}
                          onChange={(e) => {
                            setConfirmPin(e.target.value);
                            setSignupError(null);
                          }}
                          placeholder="Nhập lại mã PIN"
                          className="w-full pl-3.5 pr-10 py-2.5 rounded-xl bg-[#E6ECEE] dark:bg-[#0B1B20] border border-[#BFCBCE] dark:border-[#1E414B] text-sm font-mono-tabular text-[#142328] dark:text-[#E7F2F4] placeholder:text-[#5C7077]/70 dark:placeholder:text-[#7898A1]/70 focus:outline-none focus:ring-2 focus:ring-[#D97706] dark:focus:ring-[#14B8A6]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPin((prev) => !prev)}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-[#5C7077] dark:text-[#7898A1] hover:text-[#142328] dark:hover:text-[#E7F2F4] cursor-pointer"
                          aria-label={showConfirmPin ? 'Ẩn xác nhận PIN' : 'Hiện xác nhận PIN'}
                        >
                          {showConfirmPin ? (
                            <EyeOff className="w-4 h-4" aria-hidden="true" />
                          ) : (
                            <Eye className="w-4 h-4" aria-hidden="true" />
                          )}
                        </button>
                      </div>

                      {/* Real-time match feedback */}
                      {pinsMatch && (
                        <p className="flex items-center gap-1.5 text-[11px] text-[#11694E] dark:text-[#2DD4BF] pt-0.5">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>Mã PIN xác nhận trùng khớp</span>
                        </p>
                      )}
                      {pinsMismatch && (
                        <p className="flex items-center gap-1.5 text-[11px] text-[#B02A2A] dark:text-[#FCA5A5] pt-0.5">
                          <XCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>Mã PIN xác nhận chưa khớp</span>
                        </p>
                      )}
                    </div>
                  </div>

                  {signupError && (
                    <div
                      role="alert"
                      className="rounded-xl bg-[#F3DFDF] dark:bg-[#451A1A] border border-[#B02A2A]/40 dark:border-[#F87171]/40 px-3.5 py-2.5 flex items-center gap-2 text-xs text-[#991B1B] dark:text-[#FECACA]"
                    >
                      <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{signupError}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full py-3 px-4 rounded-xl bg-[#B45309] hover:bg-[#92400E] dark:bg-[#0D9488] dark:hover:bg-[#14B8A6] text-[#FFFBEB] dark:text-[#042F2E] text-sm font-semibold transition-colors cursor-pointer min-h-[44px]"
                  >
                    Tạo hồ sơ &amp; Bắt đầu ôn tập
                  </button>
                </motion.form>
              )}
            </AnimatePresence>
          </section>
        </div>
      </div>
    </div>
  );
};
