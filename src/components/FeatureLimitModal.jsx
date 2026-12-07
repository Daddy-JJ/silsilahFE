import React, { useEffect } from 'react';
import { X, Crown, AlertCircle, CheckCircle2, Lock, ArrowRight, Users } from 'lucide-react';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';

export default function FeatureLimitModal({
  isOpen,
  onClose,
  limitType = 'TREE_LIMIT',
  customMessage = '',
  currentTree = null,
  onOpenUpgrade,
  onOpenCollaborators,
}) {
  useBodyScrollLock(isOpen);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const planCode = currentTree?.membership_plan || 'FREE';
  const maxMembers = Number(currentTree?.max_members || 30);
  const maxTrees = Number(
    currentTree?.max_trees || (planCode === 'DINASTI' ? 4 : planCode === 'KELUARGA_BESAR' ? 2 : 1)
  );
  const maxCollaborators = Number(
    currentTree?.max_collaborators ||
      (planCode === 'DINASTI' ? 5 : planCode === 'KELUARGA_BESAR' ? 3 : 1)
  );
  const planLabel =
    currentTree?.plan_name ||
    (planCode === 'DINASTI'
      ? 'Paket Dinasti'
      : planCode === 'KELUARGA_BESAR'
      ? 'Paket Keluarga Besar'
      : 'Dasar Gratis');

  const getLimitDetails = () => {
    switch (limitType) {
      case 'TREE_LIMIT':
        return {
          title: 'Batas Jumlah Pohon Keluarga Tercapai',
          detailDesc:
            planCode === 'DINASTI'
              ? `Paket aktif (${planLabel}) saat ini sudah menggunakan batas maksimal ${maxTrees} pohon keluarga paralel.`
              : `Paket aktif Anda (${planLabel}) mencakup hingga ${maxTrees} pohon keluarga. Tingkatkan ke Keluarga Besar (2 pohon) atau Dinasti (4 pohon) untuk menambah trah lain.`,
          currentLimit: `${planLabel}: Maks. ${maxTrees} Pohon`,
          upgradeBenefit:
            planCode === 'DINASTI'
              ? 'Kelola arsip antar-pohon yang ada atau tinjau pohon tak terpakai.'
              : planCode === 'KELUARGA_BESAR'
              ? 'Hingga 4 Pohon Keluarga + 200 Anggota di Paket Dinasti'
              : 'Hingga 2 Pohon (Keluarga Besar) atau 4 Pohon (Dinasti)',
        };
      case 'COLLABORATOR_LIMIT':
        return {
          title: 'Slot Kolaborator Sudah Penuh',
          detailDesc:
            `Kuota undangan kolaborator pada pohon ini telah memenuhi batas ${maxCollaborators} slot paket ${planLabel}. Anda bisa mencabut akses undangan lama atau meningkatkan kapasitas kolaborasi.`,
          currentLimit: `${planLabel}: Maks. ${maxCollaborators} Kolaborator`,
          upgradeBenefit:
            planCode === 'DINASTI'
              ? 'Cabut kolaborator atau undangan tertunda yang sudah tidak aktif.'
              : planCode === 'KELUARGA_BESAR'
              ? 'Hingga 5 Kolaborator dengan delegasi peran di Paket Dinasti'
              : 'Hingga 3 Kolaborator (Keluarga Besar) atau 5 Kolaborator (Dinasti)',
        };
      case 'NODE_LIMIT':
      default:
        return {
          title: 'Kapasitas Anggota Keluarga Penuh',
          detailDesc:
            `Jumlah anggota pada pohon ini telah mencapai batas ${maxMembers} jiwa (${planLabel}). Tingkatkan paket agar penambahan pasangan dan keturunan tetap berlanjut.`,
          currentLimit: `${planLabel}: Maks. ${maxMembers} Anggota`,
          upgradeBenefit:
            planCode === 'DINASTI'
              ? 'Pohon telah berada pada batas paket Dinasti (200 anggota).'
              : planCode === 'KELUARGA_BESAR'
              ? 'Hingga 200 Anggota per pohon di Paket Dinasti'
              : '100 Anggota (Keluarga Besar) hingga 200 Anggota (Dinasti)',
        };
    }
  };

  const details = getLimitDetails();
  const showCollaboratorShortcut = limitType === 'COLLABORATOR_LIMIT' && Boolean(onOpenCollaborators);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/45 p-4 backdrop-blur-[1px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Informasi Batas Kuota Layanan"
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-[10px] border border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-surface,#FFFFFF)] text-[var(--ws-ink,#1E293B)] shadow-[0_24px_48px_-16px_rgba(15,23,42,0.22)] animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-card-header,#F8FAFC)] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-[6px] border border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-surface,#FFFFFF)] text-[#D97706]">
              <Lock className="h-4 w-4" />
            </span>
            <h2 className="font-display text-sm font-bold text-[var(--ws-ink,#1E293B)]">
              {details.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-[6px] border border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-surface,#FFFFFF)] text-[var(--ws-ink,#1E293B)] transition hover:bg-[var(--ws-surface-muted,#F1F5F9)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ws-focus-ring,#0284C7)] cursor-pointer"
            aria-label="Tutup dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-5 text-xs leading-relaxed">
          <div className="flex items-start gap-2.5 rounded-[6px] border border-[#F59E0B]/40 bg-[#FFFBEB] p-3.5 text-[#92400E]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" />
            <p className="font-body m-0">{customMessage || details.detailDesc}</p>
          </div>

          <div className="space-y-2 rounded-[8px] border border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-card-header,#F8FAFC)] p-4">
            <div className="flex items-center justify-between gap-2 border-b border-[var(--ws-card-border,#CBD5E1)] pb-2">
              <span className="font-body text-[var(--ws-ink-muted,#64748B)]">Status Saat Ini</span>
              <span className="font-display tabular-nums font-bold text-[var(--ws-ink,#1E293B)] text-right">
                {details.currentLimit}
              </span>
            </div>
            <div className="flex items-start gap-2 pt-1">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#047857]" />
              <div>
                <p className="font-display font-bold text-[var(--ws-ink,#1E293B)]">Opsi Kapasitas Lanjutan</p>
                <p className="font-body text-[var(--ws-ink-muted,#64748B)]">{details.upgradeBenefit}</p>
              </div>
            </div>
          </div>

          <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row">
            {showCollaboratorShortcut ? (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenCollaborators();
                }}
                className="font-display flex flex-1 items-center justify-center gap-1.5 rounded-[6px] border border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-surface-muted,#F1F5F9)] py-2.5 text-xs font-bold text-[var(--ws-ink,#1E293B)] hover:bg-[var(--ws-surface-hover,#F8FAFC)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ws-focus-ring,#0284C7)] cursor-pointer"
              >
                <Users className="h-3.5 w-3.5 text-[var(--ws-ink-muted,#64748B)]" />
                <span>Kelola Kolaborator</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onClose}
                className="font-display flex-1 rounded-[6px] border border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-surface-muted,#F1F5F9)] py-2.5 text-xs font-bold text-[var(--ws-ink,#1E293B)] hover:bg-[var(--ws-surface-hover,#F8FAFC)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ws-focus-ring,#0284C7)] cursor-pointer"
              >
                Tutup
              </button>
            )}
            {onOpenUpgrade && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenUpgrade();
                }}
                className="font-display flex flex-1 items-center justify-center gap-1.5 rounded-[6px] bg-[var(--ws-accent,#0369A1)] py-2.5 text-xs font-bold text-[#FFFFFF] transition hover:bg-[var(--ws-accent-hover,#075985)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ws-focus-ring,#0284C7)] cursor-pointer shadow-xs"
              >
                <Crown className="h-3.5 w-3.5" />
                <span>{planCode === 'DINASTI' ? 'Lihat Detail Paket' : 'Lihat Paket & Upgrade'}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
