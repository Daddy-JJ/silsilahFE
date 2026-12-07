import React, { useState, useEffect, useCallback } from 'react';
import {
  CheckCircle2,
  Crown,
  CreditCard,
  GitBranch,
  KeyRound,
  Loader2,
  LogOut,
  Mail,
  MessageSquarePlus,
  RefreshCw,
  ShieldCheck,
  User,
  X,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';
import { api, setToken } from '../services/api';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';

function formatDateId(value) {
  if (!value) return '-';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '-';
  return d.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function formatRupiah(amount) {
  return `Rp ${Number(amount || 0).toLocaleString('id-ID')}`;
}

function getPlanLabel(tree) {
  if (!tree) return 'Dasar Gratis';
  if (tree.plan_name) return tree.plan_name;
  if (tree.membership_plan === 'DINASTI') return 'Paket Dinasti';
  if (tree.membership_plan === 'KELUARGA_BESAR') return 'Paket Keluarga Besar';
  return 'Dasar Gratis';
}

function getRoleLabel(role) {
  if (role === 'ADMIN_UTAMA') return 'Admin Utama';
  if (role === 'KONTRIBUTOR') return 'Kontributor';
  return 'Pembaca';
}

function formatChannelLabel(method) {
  if (method === 'VA') return 'Virtual Account';
  if (method === 'SP') return 'QRIS / E-Wallet';
  if (method === 'DUITKU_POP') return 'QRIS / E-Wallet / VA';
  return method || '-';
}

export default function UserControlPanelModal({
  isOpen,
  onClose,
  user,
  trees = [],
  currentTree,
  onSelectTree,
  onUserUpdated,
  onLogout,
  onOpenFeedback,
  onOpenUpgrade,
  onTreesRefresh,
  showNotification,
}) {
  useBodyScrollLock(isOpen);

  const [activeTab, setActiveTab] = useState('profile');
  const [namaLengkap, setNamaLengkap] = useState('');
  const [email, setEmail] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);

  const [transactions, setTransactions] = useState([]);
  const [loadingTransactions, setLoadingTransactions] = useState(false);
  const [checkingOrderId, setCheckingOrderId] = useState(null);

  const [invitations, setInvitations] = useState([]);
  const [loadingInvitations, setLoadingInvitations] = useState(false);

  const [feedbackBanner, setFeedbackBanner] = useState(null);

  useEffect(() => {
    if (!isOpen) return;
    setNamaLengkap(user?.nama_lengkap || '');
    setEmail(user?.email || '');
    setOldPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setFeedbackBanner(null);
  }, [isOpen, user?.nama_lengkap, user?.email]);

  const loadTransactions = useCallback(async () => {
    setLoadingTransactions(true);
    try {
      const res = await api.payments.getMyTransactions();
      if (res.success && Array.isArray(res.data)) {
        setTransactions(res.data);
      }
    } catch (err) {
      setFeedbackBanner({
        type: 'error',
        text: err.message || 'Gagal memuat riwayat transaksi.',
      });
    } finally {
      setLoadingTransactions(false);
    }
  }, []);

  const loadInvitations = useCallback(async () => {
    setLoadingInvitations(true);
    try {
      const res = await api.auth.getMyInvitations();
      if (res.success && Array.isArray(res.data)) {
        setInvitations(res.data);
      }
    } catch {
      setInvitations([]);
    } finally {
      setLoadingInvitations(false);
    }
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    if (activeTab === 'billing') {
      loadTransactions();
    } else if (activeTab === 'invitations') {
      loadInvitations();
    }
  }, [isOpen, activeTab, loadTransactions, loadInvitations]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !user) return null;

  const isGoogleAccount = user.auth_provider === 'GOOGLE';

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!namaLengkap.trim() || !email.trim()) return;
    setSavingProfile(true);
    setFeedbackBanner(null);
    try {
      const res = await api.auth.updateProfile({
        nama_lengkap: namaLengkap.trim(),
        email: email.trim(),
      });
      if (res.success && res.data) {
        if (res.data.token) setToken(res.data.token);
        onUserUpdated?.(res.data.user);
        setFeedbackBanner({ type: 'success', text: 'Profil akun berhasil disimpan.' });
      }
    } catch (err) {
      setFeedbackBanner({ type: 'error', text: err.message || 'Gagal memperbarui profil.' });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setFeedbackBanner({ type: 'error', text: 'Konfirmasi kata sandi baru tidak cocok.' });
      return;
    }
    if (newPassword.length < 6) {
      setFeedbackBanner({ type: 'error', text: 'Kata sandi baru minimal 6 karakter.' });
      return;
    }

    setSavingPassword(true);
    setFeedbackBanner(null);
    try {
      const res = await api.auth.changePassword({
        oldPassword,
        newPassword,
      });
      if (res.success) {
        setOldPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setFeedbackBanner({ type: 'success', text: res.message || 'Kata sandi berhasil diperbarui.' });
      }
    } catch (err) {
      setFeedbackBanner({ type: 'error', text: err.message || 'Gagal memperbarui kata sandi.' });
    } finally {
      setSavingPassword(false);
    }
  };

  const handleCheckTransaction = async (merchantOrderId) => {
    setCheckingOrderId(merchantOrderId);
    setFeedbackBanner(null);
    try {
      const res = await api.payments.getTransactionStatus(merchantOrderId);
      await loadTransactions();
      if (res.success && res.data?.status === 'SUCCESS') {
        await onTreesRefresh?.();
        showNotification?.('Pembayaran terkonfirmasi! Kuota pohon telah diperbarui.');
        setFeedbackBanner({
          type: 'success',
          text: `Transaksi ${merchantOrderId} telah terkonfirmasi lunas.`,
        });
      } else if (res.data?.status === 'FAILED') {
        setFeedbackBanner({
          type: 'error',
          text: `Transaksi ${merchantOrderId} berstatus gagal atau kedaluwarsa.`,
        });
      } else {
        setFeedbackBanner({
          type: 'info',
          text: `Transaksi ${merchantOrderId} masih menunggu penyelesaian pembayaran.`,
        });
      }
    } catch (err) {
      setFeedbackBanner({ type: 'error', text: err.message || 'Gagal memeriksa transaksi.' });
    } finally {
      setCheckingOrderId(null);
    }
  };

  const tabs = [
    { id: 'profile', label: 'Profil & Keamanan', icon: User },
    { id: 'billing', label: 'Paket & Tagihan', icon: CreditCard },
    { id: 'trees', label: `Daftar Pohon (${trees.length})`, icon: GitBranch },
    { id: 'invitations', label: 'Undangan Terkirim', icon: Mail },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#171D22]/60 p-3 sm:p-4 overflow-y-auto"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Pengaturan Akun dan Paket"
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden rounded-[6px] border-[1.5px] border-[#171D22] bg-[#FCFBF7] shadow-[0_24px_48px_-16px_rgba(23,29,34,0.3)] animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex shrink-0 items-center justify-between gap-3 border-b-[1.25px] border-[#171D22] bg-[#F5F2EB] px-5 py-4">
          <div className="flex min-w-0 items-center gap-3">
            <span className="font-display flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#171D22] bg-[#171D22] text-sm font-bold text-[#FCFBF7]">
              {(user.nama_lengkap || user.email || 'U').charAt(0).toUpperCase()}
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display truncate text-base font-bold text-[#171D22]">
                  {user.nama_lengkap || 'Pengguna Silsilah'}
                </h2>
                {user.system_role === 'SUPER_ADMIN' && (
                  <span className="font-display inline-flex items-center gap-1 rounded-[4px] bg-[#B95629] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#FCFBF7]">
                    <ShieldCheck className="h-3 w-3" />
                    <span>Super Admin</span>
                  </span>
                )}
              </div>
              <p className="font-body truncate text-xs text-[#4A5259]">{user.email}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[5px] border border-[#171D22]/20 bg-[#FCFBF7] text-[#171D22] transition hover:bg-[#EDE8DC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C85A2E] cursor-pointer"
            aria-label="Tutup pengaturan akun"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tab Strip: 2-col compact wrap on narrow mobile, horizontal tab row on sm:+ */}
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap shrink-0 gap-1 border-b border-[#171D22]/15 bg-[#FCFBF7] px-3 sm:px-5 pt-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveTab(tab.id);
                  setFeedbackBanner(null);
                }}
                className={`font-display inline-flex items-center justify-center sm:justify-start gap-1.5 border-b-2 px-2.5 sm:px-3 py-2 sm:py-2.5 text-[11px] sm:text-xs font-bold transition focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#C85A2E] cursor-pointer ${
                  active
                    ? 'border-[#B95629] text-[#B95629]'
                    : 'border-transparent text-[#4A5259] hover:text-[#171D22]'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Scrollable Tab Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {feedbackBanner && (
            <div
              className={`flex items-start gap-2.5 rounded-[5px] border p-3 text-xs ${
                feedbackBanner.type === 'error'
                  ? 'border-[#BE123C]/40 bg-[#FFF1F2] text-[#9F1239]'
                  : feedbackBanner.type === 'info'
                  ? 'border-[#D97706]/40 bg-[#FEF7EC] text-[#92400E]'
                  : 'border-[#047857]/35 bg-[#ECFDF5] text-[#065F46]'
              }`}
            >
              {feedbackBanner.type === 'error' ? (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#BE123C]" />
              ) : (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#047857]" />
              )}
              <p className="font-body m-0">{feedbackBanner.text}</p>
            </div>
          )}

          {/* TAB 1: PROFIL & KEAMANAN */}
          {activeTab === 'profile' && (
            <div className="space-y-6">
              <form onSubmit={handleSaveProfile} className="space-y-4">
                <h3 className="font-display text-xs font-bold uppercase tracking-[0.05em] text-[#4A5259]">
                  Informasi Identitas Akun
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="font-display mb-1.5 block text-xs font-bold text-[#171D22]">
                      Nama Lengkap
                    </label>
                    <input
                      type="text"
                      required
                      value={namaLengkap}
                      onChange={(e) => setNamaLengkap(e.target.value)}
                      className="font-body w-full rounded-[5px] border border-[#171D22]/25 bg-[#FFFFFF] px-3 py-2 text-xs text-[#171D22] caret-[#B95629] focus:border-[#171D22] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#C85A2E]"
                    />
                  </div>
                  <div>
                    <label className="font-display mb-1.5 block text-xs font-bold text-[#171D22]">
                      Alamat Email
                    </label>
                    <input
                      type="email"
                      required
                      disabled={isGoogleAccount}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="font-body w-full rounded-[5px] border border-[#171D22]/25 bg-[#FFFFFF] px-3 py-2 text-xs text-[#171D22] caret-[#B95629] focus:border-[#171D22] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#C85A2E] disabled:bg-[#EDE8DC] disabled:text-[#4A5259]"
                    />
                  </div>
                </div>
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="font-display inline-flex items-center gap-1.5 rounded-[5px] bg-[#171D22] px-4 py-2 text-xs font-bold text-[#FCFBF7] transition hover:bg-[#2C353D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C85A2E] disabled:opacity-50 cursor-pointer"
                  >
                    {savingProfile && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    <span>Simpan Perubahan Profil</span>
                  </button>
                </div>
              </form>

              <div className="border-t border-[#171D22]/15 pt-5">
                <h3 className="font-display mb-3 flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.05em] text-[#4A5259]">
                  <KeyRound className="h-3.5 w-3.5 text-[#B95629]" />
                  <span>Keamanan Kata Sandi</span>
                </h3>

                {isGoogleAccount ? (
                  <div className="rounded-[5px] border border-[#171D22]/20 bg-[#F5F2EB] p-3.5 text-xs text-[#4A5259]">
                    <p className="font-body m-0">
                      Akun Anda terhubung melalui Google Sign-In. Pengelolaan kata sandi mengikuti pengaturan keamanan akun Google Anda.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleChangePassword} className="space-y-3.5">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="font-display mb-1.5 block text-xs font-bold text-[#171D22]">
                          Kata Sandi Saat Ini
                        </label>
                        <input
                          type="password"
                          required
                          value={oldPassword}
                          onChange={(e) => setOldPassword(e.target.value)}
                          className="font-body w-full rounded-[5px] border border-[#171D22]/25 bg-[#FFFFFF] px-3 py-2 text-xs text-[#171D22] caret-[#B95629] focus:border-[#171D22] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#C85A2E]"
                        />
                      </div>
                      <div>
                        <label className="font-display mb-1.5 block text-xs font-bold text-[#171D22]">
                          Kata Sandi Baru
                        </label>
                        <input
                          type="password"
                          required
                          minLength={6}
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          className="font-body w-full rounded-[5px] border border-[#171D22]/25 bg-[#FFFFFF] px-3 py-2 text-xs text-[#171D22] caret-[#B95629] focus:border-[#171D22] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#C85A2E]"
                        />
                      </div>
                      <div>
                        <label className="font-display mb-1.5 block text-xs font-bold text-[#171D22]">
                          Ulangi Sandi Baru
                        </label>
                        <input
                          type="password"
                          required
                          minLength={6}
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          className="font-body w-full rounded-[5px] border border-[#171D22]/25 bg-[#FFFFFF] px-3 py-2 text-xs text-[#171D22] caret-[#B95629] focus:border-[#171D22] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#C85A2E]"
                        />
                      </div>
                    </div>
                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={savingPassword}
                        className="font-display inline-flex items-center gap-1.5 rounded-[5px] border border-[#171D22]/30 bg-[#F5F2EB] px-4 py-2 text-xs font-bold text-[#171D22] transition hover:bg-[#EDE8DC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C85A2E] disabled:opacity-50 cursor-pointer"
                      >
                        {savingPassword && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                        <span>Perbarui Kata Sandi</span>
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: PAKET & TAGIHAN */}
          {activeTab === 'billing' && (
            <div className="space-y-6">
              <div>
                <div className="mb-2.5 flex items-center justify-between">
                  <h3 className="font-display text-xs font-bold uppercase tracking-[0.05em] text-[#4A5259]">
                    Status Paket &amp; Kuota Pohon Anda
                  </h3>
                </div>

                {trees.length === 0 ? (
                  <p className="font-body rounded-[5px] border border-[#171D22]/15 bg-[#F5F2EB] p-4 text-xs text-[#4A5259]">
                    Anda belum memiliki pohon keluarga.
                  </p>
                ) : (
                  <div className="divide-y divide-[#171D22]/15 overflow-hidden rounded-[6px] border border-[#171D22]/25 bg-[#FCFBF7]">
                    {trees.map((t) => {
                      const isExpiredTree = Boolean(t.is_expired) || t.membership_status === 'EXPIRED';
                      const isPaid = t.membership_plan && t.membership_plan !== 'FREE';
                      const expiryDisplay = !isPaid
                        ? 'Gratis Selamanya'
                        : t.membership_status === 'LIFETIME'
                        ? 'Aktif Selamanya'
                        : t.membership_expires_at
                        ? `${isExpiredTree ? 'Habis' : 's.d.'} ${formatDateId(t.membership_expires_at)}`
                        : 'Aktif';

                      return (
                        <div
                          key={t.id}
                          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5"
                        >
                          <div className="min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-display truncate text-xs font-bold text-[#171D22]">
                                {t.nama_silsilah}
                              </span>
                              <span
                                className={`font-display rounded-[4px] px-2 py-0.5 text-[10px] font-bold uppercase ${
                                  isExpiredTree
                                    ? 'bg-[#D97706] text-[#FCFBF7]'
                                    : t.membership_plan === 'DINASTI'
                                    ? 'bg-[#B95629] text-[#FCFBF7]'
                                    : t.membership_plan === 'KELUARGA_BESAR'
                                    ? 'bg-[#171D22] text-[#FCFBF7]'
                                    : 'bg-[#EDE8DC] text-[#171D22]'
                                }`}
                              >
                                {isExpiredTree ? `${getPlanLabel(t)} · Kedaluwarsa` : getPlanLabel(t)}
                              </span>
                              <span className="font-body text-[11px] text-[#4A5259]">
                                · {getRoleLabel(t.role)}
                              </span>
                            </div>
                            <p className="font-body tabular-nums text-[11px] text-[#4A5259]">
                              Anggota: <strong className="text-[#171D22]">{t.total_members ?? '-'} / {t.max_members || 30}</strong> ·
                              Kolaborator: <strong className="text-[#171D22]">{t.collaborator_count ?? 0} / {t.max_collaborators || 1}</strong> ·
                              Batas Pohon: <strong className="text-[#171D22]">{t.max_trees || 1}</strong> ·
                              Masa aktif: <strong className={isExpiredTree ? 'text-[#B45309]' : 'text-[#171D22]'}>{expiryDisplay}</strong>
                            </p>
                          </div>

                          {t.role === 'ADMIN_UTAMA' && onOpenUpgrade && (
                            <button
                              type="button"
                              onClick={() => {
                                if (currentTree?.id !== t.id) onSelectTree?.(t);
                                onOpenUpgrade();
                              }}
                              className="font-display shrink-0 inline-flex items-center gap-1.5 rounded-[5px] bg-[#B95629] px-3 py-1.5 text-[11px] font-bold text-[#FCFBF7] transition hover:bg-[#9E4720] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C85A2E] cursor-pointer"
                            >
                              <Crown className="h-3 w-3" />
                              <span>{isPaid ? 'Perpanjang / Upgrade' : 'Upgrade Paket'}</span>
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* User Transaction History */}
              <div>
                <div className="mb-2.5 flex items-center justify-between">
                  <h3 className="font-display text-xs font-bold uppercase tracking-[0.05em] text-[#4A5259]">
                    Riwayat Transaksi Pembayaran
                  </h3>
                  <button
                    type="button"
                    onClick={loadTransactions}
                    disabled={loadingTransactions}
                    className="font-display inline-flex items-center gap-1 text-[11px] font-bold text-[#B95629] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C85A2E] cursor-pointer"
                  >
                    <RefreshCw className={`h-3 w-3 ${loadingTransactions ? 'animate-spin' : ''}`} />
                    <span>Muat Ulang</span>
                  </button>
                </div>

                {loadingTransactions && transactions.length === 0 ? (
                  <div className="flex items-center justify-center gap-2 rounded-[5px] border border-[#171D22]/15 bg-[#F5F2EB] p-6 text-xs text-[#4A5259]">
                    <Loader2 className="h-4 w-4 animate-spin text-[#B95629]" />
                    <span className="font-body">Memuat riwayat transaksi...</span>
                  </div>
                ) : transactions.length === 0 ? (
                  <div className="rounded-[5px] border border-[#171D22]/15 bg-[#F5F2EB] p-5 text-center text-xs text-[#4A5259]">
                    <p className="font-body m-0">Belum ada riwayat transaksi pembayaran pada akun ini.</p>
                  </div>
                ) : (
                  <div className="rounded-[6px] border border-[#171D22]/25 bg-[#FCFBF7]">
                    {/* Mobile Compact Stacked Ledger */}
                    <div className="divide-y divide-[#171D22]/15 sm:hidden">
                      {transactions.map((tx) => {
                        const isPending = tx.status === 'PENDING';
                        const isSuccess = tx.status === 'SUCCESS';
                        const methodLabel = formatChannelLabel(tx.payment_method);
                        return (
                          <div key={tx.id} className="space-y-1.5 p-3.5 text-xs">
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <p className="font-display font-bold text-[#171D22]">
                                  {tx.nama_paket || tx.kode_paket || 'Paket Silsilah'}
                                </p>
                                <p className="font-body truncate text-[11px] text-[#4A5259]">
                                  {tx.nama_silsilah || '-'}
                                </p>
                              </div>
                              <span
                                className={`font-display shrink-0 rounded-[4px] px-2 py-0.5 text-[10px] font-bold uppercase ${
                                  isSuccess
                                    ? 'bg-[#ECFDF5] text-[#047857]'
                                    : isPending
                                    ? 'bg-[#FEF7EC] text-[#B45309]'
                                    : 'bg-[#FFF1F2] text-[#BE123C]'
                                }`}
                              >
                                {isSuccess ? 'Lunas' : isPending ? 'Menunggu' : 'Gagal'}
                              </span>
                            </div>
                            <div className="flex items-center justify-between gap-2 pt-0.5">
                              <span className="font-mono text-[10px] text-[#4A5259] truncate">
                                {tx.merchant_order_id}
                              </span>
                              <span className="font-display tabular-nums font-bold text-[#171D22] shrink-0">
                                {formatRupiah(tx.amount)}
                              </span>
                            </div>
                            <div className="flex items-center justify-between gap-2 text-[11px] text-[#4A5259]">
                              <span>
                                {methodLabel} · {formatDateId(tx.paid_at || tx.created_at)}
                              </span>
                              {isPending && (
                                <button
                                  type="button"
                                  disabled={checkingOrderId === tx.merchant_order_id}
                                  onClick={() => handleCheckTransaction(tx.merchant_order_id)}
                                  className="font-display inline-flex items-center gap-1 rounded-[4px] border border-[#171D22]/25 bg-[#F5F2EB] px-2 py-0.5 text-[10px] font-bold text-[#171D22] hover:bg-[#EDE8DC] cursor-pointer"
                                >
                                  <RefreshCw
                                    className={`h-2.5 w-2.5 ${
                                      checkingOrderId === tx.merchant_order_id ? 'animate-spin' : ''
                                    }`}
                                  />
                                  <span>Cek Status</span>
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Desktop Table */}
                    <div className="hidden sm:block overflow-x-auto">
                      <table className="w-full min-w-[540px] border-collapse text-left text-xs">
                        <thead>
                          <tr className="border-b border-[#171D22]/15 bg-[#F5F2EB] font-display text-[10px] uppercase tracking-[0.05em] text-[#4A5259]">
                            <th className="px-3.5 py-2.5">Nomor Pesanan</th>
                            <th className="px-3.5 py-2.5">Pohon &amp; Paket</th>
                            <th className="px-3.5 py-2.5">Kanal</th>
                            <th className="px-3.5 py-2.5 text-right">Nominal</th>
                            <th className="px-3.5 py-2.5">Status</th>
                            <th className="px-3.5 py-2.5 text-right">Tanggal</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#171D22]/10 font-body">
                          {transactions.map((tx) => {
                            const isPending = tx.status === 'PENDING';
                            const isSuccess = tx.status === 'SUCCESS';
                            const methodLabel = formatChannelLabel(tx.payment_method);
                            return (
                              <tr key={tx.id} className="hover:bg-[#F5F2EB]/60">
                                <td className="px-3.5 py-2.5 font-mono text-[11px] font-bold text-[#171D22]">
                                  {tx.merchant_order_id}
                                </td>
                                <td className="px-3.5 py-2.5">
                                  <p className="font-display font-semibold text-[#171D22]">
                                    {tx.nama_paket || tx.kode_paket || 'Paket Silsilah'}
                                  </p>
                                  <p className="text-[11px] text-[#4A5259]">{tx.nama_silsilah || '-'}</p>
                                </td>
                                <td className="px-3.5 py-2.5 text-[#4A5259]">{methodLabel}</td>
                                <td className="px-3.5 py-2.5 text-right font-display tabular-nums font-bold text-[#171D22]">
                                  {formatRupiah(tx.amount)}
                                </td>
                                <td className="px-3.5 py-2.5">
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <span
                                      className={`font-display inline-flex rounded-[4px] px-2 py-0.5 text-[10px] font-bold uppercase ${
                                        isSuccess
                                          ? 'bg-[#ECFDF5] text-[#047857]'
                                          : isPending
                                          ? 'bg-[#FEF7EC] text-[#B45309]'
                                          : 'bg-[#FFF1F2] text-[#BE123C]'
                                      }`}
                                    >
                                      {isSuccess ? 'Lunas' : isPending ? 'Menunggu' : 'Gagal'}
                                    </span>
                                    {isPending && (
                                      <button
                                        type="button"
                                        disabled={checkingOrderId === tx.merchant_order_id}
                                        onClick={() => handleCheckTransaction(tx.merchant_order_id)}
                                        className="font-display inline-flex items-center gap-1 rounded-[4px] border border-[#171D22]/25 bg-[#F5F2EB] px-1.5 py-0.5 text-[10px] font-bold text-[#171D22] hover:bg-[#EDE8DC] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#C85A2E] cursor-pointer"
                                      >
                                        <RefreshCw
                                          className={`h-2.5 w-2.5 ${
                                            checkingOrderId === tx.merchant_order_id ? 'animate-spin' : ''
                                          }`}
                                        />
                                        <span>Cek</span>
                                      </button>
                                    )}
                                  </div>
                                </td>
                                <td className="px-3.5 py-2.5 text-right tabular-nums text-[11px] text-[#4A5259]">
                                  {formatDateId(tx.paid_at || tx.created_at)}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: DAFTAR POHON */}
          {activeTab === 'trees' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xs font-bold uppercase tracking-[0.05em] text-[#4A5259]">
                  Pohon Keluarga yang Anda Kelola atau Ikuti
                </h3>
              </div>

              {trees.length === 0 ? (
                <p className="font-body rounded-[5px] border border-[#171D22]/15 bg-[#F5F2EB] p-4 text-xs text-[#4A5259]">
                  Belum ada pohon keluarga terdaftar.
                </p>
              ) : (
                <div className="divide-y divide-[#171D22]/15 overflow-hidden rounded-[6px] border border-[#171D22]/25 bg-[#FCFBF7]">
                  {trees.map((t) => {
                    const isCurrent = currentTree?.id === t.id;
                    return (
                      <div
                        key={t.id}
                        className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 ${
                          isCurrent ? 'bg-[#F5F2EB]' : ''
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-display truncate text-xs font-bold text-[#171D22]">
                              {t.nama_silsilah}
                            </span>
                            {isCurrent && (
                              <span className="font-display rounded-[4px] bg-[#171D22] px-1.5 py-0.5 text-[10px] font-bold text-[#FCFBF7]">
                                Aktif di Kanvas
                              </span>
                            )}
                            <span className="font-display rounded-[4px] border border-[#171D22]/20 bg-[#FCFBF7] px-1.5 py-0.5 text-[10px] font-semibold text-[#4A5259]">
                              {getRoleLabel(t.role)}
                            </span>
                          </div>
                          <p className="font-body mt-1 tabular-nums text-[11px] text-[#4A5259]">
                            {getPlanLabel(t)} · Anggota: {t.total_members ?? '-'} / {t.max_members || 30}
                          </p>
                        </div>

                        {!isCurrent && (
                          <button
                            type="button"
                            onClick={() => {
                              onSelectTree?.(t);
                              onClose();
                            }}
                            className="font-display inline-flex shrink-0 items-center gap-1.5 rounded-[5px] border border-[#171D22]/30 bg-[#FCFBF7] px-3 py-1.5 text-xs font-bold text-[#171D22] transition hover:bg-[#EDE8DC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C85A2E] cursor-pointer"
                          >
                            <span>Buka Kanvas</span>
                            <ExternalLink className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: UNDANGAN TERKIRIM */}
          {activeTab === 'invitations' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xs font-bold uppercase tracking-[0.05em] text-[#4A5259]">
                  Riwayat Undangan Kolaborator yang Anda Kirim
                </h3>
              </div>

              {loadingInvitations ? (
                <div className="flex items-center justify-center gap-2 rounded-[5px] border border-[#171D22]/15 bg-[#F5F2EB] p-6 text-xs text-[#4A5259]">
                  <Loader2 className="h-4 w-4 animate-spin text-[#B95629]" />
                  <span className="font-body">Memuat daftar undangan...</span>
                </div>
              ) : invitations.length === 0 ? (
                <div className="rounded-[5px] border border-[#171D22]/15 bg-[#F5F2EB] p-5 text-center text-xs text-[#4A5259]">
                  <p className="font-body m-0">Anda belum pernah mengirimkan undangan kolaborator.</p>
                </div>
              ) : (
                <div className="divide-y divide-[#171D22]/15 overflow-hidden rounded-[6px] border border-[#171D22]/25 bg-[#FCFBF7]">
                  {invitations.map((inv) => {
                    const statusLabel =
                      inv.status === 'ACCEPTED'
                        ? 'Diterima'
                        : inv.status === 'REVOKED'
                        ? 'Dibatalkan'
                        : 'Menunggu';
                    return (
                      <div key={inv.id} className="flex items-center justify-between gap-3 p-3.5 text-xs">
                        <div className="min-w-0">
                          <p className="font-display truncate font-bold text-[#171D22]">
                            {inv.invitee_email || inv.email_tujuan || inv.email}
                          </p>
                          <p className="font-body mt-0.5 text-[11px] text-[#4A5259]">
                            {inv.nama_silsilah || 'Pohon Keluarga'} · Peran:{' '}
                            <strong className="text-[#171D22]">{getRoleLabel(inv.role)}</strong>
                          </p>
                        </div>
                        <span
                          className={`font-display shrink-0 rounded-[4px] px-2 py-0.5 text-[10px] font-bold uppercase ${
                            inv.status === 'ACCEPTED'
                              ? 'bg-[#ECFDF5] text-[#047857]'
                              : inv.status === 'REVOKED'
                              ? 'bg-[#FFF1F2] text-[#BE123C]'
                              : 'bg-[#FEF7EC] text-[#B45309]'
                          }`}
                        >
                          {statusLabel}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Sticky Footer */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t-[1.25px] border-[#171D22] bg-[#F5F2EB] px-5 py-3.5">
          <div className="flex flex-wrap items-center gap-2">
            {onOpenFeedback && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenFeedback();
                }}
                className="font-display inline-flex items-center gap-1.5 rounded-[5px] border border-[#171D22]/25 bg-[#FCFBF7] px-3 py-1.5 text-xs font-bold text-[#171D22] transition hover:bg-[#EDE8DC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C85A2E] cursor-pointer"
              >
                <MessageSquarePlus className="h-3.5 w-3.5 text-[#B95629]" />
                <span>Kirim Masukan</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                onClose();
                onLogout?.();
              }}
              className="font-display inline-flex items-center gap-1.5 rounded-[5px] border border-[#BE123C]/35 bg-[#FFF1F2] px-3 py-1.5 text-xs font-bold text-[#BE123C] transition hover:bg-[#FFE4E6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C85A2E] cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Keluar Sesi</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="font-display rounded-[5px] bg-[#171D22] px-4 py-1.5 text-xs font-bold text-[#FCFBF7] transition hover:bg-[#2C353D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C85A2E] cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
