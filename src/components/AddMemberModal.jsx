import React, { useState, useEffect, useRef } from 'react';
import { X, AlertCircle, Heart, UserPlus, Users } from 'lucide-react';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';

export default function AddMemberModal({
  isOpen,
  onClose,
  onAddMember,
  members = [],
  prefill = {},
  mode = 'default', // 'default' | 'spouse' | 'child'
}) {
  const [namaLengkap, setNamaLengkap] = useState('');
  const [jenisKelamin, setJenisKelamin] = useState('L');
  const [tanggalLahir, setTanggalLahir] = useState('');
  const [ayahId, setAyahId] = useState('');
  const [ibuId, setIbuId] = useState('');
  const [selectedCoParentId, setSelectedCoParentId] = useState('');
  const [addAnother, setAddAnother] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const nameInputRef = useRef(null);

  useBodyScrollLock(isOpen);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen) {
      setNamaLengkap('');
      setTanggalLahir('');
      setErrorMsg('');
      setSelectedCoParentId('');
      setAddAnother(false);

      if (mode === 'spouse' && prefill.forceGender) {
        setJenisKelamin(prefill.forceGender);
        setAyahId('');
        setIbuId('');
      } else {
        setJenisKelamin('L');
        setAyahId(prefill.ayah_id || '');
        setIbuId(prefill.ibu_id || '');
      }
    }
  }, [isOpen, prefill, mode]);

  if (!isOpen) return null;

  const isSpouseMode = mode === 'spouse';
  const isChildMode = mode === 'child';
  const hasSpouseChoices = isChildMode && prefill.spouseChoices && prefill.spouseChoices.length > 0;
  const bothParentsLocked = isChildMode && prefill.ayah_id && prefill.ibu_id && !hasSpouseChoices;

  const maleMembers = members.filter((m) => m.jenis_kelamin === 'L');
  const femaleMembers = members.filter((m) => m.jenis_kelamin === 'P');

  const lockedAyahName = bothParentsLocked
    ? maleMembers.find((m) => m.id === prefill.ayah_id)?.nama_lengkap
    : null;
  const lockedIbuName = bothParentsLocked
    ? femaleMembers.find((m) => m.id === prefill.ibu_id)?.nama_lengkap
    : null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!namaLengkap.trim()) {
      setErrorMsg('Nama lengkap wajib diisi.');
      return;
    }

    if (hasSpouseChoices && !selectedCoParentId) {
      setErrorMsg('Pilih ibu atau ayah pasangan untuk menentukan orang tua anak ini.');
      return;
    }

    setLoading(true);
    setErrorMsg('');

    try {
      const memberData = {
        nama_lengkap: namaLengkap.trim(),
        jenis_kelamin: jenisKelamin,
        tanggal_lahir: tanggalLahir || null,
      };

      if (isSpouseMode) {
        memberData.ayah_id = null;
        memberData.ibu_id = null;
      } else if (hasSpouseChoices && selectedCoParentId) {
        const parentNode = prefill.parentNode;
        const coParent = prefill.spouseChoices.find((s) => s.id === selectedCoParentId);
        if (parentNode && coParent) {
          if (parentNode.jenis_kelamin === 'L') {
            memberData.ayah_id = parentNode.id;
            memberData.ibu_id = coParent.id;
          } else {
            memberData.ibu_id = parentNode.id;
            memberData.ayah_id = coParent.id;
          }
        }
      } else {
        memberData.ayah_id = ayahId || null;
        memberData.ibu_id = ibuId || null;
      }

      const added = await onAddMember(memberData);
      if (added === false) return;
      if (addAnother && !isSpouseMode) {
        setNamaLengkap('');
        setTanggalLahir('');
        setErrorMsg('');
        setTimeout(() => nameInputRef.current?.focus(), 20);
      } else {
        onClose();
      }
    } catch (err) {
      setErrorMsg(err.message || 'Gagal menambahkan anggota keluarga.');
    } finally {
      setLoading(false);
    }
  };

  const ModalIcon = isSpouseMode ? Heart : isChildMode ? Users : UserPlus;
  const modalTitle = isSpouseMode
    ? `Tambah Pasangan untuk ${prefill.spouseFor?.nama_lengkap || 'Anggota'}`
    : isChildMode
    ? 'Tambah Anak Kandung'
    : 'Tambah Anggota Keluarga Baru';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/45 p-4 backdrop-blur-[1px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={modalTitle}
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-[10px] border border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-surface,#FFFFFF)] text-[var(--ws-ink,#1E293B)] shadow-[0_24px_48px_-16px_rgba(15,23,42,0.22)] animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-card-header,#F8FAFC)] px-5 py-4">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] border border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-surface,#FFFFFF)] text-[var(--ws-accent,#0369A1)]">
              <ModalIcon className="h-4 w-4" />
            </span>
            <h2 className="font-display truncate text-sm font-bold text-[var(--ws-ink,#1E293B)]">
              {modalTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] border border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-surface,#FFFFFF)] text-[var(--ws-ink,#1E293B)] transition hover:bg-[var(--ws-surface-muted,#F1F5F9)] cursor-pointer"
            aria-label="Tutup dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="max-h-[78vh] space-y-4 overflow-y-auto p-5">
          {errorMsg && (
            <div className="flex items-start gap-2 rounded-[6px] border border-[#FDA4AF] bg-[#FFF1F2] p-3 text-xs text-[#9F1239]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#BE123C]" />
              <span className="font-body">{errorMsg}</span>
            </div>
          )}

          {isSpouseMode && prefill.spouseFor && (
            <div className="rounded-[6px] border border-[#F59E0B]/40 bg-[#FFFBEB] p-3 text-xs text-[#92400E]">
              <p className="font-body m-0 leading-relaxed">
                Pasangan baru ini akan langsung ditautkan ke <strong className="text-[#1E293B]">{prefill.spouseFor.nama_lengkap}</strong> melalui catatan pernikahan di kanvas.
              </p>
            </div>
          )}

          <div>
            <label className="font-display mb-1 block text-xs font-bold uppercase tracking-[0.04em] text-[var(--ws-ink-muted,#64748B)]">
              Nama Lengkap *
            </label>
            <input
              ref={nameInputRef}
              type="text"
              required
              autoFocus
              value={namaLengkap}
              onChange={(e) => setNamaLengkap(e.target.value)}
              placeholder="Contoh: Siti Aminah"
              className="font-body w-full rounded-[6px] border border-[var(--ws-card-border,#CBD5E1)] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[var(--ws-ink,#1E293B)] focus:border-[var(--ws-accent,#0369A1)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--ws-focus-ring,#0284C7)]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-display mb-1 block text-xs font-bold uppercase tracking-[0.04em] text-[var(--ws-ink-muted,#64748B)]">
                Jenis Kelamin
              </label>
              <select
                value={jenisKelamin}
                disabled={Boolean(isSpouseMode && prefill.forceGender)}
                onChange={(e) => setJenisKelamin(e.target.value)}
                className="font-body w-full rounded-[6px] border border-[var(--ws-card-border,#CBD5E1)] bg-[#FFFFFF] px-3 py-2.5 text-xs text-[var(--ws-ink,#1E293B)] focus:border-[var(--ws-accent,#0369A1)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--ws-focus-ring,#0284C7)] disabled:bg-[var(--ws-surface-muted,#F1F5F9)]"
              >
                <option value="L">Laki-laki (L)</option>
                <option value="P">Perempuan (P)</option>
              </select>
            </div>

            <div>
              <label className="font-display mb-1 block text-xs font-bold uppercase tracking-[0.04em] text-[var(--ws-ink-muted,#64748B)]">
                Tanggal Lahir
              </label>
              <input
                type="date"
                value={tanggalLahir}
                onChange={(e) => setTanggalLahir(e.target.value)}
                className="font-body tabular-nums w-full rounded-[6px] border border-[var(--ws-card-border,#CBD5E1)] bg-[#FFFFFF] px-3 py-2.5 text-xs text-[var(--ws-ink,#1E293B)] focus:border-[var(--ws-accent,#0369A1)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--ws-focus-ring,#0284C7)]"
              />
            </div>
          </div>

          {/* Pilihan Orang Tua */}
          {!isSpouseMode && (
            <div className="rounded-[6px] border border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-card-header,#F8FAFC)] p-3.5 space-y-2.5">
              <p className="font-display text-[11px] font-bold uppercase tracking-[0.05em] text-[var(--ws-ink-muted,#64748B)]">
                Hubungan Orang Tua Kandung
              </p>

              {bothParentsLocked ? (
                <div className="space-y-1 text-xs text-[var(--ws-ink,#1E293B)]">
                  <p className="font-body m-0">
                    Ayah: <strong>{lockedAyahName || '—'}</strong>
                  </p>
                  <p className="font-body m-0">
                    Ibu: <strong>{lockedIbuName || '—'}</strong>
                  </p>
                </div>
              ) : hasSpouseChoices ? (
                <div>
                  <label className="font-body mb-1 block text-xs text-[var(--ws-ink-muted,#64748B)]">
                    Pilih Pasangan dari <strong>{prefill.parentNode?.nama_lengkap}</strong>:
                  </label>
                  <select
                    required
                    value={selectedCoParentId}
                    onChange={(e) => setSelectedCoParentId(e.target.value)}
                    className="font-body w-full rounded-[6px] border border-[var(--ws-card-border,#CBD5E1)] bg-[#FFFFFF] px-3 py-2 text-xs text-[var(--ws-ink,#1E293B)] focus:border-[var(--ws-accent,#0369A1)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--ws-focus-ring,#0284C7)]"
                  >
                    <option value="">-- Pilih pasangan --</option>
                    {prefill.spouseChoices.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.nama_lengkap}
                      </option>
                    ))}
                  </select>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="font-body mb-1 block text-[11px] text-[var(--ws-ink-muted,#64748B)]">Ayah</label>
                    <select
                      value={ayahId}
                      disabled={Boolean(isChildMode && prefill.ayah_id)}
                      onChange={(e) => setAyahId(e.target.value)}
                      className="font-body w-full rounded-[6px] border border-[var(--ws-card-border,#CBD5E1)] bg-[#FFFFFF] px-2.5 py-2 text-xs text-[var(--ws-ink,#1E293B)] disabled:bg-[var(--ws-surface-muted,#F1F5F9)]"
                    >
                      <option value="">(Tidak ditentukan)</option>
                      {maleMembers.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.nama_lengkap}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="font-body mb-1 block text-[11px] text-[var(--ws-ink-muted,#64748B)]">Ibu</label>
                    <select
                      value={ibuId}
                      disabled={Boolean(isChildMode && prefill.ibu_id)}
                      onChange={(e) => setIbuId(e.target.value)}
                      className="font-body w-full rounded-[6px] border border-[var(--ws-card-border,#CBD5E1)] bg-[#FFFFFF] px-2.5 py-2 text-xs text-[var(--ws-ink,#1E293B)] disabled:bg-[var(--ws-surface-muted,#F1F5F9)]"
                    >
                      <option value="">(Tidak ditentukan)</option>
                      {femaleMembers.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.nama_lengkap}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}
            </div>
          )}

          {!isSpouseMode && (
            <label className="flex items-center gap-2 rounded-[6px] border border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-card-header,#F8FAFC)] px-3 py-2 text-xs text-[var(--ws-ink,#1E293B)] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={addAnother}
                onChange={(e) => setAddAnother(e.target.checked)}
                className="h-3.5 w-3.5 accent-[var(--ws-accent,#0369A1)]"
              />
              <span className="font-body">
                {isChildMode
                  ? 'Simpan lalu langsung tambah anak lagi'
                  : 'Simpan lalu langsung tambah anggota lain'}
              </span>
            </label>
          )}

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="font-display rounded-[6px] border border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-surface-muted,#F1F5F9)] px-4 py-2.5 text-xs font-bold text-[var(--ws-ink,#1E293B)] hover:bg-[var(--ws-surface-hover,#F8FAFC)] cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={loading}
              className="font-display rounded-[6px] bg-[var(--ws-accent,#0369A1)] px-5 py-2.5 text-xs font-bold text-[#FFFFFF] transition hover:bg-[var(--ws-accent-hover,#075985)] disabled:opacity-50 cursor-pointer shadow-xs"
            >
              {loading ? 'Menyimpan...' : addAnother && !isSpouseMode ? 'Simpan & Tambah Lagi' : 'Simpan ke Silsilah'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
