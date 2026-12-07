import React, { useState, useEffect, useRef } from 'react';
import { X, Trash2, AlertCircle, Send, Upload, UserCircle } from 'lucide-react';
import imageCompression from 'browser-image-compression';
import ImageCropperModal from './ImageCropperModal';
import { fileToBase64, dataUrlToFile } from '../utils/cropUtils';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';

export default function EditMemberModal({
  isOpen,
  onClose,
  member,
  userRole,
  members = [],
  onUpdateDirect,
  onProposeChange,
  onDeleteMember,
}) {
  const [namaLengkap, setNamaLengkap] = useState('');
  const [jenisKelamin, setJenisKelamin] = useState('L');
  const [tanggalLahir, setTanggalLahir] = useState('');
  const [ayahId, setAyahId] = useState('');
  const [ibuId, setIbuId] = useState('');
  const [fotoProfil, setFotoProfil] = useState(null);
  const [proposeReason, setProposeReason] = useState('');

  const [cropperOpen, setCropperOpen] = useState(false);
  const [selectedImageSrc, setSelectedImageSrc] = useState(null);
  const fileInputRef = useRef(null);

  const [confirmDelete, setConfirmDelete] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  useBodyScrollLock(isOpen);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen && !cropperOpen) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, cropperOpen, onClose]);

  useEffect(() => {
    if (member && isOpen) {
      setNamaLengkap(member.nama_lengkap || '');
      setJenisKelamin(member.jenis_kelamin || 'L');
      setTanggalLahir(member.tanggal_lahir ? member.tanggal_lahir.split('T')[0] : '');
      setAyahId(member.ayah_id || '');
      setIbuId(member.ibu_id || '');
      setFotoProfil(member.foto_profil || null);
      setProposeReason('');
      setConfirmDelete(false);
      setErrorMsg('');
    }
  }, [member, isOpen]);

  if (!isOpen || !member) return null;

  const isAdmin = userRole === 'ADMIN_UTAMA';
  const isContributor = userRole === 'KONTRIBUTOR';
  const canEdit = isAdmin || isContributor;
  const readableRole = isAdmin ? 'Admin Utama' : isContributor ? 'Kontributor' : 'Pembaca';

  const potentialFathers = members.filter((m) => m.jenis_kelamin === 'L' && m.id !== member.id);
  const potentialMothers = members.filter((m) => m.jenis_kelamin === 'P' && m.id !== member.id);

  const handleFileChange = async (e) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      if (file.size > 10 * 1024 * 1024) {
        setErrorMsg('Ukuran file maksimal adalah 10 MB.');
        return;
      }
      try {
        const imageDataUrl = await fileToBase64(file);
        setSelectedImageSrc(imageDataUrl);
        setCropperOpen(true);
      } catch {
        setErrorMsg('Gagal membaca file gambar.');
      }
      e.target.value = '';
    }
  };

  const handleCropComplete = async (croppedImageBlobUrl) => {
    setCropperOpen(false);
    setLoading(true);
    try {
      const file = await dataUrlToFile(croppedImageBlobUrl, 'avatar.jpg');
      const options = {
        maxSizeMB: 0.05,
        maxWidthOrHeight: 250,
        useWebWorker: true,
        fileType: 'image/jpeg',
      };
      const compressedFile = await imageCompression(file, options);
      const compressedBase64 = await fileToBase64(compressedFile);
      setFotoProfil(compressedBase64);
    } catch {
      setErrorMsg('Gagal memproses foto profil.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!canEdit) return;
    if (!namaLengkap.trim()) {
      setErrorMsg('Nama lengkap wajib diisi.');
      return;
    }

    setLoading(true);
    setErrorMsg('');

    const patchData = {
      nama_lengkap: namaLengkap.trim(),
      jenis_kelamin: jenisKelamin,
      tanggal_lahir: tanggalLahir || null,
      ayah_id: ayahId || null,
      ibu_id: ibuId || null,
      foto_profil: fotoProfil,
    };

    try {
      if (isAdmin) {
        await onUpdateDirect(member.id, member.version, patchData);
      } else {
        await onProposeChange({
          target_member_id: member.id,
          target_version: member.version,
          patch_data: patchData,
          note: proposeReason,
        });
      }
      onClose();
    } catch (err) {
      setErrorMsg(err.message || 'Gagal menyimpan pembaruan anggota.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!isAdmin || !onDeleteMember) return;
    setLoading(true);
    try {
      await onDeleteMember(member.id);
      onClose();
    } catch (err) {
      setErrorMsg(err.message || 'Gagal menghapus anggota.');
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/45 p-4 backdrop-blur-[1px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Edit Anggota ${member.nama_lengkap}`}
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-[10px] border border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-surface,#FFFFFF)] text-[var(--ws-ink,#1E293B)] shadow-[0_24px_48px_-16px_rgba(15,23,42,0.22)] animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-card-header,#F8FAFC)] px-5 py-4">
          <div className="min-w-0">
            <h2 className="font-display truncate text-sm font-bold text-[var(--ws-ink,#1E293B)]">
              {isAdmin ? 'Ubah Data Anggota' : isContributor ? 'Ajukan Pembaruan Data' : 'Detail Anggota'}
            </h2>
            <p className="font-mono tabular-nums text-[10px] text-[var(--ws-ink-muted,#64748B)]">
              Versi data: v{member.version || 1} · {readableRole}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-[6px] border border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-surface,#FFFFFF)] text-[var(--ws-ink,#1E293B)] transition hover:bg-[var(--ws-surface-muted,#F1F5F9)] cursor-pointer"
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

          {/* Avatar Picker */}
          <div className="flex items-center gap-4 rounded-[8px] border border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-card-header,#F8FAFC)] p-3">
            <div
              className={`flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full border ${
                jenisKelamin === 'L'
                  ? 'border-[#93C5FD] bg-[#DBEAFE] text-[#1D4ED8]'
                  : 'border-[#FDA4AF] bg-[#FFE4E6] text-[#BE123C]'
              }`}
            >
              {fotoProfil ? (
                <img src={fotoProfil} alt={namaLengkap} className="h-full w-full object-cover" />
              ) : (
                <UserCircle className="h-8 w-8" />
              )}
            </div>
            <div className="min-w-0 flex-1 space-y-1">
              {canEdit && (
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="font-display inline-flex items-center gap-1 rounded-[5px] border border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-surface,#FFFFFF)] px-2.5 py-1 text-[11px] font-bold text-[var(--ws-ink,#1E293B)] hover:bg-[var(--ws-surface-muted,#F1F5F9)] cursor-pointer"
                  >
                    <Upload className="h-3 w-3 text-[var(--ws-accent,#0369A1)]" />
                    <span>Pilih Foto</span>
                  </button>
                  {fotoProfil && (
                    <button
                      type="button"
                      onClick={() => setFotoProfil(null)}
                      className="font-display rounded-[5px] border border-[#FDA4AF] bg-[var(--ws-surface,#FFFFFF)] px-2 py-1 text-[11px] font-semibold text-[#BE123C] hover:bg-[#FFF1F2] cursor-pointer"
                    >
                      Hapus
                    </button>
                  )}
                </div>
              )}
              <p className="font-body text-[10px] leading-snug text-[var(--ws-ink-muted,#64748B)]">
                Pratinjau foto tampil selama sesi ini; biodata teks tersimpan permanen ke server.
              </p>
              <input
                ref={fileInputRef}
                type="file"
                onChange={handleFileChange}
                accept="image/*"
                className="hidden"
              />
            </div>
          </div>

          <div>
            <label className="font-display mb-1 block text-xs font-bold uppercase tracking-[0.04em] text-[var(--ws-ink-muted,#64748B)]">
              Nama Lengkap *
            </label>
            <input
              type="text"
              required
              disabled={!canEdit}
              value={namaLengkap}
              onChange={(e) => setNamaLengkap(e.target.value)}
              className="font-body w-full rounded-[6px] border border-[var(--ws-card-border,#CBD5E1)] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[var(--ws-ink,#1E293B)] focus:border-[var(--ws-accent,#0369A1)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--ws-focus-ring,#0284C7)] disabled:bg-[var(--ws-surface-muted,#F1F5F9)]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-display mb-1 block text-xs font-bold uppercase tracking-[0.04em] text-[var(--ws-ink-muted,#64748B)]">
                Jenis Kelamin
              </label>
              <select
                value={jenisKelamin}
                disabled={!canEdit}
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
                disabled={!canEdit}
                value={tanggalLahir}
                onChange={(e) => setTanggalLahir(e.target.value)}
                className="font-body tabular-nums w-full rounded-[6px] border border-[var(--ws-card-border,#CBD5E1)] bg-[#FFFFFF] px-3 py-2.5 text-xs text-[var(--ws-ink,#1E293B)] focus:border-[var(--ws-accent,#0369A1)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--ws-focus-ring,#0284C7)] disabled:bg-[var(--ws-surface-muted,#F1F5F9)]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-display mb-1 block text-xs font-bold uppercase tracking-[0.04em] text-[var(--ws-ink-muted,#64748B)]">
                Ayah Kandung
              </label>
              <select
                value={ayahId}
                disabled={!canEdit}
                onChange={(e) => setAyahId(e.target.value)}
                className="font-body w-full rounded-[6px] border border-[var(--ws-card-border,#CBD5E1)] bg-[#FFFFFF] px-2.5 py-2 text-xs text-[var(--ws-ink,#1E293B)] disabled:bg-[var(--ws-surface-muted,#F1F5F9)]"
              >
                <option value="">(Kosong)</option>
                {potentialFathers.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.nama_lengkap}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="font-display mb-1 block text-xs font-bold uppercase tracking-[0.04em] text-[var(--ws-ink-muted,#64748B)]">
                Ibu Kandung
              </label>
              <select
                value={ibuId}
                disabled={!canEdit}
                onChange={(e) => setIbuId(e.target.value)}
                className="font-body w-full rounded-[6px] border border-[var(--ws-card-border,#CBD5E1)] bg-[#FFFFFF] px-2.5 py-2 text-xs text-[var(--ws-ink,#1E293B)] disabled:bg-[var(--ws-surface-muted,#F1F5F9)]"
              >
                <option value="">(Kosong)</option>
                {potentialMothers.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.nama_lengkap}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {isContributor && (
            <div>
              <label className="font-display mb-1 block text-xs font-bold uppercase tracking-[0.04em] text-[var(--ws-ink-muted,#64748B)]">
                Alasan Perubahan (untuk Admin Utama)
              </label>
              <input
                type="text"
                value={proposeReason}
                onChange={(e) => setProposeReason(e.target.value)}
                placeholder="Misal: Koreksi ejaan nama sesuai arsip keluarga"
                className="font-body w-full rounded-[6px] border border-[var(--ws-card-border,#CBD5E1)] bg-[#FFFFFF] px-3 py-2 text-xs text-[var(--ws-ink,#1E293B)] focus:border-[var(--ws-accent,#0369A1)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--ws-focus-ring,#0284C7)]"
              />
            </div>
          )}

          {/* Footer Buttons */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--ws-card-border,#CBD5E1)] pt-4">
            {isAdmin && onDeleteMember ? (
              confirmDelete ? (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={loading}
                    onClick={handleDelete}
                    className="font-display rounded bg-[#BE123C] px-3 py-2 text-xs font-bold text-[#FFFFFF] hover:bg-[#9F1239] cursor-pointer"
                  >
                    Ya, Hapus
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="font-display rounded border border-[var(--ws-card-border,#CBD5E1)] px-2.5 py-2 text-xs text-[var(--ws-ink-muted,#64748B)] hover:bg-[var(--ws-surface-muted,#F1F5F9)] cursor-pointer"
                  >
                    Batal
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="font-display inline-flex items-center gap-1 text-xs font-bold text-[#BE123C] hover:underline cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Hapus Anggota</span>
                </button>
              )
            ) : (
              <span />
            )}

            {canEdit && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="font-display rounded-[6px] border border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-surface-muted,#F1F5F9)] px-4 py-2 text-xs font-bold text-[var(--ws-ink,#1E293B)] hover:bg-[var(--ws-surface-hover,#F8FAFC)] cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="font-display inline-flex items-center gap-1.5 rounded-[6px] bg-[var(--ws-accent,#0369A1)] px-4 py-2 text-xs font-bold text-[#FFFFFF] transition hover:bg-[var(--ws-accent-hover,#075985)] disabled:opacity-50 cursor-pointer shadow-xs"
                >
                  {isContributor && <Send className="h-3.5 w-3.5" />}
                  <span>
                    {loading
                      ? 'Menyimpan...'
                      : isAdmin
                      ? 'Simpan Perubahan'
                      : 'Kirim Usulan Edit'}
                  </span>
                </button>
              </div>
            )}
          </div>
        </form>
      </div>

      <ImageCropperModal
        isOpen={cropperOpen}
        imageSrc={selectedImageSrc}
        onClose={() => setCropperOpen(false)}
        onCropComplete={handleCropComplete}
      />
    </div>
  );
}
