import React, { useState, useRef, useEffect, useMemo } from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronDown,
  Crown,
  Edit3,
  FolderPlus,
  HelpCircle,
  LogOut,
  MessageSquarePlus,
  Palette,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import logoApp from '../assets/logo-silsilah.svg';
import TreeStatsWidget from './TreeStatsWidget';
import { WORKSPACE_THEME_LIST } from '../utils/workspaceThemes';
import { formatArchivalDate } from '../utils/dateUtils';

function MenuItem({
  icon: Icon,
  label,
  sublabel,
  iconColor = 'text-[var(--ws-ink-muted,#64748B)]',
  onClick,
  danger = false,
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-xs transition cursor-pointer ${
        danger
          ? 'text-[#BE123C] hover:bg-[#FFF1F2]'
          : 'text-[var(--ws-ink,#1E293B)] hover:bg-[var(--ws-surface-muted,#F1F5F9)]'
      }`}
    >
      <Icon className={`h-3.5 w-3.5 shrink-0 ${danger ? 'text-[#BE123C]' : iconColor}`} />
      <div className="min-w-0 flex-1">
        <p className="font-display truncate font-semibold leading-tight">{label}</p>
        {sublabel && <p className="font-body truncate text-[10px] text-[#6C747B]">{sublabel}</p>}
      </div>
    </button>
  );
}

export default function Navbar({
  trees = [],
  currentTree,
  onSelectTree,
  onOpenCreateTree,
  onOpenRenameTree,
  onOpenAddMember,
  onOpenApprovals,
  onOpenCollaborators,
  onOpenGuide,
  onOpenAboutFaq,
  pendingCount = 0,
  user,
  onLogout,
  memberCount = 0,
  maxMembers = 30,
  isExpired = false,
  daysUntilExpiry = null,
  onOpenSuperAdmin,
  onOpenUserPanel,
  onOpenUpgrade,
  onOpenFeedback,
  members = [],
  onSelectSearchMember,
  highlightedMemberId = null,
  onClearHighlight,
  workspaceTheme = 'daylight',
  onChangeWorkspaceTheme,
}) {
  const effectiveMax = currentTree?.max_members || maxMembers;
  const percentUsed = Math.min(100, Math.round((memberCount / effectiveMax) * 100));

  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isTreeMenuOpen, setIsTreeMenuOpen] = useState(false);
  const [isStatsOpen, setIsStatsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const userMenuRef = useRef(null);
  const treeMenuRef = useRef(null);
  const statsPopoverRef = useRef(null);
  const searchBoxRef = useRef(null);
  const searchInputRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setIsUserMenuOpen(false);
      }
      if (treeMenuRef.current && !treeMenuRef.current.contains(e.target)) {
        setIsTreeMenuOpen(false);
      }
      if (statsPopoverRef.current && !statsPopoverRef.current.contains(e.target)) {
        setIsStatsOpen(false);
      }
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target)) {
        setIsSearchOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Shortcut Ctrl+K / Cmd+K to jump straight to Cari Nama
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen(true);
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return members.slice(0, 6);
    return members
      .filter((m) => (m.nama_lengkap || '').toLowerCase().includes(q))
      .slice(0, 8);
  }, [members, searchQuery]);

  const closeUserMenu = (cb) => {
    setIsUserMenuOpen(false);
    cb?.();
  };

  const canEdit = ['ADMIN_UTAMA', 'KONTRIBUTOR'].includes(currentTree?.role);
  const isAdmin = currentTree?.role === 'ADMIN_UTAMA';
  const isFreePlan = (currentTree?.membership_plan || 'FREE') === 'FREE';
  const ownedTreesCount = trees.filter(
    (t) => t.role === 'ADMIN_UTAMA' || t.created_by_user_id === user?.id
  ).length;
  const maxTreesAllowed = Math.max(
    1,
    ...trees
      .filter((t) => t.role === 'ADMIN_UTAMA' || t.created_by_user_id === user?.id)
      .map((t) => Number(t.max_trees || 1))
  );
  const planDisplayName =
    currentTree?.plan_name ||
    (currentTree?.membership_plan === 'DINASTI'
      ? 'Paket Dinasti'
      : currentTree?.membership_plan === 'KELUARGA_BESAR'
      ? 'Paket Keluarga Besar'
      : 'Dasar Gratis');
  const isNearExpiry = !isFreePlan && !isExpired && daysUntilExpiry !== null && daysUntilExpiry <= 14;

  const handleSelectMemberFromSearch = (m) => {
    setIsSearchOpen(false);
    setSearchQuery('');
    onSelectSearchMember?.(m);
  };

  return (
    <header className="sticky top-0 z-40 flex h-14 w-full shrink-0 items-center justify-between gap-1.5 sm:gap-2 border-b border-[var(--ws-header-border,#E2E8F0)] bg-[var(--ws-header-bg,#FFFFFF)] px-2.5 sm:px-5 transition-colors duration-200">
      {/* Left: Brand Crest + Active Tree Switcher */}
      <div className="flex min-w-0 shrink-0 items-center gap-1.5 sm:gap-2.5">
        <div className="flex shrink-0 items-center gap-2">
          <img
            src={logoApp}
            alt="Logo Silsilah Keluarga Indonesia"
            className="h-7 w-7 sm:h-8 sm:w-8 object-contain"
          />
          <span className="font-display hidden xl:inline text-sm font-bold tracking-[-0.015em] text-[var(--ws-ink,#1E293B)]">
            Silsilah Keluarga
          </span>
        </div>

        <span className="hidden xl:inline text-[var(--ws-card-border,#CBD5E1)]">|</span>

        {/* Tree Switcher Dropdown + Role Badge */}
        <div ref={treeMenuRef} className="relative flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => setIsTreeMenuOpen((prev) => !prev)}
            className="font-display flex max-w-[116px] sm:max-w-[190px] items-center gap-1 sm:gap-1.5 rounded-[5px] border border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-surface-muted,#F1F5F9)] px-2 sm:px-2.5 py-1 sm:py-1.5 text-[11px] sm:text-xs font-bold text-[var(--ws-ink,#1E293B)] transition hover:border-[var(--ws-accent,#0369A1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ws-focus-ring,#0284C7)] cursor-pointer"
            title="Pilih atau kelola pohon keluarga"
          >
            <span className="truncate">{currentTree?.nama_silsilah || 'Pilih Pohon'}</span>
            <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[var(--ws-ink-muted,#64748B)]" />
          </button>

          {currentTree?.role && (
            <span
              className={`font-display hidden lg:inline-flex shrink-0 items-center rounded-[4px] border px-2 py-0.5 text-[10px] font-bold tracking-[0.02em] ${
                currentTree.role === 'ADMIN_UTAMA'
                  ? 'border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-accent-soft,#E0F2FE)] text-[var(--ws-accent-soft-text,#075985)]'
                  : currentTree.role === 'KONTRIBUTOR'
                  ? 'border-[#3B82F6]/30 bg-[#EFF6FF] text-[#1D4ED8]'
                  : 'border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-surface-muted,#F1F5F9)] text-[var(--ws-ink-muted,#64748B)]'
              }`}
            >
              {currentTree.role === 'ADMIN_UTAMA'
                ? 'Admin Utama'
                : currentTree.role === 'KONTRIBUTOR'
                ? 'Kontributor'
                : 'Pembaca'}
            </span>
          )}

          {isTreeMenuOpen && (
            <div className="absolute left-0 top-full z-50 mt-1.5 w-72 overflow-hidden rounded-[8px] border border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-surface,#FFFFFF)] shadow-[0_16px_32px_-12px_rgba(15,23,42,0.16)] animate-modal-in">
              <div className="border-b border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-card-header,#F8FAFC)] px-3.5 py-2 flex items-center justify-between">
                <span className="font-display text-[10px] font-bold uppercase tracking-[0.06em] text-[var(--ws-ink-muted,#64748B)]">
                  Pohon Keluarga Anda ({trees.length})
                </span>
                {isAdmin && currentTree && onOpenRenameTree && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsTreeMenuOpen(false);
                      onOpenRenameTree();
                    }}
                    className="font-display inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--ws-accent,#0369A1)] hover:underline cursor-pointer"
                  >
                    <Edit3 className="h-3 w-3" />
                    <span>Ganti Nama</span>
                  </button>
                )}
              </div>

              <div className="max-h-56 overflow-y-auto py-1">
                {trees.map((t) => {
                  const isCurrent = currentTree?.id === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        setIsTreeMenuOpen(false);
                        onSelectTree?.(t);
                      }}
                      className={`flex w-full items-center justify-between px-3.5 py-2 text-left text-xs transition cursor-pointer ${
                        isCurrent
                          ? 'bg-[var(--ws-accent-soft,#E0F2FE)] font-bold text-[var(--ws-accent-soft-text,#075985)]'
                          : 'text-[var(--ws-ink,#1E293B)] hover:bg-[var(--ws-surface-muted,#F1F5F9)]'
                      }`}
                    >
                      <span className="font-display truncate pr-2">{t.nama_silsilah}</span>
                      <span className="font-display shrink-0 rounded-[4px] border border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-surface,#FFFFFF)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--ws-ink-muted,#64748B)]">
                        {t.role === 'ADMIN_UTAMA'
                          ? 'Admin Utama'
                          : t.role === 'KONTRIBUTOR'
                          ? 'Kontributor'
                          : 'Pembaca'}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="border-t border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-card-header,#F8FAFC)] p-2 space-y-1.5">
                <div className="flex items-center justify-between px-1 text-[10px] text-[var(--ws-ink-muted,#64748B)]">
                  <span className="font-body">Kuota pohon pribadi</span>
                  <span className="font-display tabular-nums font-bold text-[var(--ws-ink,#1E293B)]">
                    {ownedTreesCount}/{maxTreesAllowed} Pohon
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIsTreeMenuOpen(false);
                    onOpenCreateTree?.();
                  }}
                  className="font-display flex w-full items-center justify-center gap-1.5 rounded-[5px] border border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-surface,#FFFFFF)] py-2 text-xs font-bold text-[var(--ws-ink,#1E293B)] transition hover:bg-[var(--ws-surface-muted,#F1F5F9)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ws-focus-ring,#0284C7)] cursor-pointer"
                >
                  <FolderPlus className="h-3.5 w-3.5 text-[var(--ws-accent,#0369A1)]" />
                  <span>Buat Pohon Baru</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Center: Quick Cari Nama (Ctrl/Cmd + K) */}
      <div ref={searchBoxRef} className="relative hidden md:block flex-1 min-w-[140px] max-w-xs">
        <div className="relative flex items-center">
          <Search className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[var(--ws-ink-muted,#64748B)]" />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onFocus={() => setIsSearchOpen(true)}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setIsSearchOpen(true);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && searchResults.length > 0) {
                e.preventDefault();
                handleSelectMemberFromSearch(searchResults[0]);
              }
              if (e.key === 'Escape') {
                setIsSearchOpen(false);
                searchInputRef.current?.blur();
              }
            }}
            placeholder="Cari nama kerabat... (Ctrl+K)"
            className="font-body w-full rounded-[5px] border border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-surface-muted,#F1F5F9)] py-1.5 pl-8 pr-7 text-xs text-[var(--ws-ink,#1E293B)] placeholder:text-[var(--ws-ink-muted,#64748B)] focus:border-[var(--ws-accent,#0369A1)] focus:bg-[#FFFFFF] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--ws-focus-ring,#0284C7)]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2 text-[var(--ws-ink-muted,#64748B)] hover:text-[var(--ws-ink,#1E293B)] cursor-pointer"
              aria-label="Hapus pencarian"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {isSearchOpen && members.length > 0 && (
          <div className="absolute left-0 right-0 top-full z-50 mt-1.5 overflow-hidden rounded-[8px] border border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-surface,#FFFFFF)] shadow-[0_16px_32px_-12px_rgba(15,23,42,0.16)]">
            <div className="border-b border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-card-header,#F8FAFC)] px-3 py-1.5 flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.05em] text-[var(--ws-ink-muted,#64748B)]">
              <span>Temukan &amp; Sorot Jalur ({searchResults.length})</span>
              {highlightedMemberId && onClearHighlight && (
                <button
                  type="button"
                  onClick={() => {
                    onClearHighlight();
                    setIsSearchOpen(false);
                  }}
                  className="text-[var(--ws-accent,#0369A1)] hover:underline cursor-pointer"
                >
                  Reset Sorotan
                </button>
              )}
            </div>
            {searchResults.length === 0 ? (
              <p className="font-body p-3 text-center text-xs text-[var(--ws-ink-muted,#64748B)]">
                Tidak ada anggota bernama &ldquo;{searchQuery}&rdquo;.
              </p>
            ) : (
              <div className="max-h-64 divide-y divide-[var(--ws-card-border,#CBD5E1)]/60 overflow-y-auto">
                {searchResults.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => handleSelectMemberFromSearch(m)}
                    className="flex w-full items-center justify-between px-3 py-2 text-left text-xs transition hover:bg-[var(--ws-surface-muted,#F1F5F9)] cursor-pointer"
                  >
                    <div className="min-w-0 pr-2">
                      <p className="font-display truncate font-semibold text-[var(--ws-ink,#1E293B)]">
                        {m.nama_lengkap}
                      </p>
                      <p className="font-body tabular-nums text-[10px] text-[var(--ws-ink-muted,#64748B)]">
                        {m.tanggal_lahir ? formatArchivalDate(m.tanggal_lahir) : 'Tahun tidak tercatat'}
                      </p>
                    </div>
                    <span
                      className={`font-display shrink-0 rounded-[4px] border px-1.5 py-0.5 text-[10px] font-bold ${
                        m.jenis_kelamin === 'L'
                          ? 'border-[#93C5FD] bg-[#EFF6FF] text-[#1D4ED8]'
                          : 'border-[#FDA4AF] bg-[#FFF1F2] text-[#BE123C]'
                      }`}
                    >
                      {m.jenis_kelamin === 'L' ? 'L' : 'P'}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Right: Operational Controls & Profile */}
      <div className="flex shrink-0 items-center gap-1 sm:gap-2">
        {/* Integrated Quota & Stats Popover Trigger (Desktop & Mobile) */}
        {currentTree && (
          <div ref={statsPopoverRef} className="relative">
            <button
              type="button"
              onClick={() => setIsStatsOpen((prev) => !prev)}
              aria-expanded={isStatsOpen}
              className={`font-display flex items-center gap-1 sm:gap-2 rounded-[5px] border px-1.5 sm:px-2.5 py-1 sm:py-1.5 text-[10px] sm:text-[11px] font-bold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ws-focus-ring,#0284C7)] cursor-pointer ${
                isExpired || isNearExpiry
                  ? 'border-[#D97706] bg-[#FEF7EC] text-[#92400E] hover:bg-[#FDE68A]/40'
                  : 'border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-surface-muted,#F1F5F9)] text-[var(--ws-ink,#1E293B)] hover:border-[var(--ws-accent,#0369A1)]'
              }`}
              title={
                isExpired
                  ? 'Paket langganan kedaluwarsa — klik untuk ringkasan & perpanjangan'
                  : isNearExpiry
                  ? `Paket berakhir dalam ${daysUntilExpiry} hari — klik untuk detail`
                  : `Ringkasan statistik & kuota: ${memberCount}/${effectiveMax} (${planDisplayName})`
              }
            >
              <span className="tabular-nums">
                {memberCount}/{effectiveMax}
              </span>
              <span className="hidden sm:block h-1.5 w-10 overflow-hidden rounded-full bg-[var(--ws-card-border,#CBD5E1)]/60">
                <span
                  className="block h-full transition-all"
                  style={{
                    width: `${percentUsed}%`,
                    backgroundColor:
                      isExpired || percentUsed >= 90
                        ? '#BE123C'
                        : isNearExpiry
                        ? '#D97706'
                        : 'var(--ws-accent, #0369A1)',
                  }}
                />
              </span>
              <ChevronDown className="h-3 w-3 text-[var(--ws-ink-muted,#64748B)]" />
            </button>

            {isStatsOpen && (
              <div className="fixed left-3 right-3 top-14 z-50 flex justify-end sm:absolute sm:left-auto sm:right-0 sm:top-full sm:mt-1.5 sm:block">
                <TreeStatsWidget
                  currentTree={currentTree}
                  treeName={currentTree.nama_silsilah}
                  members={members}
                  pendingCount={pendingCount}
                  maxMembers={effectiveMax}
                  onOpenUpgrade={onOpenUpgrade}
                  onClose={() => setIsStatsOpen(false)}
                />
              </div>
            )}
          </div>
        )}

        {/* Collaborators */}
        {currentTree && (
          <button
            type="button"
            onClick={onOpenCollaborators}
            className="font-display hidden sm:inline-flex items-center gap-1.5 rounded-[5px] border border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-surface,#FFFFFF)] px-2.5 py-1.5 text-xs font-semibold text-[var(--ws-ink,#1E293B)] transition hover:bg-[var(--ws-surface-muted,#F1F5F9)] cursor-pointer"
            title="Kelola Kolaborator Keluarga"
          >
            <Users className="h-3.5 w-3.5 text-[var(--ws-ink-muted,#64748B)]" />
            <span className="hidden md:inline">Kolaborator</span>
          </button>
        )}

        {/* Pending Approvals Queue */}
        {currentTree && (isAdmin || pendingCount > 0) && (
          <button
            type="button"
            onClick={onOpenApprovals}
            className={`font-display relative inline-flex items-center gap-1 sm:gap-1.5 rounded-[5px] border px-2 sm:px-2.5 py-1 sm:py-1.5 text-xs font-semibold transition cursor-pointer ${
              pendingCount > 0
                ? 'border-[var(--ws-accent,#0369A1)]/50 bg-[var(--ws-accent-soft,#E0F2FE)] text-[var(--ws-accent-soft-text,#075985)] hover:bg-[var(--ws-surface-hover,#F8FAFC)]'
                : 'border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-surface,#FFFFFF)] text-[var(--ws-ink,#1E293B)] hover:bg-[var(--ws-surface-muted,#F1F5F9)]'
            }`}
            title="Antrean Peninjauan Usulan Edit"
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Usulan</span>
            {pendingCount > 0 && (
              <span className="font-mono tabular-nums rounded-full bg-[var(--ws-accent,#0369A1)] px-1.5 py-0.5 text-[10px] font-bold leading-none text-[#FFFFFF]">
                {pendingCount}
              </span>
            )}
          </button>
        )}

        {/* + Anggota Primary CTA */}
        {canEdit && (
          <button
            type="button"
            onClick={onOpenAddMember}
            className="font-display inline-flex items-center gap-1 rounded-[5px] bg-[var(--ws-accent,#0369A1)] px-2 sm:px-3 py-1 sm:py-1.5 text-xs font-semibold text-[#FFFFFF] transition hover:bg-[var(--ws-accent-hover,#075985)] cursor-pointer shadow-xs"
          >
            <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
            <span className="hidden sm:inline">Anggota</span>
          </button>
        )}

        {/* User Profile Dropdown */}
        <div ref={userMenuRef} className="relative">
          <button
            type="button"
            onClick={() => setIsUserMenuOpen((prev) => !prev)}
            className="flex h-7 sm:h-8 items-center gap-1 sm:gap-1.5 rounded-[5px] border border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-surface-muted,#F1F5F9)] px-1.5 sm:px-2 text-xs font-semibold text-[var(--ws-ink,#1E293B)] transition hover:border-[var(--ws-accent,#0369A1)] cursor-pointer"
            aria-label="Menu Pengguna"
          >
            <span className="font-display flex h-5 w-5 items-center justify-center rounded-full bg-[var(--ws-accent,#0369A1)] text-[10px] font-bold text-[#FFFFFF]">
              {(user?.nama_lengkap || user?.email || 'U').charAt(0).toUpperCase()}
            </span>
            <ChevronDown className="h-3.5 w-3.5 text-[var(--ws-ink-muted,#64748B)]" />
          </button>

          {isUserMenuOpen && (
            <div className="absolute right-0 top-full z-50 mt-1.5 w-64 overflow-hidden rounded-[8px] border border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-surface,#FFFFFF)] shadow-[0_16px_32px_-12px_rgba(15,23,42,0.16)] animate-modal-in">
              <div className="border-b border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-card-header,#F8FAFC)] px-3.5 py-2.5">
                <p className="font-display truncate text-xs font-bold text-[var(--ws-ink,#1E293B)]">
                  {user?.nama_lengkap || 'Pengguna'}
                </p>
                <p className="font-body truncate text-[10px] text-[var(--ws-ink-muted,#64748B)]">{user?.email}</p>
              </div>

              <div className="py-1">
                <MenuItem
                  icon={Settings}
                  label="Pengaturan Akun"
                  sublabel="Profil, paket & daftar pohon"
                  onClick={() => closeUserMenu(onOpenUserPanel)}
                />
                {onOpenUpgrade && isAdmin && (
                  <MenuItem
                    icon={Crown}
                    iconColor="text-[#D97706]"
                    label="Paket & Upgrade"
                    sublabel={
                      isExpired
                        ? `${planDisplayName} · Kedaluwarsa`
                        : isFreePlan
                        ? 'Dasar Gratis (30 anggota)'
                        : daysUntilExpiry !== null
                        ? `${planDisplayName} · ${daysUntilExpiry} hr lagi`
                        : `${planDisplayName} (${effectiveMax} anggota)`
                    }
                    onClick={() => closeUserMenu(onOpenUpgrade)}
                  />
                )}
                {user?.system_role === 'SUPER_ADMIN' && onOpenSuperAdmin && (
                  <MenuItem
                    icon={ShieldCheck}
                    iconColor="text-[var(--ws-accent,#0369A1)]"
                    label="Panel Super Admin"
                    sublabel="Pengelolaan penuh sistem"
                    onClick={() => closeUserMenu(onOpenSuperAdmin)}
                  />
                )}
              </div>

              {onChangeWorkspaceTheme && (
                <div className="border-t border-[var(--ws-card-border,#CBD5E1)] px-3.5 py-2.5">
                  <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.06em] text-[var(--ws-ink-muted,#64748B)]">
                    <Palette className="h-3 w-3 text-[var(--ws-accent,#0369A1)]" />
                    <span>Tema Kanvas</span>
                  </div>
                  <div className="mt-2 grid grid-cols-3 gap-1.5">
                    {WORKSPACE_THEME_LIST.map((t) => {
                      const active = workspaceTheme === t.id;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => onChangeWorkspaceTheme(t.id)}
                          className={`flex flex-col items-center gap-1 rounded-[6px] border px-1.5 py-1.5 text-center transition cursor-pointer ${
                            active
                              ? 'bg-[var(--ws-surface-muted,#F1F5F9)] font-bold text-[var(--ws-ink,#1E293B)]'
                              : 'border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-surface,#FFFFFF)] text-[var(--ws-ink-muted,#64748B)] hover:bg-[var(--ws-surface-muted,#F1F5F9)]'
                          }`}
                          style={
                            active
                              ? { borderColor: t.swatchAccent, boxShadow: `0 0 0 1px ${t.swatchAccent}` }
                              : undefined
                          }
                          title={t.shortDesc}
                          aria-pressed={active}
                        >
                          <span
                            className="flex h-4 w-4 items-center justify-center rounded-full border"
                            style={{ backgroundColor: t.swatchBg, borderColor: t.swatchAccent }}
                          >
                            <span
                              className="h-2 w-2 rounded-full"
                              style={{ backgroundColor: t.swatchAccent }}
                            />
                          </span>
                          <span className="font-display text-[10px] leading-tight">
                            {t.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="border-t border-[var(--ws-card-border,#CBD5E1)] py-1">
                <MenuItem
                  icon={BookOpen}
                  label="Panduan Penggunaan"
                  onClick={() => closeUserMenu(onOpenGuide)}
                />
                <MenuItem
                  icon={HelpCircle}
                  label="Tentang & FAQ"
                  onClick={() => closeUserMenu(onOpenAboutFaq)}
                />
                {onOpenFeedback && (
                  <MenuItem
                    icon={MessageSquarePlus}
                    label="Kirim Masukan / Bug"
                    onClick={() => closeUserMenu(onOpenFeedback)}
                  />
                )}
              </div>

              <div className="border-t border-[#171D22]/15 py-1">
                <MenuItem
                  icon={LogOut}
                  label="Keluar Sesi"
                  danger
                  onClick={() => closeUserMenu(onLogout)}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
