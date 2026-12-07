import React, { useState, useEffect } from 'react';
import { KeyRound, CheckCircle2, AlertCircle, X, ShieldCheck } from 'lucide-react';
import { api } from '../services/api';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';

export default function ResetPasswordModal({
  isOpen,
  onClose,
  token,
  email,
  onResetSuccess,
}) {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  useBodyScrollLock(isOpen);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (newPassword.length < 6) {
      setErrorMsg('Kata sandi baru minimal harus 6 karakter.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMsg('Konfirmasi kata sandi tidak cocok.');
      return;
    }

    setLoading(true);
    try {
      await api.auth.resetPassword({
        email,
        token,
        newPassword,
      });

      setIsSuccess(true);
      setTimeout(() => {
        if (onResetSuccess) {
          onResetSuccess(email);
        }
      }, 2000);
    } catch (err) {
      setErrorMsg(
        err.message ||
          'Gagal mereset kata sandi. Token pemulihan mungkin sudah kedaluwarsa atau tidak sah.'
      );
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
      aria-label="Atur Ulang Kata Sandi"
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-[6px] border-[1.5px] border-[#171D22] bg-[#FCFBF7] shadow-[0_24px_48px_-16px_rgba(23,29,34,0.3)] animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b-[1.25px] border-[#171D22] bg-[#F5F2EB] px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-[5px] border border-[#171D22] bg-[#FCFBF7] text-[#B95629]">
              <KeyRound className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-display text-sm font-bold text-[#171D22] sm:text-base">
                Atur Ulang Kata Sandi
              </h2>
              <p className="font-body text-[11px] text-[#4A5259]">
                Pemulihan Keamanan Akun Silsilah
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-[5px] border border-[#171D22]/20 bg-[#FCFBF7] text-[#171D22] transition hover:bg-[#EDE8DC] cursor-pointer"
            aria-label="Tutup dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-6">
          {isSuccess ? (
            <div className="space-y-3 py-4 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-[#15803D]/30 bg-[#F2FBF5] text-[#15803D]">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h3 className="font-display text-base font-bold text-[#171D22]">
                Kata Sandi Berhasil Diperbarui
              </h3>
              <p className="font-body text-xs leading-relaxed text-[#4A5259]">
                Mengalihkan ke jendela masuk agar Anda bisa login dengan kata sandi baru...
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex items-center gap-2.5 rounded-[5px] border border-[#171D22]/20 bg-[#F5F2EB] p-3 text-xs text-[#171D22]">
                <ShieldCheck className="h-4 w-4 shrink-0 text-[#15803D]" />
                <span className="font-body truncate">
                  Akun: <strong>{email}</strong>
                </span>
              </div>

              {errorMsg && (
                <div className="flex items-start gap-2.5 rounded-[5px] border border-[#BE123C]/40 bg-[#FFF1F2] p-3 text-xs text-[#9F1239]">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#BE123C]" />
                  <span className="font-body leading-relaxed">{errorMsg}</span>
                </div>
              )}

              <div>
                <label className="font-display mb-1 block text-xs font-bold uppercase tracking-[0.04em] text-[#4A5259]">
                  Kata Sandi Baru
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="font-body w-full rounded-[5px] border border-[#171D22]/30 bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#171D22] caret-[#B95629] focus:border-[#171D22] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#C85A2E]"
                />
              </div>

              <div>
                <label className="font-display mb-1 block text-xs font-bold uppercase tracking-[0.04em] text-[#4A5259]">
                  Konfirmasi Kata Sandi Baru
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Ulangi kata sandi baru"
                  className="font-body w-full rounded-[5px] border border-[#171D22]/30 bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#171D22] caret-[#B95629] focus:border-[#171D22] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#C85A2E]"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="font-display w-full rounded-[5px] bg-[#B95629] py-3 text-sm font-semibold text-[#FCFBF7] transition hover:bg-[#9E4720] disabled:opacity-60 cursor-pointer"
              >
                {loading ? 'Menyimpan...' : 'Simpan Kata Sandi Baru'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
