import React, { useEffect, useMemo, useState } from 'react';
import { Maximize2, Minus, Pause, Play, Plus, RotateCcw, ZoomIn } from 'lucide-react';

const SAMPLE_MEMBERS = [
  {
    id: 'kakung',
    name: 'Mbah Wiro Kakung',
    year: '1920',
    gen: 'GEN 01',
    revealDelay: null,
    box: { left: '26.92%', top: '15.77%', width: '23.63%', height: '15.38%' },
    spouses: ['putri'],
    parents: [],
    children: ['arya', 'bagas', 'kenzo'],
  },
  {
    id: 'putri',
    name: 'Mbah Wiro Putri',
    year: '1923',
    gen: 'GEN 01',
    revealDelay: '0.90s',
    box: { left: '54.95%', top: '15.77%', width: '23.63%', height: '15.38%' },
    spouses: ['kakung'],
    parents: [],
    children: ['arya', 'bagas', 'kenzo'],
  },
  {
    id: 'asmara',
    name: 'Ibunda\nAsmara',
    year: null,
    gen: 'GEN 02',
    revealDelay: '3.22s',
    box: { left: '17.86%', top: '47.31%', width: '16.76%', height: '13.85%' },
    spouses: ['arya'],
    parents: [],
    children: ['el', 'nayla', 'alfatih'],
  },
  {
    id: 'arya',
    name: 'Arya',
    year: null,
    gen: 'GEN 02',
    revealDelay: '1.95s',
    box: { left: '37.77%', top: '47.31%', width: '16.76%', height: '13.85%' },
    spouses: ['asmara'],
    parents: ['kakung', 'putri'],
    children: ['el', 'nayla', 'alfatih'],
  },
  {
    id: 'bagas',
    name: 'Bagas',
    year: null,
    gen: 'GEN 02',
    revealDelay: '2.30s',
    box: { left: '57.69%', top: '47.31%', width: '16.76%', height: '13.85%' },
    spouses: [],
    parents: ['kakung', 'putri'],
    children: [],
  },
  {
    id: 'kenzo',
    name: 'Kenzo',
    year: null,
    gen: 'GEN 02',
    revealDelay: '2.68s',
    box: { left: '77.61%', top: '47.31%', width: '16.76%', height: '13.85%' },
    spouses: [],
    parents: ['kakung', 'putri'],
    children: [],
  },
  {
    id: 'el',
    name: 'El',
    year: '1978',
    gen: 'GEN 03',
    badge: '#1 Sulung',
    badgeColor: '#B95629',
    revealDelay: '4.25s',
    box: { left: '10.44%', top: '75.00%', width: '16.76%', height: '16.92%' },
    spouses: [],
    parents: ['asmara', 'arya'],
    children: [],
  },
  {
    id: 'nayla',
    name: 'Nayla Kirana',
    year: '1982',
    gen: 'GEN 03',
    badge: '#2',
    badgeColor: '#1D4ED8',
    revealDelay: '4.58s',
    box: { left: '29.95%', top: '75.00%', width: '19.78%', height: '16.92%' },
    spouses: [],
    parents: ['asmara', 'arya'],
    children: [],
  },
  {
    id: 'alfatih',
    name: 'Muhammad Al Fatih',
    year: '1986',
    gen: 'GEN 03',
    badge: '#3 Bungsu',
    badgeColor: '#1D4ED8',
    revealDelay: '4.92s',
    box: { left: '52.47%', top: '75.00%', width: '27.47%', height: '16.92%' },
    spouses: [],
    parents: ['asmara', 'arya'],
    children: [],
  },
];

const MARRIAGE_TRUNKS = [
  {
    id: 'm-gen1',
    members: ['kakung', 'putri'],
    bonds: [
      'M 368 115 L 400 115',
      'M 368 123 L 400 123',
    ],
    bondColors: ['#B95629', '#B95629'],
    knot: { cx: 384, cy: 119, r: 7, stroke: '#B95629', flowDelay: '1.05s' },
    trunk: 'M 384 123 L 384 204',
    trunkColor: '#B95629',
    pulseColor: '#FDE68A',
    bondDelay: '0.45s',
    bondDur: '0.50s',
    trunkDelay: '1.15s',
    trunkDur: '0.45s',
    pulseDelay: '5.30s',
  },
  {
    id: 'm-gen2',
    members: ['asmara', 'arya'],
    bonds: [
      'M 275 278 L 252 278',
      'M 275 285 L 252 285',
    ],
    bondColors: ['#B95629', '#047857'],
    knot: { cx: 263.5, cy: 281.5, r: 6.5, stroke: '#047857', flowDelay: '3.45s' },
    trunk: 'M 263.5 285 L 263.5 348',
    trunkColor: '#1D4ED8',
    pulseColor: '#93C5FD',
    bondDelay: '2.85s',
    bondDur: '0.45s',
    trunkDelay: '3.45s',
    trunkDur: '0.42s',
    pulseDelay: '6.15s',
  },
];

