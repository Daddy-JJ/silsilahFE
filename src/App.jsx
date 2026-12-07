import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  ReactFlow,
  Controls,
  Background,
  MiniMap,
  useNodesState,
  useEdgesState,
  BackgroundVariant,
} from '@xyflow/react';

import { getNodesBounds, getViewportForBounds } from '@xyflow/react';
import { api, setToken } from './services/api';
import { getLayoutedElements } from './utils/layout';
import {
  getSmartParentPrefill,
  getChildrenCount,
  hasInferredSpouse,
} from './utils/familyUtils';
import {
  hasSpouseRelation,
  getAllUniqueMarriagePairs,
  getAllSpouses,
} from './utils/marriageUtils';
import { exportTreeAsHTML } from './utils/exportHtml';
import { downloadImage } from './utils/exportImage';

import Navbar from './components/Navbar';
import CustomFamilyNode from './components/CustomFamilyNode';
import MemberProfileDrawer from './components/MemberProfileDrawer';
import MobileQuickFab from './components/MobileQuickFab';
import AddMemberModal from './components/AddMemberModal';
import EditMemberModal from './components/EditMemberModal';
import PendingApprovalsModal from './components/PendingApprovalsModal';
import CreateTreeModal from './components/CreateTreeModal';
import AuthModal from './components/AuthModal';
import ResetPasswordModal from './components/ResetPasswordModal';
import UserControlPanelModal from './components/UserControlPanelModal';
import OnboardingModal from './components/OnboardingModal';
import UserGuideModal from './components/UserGuideModal';
import CollaboratorsModal from './components/CollaboratorsModal';
import LandingPage from './components/LandingPage';
import AboutFaqModal from './components/AboutFaqModal';
import FeatureLimitModal from './components/FeatureLimitModal';
import SuperAdminModal from './components/SuperAdminModal';
import RenameTreeModal from './components/RenameTreeModal';
import UpgradePlanModal from './components/UpgradePlanModal';
import FeedbackModal from './components/FeedbackModal';
import JumpEdge from './components/edges/JumpEdge';
import KnotNode from './components/KnotNode';
import { NODE_WIDTH, NODE_HEIGHT } from './utils/layout';
import { getLineageHighlightSet } from './utils/lineageHighlight';
import { WORKSPACE_THEMES, WORKSPACE_THEME_LIST, getSavedWorkspaceTheme, saveWorkspaceTheme } from './utils/workspaceThemes';

