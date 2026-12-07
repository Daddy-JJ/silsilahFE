import React, { useState, useEffect } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Calendar,
  ChevronDown,
  ChevronUp,
  Edit2,
  GitBranch,
  Heart,
  Link2,
  Plus,
  Trash2,
  Unlink,
  User,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { getAllSpouses } from '../utils/marriageUtils';
import { sortChildrenByOrder, saveChildOrder } from '../utils/orderUtils';
import { formatArchivalDate } from '../utils/dateUtils';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';

const DEFAULT_VISIBLE_CHILDREN = 2;

export default function MemberProfileDrawer({
  isOpen,
  onClose,
  member,
  allMembers = [],
  marriages = [],
  treeId,
  userRole = 'VIEWER',
  onEditMember,
  onAddChild,
  onAddSpouse,
  onDeleteMember,
  onSelectMember,
  onReorderChildren,
  onLinkSpouse,
  onUnlinkSpouse,
  highlightedMemberId = null,
  onToggleHighlight,
}) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmUnlinkId, setConfirmUnlinkId] = useState(null);
  const [selectedSpouseToLink, setSelectedSpouseToLink] = useState('');
  const [linking, setLinking] = useState(false);
  const [showAllChildren, setShowAllChildren] = useState(false);

  useBodyScrollLock(isOpen);

  useEffect(() => {
    setConfirmDelete(false);
    setConfirmUnlinkId(null);
    setSelectedSpouseToLink('');
    setShowAllChildren(false);
  }, [member?.id, isOpen]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !member) return null;

  const isAdmin = userRole === 'ADMIN_UTAMA';
  const canEdit = ['ADMIN_UTAMA', 'KONTRIBUTOR'].includes(userRole);
  const isMale = member.jenis_kelamin === 'L';
  const isHighlighted = highlightedMemberId === member.id;

  const ayah = allMembers.find((m) => m.id === member.ayah_id) || null;
  const ibu = allMembers.find((m) => m.id === member.ibu_id) || null;

  const allSpouses = getAllSpouses(member.id, allMembers, marriages);
  const currentSpouseIds = new Set(allSpouses.map((s) => s.spouse.id));
  const eligibleSpouses = allMembers.filter(
    (m) =>
      m.id !== member.id &&
      m.jenis_kelamin !== member.jenis_kelamin &&
      !currentSpouseIds.has(m.id) &&
      m.id !== member.ayah_id &&
      m.id !== member.ibu_id &&
      m.ayah_id !== member.id &&
      m.ibu_id !== member.id
  );

  const rawChildren = allMembers.filter(
    (m) => m.ayah_id === member.id || m.ibu_id === member.id
  );
  const children = sortChildrenByOrder(rawChildren, treeId, member.id);
  const visibleChildren = showAllChildren
    ? children
    : children.slice(0, DEFAULT_VISIBLE_CHILDREN);

  const siblings = allMembers.filter(
    (m) =>
      m.id !== member.id &&
      ((member.ayah_id && m.ayah_id === member.ayah_id) ||
        (member.ibu_id && m.ibu_id === member.ibu_id))
  );

  const formatDate = (iso) => formatArchivalDate(iso, 'Tidak tercatat');

  const handleLinkExistingSpouse = async () => {
    if (!selectedSpouseToLink || !onLinkSpouse) return;
    setLinking(true);
    try {
      await onLinkSpouse(member.id, selectedSpouseToLink);
      setSelectedSpouseToLink('');
    } finally {
      setLinking(false);
    }
  };

  const handleConfirmUnlink = async (marriageId) => {
    if (!marriageId || !onUnlinkSpouse) return;
    await onUnlinkSpouse(marriageId);
    setConfirmUnlinkId(null);
  };

  const handleMoveChild = (e, index, direction) => {
    e.stopPropagation();
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= children.length) return;
    const reordered = [...children];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIdx, 0, moved);
    const orderedIds = reordered.map((c) => c.id);
    saveChildOrder(treeId, member.id, orderedIds);
    onReorderChildren?.();
  };

  const handleDelete = () => {
    if (onDeleteMember) onDeleteMember(member.id);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#0F172A]/40 backdrop-blur-[1px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Profil ${member.nama_lengkap}`}
    >
      <aside
        className="flex h-full w-full max-w-md flex-col overflow-hidden border-l border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-surface,#FFFFFF)] text-[var(--ws-ink,#1E293B)] shadow-[-16px_0_40px_-16px_rgba(15,23,42,0.2)] animate-drawer-in-right"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="flex shrink-0 items-center justify-between border-b border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-card-header,#F8FAFC)] px-5 py-3.5">
          <div className="flex items-center gap-2">
            <span
              className={`font-display rounded-[4px] border px-2 py-0.5 text-[11px] font-bold ${
                isMale
                  ? 'border-[#93C5FD] bg-[#EFF6FF] text-[#1D4ED8]'
                  : 'border-[#FDA4AF] bg-[#FFF1F2] text-[#BE123C]'
              }`}
            >
              {isMale ? 'Laki-laki' : 'Perempuan'}
            </span>
            <span className="font-mono tabular-nums text-[11px] text-[var(--ws-ink-muted,#64748B)]">
              v{member.version || 1}
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            {onToggleHighlight && (
              <button
                type="button"
                onClick={() => onToggleHighlight(member.id)}
                className={`font-display inline-flex items-center gap-1 rounded-[5px] border px-2.5 py-1.5 text-[11px] font-bold transition cursor-pointer ${
                  isHighlighted
                    ? 'border-[var(--ws-accent,#0369A1)] bg-[var(--ws-accent,#0369A1)] text-[#FFFFFF]'
                    : 'border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-surface,#FFFFFF)] text-[var(--ws-ink,#1E293B)] hover:bg-[var(--ws-surface-muted,#F1F5F9)]'
                }`}
                title="Sorot jalur leluhur dan keturunan anggota ini di kanvas"
              >
                <GitBranch className="h-3.5 w-3.5" />
                <span>{isHighlighted ? 'Jalur Disorot' : 'Sorot Jalur'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-[5px] border border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-surface,#FFFFFF)] text-[var(--ws-ink,#1E293B)] transition hover:bg-[var(--ws-surface-muted,#F1F5F9)] cursor-pointer"
              aria-label="Tutup panel profil"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          {/* Identity Hero */}
          <div className="flex items-center gap-4 rounded-[8px] border border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-card-header,#F8FAFC)] p-4">
            <div
              className={`flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border ${
                isMale
                  ? 'border-[#93C5FD] bg-[#DBEAFE] text-[#1D4ED8]'
                  : 'border-[#FDA4AF] bg-[#FFE4E6] text-[#BE123C]'
              }`}
            >
              {member.foto_profil ? (
                <img
                  src={member.foto_profil}
                  alt={member.nama_lengkap}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="font-display text-2xl font-bold">
                  {member.nama_lengkap ? member.nama_lengkap.charAt(0).toUpperCase() : '?'}
                </span>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="font-display text-lg font-bold leading-snug text-[var(--ws-ink,#1E293B)]">
                {member.nama_lengkap}
              </h2>
              <div className="font-body tabular-nums mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--ws-ink-muted,#64748B)]">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-[var(--ws-accent,#0369A1)]" />
                  <span>Lahir: {formatDate(member.tanggal_lahir)}</span>
                </span>
                {member.tanggal_wafat && (
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-[var(--ws-ink-muted,#64748B)]" />
                    <span>Wafat: {formatDate(member.tanggal_wafat)}</span>
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Primary Actions Row */}
          {canEdit && (
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => onEditMember?.(member)}
                className="font-display flex items-center justify-center gap-1.5 rounded-[6px] border border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-surface,#FFFFFF)] py-2 text-xs font-semibold text-[var(--ws-ink,#1E293B)] transition hover:bg-[var(--ws-surface-muted,#F1F5F9)] cursor-pointer"
              >
                <Edit2 className="h-3.5 w-3.5 text-[var(--ws-ink-muted,#64748B)]" />
                <span>Ubah Data</span>
              </button>
              <button
                type="button"
                onClick={() => onAddSpouse?.(member)}
                className="font-display flex items-center justify-center gap-1.5 rounded-[6px] border border-[#F59E0B]/45 bg-[#FFFBEB] py-2 text-xs font-semibold text-[#B45309] transition hover:bg-[#FEF3C7] cursor-pointer"
              >
                <Heart className="h-3.5 w-3.5 text-[#D97706]" />
                <span>+ Pasangan</span>
              </button>
              <button
                type="button"
                onClick={() => onAddChild?.(member)}
                className="font-display flex items-center justify-center gap-1 rounded-[6px] bg-[var(--ws-accent,#0369A1)] py-2 text-xs font-semibold text-[#FFFFFF] transition hover:bg-[var(--ws-accent-hover,#075985)] cursor-pointer shadow-xs"
              >
                <Plus className="h-3.5 w-3.5 stroke-[2.4]" />
                <span>Anak</span>
              </button>
            </div>
          )}

          {/* Orang Tua Section */}
          <div>
            <h3 className="font-display mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--ws-ink-muted,#64748B)]">
              <UserCheck className="h-3.5 w-3.5 text-[var(--ws-accent,#0369A1)]" />
              <span>Orang Tua Kandung</span>
            </h3>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={!ayah}
                onClick={() => ayah && onSelectMember?.(ayah)}
                className={`rounded-[6px] border p-3 text-left transition ${
                  ayah
                    ? 'border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-surface,#FFFFFF)] hover:border-[var(--ws-accent,#0369A1)] cursor-pointer'
                    : 'border-dashed border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-surface-muted,#F1F5F9)]/70 text-[var(--ws-ink-muted,#64748B)] cursor-default'
                }`}
              >
                <span className="font-display block text-[10px] font-bold uppercase text-[#1D4ED8]">
                  Ayah
                </span>
                <span className="font-display mt-0.5 block truncate text-xs font-bold text-[var(--ws-ink,#1E293B)]">
                  {ayah ? ayah.nama_lengkap : 'Belum tercatat'}
                </span>
              </button>

              <button
                type="button"
                disabled={!ibu}
                onClick={() => ibu && onSelectMember?.(ibu)}
                className={`rounded-[6px] border p-3 text-left transition ${
                  ibu
                    ? 'border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-surface,#FFFFFF)] hover:border-[var(--ws-accent,#0369A1)] cursor-pointer'
                    : 'border-dashed border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-surface-muted,#F1F5F9)]/70 text-[var(--ws-ink-muted,#64748B)] cursor-default'
                }`}
              >
                <span className="font-display block text-[10px] font-bold uppercase text-[#BE123C]">
                  Ibu
                </span>
                <span className="font-display mt-0.5 block truncate text-xs font-bold text-[var(--ws-ink,#1E293B)]">
                  {ibu ? ibu.nama_lengkap : 'Belum tercatat'}
                </span>
              </button>
            </div>
          </div>

          {/* Pasangan & Perkawinan */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <h3 className="font-display flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--ws-ink-muted,#64748B)]">
                <Heart className="h-3.5 w-3.5 text-[#D97706]" />
                <span>Pasangan ({allSpouses.length})</span>
              </h3>
              {canEdit && (
                <button
                  type="button"
                  onClick={() => onAddSpouse?.(member)}
                  className="font-display text-[11px] font-bold text-[var(--ws-accent,#0369A1)] hover:underline cursor-pointer"
                >
                  + Pasangan Baru
                </button>
              )}
            </div>

            {allSpouses.length === 0 ? (
              <div className="rounded-[6px] border border-dashed border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-surface-muted,#F1F5F9)]/70 p-3.5 text-center text-xs text-[var(--ws-ink-muted,#64748B)]">
                Belum ada pasangan terdaftar. Gunakan tombol &ldquo;+ Pasangan&rdquo; atau tautkan anggota yang sudah ada di bawah.
              </div>
            ) : (
              <div className="space-y-2.5">
                {allSpouses.map(({ spouse, sharedChildren, isExplicitOnly, marriageId }) => (
                  <div
                    key={spouse.id}
                    className="space-y-2 rounded-[8px] border border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-surface,#FFFFFF)] p-3 text-xs transition hover:border-[var(--ws-accent,#0369A1)]"
                  >
                    <div
                      className="flex cursor-pointer items-center justify-between gap-2"
                      onClick={() => onSelectMember?.(spouse)}
                    >
                      <div className="min-w-0">
                        <p className="font-display truncate font-bold text-[var(--ws-ink,#1E293B)]">
                          {spouse.nama_lengkap}
                        </p>
                        <p className="font-body text-[11px] text-[var(--ws-ink-muted,#64748B)]">
                          {sharedChildren.length > 0
                            ? `${sharedChildren.length} anak bersama`
                            : isExplicitOnly
                            ? 'Pernikahan tercatat (belum ada anak)'
                            : 'Tertaut otomatis melalui anak'}
                        </p>
                      </div>
                      <span className="font-display shrink-0 text-[11px] font-semibold text-[var(--ws-accent,#0369A1)] hover:underline">
                        Buka →
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--ws-card-border,#CBD5E1)]/70 pt-2 text-[11px]">
                      {canEdit && onAddChild && (
                        <button
                          type="button"
                          onClick={() => {
                            const isParentMale = member.jenis_kelamin === 'L';
                            onAddChild({
                              ...member,
                              forcedAyahId: isParentMale ? member.id : spouse.id,
                              forcedIbuId: isParentMale ? spouse.id : member.id,
                            });
                          }}
                          className="font-display inline-flex items-center gap-1 font-bold text-[var(--ws-accent,#0369A1)] hover:underline cursor-pointer"
                          title={`Tambah anak khusus dari pasangan ${spouse.nama_lengkap}`}
                        >
                          <Plus className="h-3 w-3 stroke-[2.5]" />
                          <span>Anak dari pasangan ini</span>
                        </button>
                      )}

                      {isAdmin && marriageId && (
                        confirmUnlinkId === marriageId ? (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleConfirmUnlink(marriageId)}
                              className="font-display rounded bg-[#BE123C] px-2 py-0.5 text-[10px] font-bold text-[#FFFFFF] hover:bg-[#9F1239] cursor-pointer"
                            >
                              Ya, Lepas
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmUnlinkId(null)}
                              className="font-display rounded border border-[var(--ws-card-border,#CBD5E1)] px-2 py-0.5 text-[10px] font-semibold text-[var(--ws-ink-muted,#64748B)] hover:bg-[var(--ws-surface-muted,#F1F5F9)] cursor-pointer"
                            >
                              Batal
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setConfirmUnlinkId(marriageId);
                            }}
                            className="font-display inline-flex items-center gap-1 text-[11px] font-semibold text-[#BE123C] hover:underline cursor-pointer"
                          >
                            <Unlink className="h-3 w-3" />
                            <span>Lepas Ikatan</span>
                          </button>
                        )
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Tautkan Pasangan dari Anggota Ada */}
            {canEdit && onLinkSpouse && eligibleSpouses.length > 0 && (
              <div className="mt-2.5 flex items-center gap-2">
                <select
                  value={selectedSpouseToLink}
                  onChange={(e) => setSelectedSpouseToLink(e.target.value)}
                  className="font-body min-w-0 flex-1 rounded-[6px] border border-[var(--ws-card-border,#CBD5E1)] bg-[#FFFFFF] px-2.5 py-2 text-xs text-[var(--ws-ink,#1E293B)] focus:border-[var(--ws-accent,#0369A1)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--ws-focus-ring,#0284C7)]"
                >
                  <option value="">Tautkan anggota yang sudah ada...</option>
                  {eligibleSpouses.map((candidate) => (
                    <option key={candidate.id} value={candidate.id}>
                      {candidate.nama_lengkap}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={!selectedSpouseToLink || linking}
                  onClick={handleLinkExistingSpouse}
                  className="font-display inline-flex shrink-0 items-center gap-1 rounded-[6px] bg-[var(--ws-accent,#0369A1)] px-3 py-2 text-xs font-semibold text-[#FFFFFF] transition hover:bg-[var(--ws-accent-hover,#075985)] disabled:opacity-45 cursor-pointer shadow-xs"
                >
                  <Link2 className="h-3.5 w-3.5" />
                  <span>{linking ? '...' : 'Tautkan'}</span>
                </button>
              </div>
            )}
          </div>

          {/* Keturunan / Anak */}
          <div>
            <div className="mb-2 flex items-center justify-between">
              <h3 className="font-display flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--ws-ink-muted,#64748B)]">
                <Users className="h-3.5 w-3.5 text-[#047857]" />
                <span>Anak Kandung ({children.length})</span>
              </h3>
              {canEdit && (
                <button
                  type="button"
                  onClick={() => onAddChild?.(member)}
                  className="font-display inline-flex items-center gap-0.5 text-[11px] font-bold text-[var(--ws-accent,#0369A1)] hover:underline cursor-pointer"
                >
                  <Plus className="h-3 w-3 stroke-[2.5]" />
                  <span>Tambah Anak</span>
                </button>
              )}
            </div>

            {children.length === 0 ? (
              <p className="rounded-[6px] border border-dashed border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-surface-muted,#F1F5F9)]/70 p-3 text-center text-xs text-[var(--ws-ink-muted,#64748B)]">
                Belum ada keturunan yang tercatat.
              </p>
            ) : (
              <>
                <div className="space-y-1.5">
                  {visibleChildren.map((child, idx) => {
                    const isChildMale = child.jenis_kelamin === 'L';
                    return (
                      <div
                        key={child.id}
                        onClick={() => onSelectMember?.(child)}
                        className="flex cursor-pointer items-center justify-between gap-2 rounded-[6px] border border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-surface,#FFFFFF)] px-3 py-2 text-xs transition hover:border-[var(--ws-accent,#0369A1)]"
                      >
                        <div className="flex min-w-0 items-center gap-2">
                          <span className="font-mono tabular-nums rounded bg-[var(--ws-surface-muted,#F1F5F9)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--ws-ink,#1E293B)]">
                            #{idx + 1}
                          </span>
                          <span
                            className={`font-display flex h-5 w-5 shrink-0 items-center justify-center rounded-full border text-[10px] font-bold ${
                              isChildMale
                                ? 'border-[#93C5FD] bg-[#DBEAFE] text-[#1D4ED8]'
                                : 'border-[#FDA4AF] bg-[#FFE4E6] text-[#BE123C]'
                            }`}
                          >
                            {isChildMale ? 'L' : 'P'}
                          </span>
                          <div className="min-w-0">
                            <p className="font-display truncate font-semibold text-[var(--ws-ink,#1E293B)]">
                              {child.nama_lengkap}
                            </p>
                            {child.tanggal_lahir && (
                              <p className="font-body tabular-nums text-[10px] text-[var(--ws-ink-muted,#64748B)]">
                                {formatArchivalDate(child.tanggal_lahir)}
                              </p>
                            )}
                          </div>
                        </div>

                        {children.length > 1 && (
                          <div className="flex shrink-0 items-center gap-1">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={(e) => handleMoveChild(e, idx, -1)}
                              className="rounded border border-[var(--ws-card-border,#CBD5E1)] p-1 text-[var(--ws-ink-muted,#64748B)] hover:bg-[var(--ws-surface-muted,#F1F5F9)] disabled:opacity-30 cursor-pointer"
                              title="Geser lebih dulu (kakak)"
                            >
                              <ArrowUp className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === children.length - 1}
                              onClick={(e) => handleMoveChild(e, idx, 1)}
                              className="rounded border border-[var(--ws-card-border,#CBD5E1)] p-1 text-[var(--ws-ink-muted,#64748B)] hover:bg-[var(--ws-surface-muted,#F1F5F9)] disabled:opacity-30 cursor-pointer"
                              title="Geser belakangan (adik)"
                            >
                              <ArrowDown className="h-3 w-3" />
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
                {children.length > DEFAULT_VISIBLE_CHILDREN && (
                  <button
                    type="button"
                    onClick={() => setShowAllChildren((prev) => !prev)}
                    className="font-display mt-2 flex w-full items-center justify-center gap-1 rounded-[6px] border border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-surface-muted,#F1F5F9)] py-1.5 text-[11px] font-semibold text-[var(--ws-accent,#0369A1)] transition hover:bg-[var(--ws-surface-hover,#F8FAFC)] cursor-pointer"
                  >
                    {showAllChildren ? (
                      <>
                        <ChevronUp className="h-3.5 w-3.5" />
                        <span>Ringkas daftar (tampilkan {DEFAULT_VISIBLE_CHILDREN} anak)</span>
                      </>
                    ) : (
                      <>
                        <ChevronDown className="h-3.5 w-3.5" />
                        <span>
                          Lihat semua ({children.length - DEFAULT_VISIBLE_CHILDREN} anak lainnya)
                        </span>
                      </>
                    )}
                  </button>
                )}
                {children.length > 1 && (
                  <p className="font-body mt-1.5 text-[10px] text-[var(--ws-ink-muted,#64748B)]">
                    Urutan tampil anak disimpan lokal pada peramban ini.
                  </p>
                )}
              </>
            )}
          </div>

          {/* Saudara Kandung / Tiri */}
          {siblings.length > 0 && (
            <div>
              <h3 className="font-display mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.06em] text-[var(--ws-ink-muted,#64748B)]">
                <User className="h-3.5 w-3.5 text-[var(--ws-ink-muted,#64748B)]" />
                <span>Saudara ({siblings.length})</span>
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {siblings.map((sib) => (
                  <button
                    key={sib.id}
                    type="button"
                    onClick={() => onSelectMember?.(sib)}
                    className="font-display rounded-[5px] border border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-surface,#FFFFFF)] px-2.5 py-1.5 text-xs font-semibold text-[var(--ws-ink,#1E293B)] transition hover:border-[var(--ws-accent,#0369A1)] hover:text-[var(--ws-accent,#0369A1)] cursor-pointer"
                  >
                    {sib.nama_lengkap}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Delete Zone (Admin Utama Only) */}
          {isAdmin && (
            <div className="border-t border-[var(--ws-card-border,#CBD5E1)] pt-4">
              {confirmDelete ? (
                <div className="space-y-2 rounded-[6px] border border-[#FDA4AF] bg-[#FFF1F2] p-3">
                  <p className="font-body text-xs font-medium text-[#9F1239]">
                    Hapus permanen <strong>{member.nama_lengkap}</strong> dari silsilah? Relasi yang tertaut ke anggota ini ikut dilepaskan.
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={handleDelete}
                      className="font-display flex-1 rounded-[5px] bg-[#BE123C] py-2 text-xs font-bold text-[#FFFFFF] hover:bg-[#9F1239] cursor-pointer"
                    >
                      Ya, Hapus Permanen
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(false)}
                      className="font-display flex-1 rounded-[5px] border border-[var(--ws-card-border,#CBD5E1)] bg-[#FFFFFF] py-2 text-xs font-semibold text-[var(--ws-ink,#1E293B)] hover:bg-[var(--ws-surface-muted,#F1F5F9)] cursor-pointer"
                    >
                      Batal
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="font-display flex w-full items-center justify-center gap-1.5 rounded-[6px] border border-[#FDA4AF] bg-[var(--ws-surface,#FFFFFF)] py-2 text-xs font-semibold text-[#BE123C] transition hover:bg-[#FFF1F2] cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Hapus Anggota Ini</span>
                </button>
              )}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