const LINEAGE_BRANCHES = [
  {
    id: 'arya',
    members: ['kakung', 'putri', 'arya'],
    d: 'M 384 204 L 340 204 Q 336 204 336 208 L 336 246',
    stroke: '#1D4ED8',
    pulseStroke: '#93C5FD',
    dot: { cx: 336, cy: 241, r: 3.4 },
    drawDelay: '1.60s',
    drawDur: '0.42s',
    dotDelay: '1.95s',
    flowDelay: '5.55s',
  },
  {
    id: 'bagas',
    members: ['kakung', 'putri', 'bagas'],
    d: 'M 384 204 L 477 204 Q 481 204 481 208 L 481 246',
    stroke: '#047857',
    pulseStroke: '#6EE7B7',
    dot: { cx: 481, cy: 241, r: 3.4 },
    drawDelay: '1.95s',
    drawDur: '0.42s',
    dotDelay: '2.30s',
    flowDelay: '5.75s',
  },
  {
    id: 'kenzo',
    members: ['kakung', 'putri', 'kenzo'],
    d: 'M 384 204 L 622 204 Q 626 204 626 208 L 626 246',
    stroke: '#047857',
    pulseStroke: '#6EE7B7',
    dot: { cx: 626, cy: 241, r: 3.4 },
    drawDelay: '2.30s',
    drawDur: '0.46s',
    dotDelay: '2.68s',
    flowDelay: '5.95s',
  },
  {
    id: 'el',
    members: ['asmara', 'arya', 'el'],
    d: 'M 263.5 348 L 141 348 Q 137 348 137 352 L 137 390',
    stroke: '#B95629',
    pulseStroke: '#FDE68A',
    dot: { cx: 137, cy: 385, r: 3.2 },
    drawDelay: '3.85s',
    drawDur: '0.48s',
    dotDelay: '4.25s',
    flowDelay: '6.40s',
  },
  {
    id: 'nayla',
    members: ['asmara', 'arya', 'nayla'],
    d: 'M 263.5 348 L 286 348 Q 290 348 290 352 L 290 390',
    stroke: '#1D4ED8',
    pulseStroke: '#93C5FD',
    dot: { cx: 290, cy: 385, r: 3.2 },
    drawDelay: '4.20s',
    drawDur: '0.45s',
    dotDelay: '4.58s',
    flowDelay: '6.60s',
  },
  {
    id: 'alfatih',
    members: ['asmara', 'arya', 'alfatih'],
    d: 'M 263.5 348 L 478 348 Q 482 348 482 352 L 482 390',
    stroke: '#1D4ED8',
    pulseStroke: '#93C5FD',
    dot: { cx: 482, cy: 385, r: 3.2 },
    drawDelay: '4.55s',
    drawDur: '0.48s',
    dotDelay: '4.92s',
    flowDelay: '6.80s',
  },
];

const MEMBER_MAP = Object.fromEntries(SAMPLE_MEMBERS.map((m) => [m.id, m]));

function computeHighlightSet(selectedId) {
  if (!selectedId || !MEMBER_MAP[selectedId]) return null;
  const set = new Set([selectedId]);

  const walkUp = (id) => {
    const m = MEMBER_MAP[id];
    if (!m) return;
    m.parents.forEach((pid) => {
      if (!set.has(pid)) {
        set.add(pid);
        walkUp(pid);
      }
    });
  };

  const walkDown = (id) => {
    const m = MEMBER_MAP[id];
    if (!m) return;
    m.children.forEach((cid) => {
      if (!set.has(cid)) {
        set.add(cid);
        walkDown(cid);
      }
    });
  };

  walkUp(selectedId);
  walkDown(selectedId);
  MEMBER_MAP[selectedId].spouses.forEach((sid) => set.add(sid));
  return set;
}

