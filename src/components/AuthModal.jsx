import React, { useState, useEffect, useRef } from 'react';
import { AlertCircle, CheckCircle2, X, ArrowLeft, Mail } from 'lucide-react';
import { api } from '../services/api';
import logoApp from '../assets/logo-silsilah.svg';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';

export default function AuthModal({
  isOpen,
  onClose,
  onLoginSuccess,
  initialRegister = false,
  initialEmail = '',
}) {
  const [isRegister, setIsRegister] = useState(initialRegister);
  const [isForgotPassword, setIsForgotPassword] = useState(false);
  const [forgotSuccess, setForgotSuccess] = useState(false);
  const [email, setEmail] = useState(initialEmail || '');
  const [password, setPassword] = useState('');
  const [namaLengkap, setNamaLengkap] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  useBodyScrollLock(isOpen);

  const googleBtnRef = useRef(null);
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen) {
      setIsRegister(initialRegister);
      setIsForgotPassword(false);
      setForgotSuccess(false);
      if (initialEmail) {
        setEmail(initialEmail);
      }
      setErrorMsg('');
    }
  }, [isOpen, initialRegister, initialEmail]);

  useEffect(() => {
    if (!isOpen || isForgotPassword) return;

    const initGoogle = () => {
      if (window.google?.accounts?.id && googleClientId && googleBtnRef.current) {
        try {
          window.google.accounts.id.initialize({
            client_id: googleClientId,
            callback: async (response) => {
              if (response.credential) {
                setLoading(true);
                setErrorMsg('');
                try {
                  await onLoginSuccess('google', { credential: response.credential });
                } catch (err) {
                  setErrorMsg(err.message || 'Gagal masuk dengan akun Google.');
                } finally {
                  setLoading(false);
                }
              }
            },
          });

          googleBtnRef.current.innerHTML = '';
          window.google.accounts.id.renderButton(googleBtnRef.current, {
            theme: 'outline',
            size: 'large',
            width: 336,
            text: isRegister ? 'signup_with' : 'signin_with',
            shape: 'rectangular',
            locale: 'id',
          });
        } catch (err) {
          console.error('Google Sign-In Init error:', err);
        }
      }
    };

    if (window.google?.accounts?.id) {
      initGoogle();
    } else {
      const timer = setInterval(() => {
        if (window.google?.accounts?.id) {
          clearInterval(timer);
          initGoogle();
        }
      }, 300);
      return () => clearInterval(timer);
    }
  }, [isOpen, isRegister, isForgotPassword, googleClientId, onLoginSuccess]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    try {
      if (isRegister) {
        await onLoginSuccess('register', {
          email: email.trim(),
          password,
          nama_lengkap: namaLengkap.trim(),
        });
      } else {
        await onLoginSuccess('login', {
          email: email.trim(),
          password,
        });
      }
    } catch (err) {
      setErrorMsg(err.message || 'Autentikasi gagal. Periksa email dan kata sandi Anda.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) {
      setErrorMsg('Harap masukkan alamat email akun Anda.');
      return;
    }
    setLoading(true);
    setErrorMsg('');

    try {
      await api.auth.forgotPassword(email.trim());
      setForgotSuccess(true);
    } catch (err) {
      setErrorMsg(err.message || 'Gagal mengirimkan tautan pemulihan kata sandi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#171D22]/55 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Masuk atau Daftar Akun Silsilah Keluarga Indonesia"
    >
      <div
        className="relative w-full max-w-md overflow-hidden rounded-[6px] border-[1.5px] border-[#171D22] bg-[#FCFBF7] p-6 sm:p-7 shadow-[0_24px_48px_-16px_rgba(23,29,34,0.3)] animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-[5px] border border-[#171D22]/20 bg-[#F5F2EB] text-[#171D22] transition hover:bg-[#EDE8DC] cursor-pointer"
          aria-label="Tutup dialog"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Header Logo & Title */}
        <div className="mb-6 flex flex-col items-center text-center">
          <img
            src={logoApp}
            alt="Logo Silsilah Keluarga Indonesia"
            className="mb-3 h-12 w-12 object-contain"
          />
          <h2 className="font-display text-xl font-bold text-[#171D22]">
            {isForgotPassword
              ? 'Lupa Kata Sandi'
              : isRegister
              ? 'Buat Akun Keluarga Baru'
              : 'Masuk ke Ruang Silsilah'}
          </h2>
          <p className="font-body mt-1 text-xs leading-relaxed text-[#4A5259]">
            {isForgotPassword
              ? 'Kami akan mengirimkan tautan pengaturan ulang ke email akun Anda.'
              : isRegister
              ? 'Mulai catat silsilah keluarga secara privat. Gratis selamanya hingga 30 anggota.'
              : 'Kelola bagan keluarga, undangan kerabat, dan arsip siap cetak.'}
          </p>
        </div>

        {/* Invite Notice Banner if email pre-filled */}
        {initialEmail && !isForgotPassword && (
          <div className="mb-4 flex items-start gap-2.5 rounded-[5px] border border-[#15803D]/35 bg-[#F2FBF5] p-3 text-xs text-[#171D22]">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]" />
            <p className="font-body m-0 leading-relaxed">
              Undangan terdeteksi untuk <strong>{initialEmail}</strong>. Silakan {isRegister ? 'daftar' : 'masuk'} menggunakan alamat email tersebut agar akses terbuka otomatis.
            </p>
          </div>
        )}

        {/* Error Box */}
        {errorMsg && (
          <div className="mb-4 flex items-start gap-2.5 rounded-[5px] border border-[#BE123C]/40 bg-[#FFF1F2] p-3 text-xs text-[#9F1239]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#BE123C]" />
            <span className="font-body leading-relaxed">{errorMsg}</span>
          </div>
        )}

        {isForgotPassword ? (
          forgotSuccess ? (
            <div className="space-y-4 py-2 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#15803D]/30 bg-[#F2FBF5] text-[#15803D]">
                <Mail className="h-5 w-5" />
              </div>
              <div className="space-y-1.5">
                <p className="font-display text-sm font-bold text-[#171D22]">
                  Tautan Pemulihan Terkirim
                </p>
                <p className="font-body text-xs leading-relaxed text-[#4A5259]">
                  Jika email <strong>{email}</strong> terdaftar, tautan reset telah dikirimkan. Periksa kotak masuk atau folder Spam Anda.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsForgotPassword(false);
                  setForgotSuccess(false);
                }}
                className="font-display inline-flex w-full items-center justify-center gap-2 rounded-[5px] border-[1.5px] border-[#171D22] bg-[#F5F2EB] py-2.5 text-xs font-bold text-[#171D22] hover:bg-[#EDE8DC] cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Kembali ke Halaman Masuk</span>
              </button>
            </div>
          ) : (
            <form onSubmit={handleForgotSubmit} className="space-y-4">
              <div>
                <label className="font-display mb-1.5 block text-xs font-bold uppercase tracking-[0.04em] text-[#4A5259]">
                  Alamat Email Akun
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@contoh.id"
                  className="font-body w-full rounded-[5px] border border-[#171D22]/30 bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#171D22] placeholder:text-[#6C747B] focus:border-[#171D22] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#C85A2E]"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="font-display w-full rounded-[5px] bg-[#B95629] py-2.5 text-sm font-semibold text-[#FCFBF7] transition hover:bg-[#9E4720] disabled:opacity-60 cursor-pointer"
              >
                {loading ? 'Mengirim Tautan...' : 'Kirim Tautan Reset Sandi'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsForgotPassword(false);
                  setErrorMsg('');
                }}
                className="font-display flex w-full items-center justify-center gap-1.5 text-xs font-semibold text-[#4A5259] hover:text-[#171D22] cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Kembali masuk</span>
              </button>
            </form>
          )
        ) : (
          <div className="space-y-4">
            {/* Google Login Slot */}
            <div className="flex flex-col items-center">
              {googleClientId ? (
                <div ref={googleBtnRef} className="flex min-h-[42px] w-full justify-center" />
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    const isLocal =
                      typeof window !== 'undefined' &&
                      (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
                    setErrorMsg(
                      isLocal
                        ? 'Untuk mengaktifkan tombol Google, daftarkan Client ID di Google Cloud Console dan masukkan ke file .env (VITE_GOOGLE_CLIENT_ID).'
                        : 'Masuk dengan Google sedang dinonaktifkan sementara. Silakan gunakan form Email & Kata Sandi di bawah.'
                    );
                  }}
                  className="font-display flex w-full items-center justify-center gap-2 rounded-[5px] border border-[#171D22]/30 bg-[#FFFFFF] py-2.5 text-xs font-semibold text-[#171D22] transition hover:bg-[#F5F2EB] cursor-pointer"
                >
                  <span>Lanjutkan dengan Google</span>
                </button>
              )}
            </div>

            <div className="relative flex items-center py-1">
              <div className="flex-grow border-t border-[#171D22]/20" />
              <span className="font-display mx-3 shrink-0 text-[10px] font-bold uppercase tracking-[0.08em] text-[#6C747B]">
                Atau dengan Email
              </span>
              <div className="flex-grow border-t border-[#171D22]/20" />
            </div>

            {/* Email & Password Form */}
            <form onSubmit={handleSubmit} className="space-y-3.5">
              {isRegister && (
                <div>
                  <label className="font-display mb-1 block text-xs font-bold uppercase tracking-[0.04em] text-[#4A5259]">
                    Nama Lengkap
                  </label>
                  <input
                    type="text"
                    required
                    value={namaLengkap}
                    onChange={(e) => setNamaLengkap(e.target.value)}
                    placeholder="Contoh: Arya Pratama"
                    className="font-body w-full rounded-[5px] border border-[#171D22]/30 bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#171D22] placeholder:text-[#6C747B] focus:border-[#171D22] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#C85A2E]"
                  />
                </div>
              )}

              <div>
                <label className="font-display mb-1 block text-xs font-bold uppercase tracking-[0.04em] text-[#4A5259]">
                  Alamat Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@contoh.id"
                  className="font-body w-full rounded-[5px] border border-[#171D22]/30 bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#171D22] placeholder:text-[#6C747B] focus:border-[#171D22] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#C85A2E]"
                />
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label className="font-display text-xs font-bold uppercase tracking-[0.04em] text-[#4A5259]">
                    Kata Sandi
                  </label>
                  {!isRegister && (
                    <button
                      type="button"
                      onClick={() => {
                        setIsForgotPassword(true);
                        setErrorMsg('');
                      }}
                      className="font-body text-xs font-semibold text-[#B95629] hover:underline cursor-pointer"
                    >
                      Lupa sandi?
                    </button>
                  )}
                </div>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="font-body w-full rounded-[5px] border border-[#171D22]/30 bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#171D22] placeholder:text-[#6C747B] focus:border-[#171D22] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#C85A2E]"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="font-display mt-1 w-full rounded-[5px] bg-[#B95629] py-3 text-sm font-semibold text-[#FCFBF7] transition hover:bg-[#9E4720] disabled:opacity-60 cursor-pointer"
              >
                {loading
                  ? 'Memproses...'
                  : isRegister
                  ? 'Daftar & Buka Kanvas Gratis'
                  : 'Masuk ke Ruang Kerja'}
              </button>
            </form>

            <div className="border-t border-[#171D22]/15 pt-4 text-center">
              <button
                type="button"
                onClick={() => {
                  setIsRegister(!isRegister);
                  setErrorMsg('');
                }}
                className="font-body text-xs text-[#4A5259] hover:text-[#171D22] cursor-pointer"
              >
                {isRegister ? (
                  <>
                    Sudah punya akun?{' '}
                    <strong className="font-display text-[#B95629]">Masuk di sini</strong>
                  </>
                ) : (
                  <>
                    Baru pertama kali?{' '}
                    <strong className="font-display text-[#B95629]">Buat akun gratis</strong>
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
