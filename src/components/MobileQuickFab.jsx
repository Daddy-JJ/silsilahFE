import React, { useState } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Crown,
  HelpCircle,
  LayoutGrid,
  MessageSquarePlus,
  Plus,
  Search,
  Sparkles,
  UserPlus,
  Users,
  X,
} from 'lucide-react';

export default function MobileQuickFab({
  onAddMember,
  onRelayout,
  onOpenApprovals,
  onOpenGuide,
  onOpenCollaborators,
  onOpenAboutFaq,
  onOpenUpgrade,
  onOpenFeedback,
  onOpenSearch,
  pendingCount = 0,
  canAdd = true,
}) {
  const [expanded, setExpanded] = useState(false);

  const runAction = (cb) => {
    setExpanded(false);
    cb?.();
  };

  return (
    <div className="fixed bottom-6 right-5 z-30 flex select-none flex-col items-end gap-2 sm:hidden [@media(max-height:500px)]:!flex">
      {expanded && (
        <div className="mb-1 flex flex-col items-end gap-2 animate-modal-in">
          {onOpenSearch && (
            <button
              type="button"
              onClick={() => runAction(onOpenSearch)}
              className="font-display flex items-center gap-2 rounded-full border border-[var(--ws-card-border,#CBD5E1)] bg-[#FFFFFF] px-3.5 py-2 text-xs font-bold text-[var(--ws-ink,#1E293B)] shadow-md cursor-pointer"
            >
              <span>Cari Nama</span>
              <Search className="h-3.5 w-3.5 text-[var(--ws-accent,#0369A1)]" />
            </button>
          )}

          {canAdd && (
            <button
              type="button"
              onClick={() => runAction(onAddMember)}
              className="font-display flex items-center gap-2 rounded-full bg-[var(--ws-accent,#0369A1)] px-3.5 py-2 text-xs font-bold text-[#FFFFFF] shadow-md cursor-pointer"
            >
              <span>+ Tambah Anggota</span>
              <UserPlus className="h-3.5 w-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={() => runAction(onRelayout)}
            className="font-display flex items-center gap-2 rounded-full border border-[var(--ws-card-border,#CBD5E1)] bg-[#FFFFFF] px-3.5 py-2 text-xs font-bold text-[var(--ws-ink,#1E293B)] shadow-md cursor-pointer"
          >
            <span>Rapikan Bagan</span>
            <Sparkles className="h-3.5 w-3.5 text-[#D97706]" />
          </button>

          <button
            type="button"
            onClick={() => runAction(onOpenApprovals)}
            className="font-display flex items-center gap-2 rounded-full border border-[var(--ws-card-border,#CBD5E1)] bg-[#FFFFFF] px-3.5 py-2 text-xs font-bold text-[var(--ws-ink,#1E293B)] shadow-md cursor-pointer"
          >
            <span>
              Usulan Perubahan {pendingCount > 0 ? `(${pendingCount})` : ''}
            </span>
            <CheckCircle2 className="h-3.5 w-3.5 text-[var(--ws-accent,#0369A1)]" />
          </button>

          <button
            type="button"
            onClick={() => runAction(onOpenCollaborators)}
            className="font-display flex items-center gap-2 rounded-full border border-[var(--ws-card-border,#CBD5E1)] bg-[#FFFFFF] px-3.5 py-2 text-xs font-bold text-[var(--ws-ink,#1E293B)] shadow-md cursor-pointer"
          >
            <span>Kolaborator</span>
            <Users className="h-3.5 w-3.5 text-[var(--ws-ink-muted,#64748B)]" />
          </button>

          {onOpenUpgrade && (
            <button
              type="button"
              onClick={() => runAction(onOpenUpgrade)}
              className="font-display flex items-center gap-2 rounded-full border border-[var(--ws-card-border,#CBD5E1)] bg-[#FFFFFF] px-3.5 py-2 text-xs font-bold text-[var(--ws-ink,#1E293B)] shadow-md cursor-pointer"
            >
              <span>Upgrade Paket</span>
              <Crown className="h-3.5 w-3.5 text-[#D97706]" />
            </button>
          )}

          <div className="flex items-center gap-1.5">
            {onOpenFeedback && (
              <button
                type="button"
                onClick={() => runAction(onOpenFeedback)}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--ws-card-border,#CBD5E1)] bg-[#FFFFFF] text-[var(--ws-ink,#1E293B)] shadow-sm cursor-pointer"
                title="Masukan & Bug"
              >
                <MessageSquarePlus className="h-4 w-4" />
              </button>
            )}
            <button
              type="button"
              onClick={() => runAction(onOpenGuide)}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--ws-card-border,#CBD5E1)] bg-[#FFFFFF] text-[var(--ws-ink,#1E293B)] shadow-sm cursor-pointer"
              title="Panduan Kanvas"
            >
              <BookOpen className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => runAction(onOpenAboutFaq)}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--ws-card-border,#CBD5E1)] bg-[#FFFFFF] text-[var(--ws-ink,#1E293B)] shadow-sm cursor-pointer"
              title="Tentang & FAQ"
            >
              <HelpCircle className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Main Trigger FAB */}
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className={`relative flex h-12 w-12 items-center justify-center rounded-full border shadow-[0_10px_24px_-6px_rgba(15,23,42,0.22)] transition cursor-pointer ${
          expanded
            ? 'border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-ink,#1E293B)] text-[#FFFFFF]'
            : 'border-[var(--ws-accent-hover,#075985)] bg-[var(--ws-accent,#0369A1)] text-[#FFFFFF]'
        }`}
        aria-label={expanded ? 'Tutup menu cepat' : 'Buka menu cepat kanvas'}
      >
        {expanded ? <X className="h-5 w-5" /> : canAdd ? <Plus className="h-5 w-5" /> : <LayoutGrid className="h-5 w-5" />}
        {!expanded && pendingCount > 0 && (
          <span className="tabular-nums absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full border border-[#FFFFFF] bg-[#B95629] px-1 text-[10px] font-bold text-[#FFFFFF]">
            {pendingCount}
          </span>
        )}
      </button>
    </div>
  );
}
