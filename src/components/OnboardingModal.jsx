import React, { useState, useEffect } from 'react';
import { Sparkles, Check, ArrowRight, Heart, AlertCircle, UserPlus, Trees } from 'lucide-react';
import logoApp from '../assets/logo-silsilah.svg';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';

export default function OnboardingModal({
  isOpen,
  onClose,
  userName = 'Pengguna Baru',
  onCreateFirstTreeAndMember,
}) {
  const [step, setStep] = useState(1);
  const [treeName, setTreeName] = useState('');
  const [ancestorName, setAncestorName] = useState('');
  const [ancestorGender, setAncestorGender] = useState('L');
  const [ancestorBirthDate, setAncestorBirthDate] = useState('');

  const [includeSpouse, setIncludeSpouse] = useState(true);
  const [spouseName, setSpouseName] = useState('');
  const [spouseGender, setSpouseGender] = useState('P');
  const [spouseBirthDate, setSpouseBirthDate] = useState('');

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useBodyScrollLock(isOpen);

  useEffect(() => {
    if (isOpen) {
      setStep(1);
      setTreeName('');
      setAncestorName('');
      setAncestorGender('L');
      setAncestorBirthDate('');
      setIncludeSpouse(true);
      setSpouseName('');
      setSpouseGender('P');
      setSpouseBirthDate('');
      setErrorMsg('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!treeName.trim()) {
      setErrorMsg('Nama keluarga atau trah wajib diisi.');
      return;
    }
    if (!ancestorName.trim()) {
      setErrorMsg('Nama leluhur atau kepala keluarga pertama wajib diisi.');
      return;
    }
    if (includeSpouse && !spouseName.trim()) {
      setErrorMsg('Nama pasangan wajib diisi (atau matikan centang pasangan).');
      return;
    }

    setLoading(true);
    setErrorMsg('');

    try {
      await onCreateFirstTreeAndMember({
        treeName: treeName.trim(),
        ancestor: {
          nama_lengkap: ancestorName.trim(),
          jenis_kelamin: ancestorGender,
          tanggal_lahir: ancestorBirthDate || null,
        },
        spouse: includeSpouse
          ? {
              nama_lengkap: spouseName.trim(),
              jenis_kelamin: spouseGender,
              tanggal_lahir: spouseBirthDate || null,
            }
          : null,
      });
      onClose?.();
    } catch (err) {
      setErrorMsg(err.message || 'Gagal menyiapkan ruang silsilah pertama Anda.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/45 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label="Panduan Pengaturan Silsilah Pertama"
    >
      <div className="w-full max-w-lg overflow-hidden rounded-[10px] border border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-surface,#FFFFFF)] text-[var(--ws-ink,#1E293B)] shadow-[0_24px_48px_-16px_rgba(15,23,42,0.25)] animate-modal-in">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-card-header,#F8FAFC)] px-6 py-4">
          <div className="flex items-center gap-3">
            <img src={logoApp} alt="Logo Silsilah Keluarga Indonesia" className="h-9 w-9 object-contain" />
            <div>
              <h2 className="font-display text-sm font-bold text-[var(--ws-ink,#1E293B)] sm:text-base">
                Selamat Datang, {userName}
              </h2>
              <p className="font-body text-[11px] text-[var(--ws-ink-muted,#64748B)]">
                Mari siapkan pohon silsilah keluarga privat Anda
              </p>
            </div>
          </div>
          <span className="font-mono tabular-nums rounded-[4px] border border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-surface,#FFFFFF)] px-2 py-0.5 text-[11px] font-bold text-[var(--ws-ink,#1E293B)]">
            {step}/2
          </span>
        </div>

        {step === 1 ? (
          <div className="space-y-5 p-6">
            <div className="rounded-[8px] border border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-card-header,#F8FAFC)] p-4">
              <h3 className="font-display mb-2 flex items-center gap-2 text-sm font-bold text-[var(--ws-ink,#1E293B)]">
                <Trees className="h-4 w-4 text-[var(--ws-accent,#0369A1)]" />
                <span>Paket Dasar Sudah Aktif untuk Anda</span>
              </h3>
              <ul className="font-body space-y-2 text-xs text-[var(--ws-ink-muted,#64748B)]">
                <li className="flex items-start gap-2">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#047857]" />
                  <span><strong className="text-[var(--ws-ink,#1E293B)]">1 Pohon Keluarga</strong> privat dengan susunan garis keturunan rapi otomatis.</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#047857]" />
                  <span>Kapasitas awal hingga <strong className="text-[var(--ws-ink,#1E293B)]">30 anggota keluarga</strong> gratis selamanya.</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#047857]" />
                  <span>Unduh gambar siap cetak <strong className="text-[var(--ws-ink,#1E293B)]">PNG</strong> &amp; berkas interaktif <strong className="text-[var(--ws-ink,#1E293B)]">offline</strong>.</span>
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() => setStep(2)}
              className="font-display flex w-full items-center justify-center gap-2 rounded-[6px] bg-[var(--ws-accent,#0369A1)] py-3 text-sm font-bold text-[#FFFFFF] transition hover:bg-[var(--ws-accent-hover,#075985)] cursor-pointer shadow-xs"
            >
              <span>Mulai Susun Pohon Pertama</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="max-h-[75vh] space-y-4 overflow-y-auto p-6">
            {errorMsg && (
              <div className="flex items-start gap-2 rounded-[6px] border border-[#FDA4AF] bg-[#FFF1F2] p-3 text-xs text-[#9F1239]">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#BE123C]" />
                <span className="font-body">{errorMsg}</span>
              </div>
            )}

            <div>
              <label className="font-display mb-1 block text-xs font-bold uppercase tracking-[0.04em] text-[var(--ws-ink-muted,#64748B)]">
                Nama Pohon Keluarga *
              </label>
              <input
                type="text"
                required
                value={treeName}
                onChange={(e) => setTreeName(e.target.value)}
                placeholder="Contoh: Keluarga Besar Wijaya / Marga Siregar"
                className="font-body w-full rounded-[6px] border border-[var(--ws-card-border,#CBD5E1)] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[var(--ws-ink,#1E293B)] focus:border-[var(--ws-accent,#0369A1)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--ws-focus-ring,#0284C7)]"
              />
            </div>

            <div className="rounded-[8px] border border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-card-header,#F8FAFC)] p-4 space-y-3">
              <p className="font-display flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.04em] text-[var(--ws-ink,#1E293B)]">
                <UserPlus className="h-3.5 w-3.5 text-[#1D4ED8]" />
                <span>Tokoh Leluhur Pertama</span>
              </p>

              <input
                type="text"
                required
                value={ancestorName}
                onChange={(e) => setAncestorName(e.target.value)}
                placeholder="Nama lengkap leluhur pertama"
                className="font-body w-full rounded-[6px] border border-[var(--ws-card-border,#CBD5E1)] bg-[#FFFFFF] px-3 py-2 text-xs text-[var(--ws-ink,#1E293B)] focus:border-[var(--ws-accent,#0369A1)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--ws-focus-ring,#0284C7)]"
              />

              <div className="grid grid-cols-2 gap-2.5">
                <select
                  value={ancestorGender}
                  onChange={(e) => {
                    const g = e.target.value;
                    setAncestorGender(g);
                    setSpouseGender(g === 'L' ? 'P' : 'L');
                  }}
                  className="font-body rounded-[6px] border border-[var(--ws-card-border,#CBD5E1)] bg-[#FFFFFF] px-3 py-2 text-xs text-[var(--ws-ink,#1E293B)] focus:border-[var(--ws-accent,#0369A1)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--ws-focus-ring,#0284C7)]"
                >
                  <option value="L">Laki-laki (L)</option>
                  <option value="P">Perempuan (P)</option>
                </select>
                <input
                  type="date"
                  value={ancestorBirthDate}
                  onChange={(e) => setAncestorBirthDate(e.target.value)}
                  className="font-body tabular-nums rounded-[6px] border border-[var(--ws-card-border,#CBD5E1)] bg-[#FFFFFF] px-3 py-2 text-xs text-[var(--ws-ink,#1E293B)] focus:border-[var(--ws-accent,#0369A1)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--ws-focus-ring,#0284C7)]"
                />
              </div>
            </div>

            <div className="rounded-[8px] border border-[#F59E0B]/40 bg-[#FFFBEB] p-4 space-y-3">
              <label className="flex cursor-pointer items-center justify-between">
                <span className="font-display flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.04em] text-[#92400E]">
                  <Heart className="h-3.5 w-3.5 text-[#D97706]" />
                  <span>Sertakan Pasangan Sekaligus</span>
                </span>
                <input
                  type="checkbox"
                  checked={includeSpouse}
                  onChange={(e) => setIncludeSpouse(e.target.checked)}
                  className="h-4 w-4 accent-[var(--ws-accent,#0369A1)]"
                />
              </label>

              {includeSpouse && (
                <div className="space-y-2.5">
                  <input
                    type="text"
                    required
                    value={spouseName}
                    onChange={(e) => setSpouseName(e.target.value)}
                    placeholder={`Nama pasangan (${spouseGender === 'P' ? 'Istri' : 'Suami'})`}
                    className="font-body w-full rounded-[6px] border border-[var(--ws-card-border,#CBD5E1)] bg-[#FFFFFF] px-3 py-2 text-xs text-[var(--ws-ink,#1E293B)] focus:border-[var(--ws-accent,#0369A1)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--ws-focus-ring,#0284C7)]"
                  />
                  <input
                    type="date"
                    value={spouseBirthDate}
                    onChange={(e) => setSpouseBirthDate(e.target.value)}
                    className="font-body tabular-nums w-full rounded-[6px] border border-[var(--ws-card-border,#CBD5E1)] bg-[#FFFFFF] px-3 py-2 text-xs text-[var(--ws-ink,#1E293B)] focus:border-[var(--ws-accent,#0369A1)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--ws-focus-ring,#0284C7)]"
                  />
                </div>
              )}
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="font-display rounded-[6px] border border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-surface-muted,#F1F5F9)] px-4 py-2.5 text-xs font-bold text-[var(--ws-ink,#1E293B)] hover:bg-[var(--ws-surface-hover,#F8FAFC)] cursor-pointer"
              >
                Kembali
              </button>
              <button
                type="submit"
                disabled={loading}
                className="font-display flex flex-1 items-center justify-center gap-2 rounded-[6px] bg-[var(--ws-accent,#0369A1)] py-2.5 text-xs font-bold text-[#FFFFFF] transition hover:bg-[var(--ws-accent-hover,#075985)] disabled:opacity-50 cursor-pointer shadow-xs"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>{loading ? 'Membangun Kanvas...' : 'Buka Kanvas Silsilah'}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
