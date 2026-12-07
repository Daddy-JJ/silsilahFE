import React, { useState, useEffect } from 'react';
import { X, Check, AlertCircle, RefreshCw, ArrowRight, FileCheck2 } from 'lucide-react';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';

const FIELD_LABELS = {
  nama_lengkap: 'Nama Lengkap',
  jenis_kelamin: 'Jenis Kelamin',
  tanggal_lahir: 'Tanggal Lahir',
  tanggal_wafat: 'Tanggal Wafat',
  ayah_id: 'Ayah Kandung',
  ibu_id: 'Ibu Kandung',
  foto_profil: 'Foto Profil',
};

export default function PendingApprovalsModal({
  isOpen,
  onClose,
  approvals = [],
  members = [],
  userRole,
  onResolve,
  onRefresh,
}) {
  const [loadingId, setLoadingId] = useState(null);
  const [reviewNotes, setReviewNotes] = useState({});
  const [errorMsg, setErrorMsg] = useState('');

  useBodyScrollLock(isOpen);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isAdmin = userRole === 'ADMIN_UTAMA';

  const resolveMemberName = (id) => {
    if (!id) return 'Tidak ditentukan';
    const found = members.find((m) => m.id === id);
    return found ? found.nama_lengkap : id;
  };

  const formatFieldValue = (key, value) => {
    if (value === null || value === undefined || value === '') return 'Kosong';
    if (key === 'jenis_kelamin') return value === 'L' ? 'Laki-laki (L)' : 'Perempuan (P)';
    if (key === 'ayah_id' || key === 'ibu_id') return resolveMemberName(value);
    if (key === 'tanggal_lahir' || key === 'tanggal_wafat') return String(value).split('T')[0];
    if (key === 'foto_profil') return String(value).startsWith('data:') ? 'Gambar unggahan lokal' : String(value);
    return String(value);
  };

  const getDiffRows = (item) => {
    const patch = item.patch_data && typeof item.patch_data === 'object' ? item.patch_data : {};
    const targetMember = members.find((m) => m.id === item.target_member_id);

    return Object.entries(patch).map(([key, nextVal]) => ({
      key,
      label: FIELD_LABELS[key] || key,
      prevText: targetMember ? formatFieldValue(key, targetMember[key]) : '—',
      nextText: formatFieldValue(key, nextVal),
    }));
  };

  const handleAction = async (approvalId, action) => {
    setLoadingId(approvalId);
    setErrorMsg('');
    try {
      await onResolve(approvalId, action, reviewNotes[approvalId] || '');
    } catch (err) {
      setErrorMsg(err.message || `Gagal memproses keputusan (${action}).`);
    } finally {
      setLoadingId(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/45 p-4 backdrop-blur-[1px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Antrean Peninjauan Usulan Edit"
    >
      <div
        className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-[10px] border border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-surface,#FFFFFF)] text-[var(--ws-ink,#1E293B)] shadow-[0_24px_48px_-16px_rgba(15,23,42,0.22)] animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-card-header,#F8FAFC)] px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-[6px] border border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-surface,#FFFFFF)] text-[var(--ws-accent,#0369A1)]">
              <FileCheck2 className="h-4 w-4" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-display text-sm font-bold text-[var(--ws-ink,#1E293B)] sm:text-base">
                  Antrean Peninjauan Usulan Edit
                </h2>
                <span className="font-mono tabular-nums rounded-full bg-[var(--ws-accent,#0369A1)] px-2 py-0.5 text-[10px] font-bold text-[#FFFFFF]">
                  {approvals.length}
                </span>
              </div>
              <p className="font-body text-[11px] text-[var(--ws-ink-muted,#64748B)]">
                Periksa perbandingan usulan dari kerabat sebelum diterapkan ke bagan utama.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onRefresh}
              className="flex h-8 w-8 items-center justify-center rounded-[6px] border border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-surface,#FFFFFF)] text-[var(--ws-ink,#1E293B)] transition hover:bg-[var(--ws-surface-muted,#F1F5F9)] cursor-pointer"
              title="Muat ulang daftar usulan"
              aria-label="Muat ulang daftar usulan"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-[6px] border border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-surface,#FFFFFF)] text-[var(--ws-ink,#1E293B)] transition hover:bg-[var(--ws-surface-muted,#F1F5F9)] cursor-pointer"
              aria-label="Tutup antrean persetujuan"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {errorMsg && (
            <div className="flex items-start gap-2 rounded-[6px] border border-[#FDA4AF] bg-[#FFF1F2] p-3 text-xs text-[#9F1239]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#BE123C]" />
              <span className="font-body">{errorMsg}</span>
            </div>
          )}

          {approvals.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-[8px] border border-dashed border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-surface-muted,#F1F5F9)]/70 py-12 text-center">
              <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full border border-[#86EFAC] bg-[#F0FDF4] text-[#047857]">
                <Check className="h-5 w-5" />
              </div>
              <p className="font-display text-sm font-bold text-[var(--ws-ink,#1E293B)]">Antrean Bersih</p>
              <p className="font-body mt-1 max-w-xs text-xs text-[var(--ws-ink-muted,#64748B)]">
                Belum ada usulan pembaruan data anggota keluarga yang menunggu persetujuan.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {approvals.map((item) => {
                const diffRows = getDiffRows(item);
                const resolvedTarget =
                  item.target_member_name || resolveMemberName(item.target_member_id);

                return (
                  <div
                    key={item.id}
                    className="overflow-hidden rounded-[8px] border border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-surface,#FFFFFF)]"
                  >
                    {/* Card Header */}
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-card-header,#F8FAFC)] px-4 py-3">
                      <div className="min-w-0">
                        <p className="font-display truncate text-xs font-bold text-[var(--ws-ink,#1E293B)] sm:text-sm">
                          Target: {resolvedTarget}
                        </p>
                        <p className="font-body mt-0.5 text-[11px] text-[var(--ws-ink-muted,#64748B)]">
                          Diusulkan oleh <strong className="text-[var(--ws-ink,#1E293B)]">{item.proposed_by_name}</strong> ({item.proposed_by_email})
                        </p>
                      </div>
                      <span className="font-mono tabular-nums rounded-[4px] border border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-surface,#FFFFFF)] px-2 py-0.5 text-[10px] font-bold text-[var(--ws-ink-muted,#64748B)]">
                        TARGET v{item.target_version}
                      </span>
                    </div>

                    {/* Human-Readable Comparison Table */}
                    <div className="p-4">
                      <div className="overflow-hidden rounded-[6px] border border-[var(--ws-card-border,#CBD5E1)]">
                        <table className="w-full border-collapse text-left text-xs">
                          <thead className="bg-[var(--ws-surface-muted,#F1F5F9)] text-[10px] font-bold uppercase tracking-[0.04em] text-[var(--ws-ink-muted,#64748B)]">
                            <tr>
                              <th className="font-display border-b border-[var(--ws-card-border,#CBD5E1)] px-3 py-2">Data Diubah</th>
                              <th className="font-display border-b border-[var(--ws-card-border,#CBD5E1)] px-3 py-2">Data Saat Ini</th>
                              <th className="font-display border-b border-[var(--ws-card-border,#CBD5E1)] px-3 py-2">Usulan Baru</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[var(--ws-card-border,#CBD5E1)]/60 bg-[var(--ws-surface,#FFFFFF)]">
                            {diffRows.map((row) => (
                              <tr key={row.key}>
                                <td className="font-display px-3 py-2 font-semibold text-[var(--ws-ink,#1E293B)]">
                                  {row.label}
                                </td>
                                <td className="font-body px-3 py-2 text-[var(--ws-ink-muted,#64748B)]">
                                  {row.prevText}
                                </td>
                                <td className="font-body px-3 py-2 font-semibold text-[var(--ws-accent,#0369A1)]">
                                  <span className="inline-flex items-center gap-1.5">
                                    <ArrowRight className="h-3 w-3 shrink-0 text-[var(--ws-accent,#0369A1)]" />
                                    <span>{row.nextText}</span>
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      {/* Admin Decision Controls */}
                      {isAdmin ? (
                        <div className="mt-4 space-y-2.5 border-t border-[var(--ws-card-border,#CBD5E1)] pt-3.5">
                          <input
                            type="text"
                            placeholder="Catatan peninjau (opsional, misalnya: Tanggal sesuai KK)"
                            value={reviewNotes[item.id] || ''}
                            onChange={(e) =>
                              setReviewNotes({ ...reviewNotes, [item.id]: e.target.value })
                            }
                            className="font-body w-full rounded-[6px] border border-[var(--ws-card-border,#CBD5E1)] bg-[#FFFFFF] px-3 py-2 text-xs text-[var(--ws-ink,#1E293B)] focus:border-[var(--ws-accent,#0369A1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ws-focus-ring,#0284C7)]"
                          />
                          <div className="flex flex-wrap justify-end gap-2">
                            <button
                              type="button"
                              disabled={loadingId === item.id}
                              onClick={() => handleAction(item.id, 'REJECTED')}
                              className="font-display rounded-[6px] border border-[#FDA4AF] bg-[var(--ws-surface,#FFFFFF)] px-3.5 py-2 text-xs font-bold text-[#BE123C] transition hover:bg-[#FFF1F2] disabled:opacity-50 cursor-pointer"
                            >
                              {loadingId === item.id ? '...' : 'Tolak Usulan'}
                            </button>
                            <button
                              type="button"
                              disabled={loadingId === item.id}
                              onClick={() => handleAction(item.id, 'APPROVED')}
                              className="font-display rounded-[6px] bg-[#047857] px-4 py-2 text-xs font-bold text-[#FFFFFF] transition hover:bg-[#065F46] disabled:opacity-50 cursor-pointer shadow-xs"
                            >
                              {loadingId === item.id ? 'Mengesahkan...' : 'Setujui & Terapkan'}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="mt-3 rounded-[6px] border border-[#F59E0B]/40 bg-[#FFFBEB] px-3 py-2 text-center text-[11px] font-semibold text-[#92400E]">
                          Menunggu tinjauan Admin Utama pohon keluarga ini.
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
