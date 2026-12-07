import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  AlertCircle,
  BarChart3,
  CheckCircle2,
  CreditCard,
  Crown,
  Edit3,
  Eye,
  EyeOff,
  GitBranch,
  Link2,
  Loader2,
  Plus,
  RefreshCw,
  Search,
  Settings,
  ShieldCheck,
  Tag,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { api } from '../services/api';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';

function formatRupiah(amount) {
  return `Rp ${Number(amount || 0).toLocaleString('id-ID')}`;
}

function formatDateId(val) {
  if (!val) return '-';
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return '-';
  return d.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function formatPlanBadgeText(code) {
  if (code === 'DINASTI') return 'Dinasti';
  if (code === 'KELUARGA_BESAR') return 'Keluarga Besar';
  if (code === 'FREE' || !code) return 'Dasar';
  return code;
}

function formatMembershipStatusText(status) {
  if (status === 'EXPIRED') return 'Kedaluwarsa';
  if (status === 'LIFETIME') return 'Selamanya';
  return 'Aktif';
}

function formatTxStatusText(status) {
  if (status === 'SUCCESS') return 'Lunas';
  if (status === 'PENDING') return 'Menunggu';
  return 'Gagal';
}

function formatMethodText(method) {
  if (method === 'VA') return 'Virtual Account';
  if (method === 'SP') return 'QRIS / E-Wallet';
  if (method === 'DUITKU_POP') return 'QRIS / E-Wallet / VA';
  return method || '-';
}

const EMPTY_PLAN_FORM = {
  id: null,
  kode_paket: '',
  nama_paket: '',
  deskripsi: '',
  target_max_members: 100,
  target_max_trees: 2,
  target_max_collaborators: 3,
  harga_normal: 67000,
  harga_promo: '',
  is_promo_active: false,
  promo_badge: '',
  is_active: true,
  urutan: 1,
};

export default function SuperAdminModal({
  isOpen,
  onClose,
  currentUser,
  showNotification,
}) {
  useBodyScrollLock(isOpen);

  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(false);
  const [banner, setBanner] = useState(null);

  const [stats, setStats] = useState({
    totalUsers: 0,
    totalTrees: 0,
    totalNodes: 0,
    totalTransactions: 0,
    successfulTransactions: 0,
    omset: 0,
  });
  const [trees, setTrees] = useState([]);
  const [users, setUsers] = useState([]);
  const [plans, setPlans] = useState([]);
  const [transactions, setTransactions] = useState([]);

  const [settingsForm, setSettingsForm] = useState({
    duitku_environment: 'sandbox',
    duitku_merchant_code: '',
    duitku_api_key: '',
    default_max_members: '30',
    default_max_trees: '1',
    default_max_collaborators: '1',
  });
  const [showApiKey, setShowApiKey] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);

  const [treeSearch, setTreeSearch] = useState('');
  const [userSearch, setUserSearch] = useState('');
  const [txStatusFilter, setTxStatusFilter] = useState('ALL');

  // Inline Sub-modals / Drawers (Zero window.confirm)
  const [editingTree, setEditingTree] = useState(null);
  const [treeForm, setTreeForm] = useState({
    membership_plan: 'KELUARGA_BESAR',
    max_members: 100,
    membership_status: 'ACTIVE',
    duration_months: 12,
  });
  const [savingTree, setSavingTree] = useState(false);

  const [planFormOpen, setPlanFormOpen] = useState(false);
  const [planForm, setPlanForm] = useState(EMPTY_PLAN_FORM);
  const [savingPlan, setSavingPlan] = useState(false);
  const [confirmDeletePlanId, setConfirmDeletePlanId] = useState(null);
  const [confirmDeleteUserId, setConfirmDeleteUserId] = useState(null);

  const loadAllAdminData = useCallback(async () => {
    setLoading(true);
    setBanner(null);
    try {
      const [statsRes, treesRes, usersRes, plansRes, settingsRes, txRes] = await Promise.all([
        api.admin.getStats(),
        api.admin.getTrees(),
        api.admin.getUsers(),
        api.admin.getPlans(),
        api.admin.getSettings(),
        api.admin.getTransactions(50, 0),
      ]);

      if (statsRes.success && statsRes.data) setStats(statsRes.data);
      if (treesRes.success && Array.isArray(treesRes.data)) setTrees(treesRes.data);
      if (usersRes.success && Array.isArray(usersRes.data)) setUsers(usersRes.data);
      if (plansRes.success && Array.isArray(plansRes.data)) setPlans(plansRes.data);
      if (txRes.success && Array.isArray(txRes.data)) setTransactions(txRes.data);

      const s = settingsRes?.data?.settings || {};
      setSettingsForm({
        duitku_environment: s.duitku_environment || 'sandbox',
        duitku_merchant_code: s.duitku_merchant_code || '',
        duitku_api_key: s.duitku_api_key || '',
        default_max_members: String(s.default_max_members || '30'),
        default_max_trees: String(s.default_max_trees || '1'),
        default_max_collaborators: String(s.default_max_collaborators || '1'),
      });
    } catch (err) {
      setBanner({ type: 'error', text: err.message || 'Gagal memuat data Super Admin.' });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen && currentUser?.system_role === 'SUPER_ADMIN') {
      loadAllAdminData();
    }
  }, [isOpen, currentUser?.system_role, loadAllAdminData]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        if (editingTree) {
          setEditingTree(null);
        } else if (planFormOpen) {
          setPlanFormOpen(false);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, editingTree, planFormOpen, onClose]);

  const filteredTrees = useMemo(() => {
    const q = treeSearch.trim().toLowerCase();
    if (!q) return trees;
    return trees.filter(
      (t) =>
        (t.nama_silsilah || '').toLowerCase().includes(q) ||
        (t.creator_name || '').toLowerCase().includes(q) ||
        (t.creator_email || '').toLowerCase().includes(q)
    );
  }, [trees, treeSearch]);

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        (u.nama_lengkap || '').toLowerCase().includes(q) ||
        (u.email || '').toLowerCase().includes(q)
    );
  }, [users, userSearch]);

  const filteredTransactions = useMemo(() => {
    if (txStatusFilter === 'ALL') return transactions;
    return transactions.filter((tx) => tx.status === txStatusFilter);
  }, [transactions, txStatusFilter]);

  if (!isOpen || currentUser?.system_role !== 'SUPER_ADMIN') return null;

  const openTreeMembershipModal = (tree) => {
    setEditingTree(tree);
    setTreeForm({
      membership_plan: tree.membership_plan || 'FREE',
      max_members: Number(tree.max_members || 30),
      membership_status: tree.membership_status || 'ACTIVE',
      duration_months: 12,
    });
  };

  const handleSaveTreeMembership = async (e) => {
    e.preventDefault();
    if (!editingTree) return;
    setSavingTree(true);
    setBanner(null);
    try {
      const payload = {
        membership_plan: treeForm.membership_plan,
        max_members: Number(treeForm.max_members),
        membership_status: treeForm.membership_status,
      };
      if (treeForm.membership_status === 'ACTIVE' && treeForm.membership_plan !== 'FREE') {
        payload.duration_months = Number(treeForm.duration_months || 12);
      } else if (treeForm.membership_plan === 'FREE' || treeForm.membership_status === 'LIFETIME') {
        payload.membership_expires_at = null;
      }

      const res = await api.admin.updateTreeMembership(editingTree.id, payload);
      if (res.success) {
        showNotification?.(`Paket "${editingTree.nama_silsilah}" berhasil diperbarui.`);
        setEditingTree(null);
        await loadAllAdminData();
      }
    } catch (err) {
      setBanner({ type: 'error', text: err.message || 'Gagal memperbarui paket pohon.' });
    } finally {
      setSavingTree(false);
    }
  };

  const openCreatePlan = () => {
    setPlanForm({ ...EMPTY_PLAN_FORM, urutan: plans.length + 1 });
    setPlanFormOpen(true);
  };

  const openEditPlan = (plan) => {
    setPlanForm({
      id: plan.id,
      kode_paket: plan.kode_paket || '',
      nama_paket: plan.nama_paket || '',
      deskripsi: plan.deskripsi || '',
      target_max_members: Number(plan.target_max_members || 100),
      target_max_trees: Number(plan.target_max_trees || 2),
      target_max_collaborators: Number(plan.target_max_collaborators || 3),
      harga_normal: Number(plan.harga_normal || 0),
      harga_promo: plan.harga_promo !== null && plan.harga_promo !== undefined ? String(plan.harga_promo) : '',
      is_promo_active: Boolean(plan.is_promo_active),
      promo_badge: plan.promo_badge || '',
      is_active: plan.is_active === undefined ? true : Boolean(plan.is_active),
      urutan: Number(plan.urutan || 1),
    });
    setPlanFormOpen(true);
  };

  const handleSavePlan = async (e) => {
    e.preventDefault();
    setSavingPlan(true);
    setBanner(null);
    try {
      const payload = {
        kode_paket: planForm.kode_paket.trim().toUpperCase(),
        nama_paket: planForm.nama_paket.trim(),
        deskripsi: planForm.deskripsi.trim(),
        target_max_members: Number(planForm.target_max_members),
        target_max_trees: Number(planForm.target_max_trees),
        target_max_collaborators: Number(planForm.target_max_collaborators),
        harga_normal: Number(planForm.harga_normal),
        harga_promo: planForm.harga_promo === '' ? null : Number(planForm.harga_promo),
        is_promo_active: Boolean(planForm.is_promo_active),
        promo_badge: planForm.promo_badge.trim() || null,
        is_active: Boolean(planForm.is_active),
        urutan: Number(planForm.urutan || 1),
      };

      const res = planForm.id
        ? await api.admin.updatePlan(planForm.id, payload)
        : await api.admin.createPlan(payload);

      if (res.success) {
        showNotification?.(planForm.id ? 'Paket berhasil diperbarui.' : 'Paket baru berhasil dibuat.');
        setPlanFormOpen(false);
        await loadAllAdminData();
      }
    } catch (err) {
      setBanner({ type: 'error', text: err.message || 'Gagal menyimpan paket.' });
    } finally {
      setSavingPlan(false);
    }
  };

  const handleDeletePlan = async (planId) => {
    try {
      const res = await api.admin.deletePlan(planId);
      if (res.success) {
        setConfirmDeletePlanId(null);
        showNotification?.('Paket berhasil dihapus.');
        await loadAllAdminData();
      }
    } catch (err) {
      setBanner({ type: 'error', text: err.message || 'Gagal menghapus paket.' });
    }
  };

  const handleToggleUserRole = async (u) => {
    const nextRole = u.system_role === 'SUPER_ADMIN' ? 'USER' : 'SUPER_ADMIN';
    try {
      const res = await api.admin.updateUserRole(u.id, nextRole);
      if (res.success) {
        showNotification?.(`Peran ${u.nama_lengkap} diubah menjadi ${nextRole}.`);
        await loadAllAdminData();
      }
    } catch (err) {
      setBanner({ type: 'error', text: err.message || 'Gagal mengubah peran pengguna.' });
    }
  };

  const handleDeleteUser = async (userId) => {
    try {
      const res = await api.admin.deleteUser(userId);
      if (res.success) {
        setConfirmDeleteUserId(null);
        showNotification?.('Akun pengguna berhasil dihapus.');
        await loadAllAdminData();
      }
    } catch (err) {
      setBanner({ type: 'error', text: err.message || 'Gagal menghapus akun pengguna.' });
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSavingSettings(true);
    setBanner(null);
    try {
      const res = await api.admin.updateSettings({
        duitku_environment: settingsForm.duitku_environment,
        duitku_merchant_code: settingsForm.duitku_merchant_code.trim(),
        duitku_api_key: settingsForm.duitku_api_key.trim(),
        default_max_members: String(settingsForm.default_max_members),
        default_max_trees: String(settingsForm.default_max_trees),
        default_max_collaborators: String(settingsForm.default_max_collaborators),
      });
      if (res.success) {
        showNotification?.('Pengaturan gateway dan kuota default berhasil disimpan.');
        setBanner({ type: 'success', text: 'Pengaturan sistem berhasil diperbarui.' });
        await loadAllAdminData();
      }
    } catch (err) {
      setBanner({ type: 'error', text: err.message || 'Gagal menyimpan pengaturan.' });
    } finally {
      setSavingSettings(false);
    }
  };

  const tabs = [
    { id: 'overview', label: 'Ringkasan & Pohon', icon: BarChart3 },
    { id: 'plans', label: 'Paket & Promo', icon: Crown },
    { id: 'users', label: 'Pengguna', icon: Users },
    { id: 'transactions', label: 'Transaksi', icon: CreditCard },
    { id: 'gateway', label: 'Gateway & Kuota', icon: Settings },
  ];

  const callbackUrlSuggestion =
    typeof window !== 'undefined'
      ? `${window.location.origin.includes('localhost') ? 'http://localhost:5000' : 'https://api.silsilahkeluarga.id'}/api/v1/payments/duitku/callback`
      : 'https://api.silsilahkeluarga.id/api/v1/payments/duitku/callback';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#171D22]/60 p-2 sm:p-4 overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Panel Kendali Super Admin"
    >
      <div
        className="w-full max-w-6xl max-h-[92vh] flex flex-col overflow-hidden rounded-[6px] border-[1.5px] border-[#171D22] bg-[#FCFBF7] shadow-[0_24px_48px_-16px_rgba(23,29,34,0.3)] animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b-[1.25px] border-[#171D22] bg-[#F5F2EB] px-5 py-3.5">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[5px] border border-[#171D22] bg-[#B95629] text-[#FCFBF7]">
              <ShieldCheck className="h-4.5 w-4.5" />
            </span>
            <div className="min-w-0">
              <h2 className="font-display truncate text-base font-bold text-[#171D22]">
                Panel Super Admin
              </h2>
              <p className="font-body truncate text-xs text-[#4A5259]">
                Operator: <strong className="text-[#171D22]">{currentUser.email}</strong>
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={loadAllAdminData}
              disabled={loading}
              className="font-display inline-flex items-center gap-1.5 rounded-[5px] border border-[#171D22]/25 bg-[#FCFBF7] px-3 py-1.5 text-xs font-bold text-[#171D22] transition hover:bg-[#EDE8DC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C85A2E] cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Muat Ulang</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-[5px] border border-[#171D22]/20 bg-[#FCFBF7] text-[#171D22] transition hover:bg-[#EDE8DC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C85A2E] cursor-pointer"
              aria-label="Tutup Panel Super Admin"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body Layout: Wrapping Tabs on Mobile + Left Sidebar on Desktop */}
        <div className="flex flex-1 min-h-0 flex-col md:flex-row">
          <nav
            aria-label="Navigasi Super Admin"
            className="flex shrink-0 flex-wrap gap-1.5 border-b border-[#171D22]/15 bg-[#F5F2EB]/60 px-3 py-2.5 md:w-52 md:flex-col md:flex-nowrap md:border-b-0 md:border-r md:p-3"
          >
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    setBanner(null);
                  }}
                  className={`font-display flex shrink-0 items-center gap-1.5 sm:gap-2 rounded-[5px] px-2.5 sm:px-3 py-1.5 sm:py-2 text-[11px] sm:text-xs font-bold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C85A2E] cursor-pointer ${
                    active
                      ? 'bg-[#171D22] text-[#FCFBF7]'
                      : 'text-[#4A5259] hover:bg-[#EDE8DC] hover:text-[#171D22]'
                  }`}
                >
                  <Icon className={`h-3.5 w-3.5 ${active ? 'text-[#B95629]' : ''}`} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Main Tab Content */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5">
            {banner && (
              <div
                className={`flex items-start gap-2.5 rounded-[5px] border p-3 text-xs ${
                  banner.type === 'error'
                    ? 'border-[#BE123C]/40 bg-[#FFF1F2] text-[#9F1239]'
                    : 'border-[#047857]/35 bg-[#ECFDF5] text-[#065F46]'
                }`}
              >
                {banner.type === 'error' ? (
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#BE123C]" />
                ) : (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#047857]" />
                )}
                <p className="font-body m-0">{banner.text}</p>
              </div>
            )}

            {/* TAB: RINGKASAN & POHON */}
            {activeTab === 'overview' && (
              <div className="space-y-5">
                <div className="grid grid-cols-2 lg:grid-cols-4 divide-x divide-y lg:divide-y-0 divide-[#171D22]/15 overflow-hidden rounded-[6px] border border-[#171D22]/25 bg-[#F5F2EB]">
                  <div className="p-3.5">
                    <p className="font-body text-[11px] text-[#4A5259]">Total Pengguna</p>
                    <p className="font-display mt-1 tabular-nums text-2xl font-bold text-[#171D22]">
                      {stats.totalUsers}
                    </p>
                  </div>
                  <div className="p-3.5">
                    <p className="font-body text-[11px] text-[#4A5259]">Total Pohon Keluarga</p>
                    <p className="font-display mt-1 tabular-nums text-2xl font-bold text-[#171D22]">
                      {stats.totalTrees}
                    </p>
                  </div>
                  <div className="p-3.5">
                    <p className="font-body text-[11px] text-[#4A5259]">Anggota Tercatat</p>
                    <p className="font-display mt-1 tabular-nums text-2xl font-bold text-[#171D22]">
                      {stats.totalNodes}
                    </p>
                  </div>
                  <div className="bg-[#FDF2ED]/65 p-3.5">
                    <p className="font-body text-[11px] text-[#4A5259]">
                      Omset ({stats.successfulTransactions} lunas)
                    </p>
                    <p className="font-display mt-1 tabular-nums text-xl sm:text-2xl font-bold text-[#B95629]">
                      {formatRupiah(stats.omset)}
                    </p>
                  </div>
                </div>

                {/* Trees List (Mobile Cards + Desktop Table) */}
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-xs font-bold uppercase tracking-[0.05em] text-[#4A5259]">
                      Direktori Pohon Keluarga ({filteredTrees.length})
                    </h3>
                    <div className="relative w-full sm:w-64">
                      <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6C747B]" />
                      <input
                        type="text"
                        value={treeSearch}
                        onChange={(e) => setTreeSearch(e.target.value)}
                        placeholder="Cari nama pohon atau pemilik..."
                        className="font-body w-full rounded-[5px] border border-[#171D22]/25 bg-[#FFFFFF] py-1.5 pl-8 pr-3 text-xs text-[#171D22] caret-[#B95629] focus:border-[#171D22] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#C85A2E]"
                      />
                    </div>
                  </div>

                  <div className="overflow-hidden rounded-[6px] border border-[#171D22]/25 bg-[#FCFBF7]">
                    {/* Mobile Compact Rows */}
                    <div className="divide-y divide-[#171D22]/15 sm:hidden">
                      {filteredTrees.map((t) => (
                        <div key={t.id} className="space-y-2 p-3.5 text-xs">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="font-display truncate font-bold text-[#171D22]">
                                {t.nama_silsilah}
                              </p>
                              <p className="font-body truncate text-[11px] text-[#4A5259]">
                                {t.creator_name || '-'} · {t.creator_email || '-'}
                              </p>
                            </div>
                            <span
                              className={`font-display shrink-0 rounded-[4px] px-2 py-0.5 text-[10px] font-bold uppercase ${
                                t.membership_plan === 'DINASTI'
                                  ? 'bg-[#B95629] text-[#FCFBF7]'
                                  : t.membership_plan === 'KELUARGA_BESAR'
                                  ? 'bg-[#171D22] text-[#FCFBF7]'
                                  : 'bg-[#EDE8DC] text-[#171D22]'
                              }`}
                            >
                              {formatPlanBadgeText(t.membership_plan)}
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                            <div className="flex items-center gap-2 text-[11px]">
                              <span className="font-display tabular-nums font-bold text-[#171D22]">
                                {t.total_members ?? 0} / {t.max_members || 30}
                              </span>
                              <span
                                className={`font-display inline-flex rounded-[4px] px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                                  t.membership_status === 'EXPIRED'
                                    ? 'bg-[#FFF1F2] text-[#BE123C]'
                                    : 'bg-[#ECFDF5] text-[#047857]'
                                }`}
                              >
                                {formatMembershipStatusText(t.membership_status)}
                              </span>
                              {t.membership_expires_at && (
                                <span className="tabular-nums text-[10px] text-[#4A5259]">
                                  s.d. {formatDateId(t.membership_expires_at)}
                                </span>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => openTreeMembershipModal(t)}
                              className="font-display inline-flex items-center gap-1 rounded-[4px] border border-[#171D22]/25 bg-[#F5F2EB] px-2.5 py-1 text-[11px] font-bold text-[#171D22] hover:bg-[#EDE8DC] cursor-pointer"
                            >
                              <Edit3 className="h-3 w-3 text-[#B95629]" />
                              <span>Atur Paket</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Desktop Table */}
                    <div className="hidden sm:block overflow-x-auto">
                      <table className="w-full min-w-[680px] border-collapse text-left text-xs">
                        <thead>
                          <tr className="border-b border-[#171D22]/15 bg-[#F5F2EB] font-display text-[10px] uppercase tracking-[0.05em] text-[#4A5259]">
                            <th className="px-3.5 py-2.5">Pohon &amp; Admin Utama</th>
                            <th className="px-3.5 py-2.5">Paket</th>
                            <th className="px-3.5 py-2.5">Kapasitas</th>
                            <th className="px-3.5 py-2.5">Status &amp; Berakhir</th>
                            <th className="px-3.5 py-2.5 text-right">Aksi</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#171D22]/10 font-body">
                          {filteredTrees.map((t) => (
                            <tr key={t.id} className="hover:bg-[#F5F2EB]/60">
                              <td className="px-3.5 py-2.5">
                                <p className="font-display font-bold text-[#171D22]">{t.nama_silsilah}</p>
                                <p className="text-[11px] text-[#4A5259]">
                                  {t.creator_name || '-'} · {t.creator_email || '-'}
                                </p>
                              </td>
                              <td className="px-3.5 py-2.5">
                                <span
                                  className={`font-display inline-flex rounded-[4px] px-2 py-0.5 text-[10px] font-bold uppercase ${
                                    t.membership_plan === 'DINASTI'
                                      ? 'bg-[#B95629] text-[#FCFBF7]'
                                      : t.membership_plan === 'KELUARGA_BESAR'
                                      ? 'bg-[#171D22] text-[#FCFBF7]'
                                      : 'bg-[#EDE8DC] text-[#171D22]'
                                  }`}
                                >
                                  {formatPlanBadgeText(t.membership_plan)}
                                </span>
                              </td>
                              <td className="px-3.5 py-2.5 font-display tabular-nums font-semibold text-[#171D22]">
                                {t.total_members ?? 0} / {t.max_members || 30}
                              </td>
                              <td className="px-3.5 py-2.5">
                                <span
                                  className={`font-display inline-flex rounded-[4px] px-2 py-0.5 text-[10px] font-bold uppercase ${
                                    t.membership_status === 'EXPIRED'
                                      ? 'bg-[#FFF1F2] text-[#BE123C]'
                                      : 'bg-[#ECFDF5] text-[#047857]'
                                  }`}
                                >
                                  {formatMembershipStatusText(t.membership_status)}
                                </span>
                                {t.membership_expires_at && (
                                  <p className="mt-0.5 tabular-nums text-[10px] text-[#4A5259]">
                                    s.d. {formatDateId(t.membership_expires_at)}
                                  </p>
                                )}
                              </td>
                              <td className="px-3.5 py-2.5 text-right">
                                <button
                                  type="button"
                                  onClick={() => openTreeMembershipModal(t)}
                                  className="font-display inline-flex items-center gap-1 rounded-[4px] border border-[#171D22]/25 bg-[#F5F2EB] px-2.5 py-1 text-[11px] font-bold text-[#171D22] hover:bg-[#EDE8DC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C85A2E] cursor-pointer"
                                >
                                  <Edit3 className="h-3 w-3 text-[#B95629]" />
                                  <span>Atur Paket</span>
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB: PAKET & PROMO */}
            {activeTab === 'plans' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display text-xs font-bold uppercase tracking-[0.05em] text-[#4A5259]">
                      Katalog Paket &amp; Harga Promo ({plans.length})
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={openCreatePlan}
                    className="font-display inline-flex items-center gap-1.5 rounded-[5px] bg-[#B95629] px-3.5 py-2 text-xs font-bold text-[#FCFBF7] transition hover:bg-[#9E4720] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C85A2E] cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Tambah Paket</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {plans.map((plan) => {
                    const hasPromo = Boolean(plan.is_promo_active) && plan.harga_promo !== null;
                    const isConfirming = confirmDeletePlanId === plan.id;
                    return (
                      <div
                        key={plan.id}
                        className={`flex flex-col justify-between rounded-[6px] border-[1.25px] bg-[#FCFBF7] p-4 ${
                          hasPromo ? 'border-[#B95629]' : 'border-[#171D22]/25'
                        }`}
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <span className="font-mono text-[10px] font-bold text-[#4A5259]">
                                {plan.kode_paket}
                              </span>
                              <h4 className="font-display text-sm font-bold text-[#171D22]">
                                {plan.nama_paket}
                              </h4>
                            </div>
                            <div className="flex flex-wrap gap-1">
                              {plan.promo_badge && (
                                <span className="font-display rounded-[4px] bg-[#B95629] px-2 py-0.5 text-[10px] font-bold uppercase text-[#FCFBF7]">
                                  {plan.promo_badge}
                                </span>
                              )}
                              <span
                                className={`font-display rounded-[4px] px-2 py-0.5 text-[10px] font-bold uppercase ${
                                  plan.is_active
                                    ? 'bg-[#ECFDF5] text-[#047857]'
                                    : 'bg-[#EDE8DC] text-[#4A5259]'
                                }`}
                              >
                                {plan.is_active ? 'Aktif' : 'Nonaktif'}
                              </span>
                            </div>
                          </div>

                          <div className="mt-2.5 flex items-baseline gap-2 tabular-nums">
                            {hasPromo && (
                              <span className="font-body text-xs text-[#6C747B] line-through">
                                {formatRupiah(plan.harga_normal)}
                              </span>
                            )}
                            <span className="font-display text-lg font-bold text-[#171D22]">
                              {formatRupiah(hasPromo ? plan.harga_promo : plan.harga_normal)}
                            </span>
                          </div>

                          <p className="font-body mt-1.5 text-xs text-[#4A5259]">{plan.deskripsi}</p>

                          <div className="mt-3 flex flex-wrap gap-1.5 border-t border-[#171D22]/10 pt-2.5 text-[11px] font-display font-semibold tabular-nums text-[#171D22]">
                            <span className="rounded-[4px] bg-[#F5F2EB] px-2 py-0.5">
                              {plan.target_max_members} Anggota
                            </span>
                            <span className="rounded-[4px] bg-[#F5F2EB] px-2 py-0.5">
                              {plan.target_max_trees || 1} Pohon
                            </span>
                            <span className="rounded-[4px] bg-[#F5F2EB] px-2 py-0.5">
                              {plan.target_max_collaborators || 1} Kolaborator
                            </span>
                          </div>
                        </div>

                        <div className="mt-4 flex items-center justify-between border-t border-[#171D22]/10 pt-3">
                          <button
                            type="button"
                            onClick={() => openEditPlan(plan)}
                            className="font-display inline-flex items-center gap-1 rounded-[4px] border border-[#171D22]/25 bg-[#F5F2EB] px-2.5 py-1 text-[11px] font-bold text-[#171D22] hover:bg-[#EDE8DC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C85A2E] cursor-pointer"
                          >
                            <Edit3 className="h-3 w-3" />
                            <span>Ubah</span>
                          </button>

                          {isConfirming ? (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleDeletePlan(plan.id)}
                                className="font-display rounded-[4px] bg-[#BE123C] px-2 py-1 text-[10px] font-bold text-[#FCFBF7] cursor-pointer"
                              >
                                Konfirmasi Hapus
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeletePlanId(null)}
                                className="font-display rounded-[4px] border border-[#171D22]/20 px-2 py-1 text-[10px] font-bold text-[#4A5259] cursor-pointer"
                              >
                                Batal
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmDeletePlanId(plan.id)}
                              className="font-display inline-flex items-center gap-1 rounded-[4px] border border-[#BE123C]/30 bg-[#FFF1F2] px-2.5 py-1 text-[11px] font-bold text-[#BE123C] hover:bg-[#FFE4E6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C85A2E] cursor-pointer"
                            >
                              <Trash2 className="h-3 w-3" />
                              <span>Hapus</span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB: PENGGUNA */}
            {activeTab === 'users' && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-xs font-bold uppercase tracking-[0.05em] text-[#4A5259]">
                    Daftar Akun Terdaftar ({filteredUsers.length})
                  </h3>
                  <div className="relative w-full sm:w-64">
                    <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6C747B]" />
                    <input
                      type="text"
                      value={userSearch}
                      onChange={(e) => setUserSearch(e.target.value)}
                      placeholder="Cari nama atau email..."
                      className="font-body w-full rounded-[5px] border border-[#171D22]/25 bg-[#FFFFFF] py-1.5 pl-8 pr-3 text-xs text-[#171D22] caret-[#B95629] focus:border-[#171D22] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#C85A2E]"
                    />
                  </div>
                </div>

                <div className="overflow-hidden rounded-[6px] border border-[#171D22]/25 bg-[#FCFBF7]">
                  {/* Mobile Compact User Rows */}
                  <div className="divide-y divide-[#171D22]/15 sm:hidden">
                    {filteredUsers.map((u) => {
                      const isSelf = u.id === currentUser.id;
                      const isConfirmingDelete = confirmDeleteUserId === u.id;
                      return (
                        <div key={u.id} className="space-y-2 p-3.5 text-xs">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <p className="font-display truncate font-bold text-[#171D22]">{u.nama_lengkap}</p>
                              <p className="font-body truncate text-[11px] text-[#4A5259]">{u.email}</p>
                            </div>
                            <span
                              className={`font-display shrink-0 rounded-[4px] px-2 py-0.5 text-[10px] font-bold uppercase ${
                                u.system_role === 'SUPER_ADMIN'
                                  ? 'bg-[#B95629] text-[#FCFBF7]'
                                  : 'bg-[#EDE8DC] text-[#171D22]'
                              }`}
                            >
                              {u.system_role === 'SUPER_ADMIN' ? 'Super Admin' : 'Pengguna'}
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#4A5259]">
                            <span>
                              {u.auth_provider === 'GOOGLE' ? 'Google' : 'Email & Sandi'} · {formatDateId(u.created_at)}
                            </span>
                            {isSelf ? (
                              <span className="font-display font-semibold text-[#4A5259]">Akun Aktif</span>
                            ) : isConfirmingDelete ? (
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleDeleteUser(u.id)}
                                  className="font-display rounded-[4px] bg-[#BE123C] px-2 py-1 text-[10px] font-bold text-[#FCFBF7] cursor-pointer"
                                >
                                  Hapus
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteUserId(null)}
                                  className="font-display rounded-[4px] border border-[#171D22]/20 px-2 py-1 text-[10px] font-bold text-[#4A5259] cursor-pointer"
                                >
                                  Batal
                                </button>
                              </div>
                            ) : (
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleToggleUserRole(u)}
                                  className="font-display rounded-[4px] border border-[#171D22]/25 bg-[#F5F2EB] px-2 py-1 text-[10px] font-bold text-[#171D22] hover:bg-[#EDE8DC] cursor-pointer"
                                >
                                  {u.system_role === 'SUPER_ADMIN' ? 'Jadikan User' : 'Jadikan Admin'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteUserId(u.id)}
                                  className="rounded-[4px] border border-[#BE123C]/30 bg-[#FFF1F2] p-1 text-[#BE123C] cursor-pointer"
                                  aria-label={`Hapus pengguna ${u.nama_lengkap}`}
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Desktop User Table */}
                  <div className="hidden sm:block overflow-x-auto">
                    <table className="w-full min-w-[640px] border-collapse text-left text-xs">
                      <thead>
                        <tr className="border-b border-[#171D22]/15 bg-[#F5F2EB] font-display text-[10px] uppercase tracking-[0.05em] text-[#4A5259]">
                          <th className="px-3.5 py-2.5">Pengguna</th>
                          <th className="px-3.5 py-2.5">Autentikasi</th>
                          <th className="px-3.5 py-2.5">Peran Sistem</th>
                          <th className="px-3.5 py-2.5">Terdaftar</th>
                          <th className="px-3.5 py-2.5 text-right">Aksi</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#171D22]/10 font-body">
                        {filteredUsers.map((u) => {
                          const isSelf = u.id === currentUser.id;
                          const isConfirmingDelete = confirmDeleteUserId === u.id;
                          return (
                            <tr key={u.id} className="hover:bg-[#F5F2EB]/60">
                              <td className="px-3.5 py-2.5">
                                <p className="font-display font-bold text-[#171D22]">{u.nama_lengkap}</p>
                                <p className="text-[11px] text-[#4A5259]">{u.email}</p>
                              </td>
                              <td className="px-3.5 py-2.5 font-body text-[11px] text-[#4A5259]">
                                {u.auth_provider === 'GOOGLE' ? 'Google' : 'Email & Sandi'}
                              </td>
                              <td className="px-3.5 py-2.5">
                                <span
                                  className={`font-display inline-flex rounded-[4px] px-2 py-0.5 text-[10px] font-bold uppercase ${
                                    u.system_role === 'SUPER_ADMIN'
                                      ? 'bg-[#B95629] text-[#FCFBF7]'
                                      : 'bg-[#EDE8DC] text-[#171D22]'
                                  }`}
                                >
                                  {u.system_role === 'SUPER_ADMIN' ? 'Super Admin' : 'Pengguna'}
                                </span>
                              </td>
                              <td className="px-3.5 py-2.5 tabular-nums text-[11px] text-[#4A5259]">
                                {formatDateId(u.created_at)}
                              </td>
                              <td className="px-3.5 py-2.5 text-right">
                                {isSelf ? (
                                  <span className="font-display text-[11px] font-semibold text-[#4A5259]">
                                    Akun Aktif Anda
                                  </span>
                                ) : isConfirmingDelete ? (
                                  <div className="inline-flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => handleDeleteUser(u.id)}
                                      className="font-display rounded-[4px] bg-[#BE123C] px-2 py-1 text-[10px] font-bold text-[#FCFBF7] cursor-pointer"
                                    >
                                      Hapus Permanen
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteUserId(null)}
                                      className="font-display rounded-[4px] border border-[#171D22]/20 px-2 py-1 text-[10px] font-bold text-[#4A5259] cursor-pointer"
                                    >
                                      Batal
                                    </button>
                                  </div>
                                ) : (
                                  <div className="inline-flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => handleToggleUserRole(u)}
                                      className="font-display rounded-[4px] border border-[#171D22]/25 bg-[#F5F2EB] px-2.5 py-1 text-[11px] font-bold text-[#171D22] hover:bg-[#EDE8DC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C85A2E] cursor-pointer"
                                    >
                                      {u.system_role === 'SUPER_ADMIN' ? 'Jadikan User' : 'Jadikan Admin'}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteUserId(u.id)}
                                      className="rounded-[4px] border border-[#BE123C]/30 bg-[#FFF1F2] p-1 text-[#BE123C] hover:bg-[#FFE4E6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C85A2E] cursor-pointer"
                                      aria-label={`Hapus pengguna ${u.nama_lengkap}`}
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  </div>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* TAB: TRANSAKSI */}
            {activeTab === 'transactions' && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-xs font-bold uppercase tracking-[0.05em] text-[#4A5259]">
                    Log Transaksi Platform ({filteredTransactions.length})
                  </h3>
                  <div className="flex gap-1.5">
                    {['ALL', 'SUCCESS', 'PENDING', 'FAILED'].map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setTxStatusFilter(st)}
                        className={`font-display rounded-[4px] border px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
                          txStatusFilter === st
                            ? 'border-[#171D22] bg-[#171D22] text-[#FCFBF7]'
                            : 'border-[#171D22]/20 bg-[#F5F2EB] text-[#4A5259] hover:text-[#171D22]'
                        }`}
                      >
                        {st === 'ALL' ? 'Semua' : formatTxStatusText(st)}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="overflow-hidden rounded-[6px] border border-[#171D22]/25 bg-[#FCFBF7]">
                  {/* Mobile Compact Transaction Rows */}
                  <div className="divide-y divide-[#171D22]/15 sm:hidden">
                    {filteredTransactions.map((tx) => (
                      <div key={tx.id} className="space-y-1.5 p-3.5 text-xs">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="font-display truncate font-bold text-[#171D22]">{tx.nama_paket || '-'}</p>
                            <p className="font-body truncate text-[11px] text-[#4A5259]">
                              {tx.user_nama || '-'} · {tx.nama_silsilah || '-'}
                            </p>
                          </div>
                          <span
                            className={`font-display shrink-0 rounded-[4px] px-2 py-0.5 text-[10px] font-bold uppercase ${
                              tx.status === 'SUCCESS'
                                ? 'bg-[#ECFDF5] text-[#047857]'
                                : tx.status === 'PENDING'
                                ? 'bg-[#FEF7EC] text-[#B45309]'
                                : 'bg-[#FFF1F2] text-[#BE123C]'
                            }`}
                          >
                            {formatTxStatusText(tx.status)}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono truncate text-[10px] text-[#4A5259]">{tx.merchant_order_id}</span>
                          <span className="font-display shrink-0 tabular-nums font-bold text-[#171D22]">
                            {formatRupiah(tx.amount)}
                          </span>
                        </div>
                        <p className="font-body text-[11px] text-[#4A5259]">
                          {formatMethodText(tx.payment_method)} · {formatDateId(tx.paid_at || tx.created_at)}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Desktop Transaction Table */}
                  <div className="hidden sm:block overflow-x-auto">
                    <table className="w-full min-w-[660px] border-collapse text-left text-xs">
                      <thead>
                        <tr className="border-b border-[#171D22]/15 bg-[#F5F2EB] font-display text-[10px] uppercase tracking-[0.05em] text-[#4A5259]">
                          <th className="px-3.5 py-2.5">Order ID</th>
                          <th className="px-3.5 py-2.5">Pembeli &amp; Pohon</th>
                          <th className="px-3.5 py-2.5">Paket &amp; Kanal</th>
                          <th className="px-3.5 py-2.5 text-right">Nominal</th>
                          <th className="px-3.5 py-2.5">Status</th>
                          <th className="px-3.5 py-2.5 text-right">Tanggal</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#171D22]/10 font-body">
                        {filteredTransactions.map((tx) => (
                          <tr key={tx.id} className="hover:bg-[#F5F2EB]/60">
                            <td className="px-3.5 py-2.5 font-mono text-[11px] font-bold text-[#171D22]">
                              {tx.merchant_order_id}
                            </td>
                            <td className="px-3.5 py-2.5">
                              <p className="font-display font-bold text-[#171D22]">{tx.user_nama || '-'}</p>
                              <p className="text-[11px] text-[#4A5259]">{tx.nama_silsilah || '-'}</p>
                            </td>
                            <td className="px-3.5 py-2.5">
                              <p className="font-semibold text-[#171D22]">{tx.nama_paket || '-'}</p>
                              <p className="text-[11px] text-[#4A5259]">{formatMethodText(tx.payment_method)}</p>
                            </td>
                            <td className="px-3.5 py-2.5 text-right font-display tabular-nums font-bold text-[#171D22]">
                              {formatRupiah(tx.amount)}
                            </td>
                            <td className="px-3.5 py-2.5">
                              <span
                                className={`font-display inline-flex rounded-[4px] px-2 py-0.5 text-[10px] font-bold uppercase ${
                                  tx.status === 'SUCCESS'
                                    ? 'bg-[#ECFDF5] text-[#047857]'
                                    : tx.status === 'PENDING'
                                    ? 'bg-[#FEF7EC] text-[#B45309]'
                                    : 'bg-[#FFF1F2] text-[#BE123C]'
                                }`}
                              >
                                {formatTxStatusText(tx.status)}
                              </span>
                            </td>
                            <td className="px-3.5 py-2.5 text-right tabular-nums text-[11px] text-[#4A5259]">
                              {formatDateId(tx.paid_at || tx.created_at)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* TAB: GATEWAY DUITKU & KUOTA DEFAULT */}
            {activeTab === 'gateway' && (
              <form onSubmit={handleSaveSettings} className="space-y-5">
                <div className="rounded-[6px] border border-[#171D22]/20 bg-[#F5F2EB] p-4 space-y-4">
                  <div className="flex items-start gap-2.5 border-b border-[#171D22]/15 pb-3">
                    <Link2 className="mt-0.5 h-4 w-4 shrink-0 text-[#B95629]" />
                    <div className="text-xs">
                      <p className="font-display font-bold text-[#171D22]">URL Callback Webhook Duitku</p>
                      <code className="mt-1 inline-block rounded-[4px] border border-[#171D22]/15 bg-[#FCFBF7] px-2 py-1 font-mono text-[11px] text-[#171D22]">
                        {callbackUrlSuggestion}
                      </code>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="font-display mb-1.5 block text-xs font-bold text-[#171D22]">
                        Lingkungan Gateway Duitku
                      </label>
                      <select
                        value={settingsForm.duitku_environment}
                        onChange={(e) =>
                          setSettingsForm((prev) => ({ ...prev, duitku_environment: e.target.value }))
                        }
                        className="font-body w-full rounded-[5px] border border-[#171D22]/25 bg-[#FFFFFF] px-3 py-2 text-xs text-[#171D22] focus:border-[#171D22] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#C85A2E]"
                      >
                        <option value="sandbox">Sandbox / Simulasi Lokal</option>
                        <option value="production">Production (Live)</option>
                      </select>
                    </div>
                    <div>
                      <label className="font-display mb-1.5 block text-xs font-bold text-[#171D22]">
                        Duitku Merchant Code
                      </label>
                      <input
                        type="text"
                        value={settingsForm.duitku_merchant_code}
                        onChange={(e) =>
                          setSettingsForm((prev) => ({ ...prev, duitku_merchant_code: e.target.value }))
                        }
                        placeholder="Contoh: D12345"
                        className="font-mono w-full rounded-[5px] border border-[#171D22]/25 bg-[#FFFFFF] px-3 py-2 text-xs text-[#171D22] caret-[#B95629] focus:border-[#171D22] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#C85A2E]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="font-display mb-1.5 block text-xs font-bold text-[#171D22]">
                      Duitku API Key
                    </label>
                    <div className="relative">
                      <input
                        type={showApiKey ? 'text' : 'password'}
                        value={settingsForm.duitku_api_key}
                        onChange={(e) =>
                          setSettingsForm((prev) => ({ ...prev, duitku_api_key: e.target.value }))
                        }
                        className="font-mono w-full rounded-[5px] border border-[#171D22]/25 bg-[#FFFFFF] py-2 pl-3 pr-10 text-xs text-[#171D22] caret-[#B95629] focus:border-[#171D22] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#C85A2E]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowApiKey((prev) => !prev)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#4A5259] hover:text-[#171D22] cursor-pointer"
                        aria-label={showApiKey ? 'Sembunyikan API Key' : 'Tampilkan API Key'}
                      >
                        {showApiKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="rounded-[6px] border border-[#171D22]/20 bg-[#FCFBF7] p-4 space-y-3">
                  <h4 className="font-display text-xs font-bold uppercase tracking-[0.05em] text-[#4A5259]">
                    Kuota Bawaan Paket Dasar (Gratis)
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="font-display mb-1 block text-xs font-bold text-[#171D22]">
                        Maks. Anggota Dasar
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={settingsForm.default_max_members}
                        onChange={(e) =>
                          setSettingsForm((prev) => ({ ...prev, default_max_members: e.target.value }))
                        }
                        className="font-display tabular-nums w-full rounded-[5px] border border-[#171D22]/25 bg-[#FFFFFF] px-3 py-2 text-xs text-[#171D22] caret-[#B95629] focus:border-[#171D22] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#C85A2E]"
                      />
                    </div>
                    <div>
                      <label className="font-display mb-1 block text-xs font-bold text-[#171D22]">
                        Maks. Pohon Dasar
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={settingsForm.default_max_trees}
                        onChange={(e) =>
                          setSettingsForm((prev) => ({ ...prev, default_max_trees: e.target.value }))
                        }
                        className="font-display tabular-nums w-full rounded-[5px] border border-[#171D22]/25 bg-[#FFFFFF] px-3 py-2 text-xs text-[#171D22] caret-[#B95629] focus:border-[#171D22] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#C85A2E]"
                      />
                    </div>
                    <div>
                      <label className="font-display mb-1 block text-xs font-bold text-[#171D22]">
                        Maks. Kolaborator Dasar
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={settingsForm.default_max_collaborators}
                        onChange={(e) =>
                          setSettingsForm((prev) => ({
                            ...prev,
                            default_max_collaborators: e.target.value,
                          }))
                        }
                        className="font-display tabular-nums w-full rounded-[5px] border border-[#171D22]/25 bg-[#FFFFFF] px-3 py-2 text-xs text-[#171D22] caret-[#B95629] focus:border-[#171D22] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#C85A2E]"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={savingSettings}
                    className="font-display inline-flex items-center gap-2 rounded-[5px] bg-[#B95629] px-5 py-2 text-xs font-bold text-[#FCFBF7] transition hover:bg-[#9E4720] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C85A2E] disabled:opacity-50 cursor-pointer"
                  >
                    {savingSettings && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    <span>Simpan Pengaturan Sistem</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* SUB-MODAL: MANUAL TREE MEMBERSHIP OVERRIDE */}
        {editingTree && (
          <div
            className="fixed inset-0 z-60 flex items-center justify-center bg-[#171D22]/60 p-4"
            onClick={() => setEditingTree(null)}
          >
            <form
              onSubmit={handleSaveTreeMembership}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md overflow-hidden rounded-[6px] border-[1.5px] border-[#171D22] bg-[#FCFBF7] shadow-[0_24px_48px_-16px_rgba(23,29,34,0.3)] animate-modal-in"
            >
              <div className="flex items-center justify-between border-b border-[#171D22]/20 bg-[#F5F2EB] px-4 py-3">
                <div className="flex items-center gap-2">
                  <GitBranch className="h-4 w-4 text-[#B95629]" />
                  <h3 className="font-display text-sm font-bold text-[#171D22]">
                    Atur Paket: {editingTree.nama_silsilah}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingTree(null)}
                  className="p-1 text-[#4A5259] hover:text-[#171D22] cursor-pointer"
                  aria-label="Tutup dialog"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-3.5 p-4 text-xs">
                <div>
                  <label className="font-display mb-1 block font-bold text-[#171D22]">Paket Keanggotaan</label>
                  <select
                    value={treeForm.membership_plan}
                    onChange={(e) => {
                      const code = e.target.value;
                      setTreeForm((prev) => ({
                        ...prev,
                        membership_plan: code,
                        max_members: code === 'DINASTI' ? 200 : code === 'KELUARGA_BESAR' ? 100 : 30,
                      }));
                    }}
                    className="font-body w-full rounded-[5px] border border-[#171D22]/25 bg-[#FFFFFF] px-3 py-2 text-[#171D22] focus:border-[#171D22] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#C85A2E]"
                  >
                    <option value="FREE">Dasar Gratis (30 Anggota · 1 Pohon · 1 Kolaborator)</option>
                    <option value="KELUARGA_BESAR">Keluarga Besar (100 Anggota · 2 Pohon · 3 Kolaborator)</option>
                    <option value="DINASTI">Dinasti (200 Anggota · 4 Pohon · 5 Kolaborator)</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-display mb-1 block font-bold text-[#171D22]">Kapasitas Anggota</label>
                    <input
                      type="number"
                      min={1}
                      required
                      value={treeForm.max_members}
                      onChange={(e) =>
                        setTreeForm((prev) => ({ ...prev, max_members: e.target.value }))
                      }
                      className="font-display tabular-nums w-full rounded-[5px] border border-[#171D22]/25 bg-[#FFFFFF] px-3 py-2 text-[#171D22] caret-[#B95629] focus:border-[#171D22] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#C85A2E]"
                    />
                  </div>
                  <div>
                    <label className="font-display mb-1 block font-bold text-[#171D22]">Status</label>
                    <select
                      value={treeForm.membership_status}
                      onChange={(e) =>
                        setTreeForm((prev) => ({ ...prev, membership_status: e.target.value }))
                      }
                      className="font-body w-full rounded-[5px] border border-[#171D22]/25 bg-[#FFFFFF] px-3 py-2 text-[#171D22] focus:border-[#171D22] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#C85A2E]"
                    >
                      <option value="ACTIVE">ACTIVE</option>
                      <option value="LIFETIME">LIFETIME (Selamanya)</option>
                      <option value="EXPIRED">EXPIRED (Kedaluwarsa)</option>
                    </select>
                  </div>
                </div>

                {treeForm.membership_status === 'ACTIVE' && treeForm.membership_plan !== 'FREE' && (
                  <div>
                    <label className="font-display mb-1 block font-bold text-[#171D22]">
                      Durasi Tambahan (Bulan)
                    </label>
                    <input
                      type="number"
                      min={1}
                      value={treeForm.duration_months}
                      onChange={(e) =>
                        setTreeForm((prev) => ({ ...prev, duration_months: e.target.value }))
                      }
                      className="font-display tabular-nums w-full rounded-[5px] border border-[#171D22]/25 bg-[#FFFFFF] px-3 py-2 text-[#171D22] caret-[#B95629] focus:border-[#171D22] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#C85A2E]"
                    />
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2 border-t border-[#171D22]/15 bg-[#F5F2EB] px-4 py-3">
                <button
                  type="button"
                  onClick={() => setEditingTree(null)}
                  className="font-display rounded-[5px] border border-[#171D22]/25 bg-[#FCFBF7] px-3.5 py-1.5 text-xs font-bold text-[#171D22] cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={savingTree}
                  className="font-display inline-flex items-center gap-1.5 rounded-[5px] bg-[#B95629] px-4 py-1.5 text-xs font-bold text-[#FCFBF7] hover:bg-[#9E4720] disabled:opacity-50 cursor-pointer"
                >
                  {savingTree && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>Simpan Perubahan</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* SUB-MODAL: CREATE / EDIT UPGRADE PLAN */}
        {planFormOpen && (
          <div
            className="fixed inset-0 z-60 flex items-center justify-center bg-[#171D22]/60 p-4 overflow-y-auto"
            onClick={() => setPlanFormOpen(false)}
          >
            <form
              onSubmit={handleSavePlan}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg overflow-hidden rounded-[6px] border-[1.5px] border-[#171D22] bg-[#FCFBF7] shadow-[0_24px_48px_-16px_rgba(23,29,34,0.3)] animate-modal-in"
            >
              <div className="flex items-center justify-between border-b border-[#171D22]/20 bg-[#F5F2EB] px-4 py-3">
                <div className="flex items-center gap-2">
                  <Tag className="h-4 w-4 text-[#B95629]" />
                  <h3 className="font-display text-sm font-bold text-[#171D22]">
                    {planForm.id ? 'Ubah Paket & Promo' : 'Tambah Paket Baru'}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setPlanFormOpen(false)}
                  className="p-1 text-[#4A5259] hover:text-[#171D22] cursor-pointer"
                  aria-label="Tutup dialog paket"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-3 p-4 text-xs max-h-[70vh] overflow-y-auto">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-display mb-1 block font-bold text-[#171D22]">Kode Paket</label>
                    <input
                      type="text"
                      required
                      disabled={Boolean(planForm.id)}
                      value={planForm.kode_paket}
                      onChange={(e) =>
                        setPlanForm((prev) => ({ ...prev, kode_paket: e.target.value }))
                      }
                      placeholder="KELUARGA_BESAR"
                      className="font-mono w-full rounded-[5px] border border-[#171D22]/25 bg-[#FFFFFF] px-3 py-2 text-[#171D22] disabled:bg-[#EDE8DC] caret-[#B95629] focus:border-[#171D22] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#C85A2E]"
                    />
                  </div>
                  <div>
                    <label className="font-display mb-1 block font-bold text-[#171D22]">Nama Paket</label>
                    <input
                      type="text"
                      required
                      value={planForm.nama_paket}
                      onChange={(e) =>
                        setPlanForm((prev) => ({ ...prev, nama_paket: e.target.value }))
                      }
                      className="font-body w-full rounded-[5px] border border-[#171D22]/25 bg-[#FFFFFF] px-3 py-2 text-[#171D22] caret-[#B95629] focus:border-[#171D22] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#C85A2E]"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-display mb-1 block font-bold text-[#171D22]">Deskripsi Singkat</label>
                  <textarea
                    rows={2}
                    value={planForm.deskripsi}
                    onChange={(e) =>
                      setPlanForm((prev) => ({ ...prev, deskripsi: e.target.value }))
                    }
                    className="font-body w-full rounded-[5px] border border-[#171D22]/25 bg-[#FFFFFF] px-3 py-2 text-[#171D22] caret-[#B95629] focus:border-[#171D22] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#C85A2E]"
                  />
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  <div>
                    <label className="font-display mb-1 block font-bold text-[#171D22]">Maks. Anggota</label>
                    <input
                      type="number"
                      min={1}
                      required
                      value={planForm.target_max_members}
                      onChange={(e) =>
                        setPlanForm((prev) => ({ ...prev, target_max_members: e.target.value }))
                      }
                      className="font-display tabular-nums w-full rounded-[5px] border border-[#171D22]/25 bg-[#FFFFFF] px-3 py-2 text-[#171D22] caret-[#B95629] focus:border-[#171D22] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#C85A2E]"
                    />
                  </div>
                  <div>
                    <label className="font-display mb-1 block font-bold text-[#171D22]">Maks. Pohon</label>
                    <input
                      type="number"
                      min={1}
                      required
                      value={planForm.target_max_trees}
                      onChange={(e) =>
                        setPlanForm((prev) => ({ ...prev, target_max_trees: e.target.value }))
                      }
                      className="font-display tabular-nums w-full rounded-[5px] border border-[#171D22]/25 bg-[#FFFFFF] px-3 py-2 text-[#171D22] caret-[#B95629] focus:border-[#171D22] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#C85A2E]"
                    />
                  </div>
                  <div>
                    <label className="font-display mb-1 block font-bold text-[#171D22]">Maks. Kolaborator</label>
                    <input
                      type="number"
                      min={1}
                      required
                      value={planForm.target_max_collaborators}
                      onChange={(e) =>
                        setPlanForm((prev) => ({
                          ...prev,
                          target_max_collaborators: e.target.value,
                        }))
                      }
                      className="font-display tabular-nums w-full rounded-[5px] border border-[#171D22]/25 bg-[#FFFFFF] px-3 py-2 text-[#171D22] caret-[#B95629] focus:border-[#171D22] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#C85A2E]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-display mb-1 block font-bold text-[#171D22]">Harga Normal (Rp)</label>
                    <input
                      type="number"
                      min={0}
                      required
                      value={planForm.harga_normal}
                      onChange={(e) =>
                        setPlanForm((prev) => ({ ...prev, harga_normal: e.target.value }))
                      }
                      className="font-display tabular-nums w-full rounded-[5px] border border-[#171D22]/25 bg-[#FFFFFF] px-3 py-2 text-[#171D22] caret-[#B95629] focus:border-[#171D22] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#C85A2E]"
                    />
                  </div>
                  <div>
                    <label className="font-display mb-1 block font-bold text-[#171D22]">Harga Promo (Rp)</label>
                    <input
                      type="number"
                      min={0}
                      value={planForm.harga_promo}
                      onChange={(e) =>
                        setPlanForm((prev) => ({ ...prev, harga_promo: e.target.value }))
                      }
                      placeholder="Kosongkan jika non-promo"
                      className="font-display tabular-nums w-full rounded-[5px] border border-[#171D22]/25 bg-[#FFFFFF] px-3 py-2 text-[#171D22] caret-[#B95629] focus:border-[#171D22] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#C85A2E]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-display mb-1 block font-bold text-[#171D22]">Label / Badge</label>
                    <input
                      type="text"
                      value={planForm.promo_badge}
                      onChange={(e) =>
                        setPlanForm((prev) => ({ ...prev, promo_badge: e.target.value }))
                      }
                      placeholder="POPULER / TERBAIK"
                      className="font-display w-full rounded-[5px] border border-[#171D22]/25 bg-[#FFFFFF] px-3 py-2 text-[#171D22] caret-[#B95629] focus:border-[#171D22] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#C85A2E]"
                    />
                  </div>
                  <div>
                    <label className="font-display mb-1 block font-bold text-[#171D22]">Urutan Tampil</label>
                    <input
                      type="number"
                      min={1}
                      value={planForm.urutan}
                      onChange={(e) =>
                        setPlanForm((prev) => ({ ...prev, urutan: e.target.value }))
                      }
                      className="font-display tabular-nums w-full rounded-[5px] border border-[#171D22]/25 bg-[#FFFFFF] px-3 py-2 text-[#171D22] caret-[#B95629] focus:border-[#171D22] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#C85A2E]"
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-4 pt-1">
                  <label className="inline-flex items-center gap-2 font-display font-semibold text-[#171D22] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={planForm.is_promo_active}
                      onChange={(e) =>
                        setPlanForm((prev) => ({ ...prev, is_promo_active: e.target.checked }))
                      }
                      className="accent-[#B95629]"
                    />
                    <span>Aktifkan Harga Promo</span>
                  </label>
                  <label className="inline-flex items-center gap-2 font-display font-semibold text-[#171D22] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={planForm.is_active}
                      onChange={(e) =>
                        setPlanForm((prev) => ({ ...prev, is_active: e.target.checked }))
                      }
                      className="accent-[#B95629]"
                    />
                    <span>Tampilkan di Katalog</span>
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t border-[#171D22]/15 bg-[#F5F2EB] px-4 py-3">
                <button
                  type="button"
                  onClick={() => setPlanFormOpen(false)}
                  className="font-display rounded-[5px] border border-[#171D22]/25 bg-[#FCFBF7] px-3.5 py-1.5 text-xs font-bold text-[#171D22] cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={savingPlan}
                  className="font-display inline-flex items-center gap-1.5 rounded-[5px] bg-[#B95629] px-4 py-1.5 text-xs font-bold text-[#FCFBF7] hover:bg-[#9E4720] disabled:opacity-50 cursor-pointer"
                >
                  {savingPlan && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>Simpan Paket</span>
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
