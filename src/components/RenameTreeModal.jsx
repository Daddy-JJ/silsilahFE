import React, { useState, useEffect } from 'react';
import { X, AlertCircle, Edit3 } from 'lucide-react';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';

export default function RenameTreeModal({ isOpen, onClose, currentTree, onRenameTree }) {
  const [namaSilsilah, setNamaSilsilah] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  useBodyScrollLock(isOpen);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (currentTree?.nama_silsilah) {
      setNamaSilsilah(currentTree.nama_silsilah);
    }
    setErrorMsg('');
  }, [currentTree, isOpen]);

  if (!isOpen || !currentTree) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!namaSilsilah.trim()) {
      setErrorMsg('Nama pohon silsilah wajib diisi.');
      return;
    }
    if (namaSilsilah.trim() === currentTree.nama_silsilah) {
      onClose();
      return;
    }

    setLoading(true);
    setErrorMsg('');

    try {
      await onRenameTree({
        nama_silsilah: namaSilsilah.trim(),
      });
      onClose();
    } catch (err) {
      setErrorMsg(err.message || 'Gagal mengubah nama pohon silsilah.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/45 p-4 backdrop-blur-[1px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Ubah Nama Pohon Silsilah"
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-[10px] border border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-surface,#FFFFFF)] text-[var(--ws-ink,#1E293B)] shadow-[0_24px_48px_-16px_rgba(15,23,42,0.22)] animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-card-header,#F8FAFC)] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-[6px] border border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-surface,#FFFFFF)] text-[var(--ws-accent,#0369A1)]">
              <Edit3 className="h-4 w-4" />
            </span>
            <h2 className="font-display text-sm font-bold text-[var(--ws-ink,#1E293B)]">
              Ubah Nama Pohon Silsilah
            </h2>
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

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          {errorMsg && (
            <div className="flex items-start gap-2 rounded-[6px] border border-[#FDA4AF] bg-[#FFF1F2] p-3 text-xs text-[#9F1239]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#BE123C]" />
              <span className="font-body">{errorMsg}</span>
            </div>
          )}

          <div>
            <label className="font-display mb-1 block text-xs font-bold uppercase tracking-[0.04em] text-[var(--ws-ink-muted,#64748B)]">
              Nama Baru Pohon Keluarga *
            </label>
            <input
              type="text"
              required
              autoFocus
              value={namaSilsilah}
              onChange={(e) => setNamaSilsilah(e.target.value)}
              className="font-body w-full rounded-[6px] border border-[var(--ws-card-border,#CBD5E1)] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[var(--ws-ink,#1E293B)] focus:border-[var(--ws-accent,#0369A1)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--ws-focus-ring,#0284C7)]"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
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
              {loading ? 'Menyimpan...' : 'Simpan Nama'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
