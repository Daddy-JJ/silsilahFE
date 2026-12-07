import React, { memo } from 'react';
import { Handle, Position } from '@xyflow/react';

/**
 * KnotNode — Titik simpul virtual "Family Knot" untuk routing garis silsilah.
 * Berbentuk lingkaran brass/amber kecil tempat bertemunya garis perkawinan Ayah + Ibu,
 * lalu turun menjadi jalur orthogonal anak-anak mereka.
 */
const HIDDEN_HANDLE_STYLE = {
  width: 2,
  height: 2,
  background: 'transparent',
  border: 'none',
  opacity: 0,
  pointerEvents: 'none',
};

const KnotNode = ({ selected, data }) => {
  const isDimmed = Boolean(data?.isDimmed);

  return (
    <div
      className={`group relative flex h-[24px] w-[24px] items-center justify-center rounded-full border-[1.5px] transition-all duration-150 ${
        selected
          ? 'scale-125 border-[var(--ws-accent,#0369A1)] bg-[#FEF3C7] shadow-md'
          : 'border-[#F59E0B] bg-[#FFFFFF] shadow-xs hover:scale-110 hover:bg-[#FEF3C7]'
      }`}
      style={{
        opacity: isDimmed ? 0.25 : 1,
        transitionTimingFunction: 'var(--ease-atlas)',
      }}
      title="Simpul Pernikahan (Bisa digeser)"
    >
      {/* Interlocking archival brass rings mark */}
      <svg
        width="13"
        height="13"
        viewBox="0 0 16 16"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="pointer-events-none select-none"
        aria-hidden="true"
      >
        <circle cx="6.2" cy="8.2" r="3.4" stroke="#B45309" strokeWidth="1.5" />
        <circle cx="9.8" cy="7.8" r="3.4" stroke="#D97706" strokeWidth="1.5" />
      </svg>

      <Handle
        type="target"
        position={Position.Left}
        id="knot-left"
        style={{ ...HIDDEN_HANDLE_STYLE, left: 0 }}
      />
      <Handle
        type="source"
        position={Position.Left}
        id="knot-left-src"
        style={{ ...HIDDEN_HANDLE_STYLE, left: 0 }}
      />
      <Handle
        type="source"
        position={Position.Right}
        id="knot-right"
        style={{ ...HIDDEN_HANDLE_STYLE, right: 0 }}
      />
      <Handle
        type="target"
        position={Position.Right}
        id="knot-right-tgt"
        style={{ ...HIDDEN_HANDLE_STYLE, right: 0 }}
      />
      <Handle
        type="target"
        position={Position.Top}
        id="knot-top"
        style={{ ...HIDDEN_HANDLE_STYLE, top: 0 }}
      />
      <Handle
        type="source"
        position={Position.Bottom}
        id="knot-bottom"
        style={{ ...HIDDEN_HANDLE_STYLE, bottom: 0 }}
      />
    </div>
  );
};

export default memo(KnotNode);
