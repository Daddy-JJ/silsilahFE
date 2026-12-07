import React from 'react';
import { GitBranch } from 'lucide-react';

export default function TreeStatsWidget({
  currentTree,
  treeName = 'Pohon Keluarga',
  members = [],
  pendingCount = 0,
  maxMembers = 30,
  onOpenUpgrade,
  onClose,
}) {
  const effectiveMaxMembers = currentTree?.max_members || maxMembers;
  const total = members.length;
  const maleCount = members.filter((m) => m.jenis_kelamin === 'L').length;
  const femaleCount = members.filter((m) => m.jenis_kelamin === 'P').length;
  const deceasedCount = members.filter((m) => Boolean(m.tanggal_wafat)).length;
  const livingCount = Math.max(0, total - deceasedCount);
  const remaining = Math.max(0, effectiveMaxMembers - total);

  const planCode =
    currentTree?.membership_plan ||
    (effectiveMaxMembers >= 200 ? 'DINASTI' : effectiveMaxMembers >= 100 ? 'KELUARGA_BESAR' : 'FREE');

  const isExpired =
    Boolean(currentTree?.is_expired) || currentTree?.membership_status === 'EXPIRED';

  const planBadge =
    isExpired
      ? { label: 'Kedaluwarsa', bg: '#D97706', text: '#FCFBF7' }
      : planCode === 'DINASTI'
      ? { label: 'Dinasti', bg: '#B95629', text: '#FCFBF7' }
      : planCode === 'KELUARGA_BESAR'
      ? { label: 'Keluarga Besar', bg: '#171D22', text: '#FCFBF7' }
      : { label: 'Dasar Gratis', bg: '#EDE8DC', text: '#171D22' };

  const expiryLabel = (() => {
    if (planCode === 'FREE') return 'Gratis Selamanya';
    if (currentTree?.membership_status === 'LIFETIME') return 'Aktif Selamanya';
    const raw = currentTree?.membership_expires_at || currentTree?.subscription_expires_at;
    if (!raw) return isExpired ? 'Masa aktif habis' : 'Aktif';
    const parsed = new Date(raw);
    if (Number.isNaN(parsed.getTime())) return 'Aktif';
    const formatted = parsed.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
    return isExpired ? `Habis ${formatted}` : `s.d. ${formatted}`;
  })();

  const progressPct = Math.min(100, Math.round((total / effectiveMaxMembers) * 100));

  return (
    <div
      className="w-72 sm:w-80 overflow-hidden rounded-[8px] border border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-surface,#FFFFFF)] p-4 shadow-[0_14px_32px_-12px_rgba(15,23,42,0.16)] animate-modal-in select-none"
      role="region"
      aria-label="Ringkasan Statistik Pohon"
    >
      <div className="mb-3 flex items-center justify-between gap-2 border-b border-[var(--ws-header-border,#E2E8F0)] pb-2.5">
        <div className="min-w-0">
          <p className="font-display truncate text-xs font-bold text-[var(--ws-ink,#1E293B)]">
            {treeName}
          </p>
          <p className="font-body text-[11px] text-[var(--ws-ink-muted,#64748B)]">
            Peran:{' '}
            <strong className="text-[var(--ws-ink,#1E293B)]">
              {currentTree?.role === 'ADMIN_UTAMA'
                ? 'Admin Utama'
                : currentTree?.role === 'KONTRIBUTOR'
                ? 'Kontributor'
                : 'Pembaca'}
            </strong>
          </p>
        </div>
        <span
          className="font-display shrink-0 rounded-[4px] px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.04em]"
          style={{ backgroundColor: planBadge.bg, color: planBadge.text }}
        >
          {planBadge.label}
        </span>
      </div>

      {/* Quota Bar */}
      <div className="mb-3.5">
        <div className="mb-1 flex items-center justify-between text-[11px]">
          <span className="font-body text-[var(--ws-ink-muted,#64748B)]">Kuota Anggota Terpakai</span>
          <span className="font-display tabular-nums font-bold text-[var(--ws-ink,#1E293B)]">
            {total} / {effectiveMaxMembers} ({remaining} tersisa)
          </span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full border border-[var(--ws-header-border,#E2E8F0)] bg-[var(--ws-surface-muted,#F1F5F9)]">
          <div
            className="h-full transition-all duration-300"
            style={{
              width: `${progressPct}%`,
              backgroundColor: progressPct >= 90 ? '#BE123C' : progressPct >= 75 ? '#D97706' : 'var(--ws-accent, #0369A1)',
            }}
          />
        </div>
      </div>

      {/* Unified Hairline Ledger Breakdown */}
      <div className="grid grid-cols-3 divide-x divide-[var(--ws-header-border,#E2E8F0)] overflow-hidden rounded-[6px] border border-[var(--ws-header-border,#E2E8F0)] bg-[var(--ws-surface-muted,#F1F5F9)] text-center">
        <div className="px-2 py-2">
          <p className="font-display tabular-nums text-base font-bold text-[#1D4ED8]">{maleCount}</p>
          <p className="font-body text-[10px] text-[var(--ws-ink-muted,#64748B)]">Laki-laki</p>
        </div>
        <div className="px-2 py-2">
          <p className="font-display tabular-nums text-base font-bold text-[#BE123C]">{femaleCount}</p>
          <p className="font-body text-[10px] text-[var(--ws-ink-muted,#64748B)]">Perempuan</p>
        </div>
        <div className="px-2 py-2">
          <p className="font-display tabular-nums text-base font-bold text-[#047857]">{livingCount}</p>
          <p className="font-body text-[10px] text-[var(--ws-ink-muted,#64748B)]">Masih Hidup</p>
        </div>
      </div>

      <div className="mt-3 space-y-1.5 border-t border-[var(--ws-header-border,#E2E8F0)] pt-2.5 text-[11px] text-[var(--ws-ink-muted,#64748B)]">
        <div className="flex items-center justify-between">
          <span className="font-body">Masa aktif paket</span>
          <span className={`font-display font-semibold tabular-nums ${isExpired ? 'text-[#B45309]' : 'text-[var(--ws-ink,#1E293B)]'}`}>
            {expiryLabel}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1">
            <GitBranch className="h-3 w-3 text-[var(--ws-ink-muted,#64748B)]" />
            <span>Usulan menunggu: <strong className="tabular-nums text-[var(--ws-ink,#1E293B)]">{pendingCount}</strong></span>
          </span>
          {onOpenUpgrade && (
            <button
              type="button"
              onClick={() => {
                onClose?.();
                onOpenUpgrade();
              }}
              className="font-display font-bold text-[var(--ws-accent,#0369A1)] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ws-focus-ring,#0284C7)] cursor-pointer"
            >
              {isExpired ? 'Perpanjang Paket' : 'Kelola Paket'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
