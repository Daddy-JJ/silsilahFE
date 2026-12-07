import React, { useState, useEffect, useCallback } from 'react';
import {
  X,
  Users,
  UserPlus,
  Mail,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  Crown,
  Edit3,
  Eye,
  Lock,
  Send,
  Trash2,
  Clock,
} from 'lucide-react';
import { api } from '../services/api';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';

export default function CollaboratorsModal({
  isOpen,
  onClose,
  currentTree,
  onCollaboratorAdded,
  onOpenLimitModal,
}) {
  const [collaborators, setCollaborators] = useState([]);
  const [pendingInvitations, setPendingInvitations] = useState([]);
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('KONTRIBUTOR');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [actionLoading, setActionLoading] = useState({});
  const [confirmRevokeId, setConfirmRevokeId] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useBodyScrollLock(isOpen);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const loadCollaborators = useCallback(async () => {
    if (!currentTree?.id) return;
    setFetching(true);
    try {
      const res = await api.trees.getCollaborators(currentTree.id);
      if (res.success && res.data) {
        if (Array.isArray(res.data)) {
          setCollaborators(res.data);
          setPendingInvitations([]);
        } else {
          setCollaborators(res.data.members || []);
          setPendingInvitations(res.data.pendingInvitations || []);
        }
      }
    } catch (err) {
      console.error('Gagal mengambil daftar kolaborator:', err);
    } finally {
      setFetching(false);
    }
  }, [currentTree?.id]);

  useEffect(() => {
    if (isOpen && currentTree?.id) {
      loadCollaborators();
      setErrorMsg('');
      setSuccessMsg('');
      setConfirmRevokeId(null);
    }
  }, [isOpen, currentTree?.id, loadCollaborators]);

  if (!isOpen || !currentTree) return null;

  const isAdminUtama = currentTree.role === 'ADMIN_UTAMA';
  const invitedCollaborators = collaborators.filter(
    (c) => c.role !== 'ADMIN_UTAMA' || c.user_id !== currentTree.created_by_user_id
  );
  const totalOccupiedSlots = invitedCollaborators.length + pendingInvitations.length;
  const maxCollaborators =
    currentTree?.max_collaborators ??
    (currentTree?.membership_plan === 'DINASTI'
      ? 5
      : currentTree?.membership_plan === 'KELUARGA_BESAR'
      ? 3
      : 1);
  const isLimitReached = totalOccupiedSlots >= maxCollaborators;

  const handleInvite = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;

    if (isLimitReached) {
      if (onOpenLimitModal) {
        onOpenLimitModal('COLLABORATOR_LIMIT');
      } else {
        setErrorMsg(
          `Kuota kolaborator sudah penuh (${totalOccupiedSlots}/${maxCollaborators}). Upgrade paket untuk kuota lebih besar.`
        );
      }
      return;
    }

    setLoading(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const res = await api.trees.addCollaborator(currentTree.id, {
        targetUserEmail: email.trim(),
        role,
      });

      if (res.success) {
        const readableRole = role === 'KONTRIBUTOR' ? 'Kontributor' : 'Pembaca';
        setSuccessMsg(res.message || `Berhasil mengundang "${email.trim()}" sebagai ${readableRole}.`);
        setEmail('');
        await loadCollaborators();
        onCollaboratorAdded?.();
      }
    } catch (err) {
      if (
        err.message &&
        (err.message.includes('FITUR FASE') ||
          err.message.includes('Batas') ||
          err.message.includes('kuota') ||
          err.message.includes('maksimal'))
      ) {
        if (onOpenLimitModal) {
          onOpenLimitModal('COLLABORATOR_LIMIT', err.message);
        } else {
          setErrorMsg(err.message);
        }
      } else {
        setErrorMsg(err.message || 'Gagal mengundang kolaborator.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async (invitationId, recipientEmail) => {
    setActionLoading((prev) => ({ ...prev, [invitationId]: 'resend' }));
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const res = await api.trees.resendInvitation(currentTree.id, invitationId);
      if (res.success) {
        setSuccessMsg(res.message || `Undangan berhasil dikirim ulang ke "${recipientEmail}".`);
      }
    } catch (err) {
      setErrorMsg(err.message || `Gagal mengirim ulang undangan ke ${recipientEmail}.`);
    } finally {
      setActionLoading((prev) => ({ ...prev, [invitationId]: null }));
    }
  };

  const handleRevoke = async (invitationId, recipientEmail) => {
    setActionLoading((prev) => ({ ...prev, [invitationId]: 'revoke' }));
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const res = await api.trees.revokeInvitation(currentTree.id, invitationId);
      if (res.success) {
        setSuccessMsg(res.message || `Undangan untuk "${recipientEmail}" telah dibatalkan.`);
        setConfirmRevokeId(null);
        await loadCollaborators();
        onCollaboratorAdded?.();
      }
    } catch (err) {
      setErrorMsg(err.message || `Gagal membatalkan undangan untuk ${recipientEmail}.`);
    } finally {
      setActionLoading((prev) => ({ ...prev, [invitationId]: null }));
    }
  };

  return (
    <div
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="collaborators-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/45 p-4 backdrop-blur-[1px]"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[88vh] w-full max-w-lg flex-col overflow-hidden rounded-[10px] border border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-surface,#FFFFFF)] text-[var(--ws-ink,#1E293B)] shadow-[0_24px_48px_-16px_rgba(15,23,42,0.22)] animate-modal-in"
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-card-header,#F8FAFC)] px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-[6px] border border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-surface,#FFFFFF)] text-[var(--ws-accent,#0369A1)]">
              <Users className="h-4 w-4" />
            </span>
            <div>
              <h2 id="collaborators-modal-title" className="font-display text-sm font-bold text-[var(--ws-ink,#1E293B)] sm:text-base">
                Kolaborator Keluarga
              </h2>
              <p className="font-body max-w-[260px] truncate text-[11px] text-[var(--ws-ink-muted,#64748B)]">
                {currentTree.nama_silsilah}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`font-mono tabular-nums rounded-[4px] border px-2 py-1 text-[10px] font-bold ${
                isLimitReached
                  ? 'border-[#D97706] bg-[#FEF3C7] text-[#92400E]'
                  : 'border-[#86EFAC] bg-[#F0FDF4] text-[#047857]'
              }`}
            >
              SLOT: {totalOccupiedSlots}/{maxCollaborators}
            </span>
            <button
              type="button"
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-[6px] border border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-surface,#FFFFFF)] text-[var(--ws-ink,#1E293B)] transition hover:bg-[var(--ws-surface-muted,#F1F5F9)] cursor-pointer"
              aria-label="Tutup modal kolaborator"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          {errorMsg && (
            <div className="flex items-start gap-2 rounded-[6px] border border-[#FDA4AF] bg-[#FFF1F2] p-3 text-xs text-[#9F1239]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#BE123C]" />
              <span className="font-body">{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="flex items-start gap-2 rounded-[6px] border border-[#86EFAC] bg-[#F0FDF4] p-3 text-xs text-[#047857]">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span className="font-body">{successMsg}</span>
            </div>
          )}

          {/* Form Undang Kolaborator */}
          {isAdminUtama ? (
            <form
              onSubmit={handleInvite}
              className="space-y-3 rounded-[8px] border border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-card-header,#F8FAFC)] p-4"
            >
              <div className="flex items-center justify-between">
                <span className="font-display flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.05em] text-[var(--ws-ink,#1E293B)]">
                  <UserPlus className="h-3.5 w-3.5 text-[var(--ws-accent,#0369A1)]" />
                  <span>Undang Kerabat via Email</span>
                </span>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                <div className="relative sm:col-span-7">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--ws-ink-muted,#64748B)]" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="email-kerabat@contoh.id"
                    disabled={isLimitReached}
                    className="font-body w-full rounded-[6px] border border-[var(--ws-card-border,#CBD5E1)] bg-[#FFFFFF] py-2 pl-8 pr-3 text-xs text-[var(--ws-ink,#1E293B)] focus:border-[var(--ws-accent,#0369A1)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--ws-focus-ring,#0284C7)] disabled:bg-[var(--ws-surface-muted,#F1F5F9)]"
                  />
                </div>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  disabled={isLimitReached}
                  className="font-body sm:col-span-5 rounded-[6px] border border-[var(--ws-card-border,#CBD5E1)] bg-[#FFFFFF] px-2.5 py-2 text-xs text-[var(--ws-ink,#1E293B)] focus:border-[var(--ws-accent,#0369A1)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--ws-focus-ring,#0284C7)] disabled:bg-[var(--ws-surface-muted,#F1F5F9)]"
                >
                  <option value="KONTRIBUTOR">Kontributor (Usul Edit)</option>
                  <option value="VIEWER">Pembaca (Lihat Saja)</option>
                </select>
              </div>

              {isLimitReached ? (
                <button
                  type="button"
                  onClick={() => onOpenLimitModal?.('COLLABORATOR_LIMIT')}
                  className="font-display flex w-full items-center justify-center gap-1.5 rounded-[6px] border border-[#D97706] bg-[#FEF3C7] py-2.5 text-xs font-bold text-[#92400E] hover:bg-[#FDE68A] cursor-pointer"
                >
                  <Lock className="h-3.5 w-3.5" />
                  <span>Slot Kolaborator Penuh ({totalOccupiedSlots}/{maxCollaborators}) — Tambah Kuota</span>
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={loading}
                  className="font-display flex w-full items-center justify-center gap-1.5 rounded-[6px] bg-[var(--ws-accent,#0369A1)] py-2.5 text-xs font-bold text-[#FFFFFF] transition hover:bg-[var(--ws-accent-hover,#075985)] disabled:opacity-50 cursor-pointer shadow-xs"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>{loading ? 'Mengirim Undangan...' : 'Kirim Tautan Undangan'}</span>
                </button>
              )}
            </form>
          ) : (
            <div className="flex items-start gap-2.5 rounded-[6px] border border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-card-header,#F8FAFC)] p-3.5 text-xs text-[var(--ws-ink-muted,#64748B)]">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#1D4ED8]" />
              <p className="font-body m-0">
                Hanya <strong className="text-[var(--ws-ink,#1E293B)]">Admin Utama</strong> pohon keluarga ini yang dapat mengundang atau mencabut akses kolaborator.
              </p>
            </div>
          )}

          {/* Active Collaborators List */}
          <div>
            <h3 className="font-display mb-2.5 text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--ws-ink-muted,#64748B)]">
              Anggota Akses Aktif ({collaborators.length})
            </h3>
            {fetching ? (
              <p className="font-body py-4 text-center text-xs text-[var(--ws-ink-muted,#64748B)]">Memuat daftar akses...</p>
            ) : (
              <div className="space-y-2">
                {collaborators.map((c) => {
                  const RoleIcon =
                    c.role === 'ADMIN_UTAMA' ? Crown : c.role === 'KONTRIBUTOR' ? Edit3 : Eye;
                  return (
                    <div
                      key={c.user_id || c.email}
                      className="flex items-center justify-between gap-3 rounded-[6px] border border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-surface,#FFFFFF)] p-3 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-display truncate font-bold text-[var(--ws-ink,#1E293B)]">
                          {c.nama_lengkap || c.email}
                        </p>
                        <p className="font-body truncate text-[11px] text-[var(--ws-ink-muted,#64748B)]">{c.email}</p>
                      </div>
                      <span
                        className={`font-display inline-flex shrink-0 items-center gap-1 rounded-[4px] border px-2 py-1 text-[10px] font-bold ${
                          c.role === 'ADMIN_UTAMA'
                            ? 'border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-accent-soft,#E0F2FE)] text-[var(--ws-accent-soft-text,#075985)]'
                            : c.role === 'KONTRIBUTOR'
                            ? 'border-[#93C5FD] bg-[#EFF6FF] text-[#1D4ED8]'
                            : 'border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-surface-muted,#F1F5F9)] text-[var(--ws-ink-muted,#64748B)]'
                        }`}
                      >
                        <RoleIcon className="h-3 w-3" />
                        <span>
                          {c.role === 'ADMIN_UTAMA'
                            ? 'Admin Utama'
                            : c.role === 'KONTRIBUTOR'
                            ? 'Kontributor'
                            : 'Pembaca'}
                        </span>
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Pending Invitations */}
          {pendingInvitations.length > 0 && (
            <div>
              <h3 className="font-display mb-2.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.06em] text-[#4A5259]">
                <Clock className="h-3.5 w-3.5 text-[#D97706]" />
                <span>Undangan Menunggu Konfirmasi ({pendingInvitations.length})</span>
              </h3>
              <div className="space-y-2">
                {pendingInvitations.map((inv) => {
                  const isResending = actionLoading[inv.id] === 'resend';
                  const isRevoking = actionLoading[inv.id] === 'revoke';
                  const isConfirmingRevoke = confirmRevokeId === inv.id;

                  return (
                    <div
                      key={inv.id}
                      className="flex flex-col gap-2 rounded-[5px] border border-[#D97706]/35 bg-[#FEF7EC] p-3 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-display truncate font-bold text-[#171D22]">
                            {inv.email}
                          </p>
                          <p className="font-body text-[10px] text-[#92400E]">
                            Peran undangan:{' '}
                            <strong>
                              {inv.role === 'KONTRIBUTOR' ? 'Kontributor' : 'Pembaca'}
                            </strong>
                          </p>
                        </div>

                        {isAdminUtama && !isConfirmingRevoke && (
                          <div className="flex shrink-0 items-center gap-1.5">
                            <button
                              type="button"
                              disabled={isResending || isRevoking}
                              onClick={() => handleResend(inv.id, inv.email)}
                              className="font-display rounded-[4px] border border-[#171D22]/25 bg-[#FCFBF7] px-2.5 py-1 text-[10px] font-bold text-[#171D22] hover:bg-[#EDE8DC] disabled:opacity-50 cursor-pointer"
                            >
                              {isResending ? 'Mengirim...' : 'Kirim Ulang'}
                            </button>
                            <button
                              type="button"
                              disabled={isResending || isRevoking}
                              onClick={() => setConfirmRevokeId(inv.id)}
                              className="font-display inline-flex items-center gap-1 rounded-[4px] border border-[#BE123C]/40 bg-[#FCFBF7] px-2 py-1 text-[10px] font-bold text-[#BE123C] hover:bg-[#FFF1F2] cursor-pointer"
                            >
                              <Trash2 className="h-3 w-3" />
                              <span>Batalkan</span>
                            </button>
                          </div>
                        )}
                      </div>

                      {isAdminUtama && isConfirmingRevoke && (
                        <div className="flex items-center justify-between gap-2 border-t border-[#D97706]/25 pt-2">
                          <span className="font-body text-[11px] font-medium text-[#9F1239]">
                            Batalkan undangan untuk {inv.email}?
                          </span>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              disabled={isRevoking}
                              onClick={() => handleRevoke(inv.id, inv.email)}
                              className="font-display rounded bg-[#BE123C] px-2.5 py-1 text-[10px] font-bold text-[#FCFBF7] hover:bg-[#9F1239] cursor-pointer"
                            >
                              {isRevoking ? 'Membatalkan...' : 'Ya, Batalkan'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmRevokeId(null)}
                              className="font-display rounded border border-[#171D22]/25 bg-[#FCFBF7] px-2.5 py-1 text-[10px] font-semibold text-[#171D22] hover:bg-[#EDE8DC] cursor-pointer"
                            >
                              Tutup
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
