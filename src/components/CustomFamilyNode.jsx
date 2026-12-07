import React, { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import { Edit2, Heart, UserPlus, Users } from 'lucide-react';
import { formatArchivalDate } from '../utils/dateUtils';

const CustomFamilyNode = ({ data }) => {
  const isMale = data.jenis_kelamin === 'L';
  const birthYear = data.tanggal_lahir ? data.tanggal_lahir.split('T')[0].slice(0, 4) : null;
  const deathYear = data.tanggal_wafat ? data.tanggal_wafat.split('T')[0].slice(0, 4) : null;
  const dateDisplay = birthYear
    ? deathYear
      ? `${birthYear} – ${deathYear}`
      : `Lahir ${formatArchivalDate(data.tanggal_lahir)}`
    : 'Tanggal belum dicatat';

  const isHighlighted = Boolean(data.isHighlighted);
  const isDimmed = Boolean(data.isDimmed);

  return (
    <div
      onClick={(e) => {
        e.stopPropagation();
        if (data.onSelect) data.onSelect(data);
      }}
      className={`group relative flex h-[160px] w-64 cursor-pointer flex-col justify-between overflow-hidden rounded-[8px] border transition-all duration-200 bg-[var(--ws-surface,#FFFFFF)] ${
        data.isSelected
          ? 'border-[2px] border-[var(--ws-accent,#0369A1)] ring-4 ring-[var(--ws-accent-soft,#E0F2FE)]'
          : isHighlighted
          ? 'border-[2px] border-[#0284C7] ring-2 ring-[#0284C7]/25'
          : 'border-[1.25px] border-[var(--ws-card-border,#CBD5E1)] hover:border-[var(--ws-accent,#0369A1)]'
      }`}
      style={{
        opacity: isDimmed ? 0.28 : 1,
        boxShadow: data.isSelected
          ? '0 10px 26px -6px rgba(3, 105, 161, 0.22)'
          : '0 3px 10px -2px rgba(15, 23, 42, 0.06)',
        transitionTimingFunction: 'var(--ease-atlas)',
      }}
    >
      {/* Target Handle Top: Koneksi dari Orang Tua */}
      <Handle
        type="target"
        position={Position.Top}
        id="child-top"
        className="!-top-1.5 !h-2.5 !w-2.5 !border-2 !border-[#FFFFFF] !bg-[var(--ws-accent,#0369A1)] transition-transform duration-150 group-hover:scale-125"
      />

      {/* Handles Pasangan (Horizontal) */}
      <Handle
        type="target"
        position={Position.Left}
        id="spouse-left"
        className="!-left-1 !top-1/2 !h-2 !w-2 !border-[1.5px] !border-[#D97706] !bg-[#FEF3C7] opacity-80 transition-opacity hover:opacity-100"
      />
      <Handle
        type="source"
        position={Position.Right}
        id="spouse-right"
        className="!-right-1 !top-1/2 !h-2 !w-2 !border-[1.5px] !border-[#D97706] !bg-[#FEF3C7] opacity-80 transition-opacity hover:opacity-100"
      />
      <Handle
        type="source"
        position={Position.Left}
        id="spouse-left-src"
        className="pointer-events-none !-left-1 !top-1/2 !h-1.5 !w-1.5 !border-[1.5px] !border-[#D97706] !bg-[#FEF3C7] opacity-0"
      />
      <Handle
        type="target"
        position={Position.Right}
        id="spouse-right-tgt"
        className="pointer-events-none !-right-1 !top-1/2 !h-1.5 !w-1.5 !border-[1.5px] !border-[#D97706] !bg-[#FEF3C7] opacity-0"
      />

      {/* Top Meta Bar */}
      <div className="flex shrink-0 items-center justify-between border-b border-[var(--ws-header-border,#E2E8F0)] bg-[var(--ws-card-header,#F8FAFC)] px-3 py-1.5">
        <div className="flex items-center gap-1.5">
          <span
            className={`font-display inline-flex items-center rounded-[4px] border px-1.5 py-0.5 text-[10px] font-bold tracking-[0.04em] ${
              isMale
                ? 'border-[#BFDBFE] bg-[#EFF6FF] text-[#1D4ED8]'
                : 'border-[#FECDD3] bg-[#FFF1F2] text-[#BE123C]'
            }`}
          >
            {isMale ? 'L' : 'P'}
          </span>

          {data.hasSpouse && (
            <span
              title="Memiliki pasangan"
              className="inline-flex h-4 w-4 items-center justify-center rounded-full border border-[#FDE68A] bg-[#FEF3C7] text-[#B45309]"
            >
              <Heart className="h-2.5 w-2.5 fill-current" />
            </span>
          )}

          {data.childrenCount > 0 && (
            <span
              title={`${data.childrenCount} anak`}
              className="font-display tabular-nums inline-flex items-center gap-0.5 rounded-[4px] border border-[var(--ws-card-border,#CBD5E1)] bg-[#FFFFFF] px-1.5 py-0.5 text-[10px] font-bold text-[var(--ws-ink,#1E293B)]"
            >
              <Users className="h-2.5 w-2.5 text-[var(--ws-ink-muted,#64748B)]" />
              <span>{data.childrenCount}</span>
            </span>
          )}
        </div>

        <span
          title={`Versi data saat ini: v${data.version || 1}`}
          className="font-display tabular-nums text-[10px] font-semibold text-[var(--ws-ink-muted,#64748B)]"
        >
          v{data.version || 1}
        </span>
      </div>

      {/* Main Content */}
      <div className="flex min-h-0 flex-1 items-center gap-3 px-3.5 py-2">
        <div
          className={`flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border-[1.25px] ${
            isMale
              ? 'border-[#93C5FD] bg-[#DBEAFE] text-[#1D4ED8]'
              : 'border-[#FDA4AF] bg-[#FFE4E6] text-[#BE123C]'
          }`}
        >
          {data.foto_profil ? (
            <img
              src={data.foto_profil}
              alt={data.nama_lengkap}
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="font-display text-sm font-bold">
              {data.nama_lengkap ? data.nama_lengkap.charAt(0).toUpperCase() : '?'}
            </span>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <h3
            title={data.nama_lengkap}
            className="font-display line-clamp-2 text-[13.5px] font-bold leading-snug text-[var(--ws-ink,#1E293B)]"
          >
            {data.nama_lengkap}
          </h3>
          <p className="font-body tabular-nums mt-0.5 truncate text-[11px] text-[var(--ws-ink-muted,#64748B)]">
            {dateDisplay}
          </p>
        </div>
      </div>

      {/* Bottom Quick Action Bar */}
      <div className="flex shrink-0 items-center justify-between gap-1 border-t border-[var(--ws-header-border,#E2E8F0)] bg-[var(--ws-card-header,#F8FAFC)] px-2.5 py-1.5">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            if (data.onEdit) data.onEdit(data);
          }}
          className="font-display flex items-center gap-1 rounded-[5px] border border-transparent px-2 py-1 text-[11px] font-semibold text-[var(--ws-ink-muted,#64748B)] transition-colors hover:border-[var(--ws-card-border,#CBD5E1)] hover:bg-[#FFFFFF] hover:text-[var(--ws-ink,#1E293B)] cursor-pointer"
          title="Ubah Data Anggota"
        >
          <Edit2 className="h-3 w-3" />
          <span>Ubah</span>
        </button>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (data.onAddSpouse) data.onAddSpouse(data);
            }}
            className="font-display flex items-center gap-1 rounded-[5px] border border-transparent px-2 py-1 text-[11px] font-semibold text-[#B45309] transition-colors hover:border-[#FDE68A] hover:bg-[#FEF3C7] cursor-pointer"
            title="Tambah Pasangan"
          >
            <Heart className="h-3 w-3" />
            <span>Pasangan</span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (data.onAddChild) data.onAddChild(data);
            }}
            className="font-display flex items-center gap-1 rounded-[5px] bg-[var(--ws-accent,#0369A1)] px-2.5 py-1 text-[11px] font-semibold text-[#FFFFFF] transition-colors hover:bg-[var(--ws-accent-hover,#075985)] cursor-pointer"
            title="Tambah Anak"
          >
            <UserPlus className="h-3 w-3" />
            <span>Anak</span>
          </button>
        </div>
      </div>

      {/* Source Handle Bottom: Koneksi Menuju Anak */}
      <Handle
        type="source"
        position={Position.Bottom}
        id="parent-bottom"
        className="!-bottom-1.5 !h-2.5 !w-2.5 !border-2 !border-[#FFFFFF] !bg-[var(--ws-accent,#0369A1)] transition-transform duration-150 group-hover:scale-125"
      />
    </div>
  );
};

export default memo(CustomFamilyNode);