export default function InteractiveSampleTree({ className = '', onOpenExpandedInfo }) {
  const [selectedId, setSelectedId] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [isAnimPlaying, setIsAnimPlaying] = useState(true);
  const [isGrowthSettled, setIsGrowthSettled] = useState(false);
  const [animCycle, setAnimCycle] = useState(0);

  useEffect(() => {
    if (isGrowthSettled) return undefined;
    const timer = setTimeout(() => setIsGrowthSettled(true), 5450);
    return () => clearTimeout(timer);
  }, [animCycle, isGrowthSettled]);

  const highlightSet = useMemo(() => computeHighlightSet(selectedId), [selectedId]);
  const selectedMember = selectedId ? MEMBER_MAP[selectedId] : null;

  const isEdgeHighlighted = (ids) => {
    if (!highlightSet) return true;
    return ids.every((id) => highlightSet.has(id));
  };

  const handleReplayGrowth = () => {
    setSelectedId(null);
    setIsGrowthSettled(false);
    setIsAnimPlaying(true);
    setAnimCycle((c) => c + 1);
  };

  const handleToggleAnim = () => {
    if (isAnimPlaying) {
      setIsGrowthSettled(true);
      setIsAnimPlaying(false);
    } else {
      setIsAnimPlaying(true);
    }
  };

  const handleSelectCard = (memberId) => {
    setIsGrowthSettled(true);
    setSelectedId((prev) => (prev === memberId ? null : memberId));
  };

  const handleZoomOut = () => setZoom((z) => Math.max(0.85, Number((z - 0.1).toFixed(2))));
  const handleZoomIn = () => setZoom((z) => Math.min(1.2, Number((z + 0.1).toFixed(2))));
  const handleReset = () => {
    setZoom(1);
    handleReplayGrowth();
  };

  return (
    <div
      className={`r-sim-diagram-canvas relative select-none overflow-hidden rounded-[6px] border-[1.5px] border-[#171D22] bg-[#F5F2EB] ${className}`}
      data-region="sim-diagram-canvas"
      style={{
        boxShadow: '0 8px 24px -8px rgba(23, 29, 34, 0.14)',
        containerType: 'inline-size',
      }}
    >
      {/* Top Bar */}
      <div
        className="r-sim-title-bar relative z-20 flex items-center justify-between border-b-[1.25px] border-[#171D22] bg-[#FAF7F1] px-3 sm:px-4"
        style={{ height: '9.23%' }}
        data-region="sim-title-bar"
      >
        <span
          className="font-display truncate font-semibold uppercase tracking-[0.04em] text-[#171D22]"
          style={{ fontSize: 'clamp(9px, 1.75cqw, 14px)', lineHeight: 1 }}
        >
          CONTOH SIMULASI: KELUARGA MBAH WIRO
        </span>

        <div className="flex shrink-0 items-center gap-1.5 text-[#171D22]">
          {selectedMember && (
            <button
              type="button"
              onClick={() => setSelectedId(null)}
              className="mr-1 inline-flex items-center gap-1 rounded-[4px] border border-[#171D22]/25 bg-[#EDE8DC] px-2 py-0.5 font-display text-[10px] font-semibold text-[#171D22] transition hover:bg-[#E4DDD0] cursor-pointer"
              title="Reset sorotan silsilah"
            >
              <RotateCcw className="h-2.5 w-2.5" />
              <span>{selectedMember.name.replace('\n', ' ')}</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleReplayGrowth}
            aria-label="Putar ulang animasi tumbuh keluarga"
            title="Putar ulang simulasi tumbuh generasi"
            className="inline-flex h-5 w-5 sm:h-6 sm:w-6 items-center justify-center rounded text-[#171D22] transition hover:bg-[#171D22]/10 cursor-pointer"
          >
            <RotateCcw className="h-3 w-3 stroke-[2.2]" />
          </button>
          <button
            type="button"
            onClick={handleToggleAnim}
            aria-label={isAnimPlaying ? 'Jeda aliran garis silsilah' : 'Lanjutkan aliran garis silsilah'}
            title={isAnimPlaying ? 'Jeda pergerakan garis' : 'Putar aliran garis'}
            className="inline-flex h-5 w-5 sm:h-6 sm:w-6 items-center justify-center rounded text-[#171D22] transition hover:bg-[#171D22]/10 cursor-pointer"
          >
            {isAnimPlaying ? <Pause className="h-3 w-3 stroke-[2.2]" /> : <Play className="h-3 w-3 stroke-[2.2]" />}
          </button>
          <button
            type="button"
            onClick={handleZoomOut}
            aria-label="Perkecil simulasi"
            title="Perkecil"
            className="inline-flex h-5 w-5 sm:h-6 sm:w-6 items-center justify-center rounded text-[#171D22] transition hover:bg-[#171D22]/10 cursor-pointer"
          >
            <Minus className="h-3.5 w-3.5 stroke-[2]" />
          </button>
          <button
            type="button"
            onClick={handleZoomIn}
            aria-label="Perbesar simulasi"
            title="Perbesar"
            className="inline-flex h-5 w-5 sm:h-6 sm:w-6 items-center justify-center rounded text-[#171D22] transition hover:bg-[#171D22]/10 cursor-pointer"
          >
            {zoom > 1 ? <Plus className="h-3.5 w-3.5 stroke-[2]" /> : <ZoomIn className="h-3.5 w-3.5 stroke-[2]" />}
          </button>
          <button
            type="button"
            onClick={onOpenExpandedInfo || handleReset}
            aria-label="Reset tampilan atau pelajari fitur"
            title={onOpenExpandedInfo ? 'Pelajari cara kerja & panduan lengkap' : 'Reset tampilan'}
            className="inline-flex h-5 w-5 sm:h-6 sm:w-6 items-center justify-center rounded text-[#171D22] transition hover:bg-[#171D22]/10 cursor-pointer"
          >
            <Maximize2 className="h-3.5 w-3.5 stroke-[2]" />
          </button>
        </div>
      </div>

      {/* Main Diagram Area */}
      <div
        className="relative w-full"
        style={{
          height: '90.77%',
          backgroundImage:
            'linear-gradient(to right, rgba(23, 29, 34, 0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(23, 29, 34, 0.04) 1px, transparent 1px)',
          backgroundSize: '46px 46px',
        }}
      >
        {/* Top tick marks strip */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-0 right-0 z-10 h-2"
          style={{
            left: '5.77%',
            backgroundImage: 'repeating-linear-gradient(to right, rgba(23,29,34,0.22) 0 1px, transparent 1px 22px)',
          }}
        />

        {/* Left Generation Ruler */}
        <div
          className="r-sim-gen-ruler absolute bottom-0 left-0 top-0 z-20 flex flex-col justify-around border-r-[1.25px] border-[#171D22] bg-[#F5F2EB]/90"
          style={{ width: '5.77%' }}
          data-region="sim-gen-ruler"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-1.5"
            style={{
              backgroundImage: 'repeating-linear-gradient(to bottom, rgba(23,29,34,0.2) 0 1px, transparent 1px 16px)',
            }}
          />
          {['GEN 01', 'GEN 02', 'GEN 03'].map((genLabel) => (
            <div key={genLabel} className="flex flex-1 items-center justify-center">
              <span
                className="font-display font-bold uppercase tracking-[0.12em] text-[#171D22]"
                style={{
                  fontSize: 'clamp(7.5px, 1.72cqw, 13px)',
                  writingMode: 'vertical-rl',
                  transform: 'rotate(180deg)',
                }}
              >
                {genLabel}
              </span>
            </div>
          ))}
        </div>

        {/* Interactive Zoomable Viewport Layer */}
        <div
          className={`absolute inset-0 origin-center transition-transform duration-300 ${
            isGrowthSettled ? 'sim-growth-settled' : ''
          } ${!isAnimPlaying ? 'sim-anim-paused' : ''}`}
          style={{
            transform: `scale(${zoom})`,
            transitionTimingFunction: 'var(--ease-atlas)',
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedId(null);
          }}
        >
          {/* Orthogonal Family Lineage Edges SVG (aligned to 728x520 diagram coordinate frame) */}
          <svg
            key={animCycle}
            aria-hidden="true"
            viewBox="0 0 728 520"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full"
            style={{ top: '-10.17%', height: '110.17%' }}
          >
            {/* Marriage Knots & Vertical Trunks */}
            {MARRIAGE_TRUNKS.map((m) => (
              <g key={m.id} fill="none" opacity={isEdgeHighlighted(m.members) ? 1 : 0.2}>
                {m.bonds.map((bondD, idx) => (
                  <path
                    key={`${m.id}-bond-${idx}`}
                    d={bondD}
                    pathLength="1"
                    stroke={m.bondColors[idx]}
                    strokeWidth="3.4"
                    strokeLinecap="round"
                    className="sim-draw-path"
                    style={{ '--draw-delay': m.bondDelay, '--draw-dur': m.bondDur }}
                  />
                ))}
                <circle
                  cx={m.knot.cx}
                  cy={m.knot.cy}
                  r={m.knot.r}
                  stroke={m.knot.stroke}
                  strokeWidth="1.9"
                  className="sim-knot-halo"
                  style={{ '--flow-delay': m.knot.flowDelay }}
                />
                <path
                  d={m.trunk}
                  pathLength="1"
                  stroke={m.trunkColor}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  className="sim-draw-path"
                  style={{ '--draw-delay': m.trunkDelay, '--draw-dur': m.trunkDur }}
                />
                <path
                  d={m.trunk}
                  pathLength="1"
                  stroke={m.pulseColor}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  className="sim-flow-pulse"
                  style={{ '--flow-delay': m.pulseDelay, '--flow-dur': '6.4s' }}
                />
              </g>
            ))}

            {/* Child Branches with Sequential Reveal & Flowing Pulse */}
            {LINEAGE_BRANCHES.map((b) => (
              <g key={b.id} fill="none" opacity={isEdgeHighlighted(b.members) ? 1 : 0.2}>
                <path
                  d={b.d}
                  pathLength="1"
                  stroke={b.stroke}
                  strokeWidth="3.5"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  className="sim-draw-path"
                  style={{ '--draw-delay': b.drawDelay, '--draw-dur': b.drawDur }}
                />
                <path
                  d={b.d}
                  pathLength="1"
                  stroke={b.pulseStroke}
                  strokeWidth="3.5"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  className="sim-flow-pulse"
                  style={{ '--flow-delay': b.flowDelay, '--flow-dur': '6.4s' }}
                />
                <circle
                  cx={b.dot.cx}
                  cy={b.dot.cy}
                  r={b.dot.r}
                  fill={b.stroke}
                  stroke="none"
                  className="sim-anchor-dot"
                  style={{ '--draw-delay': b.dotDelay }}
                />
              </g>
            ))}
          </svg>

          {/* Family Cards */}
          {SAMPLE_MEMBERS.map((member) => {
            const isSelected = selectedId === member.id;
            const isDimmed = highlightSet ? !highlightSet.has(member.id) : false;
            const topPct = ((parseFloat(member.box.top) - 9.23) / 90.77) * 100;
            const heightPct = (parseFloat(member.box.height) / 90.77) * 100;
            const shouldAnimateCard = Boolean(member.revealDelay && !isGrowthSettled);

            return (
              <button
                key={`${member.id}-${animCycle}`}
                type="button"
                onClick={() => handleSelectCard(member.id)}
                data-region={`sim-card-${member.id}`}
                className={`group absolute flex flex-col items-center justify-center rounded-[5px] border bg-[#FAF7F1] px-0.5 sm:px-1.5 text-center transition-all duration-200 cursor-pointer ${
                  shouldAnimateCard ? 'sim-card-reveal' : ''
                } ${
                  isSelected
                    ? 'z-30 border-[2px] border-[#B95629] ring-2 ring-[#B95629]/25'
                    : 'z-10 border-[1.25px] border-[#171D22] hover:-translate-y-0.5 hover:border-[#B95629]'
                }`}
                style={{
                  left: member.box.left,
                  top: `${topPct.toFixed(2)}%`,
                  width: member.box.width,
                  height: `${heightPct.toFixed(2)}%`,
                  ...(shouldAnimateCard ? { '--card-delay': member.revealDelay } : {}),
                  ...(isDimmed ? { opacity: 0.28 } : {}),
                  transitionTimingFunction: 'var(--ease-atlas)',
                  boxShadow: isSelected
                    ? '0 10px 22px -6px rgba(185, 86, 41, 0.28)'
                    : '0 3px 10px -2px rgba(23, 29, 34, 0.12)',
                }}
              >
                {member.badge && (
                  <span
                    className="font-body absolute -top-[10px] sm:-top-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-1.5 sm:px-3 py-[2px] sm:py-[3.5px] font-bold leading-none text-[#FCFBF7] shadow-xs"
                    style={{ backgroundColor: member.badgeColor, fontSize: 'clamp(8px, 1.55cqw, 12px)' }}
                  >
                    {member.badge}
                  </span>
                )}
                <span
                  className="font-display whitespace-pre-line font-semibold leading-[1.12] text-[#171D22]"
                  style={{ fontSize: 'clamp(9.5px, 2.15cqw, 15.5px)' }}
                >
                  {member.name}
                </span>
                {member.year && (
                  <span
                    className="font-body tabular-nums mt-0.5 leading-tight text-[#4A5259]"
                    style={{ fontSize: 'clamp(8.5px, 1.75cqw, 13px)' }}
                  >
                    ({member.year})
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