import { AlertTriangle, Layers, Download, Loader2, Palette, Search, X } from 'lucide-react';
import logoApp from './assets/logo-silsilah.svg';

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isTreeLoading, setIsTreeLoading] = useState(false);
  const [limitModalConfig, setLimitModalConfig] = useState({
    isOpen: false,
    limitType: 'TREE_LIMIT',
    customMessage: '',
  });

  const openLimitModal = useCallback((limitType, customMessage = '') => {
    setLimitModalConfig({
      isOpen: true,
      limitType,
      customMessage,
    });
  }, []);

  const closeLimitModal = useCallback(() => {
    setLimitModalConfig((prev) => ({ ...prev, isOpen: false }));
  }, []);

  const [trees, setTrees] = useState([]);
  const [currentTree, setCurrentTree] = useState(null);
  const [membersList, setMembersList] = useState([]);
  const [marriagesList, setMarriagesList] = useState([]);
  const [approvalsList, setApprovalsList] = useState([]);

  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [rfInstance, setRfInstance] = useState(null);
  const [highlightedMemberId, setHighlightedMemberId] = useState(null);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);
  const [mobileSearchQuery, setMobileSearchQuery] = useState('');

  // Modal & Drawer States
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [addModalMode, setAddModalMode] = useState('default');
  const [addModalPrefill, setAddModalPrefill] = useState({});
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedMember, setSelectedMember] = useState(null);
  const [isApprovalsOpen, setIsApprovalsOpen] = useState(false);
  const [isCreateTreeOpen, setIsCreateTreeOpen] = useState(false);
  const [isRenameTreeOpen, setIsRenameTreeOpen] = useState(false);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [isCollaboratorsOpen, setIsCollaboratorsOpen] = useState(false);
  const [isAboutFaqOpen, setIsAboutFaqOpen] = useState(false);
  const [isSuperAdminOpen, setIsSuperAdminOpen] = useState(false);
  const [isUserPanelOpen, setIsUserPanelOpen] = useState(false);
  const [isResetPasswordOpen, setIsResetPasswordOpen] = useState(false);
  const [resetPasswordData, setResetPasswordData] = useState({ token: '', email: '' });
  const [authInitialRegister, setAuthInitialRegister] = useState(false);
  const [authInitialEmail, setAuthInitialEmail] = useState('');
  const [isUpgradeOpen, setIsUpgradeOpen] = useState(false);
  const [isFeedbackOpen, setIsFeedbackOpen] = useState(false);

  const currentTreeIdRef = useRef(null);
  const pendingOrderCheckRef = useRef(null);
  const mainCanvasRef = useRef(null);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [workspaceTheme, setWorkspaceTheme] = useState(() => getSavedWorkspaceTheme());

  const activeTheme = WORKSPACE_THEMES[workspaceTheme] || WORKSPACE_THEMES.daylight;
  const handleChangeWorkspaceTheme = (themeId) => {
    setWorkspaceTheme(themeId);
    saveWorkspaceTheme(themeId);
  };

  const openAddChildForParent = useCallback(
    (parentData, memberPool) => {
      if (memberPool.length >= (currentTree?.max_members || 30)) {
        openLimitModal('NODE_LIMIT');
        return;
      }
      if (parentData.forcedAyahId && parentData.forcedIbuId) {
        setAddModalPrefill({
          ayah_id: parentData.forcedAyahId,
          ibu_id: parentData.forcedIbuId,
        });
      } else {
        const prefill = getSmartParentPrefill(parentData, memberPool);
        setAddModalPrefill(prefill);
      }
      setAddModalMode('child');
      setIsAddModalOpen(true);
    },
    [currentTree?.max_members, openLimitModal]
  );

  useEffect(() => {
    currentTreeIdRef.current = currentTree?.id || null;
  }, [currentTree?.id]);

  // Pastikan bagan keluarga selalu berada di dalam viewport saat muat ulang maupun perubahan ukuran layar (termasuk mobile 390px)
  useEffect(() => {
    if (!rfInstance || nodes.length === 0) return;
    let rafId = null;
    let timerId = setTimeout(() => {
      rfInstance.fitView({ padding: 0.22, duration: 220 });
    }, 80);

    const container = mainCanvasRef.current;
    let ro = null;
    if (container && typeof ResizeObserver !== 'undefined') {
      let lastWidth = container.clientWidth;
      ro = new ResizeObserver((entries) => {
        const nextWidth = entries[0]?.contentRect?.width ?? 0;
        if (Math.abs(nextWidth - lastWidth) > 36) {
          lastWidth = nextWidth;
          if (rafId) cancelAnimationFrame(rafId);
          rafId = requestAnimationFrame(() => {
            rfInstance.fitView({ padding: 0.22, duration: 200 });
          });
        }
      });
      ro.observe(container);
    }

    return () => {
      clearTimeout(timerId);
      if (rafId) cancelAnimationFrame(rafId);
      ro?.disconnect();
    };
  }, [rfInstance, nodes.length]);

  // Status Kedaluwarsa Membership Tahunan (sumber kebenaran mutlak dari API/DB)
  const isPaidPlan =
    (currentTree?.max_members || 30) > 30 ||
    Boolean(currentTree?.membership_plan && currentTree.membership_plan !== 'FREE');
  const subExpiresStr =
    currentTree?.membership_expires_at ||
    currentTree?.subscription_expires_at ||
    null;

  const { isExpired, daysUntilExpiry } = useMemo(() => {
    if (!currentTree) return { isExpired: false, daysUntilExpiry: null };
    if (currentTree.is_expired || currentTree.membership_status === 'EXPIRED') {
      return { isExpired: true, daysUntilExpiry: 0 };
    }
    if (
      currentTree.membership_status === 'LIFETIME' ||
      currentTree.membership_plan === 'FREE' ||
      !isPaidPlan ||
      !subExpiresStr
    ) {
      return { isExpired: false, daysUntilExpiry: null };
    }
    const expDate = new Date(subExpiresStr);
    if (Number.isNaN(expDate.getTime())) {
      return { isExpired: false, daysUntilExpiry: null };
    }
    const diffMs = expDate.getTime() - nowMs;
    if (diffMs < 0) {
      return { isExpired: true, daysUntilExpiry: 0 };
    }
    return {
      isExpired: false,
      daysUntilExpiry: Math.ceil(diffMs / (1000 * 60 * 60 * 24)),
    };
  }, [currentTree, isPaidPlan, subExpiresStr, nowMs]);

  // Profile Drawer State
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [activeMemberProfile, setActiveMemberProfile] = useState(null);

  const [notification, setNotification] = useState(null);

  const showNotification = (message, type = 'success') => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 4000);
  };

  // Registrasi custom node type untuk React Flow
  const nodeTypes = useMemo(
    () => ({
      customFamilyNode: CustomFamilyNode,
      knotNode: KnotNode,
    }),
    []
  );

  // Registrasi custom edge type dengan Line Jump support
  const edgeTypes = useMemo(
    () => ({
      jumpEdge: JumpEdge,
    }),
    []
  );

  // Deteksi query link reset password (?reset_token=...), undangan (?invite=...), atau kembalian pembayaran (?payment=finish&orderId=...)
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const resetToken = params.get('reset_token');
      const resetEmail = params.get('email');

      if (resetToken) {
        setResetPasswordData({ token: resetToken, email: resetEmail || '' });
        setIsResetPasswordOpen(true);
        window.history.replaceState({}, document.title, window.location.pathname);
        return;
      }

      const orderIdParam = params.get('orderId') || params.get('merchantOrderId');
      if (orderIdParam) {
        pendingOrderCheckRef.current = orderIdParam;
        window.history.replaceState({}, document.title, window.location.pathname);
      }

      const inviteToken = params.get('invite');
      const inviteEmail = params.get('email');
      if (inviteToken || inviteEmail) {
        if (inviteEmail) setAuthInitialEmail(inviteEmail);
        setAuthInitialRegister(true);
        setIsAuthOpen(true);
      }
    } catch {
      // Abaikan jika parsing gagal
    }
  }, []);

  // Global ESC key: Menutup modal atau drawer yang sedang aktif untuk navigasi yang responsif & seamless
  useEffect(() => {
    const handleGlobalKeyDown = (e) => {
      if (e.key !== 'Escape') return;

      if (limitModalConfig.isOpen) {
        closeLimitModal();
      } else if (isEditModalOpen) {
        setIsEditModalOpen(false);
      } else if (isAddModalOpen) {
        setIsAddModalOpen(false);
      } else if (isApprovalsOpen) {
        setIsApprovalsOpen(false);
      } else if (isCreateTreeOpen) {
        setIsCreateTreeOpen(false);
      } else if (isRenameTreeOpen) {
        setIsRenameTreeOpen(false);
      } else if (isCollaboratorsOpen) {
        setIsCollaboratorsOpen(false);
      } else if (isUpgradeOpen) {
        setIsUpgradeOpen(false);
      } else if (isFeedbackOpen) {
        setIsFeedbackOpen(false);
      } else if (isUserPanelOpen) {
        setIsUserPanelOpen(false);
      } else if (isAboutFaqOpen) {
        setIsAboutFaqOpen(false);
      } else if (isGuideOpen) {
        setIsGuideOpen(false);
      } else if (isSuperAdminOpen) {
        setIsSuperAdminOpen(false);
      } else if (isOnboardingOpen) {
        setIsOnboardingOpen(false);
      } else if (isResetPasswordOpen) {
        setIsResetPasswordOpen(false);
      } else if (isAuthOpen) {
        setIsAuthOpen(false);
      } else if (isDrawerOpen) {
        setIsDrawerOpen(false);
        setActiveMemberProfile(null);
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [
    limitModalConfig.isOpen,
    closeLimitModal,
    isEditModalOpen,
    isAddModalOpen,
    isApprovalsOpen,
    isCreateTreeOpen,
    isRenameTreeOpen,
    isCollaboratorsOpen,
    isUpgradeOpen,
    isFeedbackOpen,
    isUserPanelOpen,
    isAboutFaqOpen,
    isGuideOpen,
    isSuperAdminOpen,
    isOnboardingOpen,
    isResetPasswordOpen,
    isAuthOpen,
    isDrawerOpen,
  ]);

  // 1. Cek sesi otentikasi awal (Jangan auto-buka modal agar landing page bersih)
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await api.auth.getMe();
        if (res.success && res.data) {
          setCurrentUser(res.data);
          loadTrees();
        }
      } catch {
        // Pengguna tamu: biarkan melihat Landing Page yang bersih
      }
    };
    checkAuth();
  }, []);

  // 2. Ambil daftar pohon pengguna (Multi-Universe)
  const loadTrees = async (preferredTreeId = null) => {
    setNowMs(Date.now());
    try {
      const res = await api.trees.getUserTrees();
      if (res.success && res.data.length > 0) {
        setTrees(res.data);
        const targetId = preferredTreeId || currentTreeIdRef.current;
        const active = (targetId && res.data.find((t) => t.id === targetId)) || res.data[0];
        setCurrentTree(active);
        loadTreeData(active.id);
      } else {
        setTrees([]);
        setCurrentTree(null);
        setIsOnboardingOpen(true);
      }
    } catch (err) {
      showNotification(err.message, 'error');
    }
  };

  // Revalidasi transaksi pending saat kembali dari gateway pembayaran / reload halaman
  useEffect(() => {
    if (!currentUser?.id) return;
    const pendingOrderId =
      pendingOrderCheckRef.current ||
      (typeof window !== 'undefined' ? sessionStorage.getItem('silsilah_pending_order') : null);
    if (!pendingOrderId) return;
    pendingOrderCheckRef.current = null;

    let cancelled = false;
    api.payments
      .getTransactionStatus(pendingOrderId)
      .then(async (res) => {
        if (cancelled || !res?.success || !res?.data) return;
        sessionStorage.removeItem('silsilah_pending_order');
        if (res.data.status === 'SUCCESS') {
          showNotification('Pembayaran terkonfirmasi! Paket silsilah Anda kini aktif.');
          await loadTrees(res.data.tree_id || currentTreeIdRef.current);
        } else if (res.data.status === 'FAILED') {
          showNotification('Transaksi pembayaran tidak berhasil atau dibatalkan.', 'error');
        } else {
          showNotification(
            `Status transaksi ${pendingOrderId} masih menunggu pembayaran. Cek riwayat di Pengaturan Akun.`,
            'error'
          );
        }
      })
      .catch(() => {
        sessionStorage.removeItem('silsilah_pending_order');
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentUser?.id]);

  // 3. Ambil data visualisasi canvas dan anggota
  const loadTreeData = useCallback(
    async (treeId) => {
      if (!treeId) return;

      setIsTreeLoading(true);
      try {
        const [canvasRes, membersRes, approvalsRes, marriagesRes] = await Promise.all([
          api.members.getCanvas(treeId),
          api.members.getMembers(treeId),
          api.approvals.getApprovals(treeId, 'PENDING').catch(() => ({ data: [] })),
          api.marriages.getMarriages(treeId).catch(() => ({ data: [] })),
        ]);

        if (canvasRes.success && canvasRes.data) {
          const rawMembers = membersRes.success ? membersRes.data : [];
          const dbMarriages = marriagesRes.success ? marriagesRes.data : [];

          // Inject handler aksi dan seleksi ke dalam setiap node data
          const rawNodes = canvasRes.data.nodes.map((node) => {
            const childrenCount = getChildrenCount(node.id, rawMembers);
            const hasSpouse = hasSpouseRelation(node.id, rawMembers, dbMarriages);

            return {
              ...node,
              data: {
                ...node.data,
                childrenCount,
                hasSpouse,
                isSelected: activeMemberProfile?.id === node.id,
                onSelect: (memberData) => {
                  setActiveMemberProfile(memberData);
                  setIsDrawerOpen(true);
                },
                onEdit: (data) => {
                  setSelectedMember(data);
                  setIsEditModalOpen(true);
                },
                onAddSpouse: (memberData) => {
                  if (rawMembers.length >= (currentTree?.max_members || 30)) {
                    openLimitModal('NODE_LIMIT');
                    return;
                  }
                  setAddModalPrefill({
                    spouseOf: memberData,
                    forceGender: memberData.jenis_kelamin === 'L' ? 'P' : 'L',
                  });
                  setAddModalMode('spouse');
                  setIsAddModalOpen(true);
                },
                onAddChild: (parentData) => openAddChildForParent(parentData, rawMembers),
              },
            };
          });

          // Styling arsitektural untuk edge relasi silsilah (orang tua - anak)
          // Hanya dipakai untuk single-parent children (tidak masuk ke knot)
          const styledEdges = (canvasRes.data.edges || []).map((edge) => {
            const sourceNode = rawNodes.find((n) => n.id === edge.source);
            const isAyah = sourceNode?.data?.jenis_kelamin === 'L';

            return {
              ...edge,
              type: 'jumpEdge',
              sourceHandle: 'parent-bottom',
              targetHandle: 'child-top',
              style: {
                stroke: isAyah ? '#0284C7' : '#DB2777',
                strokeWidth: isAyah ? 2 : 1.75,
                strokeDasharray: isAyah ? 'none' : '5 4',
              },
            };
          });

          // Tata letak hierarki otomatis Top-to-Bottom menggunakan Dagre + Couple-Aware & Order-Aware
          const layouted = getLayoutedElements(rawNodes, styledEdges, 'TB', treeId, dbMarriages);

          // =====================================================================
          // FAMILY KNOT ROUTING (Standar Genealogi: Visio, Ancestry, FamilyEcho)
          // =====================================================================
          // Bangun peta: couple_key → { ayahId, ibuId, children[] }
          const coupleChildrenMap = new Map();
          rawMembers.forEach((member) => {
            if (member.ayah_id && member.ibu_id) {
              const coupleKey = `${member.ayah_id}__${member.ibu_id}`;
              if (!coupleChildrenMap.has(coupleKey)) {
                coupleChildrenMap.set(coupleKey, {
                  ayahId: member.ayah_id,
                  ibuId: member.ibu_id,
                  children: [],
                });
              }
              coupleChildrenMap.get(coupleKey).children.push(member);
            }
          });

          // Track children yang sudah dihandle oleh knot
          const childrenHandledByKnot = new Set();
          // Track pasangan yang sudah punya knot (untuk filter marriage edge horizontal-nya)
          const knotPairs = new Set();

          const knotNodes = [];
          const knotEdges = [];
          const KNOT_SIZE = 24;

          const LINEAGE_COLORS = [
            '#2563EB', // Sky Cobalt
            '#059669', // Fresh Emerald
            '#D97706', // Warm Amber
            '#7C3AED', // Clear Violet
            '#E11D48', // Soft Rose
            '#0891B2', // Bright Cyan
          ];

          let knotIndex = 0;

          coupleChildrenMap.forEach(({ ayahId, ibuId, children }) => {
            const ayahLayoutNode = layouted.nodes.find((n) => n.id === ayahId);
            const ibuLayoutNode = layouted.nodes.find((n) => n.id === ibuId);
            if (!ayahLayoutNode || !ibuLayoutNode) return;

            const knotId = `knot_${ayahId}_${ibuId}`;

            // Periksa apakah pasangan ini adalah bagian dari multi-marriage (>= 3 pasangan)
            const ayahSpouses = getAllSpouses(ayahId, rawMembers, dbMarriages);
            const ibuSpouses = getAllSpouses(ibuId, rawMembers, dbMarriages);
            const isAyahMulti = ayahSpouses.length >= 3;
            const isIbuMulti = ibuSpouses.length >= 3;
            const isMultiMarriage = isAyahMulti || isIbuMulti;

            let knotX, knotY;

            if (isMultiMarriage) {
              // =====================================================================
              // BUSBAR ROUTING PATTERN (Standar Genealogi Poligami / Multi-Pernikahan)
              // =====================================================================
              // Anchor (Suami) berada di kiri atas, partner (Istri) berjejer di sampingnya.
              // Simpul knot diletakkan tepat di celah sisi kiri partner masing-masing.
              const anchorNode = isAyahMulti ? ayahLayoutNode : ibuLayoutNode;
              const partnerNode = isAyahMulti ? ibuLayoutNode : ayahLayoutNode;
              const anchorId = anchorNode.id;
              const partnerId = partnerNode.id;

              const intraGroupSep = 50;
              const midX = partnerNode.position.x - intraGroupSep / 2;
              knotX = midX - KNOT_SIZE / 2;
              // Simpul diletakkan sejajar vertikal dengan bagian tengah kartu istri
              // agar garis busbar ke istri lurus
              knotY = partnerNode.position.y + NODE_HEIGHT / 2 - KNOT_SIZE / 2;

              knotNodes.push({
                id: knotId,
                type: 'knotNode',
                position: { x: knotX, y: knotY },
                data: {
                  ayahId,
                  ibuId,
                },
                draggable: true,
                selectable: true,
              });

              // 1. Garis Busbar Overhead dari Anchor (Suami) -> knot-top (sisi atas simpul)
              knotEdges.push({
                id: `marriage-anchor-${knotId}`,
                source: anchorId,
                sourceHandle: 'spouse-right',
                target: knotId,
                targetHandle: 'knot-top',
                type: 'jumpEdge',
                style: { stroke: '#f59e0b', strokeWidth: 2 },
              });

              // 2. Garis Horizontal dari Simpul (Knot) -> Pasangan (Istri)
              knotEdges.push({
                id: `marriage-partner-${knotId}`,
                source: knotId,
                sourceHandle: 'knot-right',
                target: partnerId,
                targetHandle: 'spouse-left',
                type: 'jumpEdge',
                style: { stroke: '#f59e0b', strokeWidth: 2 },
              });
            } else {
              // =====================================================================
              // STANDARD MONOGAMY / 2-SPOUSE PATTERN (TIDAK BERUBAH)
              // =====================================================================
              const isAyahLeft = ayahLayoutNode.position.x <= ibuLayoutNode.position.x;
              const leftNode = isAyahLeft ? ayahLayoutNode : ibuLayoutNode;
              const rightNode = isAyahLeft ? ibuLayoutNode : ayahLayoutNode;
              const leftId = isAyahLeft ? ayahId : ibuId;
              const rightId = isAyahLeft ? ibuId : ayahId;

              // Posisi knot: Tepat di tengah celah horizontal antar pasangan, sedikit di bawah kotak nama
              const leftEdgeRight = leftNode.position.x + NODE_WIDTH;
              const rightEdgeLeft = rightNode.position.x;
              const midX = (leftEdgeRight + rightEdgeLeft) / 2;
              const parentBottomY = Math.max(leftNode.position.y, rightNode.position.y) + NODE_HEIGHT;

              knotX = midX - KNOT_SIZE / 2;
              knotY = parentBottomY + 8; // Sedikit di bawah kotak nama agar garis silsilah tidak melintas di belakang kartu

              knotNodes.push({
                id: knotId,
                type: 'knotNode',
                position: { x: knotX, y: knotY },
                data: {
                  ayahId,
                  ibuId,
                },
                draggable: true, // Simpul knot bebas digeser oleh pengguna
                selectable: true,
              });

              // 1. Garis dari pasangan Kiri -> Sisi Atas Knot (satu lekukan 90 derajat rapi)
              knotEdges.push({
                id: `marriage-left-${knotId}`,
                source: leftId,
                sourceHandle: 'spouse-right',
                target: knotId,
                targetHandle: 'knot-top',
                type: 'jumpEdge',
                style: { stroke: '#f59e0b', strokeWidth: 2 },
              });

              // 2. Garis dari pasangan Kanan -> Sisi Atas Knot (satu lekukan 90 derajat simetris)
              knotEdges.push({
                id: `marriage-right-${knotId}`,
                source: rightId,
                sourceHandle: 'spouse-left-src',
                target: knotId,
                targetHandle: 'knot-top',
                type: 'jumpEdge',
                style: { stroke: '#f59e0b', strokeWidth: 2 },
              });
            }

            // Dinamis Color Coding & Bus Staggering
            const lineColor = LINEAGE_COLORS[knotIndex % LINEAGE_COLORS.length];
            const baseBusOffset = isMultiMarriage ? 88 : 20; // 88px drop for multiMarriage to avoid wife card
            const busOffset = baseBusOffset + (knotIndex % 4) * 8; 
            knotIndex++;

            // 3. Garis dari Bawah Knot -> setiap anak (warna dinamis ke handle atas anak)
            children.forEach((child) => {
              childrenHandledByKnot.add(child.id);
              knotEdges.push({
                id: `ke-child-${knotId}-${child.id}`,
                source: knotId,
                sourceHandle: 'knot-bottom',
                target: child.id,
                targetHandle: 'child-top',
                type: 'jumpEdge',
                style: { stroke: lineColor, strokeWidth: 2 },
                data: { busOffset }, // Kirim data offset ke custom edge
              });
            });

            // Tandai pasangan ini sudah memiliki simpul perkawinan
            knotPairs.add(`${ayahId}_${ibuId}`);
            knotPairs.add(`${ibuId}_${ayahId}`);
          });

          // Buat marriage edges HANYA untuk pasangan yang TIDAK punya anak bersama
          // (yang sudah punya anak ditangani oleh knot V-arms di atas)
          const marriagePairs = getAllUniqueMarriagePairs(rawMembers, dbMarriages);

          // =====================================================================
          // UNIVERSAL MULTI-MARRIAGE KNOT: Istri tanpa anak juga harus pakai knot
          // =====================================================================
          // Untuk setiap pasangan tanpa anak yang merupakan bagian dari multi-marriage,
          // buat simpul (knot) agar garisnya tetap siku-siku (bukan diagonal).
          marriagePairs.forEach(({ spouseA, spouseB }) => {
            // Lewati kalau sudah ditangani oleh coupleChildrenMap
            if (knotPairs.has(`${spouseA.id}_${spouseB.id}`) || knotPairs.has(`${spouseB.id}_${spouseA.id}`)) return;

            const spouseASpouses = getAllSpouses(spouseA.id, rawMembers, dbMarriages);
            const spouseBSpouses = getAllSpouses(spouseB.id, rawMembers, dbMarriages);
            const isAMulti = spouseASpouses.length >= 3;
            const isBMulti = spouseBSpouses.length >= 3;
            const isMulti = isAMulti || isBMulti;

            if (!isMulti) return; // Monogami / 2 pasangan → biarkan pakai garis langsung

            const anchorNodeData = isAMulti ? spouseA : spouseB;
            const partnerNodeData = isAMulti ? spouseB : spouseA;
            const anchorLayoutNode = layouted.nodes.find((n) => n.id === anchorNodeData.id);
            const partnerLayoutNode = layouted.nodes.find((n) => n.id === partnerNodeData.id);
            if (!anchorLayoutNode || !partnerLayoutNode) return;

            const knotId = `knot_${anchorNodeData.id}_${partnerNodeData.id}`;
            const intraGroupSep = 50;
            const midX = partnerLayoutNode.position.x - intraGroupSep / 2;
            const knotXPos = midX - KNOT_SIZE / 2;
            const knotYPos = partnerLayoutNode.position.y + NODE_HEIGHT / 2 - KNOT_SIZE / 2;

            knotNodes.push({
              id: knotId,
              type: 'knotNode',
              position: { x: knotXPos, y: knotYPos },
              data: { ayahId: anchorNodeData.id, ibuId: partnerNodeData.id },
              draggable: true,
              selectable: true,
            });

            // 1. Busbar dari Anchor (Suami) -> knot-top
            knotEdges.push({
              id: `marriage-anchor-${knotId}`,
              source: anchorNodeData.id,
              sourceHandle: 'spouse-right',
              target: knotId,
              targetHandle: 'knot-top',
              type: 'jumpEdge',
              style: { stroke: '#f59e0b', strokeWidth: 2 },
            });

            // 2. Garis Horizontal dari Knot -> Istri
            knotEdges.push({
              id: `marriage-partner-${knotId}`,
              source: knotId,
              sourceHandle: 'knot-right',
              target: partnerNodeData.id,
              targetHandle: 'spouse-left',
              type: 'jumpEdge',
              style: { stroke: '#f59e0b', strokeWidth: 2 },
            });

            // Tandai agar tidak dibuat lagi sebagai direct marriage edge
            knotPairs.add(`${anchorNodeData.id}_${partnerNodeData.id}`);
            knotPairs.add(`${partnerNodeData.id}_${anchorNodeData.id}`);
          });

          const marriageEdges = marriagePairs
            .filter(({ spouseA, spouseB }) => {
              return (
                !knotPairs.has(`${spouseA.id}_${spouseB.id}`) &&
                !knotPairs.has(`${spouseB.id}_${spouseA.id}`)
              );
            })
            .map(({ spouseA, spouseB }) => {
              const nodeA = layouted.nodes.find((n) => n.id === spouseA.id);
              const nodeB = layouted.nodes.find((n) => n.id === spouseB.id);
              const isALeft = nodeA && nodeB ? nodeA.position.x <= nodeB.position.x : true;
              const leftId = isALeft ? spouseA.id : spouseB.id;
              const rightId = isALeft ? spouseB.id : spouseA.id;

              return {
                id: `marriage-${leftId}-${rightId}`,
                source: leftId,
                sourceHandle: 'spouse-right',
                target: rightId,
                targetHandle: 'spouse-left',
                type: 'jumpEdge',
                style: { stroke: '#D97706', strokeWidth: 2 },
                label: '•',
                labelStyle: { fill: '#B45309', fontWeight: 800, fontSize: 12, fontFamily: 'monospace' },
                labelBgStyle: { fill: '#FCFBF7', stroke: '#D97706', strokeWidth: 1.2 },
              };
            });

          // Filter edge langsung ayah/ibu → anak yang sudah dihandle knot
          // Hanya sisakan edge untuk single-parent children
          const filteredParentEdges = layouted.edges.filter(
            (edge) => !childrenHandledByKnot.has(edge.target)
          );

          setNodes([...layouted.nodes, ...knotNodes]);
          setEdges([...filteredParentEdges, ...marriageEdges, ...knotEdges]);
          setMarriagesList(dbMarriages);

          if (rfInstance) {
            setTimeout(() => {
              rfInstance.fitView({ padding: 0.25, duration: 400 });
            }, 50);
          }
        }

        if (membersRes.success) {
          setMembersList(membersRes.data);
        }

        if (approvalsRes.success) {
          setApprovalsList(approvalsRes.data);
        }
      } catch (err) {
        showNotification(err.message, 'error');
      } finally {
        setIsTreeLoading(false);
      }
    },
    [setNodes, setEdges, activeMemberProfile, rfInstance, currentTree]
  );

  // Handler Manual: Menata ulang posisi pohon secara otomatis (Re-layout)
  const handleRelayout = useCallback(() => {
    if (!currentTree) return;
    setHighlightedMemberId(null);
    loadTreeData(currentTree.id);
    showNotification('Tata letak silsilah berhasil dirapikan.');
  }, [currentTree, loadTreeData]);

  // Computed Lineage Highlight (non-destructive overlay on dragged positions)
  const highlightSet = useMemo(
    () => getLineageHighlightSet(highlightedMemberId, membersList, marriagesList),
    [highlightedMemberId, membersList, marriagesList]
  );

  const renderedNodes = useMemo(() => {
    if (!highlightSet) return nodes;
    return nodes.map((n) => {
      if (n.type === 'knotNode') {
        const isKnotRelevant =
          highlightSet.has(n.data?.ayahId) && highlightSet.has(n.data?.ibuId);
        return { ...n, data: { ...n.data, isDimmed: !isKnotRelevant } };
      }
      const inLineage = highlightSet.has(n.id);
      return {
        ...n,
        data: {
          ...n.data,
          isHighlighted: inLineage,
          isDimmed: !inLineage,
        },
      };
    });
  }, [nodes, highlightSet]);

  const renderedEdges = useMemo(() => {
    if (!highlightSet) return edges;
    return edges.map((e) => {
      const sourceIn =
        highlightSet.has(e.source) ||
        (e.source?.startsWith('knot_') &&
          e.source
            .replace('knot_', '')
            .split('_')
            .every((idPart) => highlightSet.has(idPart)));
      const targetIn =
        highlightSet.has(e.target) ||
        (e.target?.startsWith('knot_') &&
          e.target
            .replace('knot_', '')
            .split('_')
            .every((idPart) => highlightSet.has(idPart)));
      const active = sourceIn && targetIn;
      return {
        ...e,
        style: {
          ...e.style,
          opacity: active ? 1 : 0.16,
        },
      };
    });
  }, [edges, highlightSet]);

  const handleSelectSearchMember = useCallback(
    (member) => {
      if (!member) return;
      setHighlightedMemberId(member.id);
      setActiveMemberProfile(member);
      setIsDrawerOpen(true);
      setIsMobileSearchOpen(false);
      setMobileSearchQuery('');
      if (rfInstance) {
        try {
          rfInstance.fitView({
            nodes: [{ id: member.id }],
            duration: 450,
            maxZoom: 1.15,
            padding: 0.4,
          });
        } catch (err) {
          console.error('Zoom to member error:', err);
        }
      }
    },
    [rfInstance]
  );

  const highlightedMember = useMemo(
    () => (highlightedMemberId ? membersList.find((m) => m.id === highlightedMemberId) || null : null),
    [highlightedMemberId, membersList]
  );

  // Handler Login / Register
  const handleLoginSuccess = async (type, payload) => {
    let res;
    if (type === 'register') {
      res = await api.auth.register(payload);
    } else if (type === 'google') {
      res = await api.auth.googleLogin(payload.credential);
    } else {
      res = await api.auth.login(payload);
    }

    if (res.success && res.data) {
      setToken(res.data.token);
      setCurrentUser(res.data.user);
      setIsAuthOpen(false);
      showNotification(`Sesi aktif: ${res.data.user.nama_lengkap}`);

      const userTrees = await api.trees.getUserTrees().catch(() => ({ data: [] }));
      if (type === 'register' || (!userTrees.data || userTrees.data.length === 0)) {
        setIsOnboardingOpen(true);
      } else {
        loadTrees();
      }
    }
  };

  const handleLogout = () => {
    setToken(null);
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('silsilah_pending_order');
    }
    setCurrentUser(null);
    setTrees([]);
    setCurrentTree(null);
    setNodes([]);
    setEdges([]);
    setIsDrawerOpen(false);
    setActiveMemberProfile(null);
    setIsAuthOpen(false);
  };

  // Handler Onboarding Wizard
  const handleCreateFirstTreeAndMember = async ({ treeName, ancestor, spouse }) => {
    const treeRes = await api.trees.createTree({
      nama_silsilah: treeName,
      max_members: 30,
    });

    if (treeRes.success && treeRes.data) {
      const newTree = treeRes.data;
      const res1 = await api.members.addMember(newTree.id, ancestor);
      if (spouse && res1.success && res1.data) {
        const res2 = await api.members.addMember(newTree.id, spouse);
        if (res2.success && res2.data) {
          // Catat pernikahan ke database (bukan localStorage)
          const maleId = ancestor.jenis_kelamin === 'L' ? res1.data.id : res2.data.id;
          const femaleId = ancestor.jenis_kelamin === 'L' ? res2.data.id : res1.data.id;
          await api.marriages.addMarriage(newTree.id, maleId, femaleId).catch(() => {});
        }
      }
      showNotification(`Pohon keluarga "${newTree.nama_silsilah}" siap digunakan!`);
      setIsOnboardingOpen(false);
      await loadTrees(newTree.id);
    }
  };

  // Handler Tambah Anggota
  const handleAddMember = async (memberData) => {
    if (!currentTree) return false;
    if (membersList.length >= (currentTree?.max_members || 30)) {
      openLimitModal('NODE_LIMIT');
      return false;
    }

    try {
      const res = await api.members.addMember(currentTree.id, memberData);
      if (res.success) {
        // Jika penambahan melalui mode spouse, catat relasi pernikahan ke database
        if (addModalMode === 'spouse' && addModalPrefill.spouseOf) {
          const existingMember = addModalPrefill.spouseOf;
          const newMember = res.data;
          const maleId = existingMember.jenis_kelamin === 'L' ? existingMember.id : newMember.id;
          const femaleId = existingMember.jenis_kelamin === 'L' ? newMember.id : existingMember.id;
          await api.marriages.addMarriage(currentTree.id, maleId, femaleId).catch(() => {});
        }
        showNotification(`Anggota "${res.data.nama_lengkap}" berhasil ditambahkan.`);
        await loadTreeData(currentTree.id);
        return true;
      }
      return false;
    } catch (err) {
      if (
        err.message &&
        (err.message.includes('Batas') ||
          err.message.includes('kapasitas') ||
          err.message.includes('maksimal') ||
          err.message.includes('Under development'))
      ) {
        openLimitModal('NODE_LIMIT', err.message);
      } else {
        showNotification(err.message, 'error');
      }
      return false;
    }
  };

  // Handler Update Langsung (Admin Utama)
  const handleUpdateDirect = async (memberId, currentVersion, patchData) => {
    if (!currentTree) return;
    try {
      const res = await api.members.updateDirect(currentTree.id, memberId, currentVersion, patchData);
      if (res.success) {
        showNotification('Data anggota berhasil diperbarui.');
        await loadTreeData(currentTree.id);
        if (activeMemberProfile?.id === memberId) {
          setActiveMemberProfile(res.data);
        }
      }
    } catch (err) {
      // 409 = Konflik versi (Optimistic Locking): data sudah diubah oleh kolaborator lain
      if (err.status === 409) {
        showNotification(
          'Konflik versi: Data anggota ini sudah diubah oleh pengguna lain. Silakan muat ulang pohon silsilah dan coba lagi.',
          'error'
        );
      } else {
        showNotification(err.message || 'Gagal memperbarui data anggota.', 'error');
      }
    }
  };

  // Handler Usulan Perubahan (Kontributor)
  const handleProposeChange = async (proposalData) => {
    if (!currentTree) return;
    try {
      const res = await api.approvals.propose(currentTree.id, proposalData);
      if (res.success) {
        showNotification('Usulan perubahan berhasil dikirimkan ke Admin Utama.');
        await loadTreeData(currentTree.id);
      }
    } catch (err) {
      showNotification(err.message || 'Gagal mengirimkan usulan perubahan.', 'error');
    }
  };

  // Handler Hapus Anggota
  const handleDeleteMember = async (memberId) => {
    if (!currentTree) return;
    try {
      const res = await api.members.deleteMember(currentTree.id, memberId);
      if (res.success) {
        showNotification('Anggota silsilah berhasil dihapus.');
        setIsDrawerOpen(false);
        setActiveMemberProfile(null);
        await loadTreeData(currentTree.id);
      }
    } catch (err) {
      showNotification(err.message || 'Gagal menghapus anggota.', 'error');
    }
  };

  // Handler Resolusi Usulan
  const handleResolveApproval = async (approvalId, action, reviewNotes) => {
    if (!currentTree) return;
    try {
      const res = await api.approvals.resolve(currentTree.id, approvalId, action, reviewNotes);
      if (res.success) {
        showNotification(
          action === 'APPROVED'
            ? 'Usulan disetujui dan langsung diterapkan ke bagan.'
            : 'Usulan perubahan ditolak.'
        );
        await loadTreeData(currentTree.id);
      }
    } catch (err) {
      showNotification(err.message || 'Gagal memproses usulan.', 'error');
    }
  };

  // Handler Buat Pohon Baru
  const handleCreateTree = async (treeData) => {
    const ownedTrees = trees.filter(
      (t) => t.role === 'ADMIN_UTAMA' || t.created_by_user_id === currentUser?.id
    );
    const maxAllowedTrees = Math.max(1, ...ownedTrees.map((t) => Number(t.max_trees || 1)));
    if (ownedTrees.length >= maxAllowedTrees) {
      openLimitModal('TREE_LIMIT');
      return;
    }

    try {
      const res = await api.trees.createTree(treeData);
      if (res.success) {
        showNotification(`Pohon keluarga "${res.data.nama_silsilah}" berhasil dibuat!`);
        await loadTrees(res.data?.id || null);
      }
    } catch (err) {
      if (
        err.message &&
        (err.message.includes('Batas') ||
          err.message.includes('kuota') ||
          err.message.includes('maksimal') ||
          err.message.includes('Under development'))
      ) {
        openLimitModal('TREE_LIMIT', err.message);
      } else {
        showNotification(err.message, 'error');
      }
    }
  };

  // Handler Ubah Nama Semesta Pohon
  const handleRenameTree = async ({ nama_silsilah }) => {
    if (!currentTree) return;
    try {
      const res = await api.trees.updateTree(currentTree.id, { nama_silsilah });
      if (res.success) {
        showNotification(`Nama semesta berhasil diubah menjadi "${res.data.nama_silsilah}"!`);
        // Update local state trees & currentTree
        setTrees((prev) =>
          prev.map((t) => (t.id === currentTree.id ? { ...t, nama_silsilah: res.data.nama_silsilah } : t))
        );
        setCurrentTree((prev) => ({ ...prev, nama_silsilah: res.data.nama_silsilah }));
      }
    } catch (err) {
      showNotification(err.message || 'Gagal mengubah nama semesta', 'error');
      throw err;
    }
  };

  // Handler Sukses Pembayaran Upgrade via Duitku Pop / Simulator Lokal
  const handleUpgradeSuccess = async () => {
    if (!currentTree) return;
    try {
      const res = await api.trees.getTreeById(currentTree.id);
      if (res.success && res.data) {
        setCurrentTree(res.data);
      }
      await loadTrees(currentTree.id);
    } catch (err) {
      console.error('Gagal menyinkronkan data pohon setelah upgrade:', err);
      showNotification('Gagal menyinkronkan status paket terbaru dari server.', 'error');
    }
  };

  // Jika belum login, tampilkan Landing Page Publik
  if (!currentUser) {
    return (
      <>
        <LandingPage
          onOpenAuth={(isReg = false) => {
            setAuthInitialRegister(isReg);
            setIsAuthOpen(true);
          }}
          onOpenAboutFaq={() => setIsAboutFaqOpen(true)}
        />
        <AuthModal
          isOpen={isAuthOpen}
          onClose={() => setIsAuthOpen(false)}
          onLoginSuccess={handleLoginSuccess}
          initialRegister={authInitialRegister}
          initialEmail={authInitialEmail}
        />
        <ResetPasswordModal
          isOpen={isResetPasswordOpen}
          onClose={() => setIsResetPasswordOpen(false)}
          token={resetPasswordData.token}
          email={resetPasswordData.email}
          onResetSuccess={(email) => {
            setIsResetPasswordOpen(false);
            setAuthInitialEmail(email);
            setAuthInitialRegister(false);
            setIsAuthOpen(true);
            showNotification('Kata sandi berhasil diperbarui! Silakan masuk dengan kata sandi baru Anda.');
          }}
        />
        <AboutFaqModal
          isOpen={isAboutFaqOpen}
          onClose={() => setIsAboutFaqOpen(false)}
        />
      </>
    );
  }

  return (
    <div
      data-workspace-theme={workspaceTheme}
      className="workspace-shell w-full h-dvh min-h-dvh flex flex-col bg-[var(--ws-canvas-bg,#F8FAFC)] overflow-hidden font-body text-[var(--ws-ink,#1E293B)] transition-colors duration-200"
    >
      {/* Toast Notification */}
      {notification && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-2.5 rounded-[8px] border text-xs font-display font-bold shadow-lg animate-in slide-in-from-bottom-5 duration-200 ${
            notification.type === 'error'
              ? 'bg-[#FFF1F2] text-[#9F1239] border-[#FDA4AF]'
              : 'bg-[var(--ws-surface,#FFFFFF)] text-[var(--ws-ink,#1E293B)] border-[var(--ws-accent,#0369A1)]'
          }`}
        >
          <span>{notification.message}</span>
          <button
            type="button"
            onClick={() => setNotification(null)}
            aria-label="Tutup notifikasi"
            className="p-0.5 rounded hover:bg-[var(--ws-surface-muted,#F1F5F9)] transition-colors cursor-pointer ml-1"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Navigasi Utama */}
      <Navbar
        trees={trees}
        currentTree={currentTree}
        onSelectTree={(tree) => {
          setHighlightedMemberId(null);
          setCurrentTree(tree);
          loadTreeData(tree.id);
        }}
        onOpenCreateTree={() => setIsCreateTreeOpen(true)}
        onOpenAddMember={() => {
          if (isExpired) {
            showNotification(
              'Masa aktif langganan tahunan telah berakhir. Silakan perpanjang untuk menambah anggota baru.',
              'error'
            );
            setIsUpgradeOpen(true);
            return;
          }
          setAddModalPrefill({});
          setAddModalMode('default');
          setIsAddModalOpen(true);
        }}
        onOpenRenameTree={() => setIsRenameTreeOpen(true)}
        onOpenApprovals={() => setIsApprovalsOpen(true)}
        onOpenCollaborators={() => setIsCollaboratorsOpen(true)}
        onOpenGuide={() => setIsGuideOpen(true)}
        onOpenAboutFaq={() => setIsAboutFaqOpen(true)}
        pendingCount={approvalsList.length}
        user={currentUser}
        onLogout={handleLogout}
        memberCount={membersList.length}
        maxMembers={currentTree?.max_members || 30}
        isExpired={isExpired}
        daysUntilExpiry={daysUntilExpiry}
        onOpenSuperAdmin={() => setIsSuperAdminOpen(true)}
        onOpenUserPanel={() => setIsUserPanelOpen(true)}
        onOpenUpgrade={() => setIsUpgradeOpen(true)}
        onOpenFeedback={() => setIsFeedbackOpen(true)}
        members={membersList}
        onSelectSearchMember={handleSelectSearchMember}
        highlightedMemberId={highlightedMemberId}
        onClearHighlight={() => setHighlightedMemberId(null)}
        workspaceTheme={workspaceTheme}
        onChangeWorkspaceTheme={handleChangeWorkspaceTheme}
      />

      {/* Banner Peringatan Langganan Tahunan Kedaluwarsa atau Mendekati H-14 */}
      {isExpired ? (
        <div className="bg-[#FEF3C7] text-[#171D22] px-4 py-2 border-b-[1.25px] border-[#D97706] flex items-center justify-between text-xs font-display font-semibold z-20 shrink-0">
          <div className="flex items-center gap-2 truncate">
            <AlertTriangle className="w-4 h-4 text-[#B45309] shrink-0" />
            <span className="truncate">
              Masa aktif paket langganan pohon ini telah berakhir. Penambahan anggota baru sementara dialihkan ke mode baca.
            </span>
          </div>
          {currentTree?.role === 'ADMIN_UTAMA' && (
            <button
              type="button"
              onClick={() => setIsUpgradeOpen(true)}
              className="ml-3 px-3 py-1 bg-[#B95629] hover:bg-[#9E4720] text-[#FCFBF7] rounded-[4px] font-display uppercase text-[10px] font-bold tracking-wider transition-all shrink-0 cursor-pointer"
            >
              Perpanjang Paket
            </button>
          )}
        </div>
      ) : (
        isPaidPlan &&
        daysUntilExpiry !== null &&
        daysUntilExpiry <= 14 && (
          <div className="bg-[#FEF7EC] text-[#171D22] px-4 py-1.5 border-b border-[#D97706]/45 flex items-center justify-between text-xs font-display font-semibold z-20 shrink-0">
            <div className="flex items-center gap-2 truncate">
              <AlertTriangle className="w-3.5 h-3.5 text-[#D97706] shrink-0" />
              <span className="truncate font-body">
                Paket langganan pohon ini akan berakhir dalam{' '}
                <strong className="font-display tabular-nums text-[#92400E]">
                  {daysUntilExpiry} hari
                </strong>
                . Perpanjang lebih awal agar penambahan anggota tetap lancar.
              </span>
            </div>
            {currentTree?.role === 'ADMIN_UTAMA' && (
              <button
                type="button"
                onClick={() => setIsUpgradeOpen(true)}
                className="ml-3 px-2.5 py-1 border border-[#B95629] bg-[#FCFBF7] hover:bg-[#B95629] text-[#B95629] hover:text-[#FCFBF7] rounded-[4px] font-display text-[10px] font-bold tracking-wider uppercase transition-all shrink-0 cursor-pointer"
              >
                Perpanjang
              </button>
            )}
          </div>
        )
      )}

      {/* Area Canvas Interaktif React Flow */}
      <main ref={mainCanvasRef} className="flex-1 w-full h-full relative min-h-0">
        {/* Floating Center Control: Rapikan Bagan + Pill Sorotan Jalur (Desktop & Mobile) */}
        {nodes.length > 0 && (
          <div className="flex absolute top-2.5 [@media(min-height:501px)]:sm:top-4 left-1/2 -translate-x-1/2 z-10 items-center gap-2 max-w-[calc(100%-1.5rem)]">
            <button
              type="button"
              onClick={handleRelayout}
              className="flex items-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-[6px] bg-[var(--ws-surface,#FFFFFF)] border border-[var(--ws-card-border,#CBD5E1)] hover:border-[var(--ws-accent,#0369A1)] hover:bg-[var(--ws-surface-muted,#F1F5F9)] text-[var(--ws-ink,#1E293B)] text-xs font-display font-bold shadow-xs transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ws-focus-ring,#0284C7)] cursor-pointer whitespace-nowrap"
              title="Rapikan susunan kartu keluarga otomatis dari atas ke bawah"
            >
              <Layers className="w-3.5 h-3.5 text-[var(--ws-accent,#0369A1)]" />
              <span>Rapikan Bagan</span>
            </button>
            {highlightedMember && (
              <div className="flex items-center gap-2 rounded-[6px] border border-[#2563EB] bg-[#EFF6FF] px-3 py-1.5 text-xs font-display font-bold text-[#1D4ED8] shadow-xs">
                <span className="max-w-[140px] sm:max-w-[160px] truncate">
                  Jalur: {highlightedMember.nama_lengkap}
                </span>
                <button
                  type="button"
                  onClick={() => setHighlightedMemberId(null)}
                  className="rounded px-1.5 py-0.5 text-[10px] bg-[#1D4ED8] text-[#FFFFFF] hover:bg-[#1E40AF] cursor-pointer"
                  title="Tampilkan semua anggota"
                >
                  Reset
                </button>
              </div>
            )}
          </div>
        )}

        {/* Floating Right Actions: Pemilih Tema Kanvas + Ekspor */}
        {nodes.length > 0 && (
          <div className="hidden sm:flex absolute top-2 [@media(min-height:501px)]:top-4 right-4 z-10 items-center gap-2">
            {/* Compact Workspace Theme Switcher (Desktop) */}
            <div
              className="hidden lg:flex items-center gap-1 rounded-[6px] border border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-surface,#FFFFFF)] px-2 py-1 shadow-xs"
              role="group"
              aria-label="Pilih tema warna kanvas"
            >
              <Palette className="w-3.5 h-3.5 text-[var(--ws-accent,#0369A1)] mr-0.5 shrink-0" />
              {WORKSPACE_THEME_LIST.map((themeItem) => {
                const isSelected = workspaceTheme === themeItem.id;
                return (
                  <button
                    key={themeItem.id}
                    type="button"
                    onClick={() => handleChangeWorkspaceTheme(themeItem.id)}
                    className={`inline-flex items-center gap-1 rounded-[4px] px-2 py-0.5 text-[11px] font-display transition cursor-pointer ${
                      isSelected
                        ? 'bg-[var(--ws-surface-muted,#F1F5F9)] font-bold text-[var(--ws-ink,#1E293B)] border'
                        : 'text-[var(--ws-ink-muted,#64748B)] hover:bg-[var(--ws-surface-muted,#F1F5F9)] hover:text-[var(--ws-ink,#1E293B)] border border-transparent'
                    }`}
                    style={isSelected ? { borderColor: themeItem.swatchAccent } : undefined}
                    title={`${themeItem.label} — ${themeItem.shortDesc}`}
                    aria-pressed={isSelected}
                  >
                    <span
                      className="h-2.5 w-2.5 rounded-full border shrink-0"
                      style={{
                        backgroundColor: themeItem.swatchBg,
                        borderColor: themeItem.swatchAccent,
                        boxShadow: `inset 0 0 0 2px ${themeItem.swatchAccent}`,
                      }}
                    />
                    <span>{themeItem.label}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={async () => {
                try {
                  await downloadImage(
                    getNodesBounds,
                    getViewportForBounds,
                    nodes,
                    'png',
                    currentTree?.nama_silsilah || 'Keluarga',
                    activeTheme.canvasBg
                  );
                  showNotification('Mengekspor gambar beresolusi tinggi...');
                } catch (e) {
                  showNotification(e.message || 'Gagal mengekspor gambar.', 'error');
                }
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] bg-[var(--ws-surface,#FFFFFF)] border border-[var(--ws-card-border,#CBD5E1)] hover:border-[var(--ws-accent,#0369A1)] hover:bg-[var(--ws-surface-muted,#F1F5F9)] text-[var(--ws-ink,#1E293B)] text-xs font-display font-bold shadow-xs transition-all cursor-pointer"
              title="Unduh bagan keluarga sebagai gambar tajam siap cetak (PNG)"
            >
              <Download className="w-3.5 h-3.5 text-[var(--ws-accent,#0369A1)]" />
              <span>Unduh PNG</span>
            </button>
            <button
              type="button"
              onClick={() =>
                exportTreeAsHTML(nodes, edges, currentTree?.nama_silsilah || 'Keluarga', {
                  canvasBg: activeTheme.canvasBg,
                  accent: activeTheme.accent,
                  accentHover: activeTheme.accent,
                })
              }
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] bg-[var(--ws-surface,#FFFFFF)] border border-[var(--ws-card-border,#CBD5E1)] hover:border-[var(--ws-accent,#0369A1)] hover:bg-[var(--ws-surface-muted,#F1F5F9)] text-[var(--ws-ink,#1E293B)] text-xs font-display font-bold shadow-xs transition-all cursor-pointer"
              title="Simpan berkas silsilah interaktif agar bisa dibuka tanpa internet (HTML)"
            >
              <Download className="w-3.5 h-3.5 text-[#047857]" />
              <span>Simpan Offline</span>
            </button>
          </div>
        )}

        {/* State Kosong */}
        {nodes.length === 0 ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center z-5 select-none">
            <div className="max-w-sm rounded-[10px] border border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-surface,#FFFFFF)] p-6 shadow-[0_14px_32px_-12px_rgba(15,23,42,0.14)]">
              <img
                src={logoApp}
                alt="Logo Silsilah Keluarga Indonesia"
                className="mx-auto mb-3 h-14 w-14 object-contain"
              />
              <h2 className="font-display mb-1.5 text-base font-bold uppercase tracking-tight text-[var(--ws-ink,#1E293B)]">
                {currentTree ? currentTree.nama_silsilah : 'Belum Ada Pohon Terpilih'}
              </h2>
              <p className="font-body mb-5 text-xs leading-relaxed text-[var(--ws-ink-muted,#64748B)]">
                Bagan keluarga masih kosong. Tambahkan anggota leluhur pertama untuk mulai menyusun silsilah keluarga.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2">
                {['ADMIN_UTAMA', 'KONTRIBUTOR'].includes(currentTree?.role) && (
                  <button
                    type="button"
                    onClick={() => {
                      setAddModalPrefill({});
                      setAddModalMode('default');
                      setIsAddModalOpen(true);
                    }}
                    className="font-display rounded-[6px] bg-[var(--ws-accent,#0369A1)] px-4 py-2 text-xs font-bold text-[#FFFFFF] transition hover:bg-[var(--ws-accent-hover,#075985)] cursor-pointer shadow-xs"
                  >
                    + Tambah Leluhur Pertama
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setIsGuideOpen(true)}
                  className="font-display rounded-[6px] border border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-surface-muted,#F1F5F9)] px-4 py-2 text-xs font-bold text-[var(--ws-ink,#1E293B)] transition hover:bg-[var(--ws-surface-hover,#F8FAFC)] cursor-pointer"
                >
                  Panduan Kanvas
                </button>
              </div>
            </div>
          </div>
        ) : null}

        {/* Canvas React Flow dengan Gestur Mobile & Touch Support */}
        <ReactFlow
          nodes={renderedNodes}
          edges={renderedEdges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          onInit={setRfInstance}
          fitView
          fitViewOptions={{ padding: 0.25 }}
          // Mobile-first & Trackpad touch gestures
          panOnDrag={[1, 2]}
          panOnScroll={true} // Memungkinkan geser canvas pakai 2 jari di trackpad (scroll)
          zoomOnPinch={true}
          zoomOnScroll={false} // Matikan zoom via scroll biasa agar tidak bertabrakan dengan panOnScroll (zoom tetap bisa via pinch)
          minZoom={0.1}
          maxZoom={2.5}
          className="transition-colors duration-200"
          style={{ backgroundColor: activeTheme.canvasBg }}
        >
          <Background
            variant={BackgroundVariant.Dots}
            gap={activeTheme.gridGap}
            size={activeTheme.gridSize}
            color={activeTheme.gridColor}
          />
          <Controls
            position="bottom-left"
            showInteractive={false}
            showFitView={true}
            fitViewOptions={{ padding: 0.25, duration: 400 }}
          />
          <MiniMap
            position="bottom-right"
            zoomable
            pannable
            maskColor={activeTheme.minimapMask}
            maskStrokeColor={activeTheme.accent}
            maskStrokeWidth={2.5}
            nodeColor={(n) => (n.data?.jenis_kelamin === 'L' ? '#2563EB' : '#E11D48')}
            className="hidden md:block [@media(max-height:500px)]:hidden"
          />
        </ReactFlow>

        {/* Loading Overlay saat pergantian semesta pohon silsilah */}
        {isTreeLoading && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-[var(--ws-canvas-bg,#F8FAFC)]/75 animate-in fade-in duration-150 pointer-events-none">
            <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-[8px] bg-[var(--ws-surface,#FFFFFF)] text-[var(--ws-ink,#1E293B)] shadow-lg text-xs font-display font-bold border border-[var(--ws-card-border,#CBD5E1)]">
              <Loader2 className="w-4 h-4 text-[var(--ws-accent,#0369A1)] animate-spin" />
              <span>Memuat Peta Silsilah...</span>
            </div>
          </div>
        )}

        {/* Mobile Floating Action Button (FAB) */}
        <MobileQuickFab
          canAdd={
            !isExpired &&
            ['ADMIN_UTAMA', 'KONTRIBUTOR'].includes(currentTree?.role) &&
            membersList.length < (currentTree?.max_members || 30)
          }
          onAddMember={() => {
            if (isExpired) {
              showNotification(
                'Masa aktif langganan tahunan telah berakhir. Silakan perpanjang untuk menambah anggota baru.',
                'error'
              );
              setIsUpgradeOpen(true);
              return;
            }
            setAddModalPrefill({});
            setAddModalMode('default');
            setIsAddModalOpen(true);
          }}
          onRelayout={handleRelayout}
          onOpenApprovals={() => setIsApprovalsOpen(true)}
          onOpenGuide={() => setIsGuideOpen(true)}
          onOpenCollaborators={() => setIsCollaboratorsOpen(true)}
          onOpenAboutFaq={() => setIsAboutFaqOpen(true)}
          onOpenUpgrade={() => setIsUpgradeOpen(true)}
          onOpenFeedback={() => setIsFeedbackOpen(true)}
          onOpenSearch={() => setIsMobileSearchOpen(true)}
          pendingCount={approvalsList.length}
        />

        {/* Modal Pencarian Cepat Mobile */}
        {isMobileSearchOpen && (
          <div
            className="fixed inset-0 z-50 flex items-start justify-center bg-[#0F172A]/45 p-4 pt-16 backdrop-blur-[1px]"
            onClick={() => setIsMobileSearchOpen(false)}
          >
            <div
              className="w-full max-w-md overflow-hidden rounded-[10px] border border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-surface,#FFFFFF)] shadow-[0_24px_48px_-16px_rgba(15,23,42,0.22)]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-2 border-b border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-card-header,#F8FAFC)] px-3.5 py-2.5">
                <Search className="h-4 w-4 text-[var(--ws-accent,#0369A1)]" />
                <input
                  type="text"
                  autoFocus
                  value={mobileSearchQuery}
                  onChange={(e) => setMobileSearchQuery(e.target.value)}
                  placeholder="Ketik nama anggota keluarga..."
                  className="font-body flex-1 rounded-[4px] bg-transparent px-1 py-0.5 text-sm text-[var(--ws-ink,#1E293B)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--ws-focus-ring,#0284C7)]"
                />
                <button
                  type="button"
                  onClick={() => setIsMobileSearchOpen(false)}
                  className="p-1 text-[var(--ws-ink-muted,#64748B)] hover:text-[var(--ws-ink,#1E293B)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="max-h-64 divide-y divide-[var(--ws-card-border,#CBD5E1)]/60 overflow-y-auto">
                {membersList
                  .filter((m) =>
                    !mobileSearchQuery.trim()
                      ? true
                      : (m.nama_lengkap || '').toLowerCase().includes(mobileSearchQuery.trim().toLowerCase())
                  )
                  .slice(0, 10)
                  .map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => handleSelectSearchMember(m)}
                      className="flex w-full items-center justify-between px-4 py-2.5 text-left text-xs hover:bg-[var(--ws-surface-muted,#F1F5F9)]"
                    >
                      <span className="font-display font-semibold text-[var(--ws-ink,#1E293B)]">
                        {m.nama_lengkap}
                      </span>
                      <span
                        className={`font-display rounded border px-1.5 py-0.5 text-[10px] font-bold ${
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
            </div>
          </div>
        )}
      </main>

      {/* Detail Kartu Anggota: Profile Drawer / Sidebar */}
      <MemberProfileDrawer
        isOpen={isDrawerOpen}
        onClose={() => {
          setIsDrawerOpen(false);
          setActiveMemberProfile(null);
        }}
        member={activeMemberProfile}
        allMembers={membersList}
        marriages={marriagesList}
        treeId={currentTree?.id}
        userRole={currentTree?.role}
        highlightedMemberId={highlightedMemberId}
        onToggleHighlight={(id) =>
          setHighlightedMemberId((prev) => (prev === id ? null : id))
        }
        onReorderChildren={() => currentTree && loadTreeData(currentTree.id)}
        onLinkSpouse={async (memberId, spouseId) => {
          if (!currentTree) return;
          const memberA = membersList.find(m => m.id === memberId);
          const memberB = membersList.find(m => m.id === spouseId);
          if (!memberA || !memberB) return;
          const maleId = memberA.jenis_kelamin === 'L' ? memberA.id : memberB.id;
          const femaleId = memberA.jenis_kelamin === 'L' ? memberB.id : memberA.id;
          await api.marriages.addMarriage(currentTree.id, maleId, femaleId).catch(() => {});
          await loadTreeData(currentTree.id);
        }}
        onUnlinkSpouse={async (marriageId) => {
          if (!currentTree || !marriageId) return;
          await api.marriages.deleteMarriage(currentTree.id, marriageId).catch(() => {});
          await loadTreeData(currentTree.id);
        }}
        onEditMember={(m) => {
          setSelectedMember(m);
          setIsEditModalOpen(true);
        }}
        onAddSpouse={(m) => {
          if (membersList.length >= (currentTree?.max_members || 30)) {
            openLimitModal('NODE_LIMIT');
            return;
          }
          setAddModalPrefill({
            spouseOf: m,
            forceGender: m.jenis_kelamin === 'L' ? 'P' : 'L',
          });
          setAddModalMode('spouse');
          setIsAddModalOpen(true);
        }}
        onAddChild={(m) => openAddChildForParent(m, membersList)}
        onDeleteMember={handleDeleteMember}
        onSelectMember={(target) => {
          setActiveMemberProfile(target);
          // Fokuskan canvas ke node yang dipilih jika rfInstance tersedia
          const targetNode = nodes.find((n) => n.id === target.id);
          if (targetNode && rfInstance) {
            rfInstance.setCenter(targetNode.position.x + 130, targetNode.position.y + 70, {
              zoom: 1,
              duration: 500,
            });
          }
        }}
      />

      {/* Modals */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onLoginSuccess={handleLoginSuccess}
        initialRegister={authInitialRegister}
        initialEmail={authInitialEmail}
      />

      <OnboardingModal
        isOpen={isOnboardingOpen}
        onClose={() => setIsOnboardingOpen(false)}
        userName={currentUser?.nama_lengkap || 'Pengguna Baru'}
        onCreateFirstTreeAndMember={handleCreateFirstTreeAndMember}
      />

      <UserGuideModal
        isOpen={isGuideOpen}
        onClose={() => setIsGuideOpen(false)}
      />

      <AddMemberModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAddMember={handleAddMember}
        members={membersList}
        prefill={addModalPrefill}
        mode={addModalMode}
      />

      <EditMemberModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        member={selectedMember}
        userRole={currentTree?.role}
        members={membersList}
        onUpdateDirect={handleUpdateDirect}
        onProposeChange={handleProposeChange}
        onDeleteMember={handleDeleteMember}
      />

      <PendingApprovalsModal
        isOpen={isApprovalsOpen}
        onClose={() => setIsApprovalsOpen(false)}
        approvals={approvalsList}
        members={membersList}
        userRole={currentTree?.role}
        onResolve={handleResolveApproval}
        onRefresh={() => currentTree && loadTreeData(currentTree.id)}
      />

      <CreateTreeModal
        isOpen={isCreateTreeOpen}
        onClose={() => setIsCreateTreeOpen(false)}
        onCreateTree={handleCreateTree}
      />

      <RenameTreeModal
        isOpen={isRenameTreeOpen}
        onClose={() => setIsRenameTreeOpen(false)}
        currentTree={currentTree}
        onRenameTree={handleRenameTree}
      />

      <CollaboratorsModal
        isOpen={isCollaboratorsOpen}
        onClose={() => setIsCollaboratorsOpen(false)}
        currentTree={currentTree}
        onCollaboratorAdded={() => currentTree && loadTreeData(currentTree.id)}
        onOpenLimitModal={openLimitModal}
      />

      <AboutFaqModal
        isOpen={isAboutFaqOpen}
        onClose={() => setIsAboutFaqOpen(false)}
      />

      <SuperAdminModal
        isOpen={isSuperAdminOpen}
        onClose={() => setIsSuperAdminOpen(false)}
        currentUser={currentUser}
        showNotification={showNotification}
      />

      <UserControlPanelModal
        isOpen={isUserPanelOpen}
        onClose={() => setIsUserPanelOpen(false)}
        user={currentUser}
        trees={trees}
        currentTree={currentTree}
        onSelectTree={(tree) => {
          setHighlightedMemberId(null);
          setCurrentTree(tree);
          loadTreeData(tree.id);
        }}
        onUserUpdated={(updatedUser) => {
          setCurrentUser(updatedUser);
          showNotification('Profil akun berhasil diperbarui!');
        }}
        onLogout={handleLogout}
        onOpenFeedback={() => setIsFeedbackOpen(true)}
        onOpenUpgrade={() => {
          setIsUserPanelOpen(false);
          setIsUpgradeOpen(true);
        }}
        onTreesRefresh={() => loadTrees(currentTree?.id || null)}
        showNotification={showNotification}
      />

      <ResetPasswordModal
        isOpen={isResetPasswordOpen}
        onClose={() => setIsResetPasswordOpen(false)}
        token={resetPasswordData.token}
        email={resetPasswordData.email}
        onResetSuccess={(email) => {
          setIsResetPasswordOpen(false);
          setAuthInitialEmail(email);
          setAuthInitialRegister(false);
          setIsAuthOpen(true);
          showNotification('Kata sandi berhasil diperbarui! Silakan masuk dengan kata sandi baru Anda.');
        }}
      />

      {/* Pop-up Batasan Kuota Paket & Peningkatan Kapasitas */}
      <FeatureLimitModal
        isOpen={limitModalConfig.isOpen}
        onClose={closeLimitModal}
        limitType={limitModalConfig.limitType}
        customMessage={limitModalConfig.customMessage}
        currentTree={currentTree}
        onOpenUpgrade={() => setIsUpgradeOpen(true)}
        onOpenCollaborators={() => setIsCollaboratorsOpen(true)}
      />

      {/* Modal Upgrade Kuota & Paket Silsilah (Duitku Pop Sandbox) */}
      <UpgradePlanModal
        isOpen={isUpgradeOpen}
        onClose={() => setIsUpgradeOpen(false)}
        currentTree={currentTree}
        onUpgradeSuccess={handleUpgradeSuccess}
        showNotification={showNotification}
      />

      {/* Modal Beri Masukan & Usulan Fitur Pengguna */}
      <FeedbackModal
        isOpen={isFeedbackOpen}
        onClose={() => setIsFeedbackOpen(false)}
        user={currentUser}
        showNotification={showNotification}
      />
    </div>
  );
}
