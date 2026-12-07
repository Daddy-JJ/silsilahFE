import React, { useState, useEffect } from 'react';
import {
  Check,
  CheckCircle2,
  Crown,
  CreditCard,
  Loader2,
  QrCode,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Users,
  GitBranch,
  X,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';
import { api } from '../services/api';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';

const OFFICIAL_PLANS_FALLBACK = [
  {
    id: '22222222-2222-4222-8222-222222222222',
    kode_paket: 'KELUARGA_BESAR',
    nama_paket: 'Paket Keluarga Besar',
    deskripsi: 'Ideal untuk merangkai trah keluarga besar dengan kolaborasi dua lapis.',
    target_max_members: 100,
    target_max_trees: 2,
    target_max_collaborators: 3,
    harga_normal: 67000,
    harga_promo: null,
    is_promo_active: false,
    promo_badge: 'POPULER',
  },
  {
    id: '33333333-3333-4333-8333-333333333333',
    kode_paket: 'DINASTI',
    nama_paket: 'Paket Dinasti',
    deskripsi: 'Kapasitas penuh himpunan bani lintas generasi hingga ratusan anggota.',
    target_max_members: 200,
    target_max_trees: 4,
    target_max_collaborators: 5,
    harga_normal: 99000,
    harga_promo: null,
    is_promo_active: false,
    promo_badge: 'TERBAIK',
  },
];

const PAYMENT_CHANNELS = [
  {
    code: 'SP',
    title: 'QRIS & E-Wallet',
    subtitle: 'QRIS Nasional, OVO, DANA, ShopeePay, LinkAja',
    icon: QrCode,
  },
  {
    code: 'VA',
    title: 'Transfer Virtual Account',
    subtitle: 'VA BCA, Mandiri, BRI, BNI, Bank Permata',
    icon: CreditCard,
  },
];

function formatRupiah(amount) {
  return `Rp ${Number(amount || 0).toLocaleString('id-ID')}`;
}

function getEffectivePrice(plan) {
  if (!plan) return 0;
  if (plan.is_promo_active && plan.harga_promo !== null && plan.harga_promo !== undefined) {
    return Number(plan.harga_promo);
  }
  return Number(plan.harga_normal || 0);
}

function loadDuitkuScript(env = 'production') {
  return new Promise((resolve) => {
    if (typeof window === 'undefined') return resolve(null);
    const targetSrc =
      env === 'production'
        ? 'https://app-prod.duitku.com/lib/js/duitku.js'
        : 'https://app-sandbox.duitku.com/lib/js/duitku.js';

    const getSdk = () => window.checkout || window.duitku;
    const scripts = Array.from(document.querySelectorAll('script'));
    const existing = scripts.find((s) => s.src && s.src.includes('duitku.js'));

    if (existing && existing.src === targetSrc && getSdk()) {
      if (!window.duitku && window.checkout) window.duitku = window.checkout;
      return resolve(getSdk());
    }

    if (existing) {
      existing.remove();
      delete window.duitku;
      delete window.checkout;
    }

    const script = document.createElement('script');
    script.src = targetSrc;
    script.async = true;
    script.onload = () => {
      if (!window.duitku && window.checkout) window.duitku = window.checkout;
      resolve(getSdk());
    };
    script.onerror = () => resolve(null);
    document.head.appendChild(script);
  });
}

export default function UpgradePlanModal({
  isOpen,
  onClose,
  currentTree,
  onUpgradeSuccess,
  showNotification,
}) {
  useBodyScrollLock(isOpen);

  const [plans, setPlans] = useState(OFFICIAL_PLANS_FALLBACK);
  const [isLoadingPlans, setIsLoadingPlans] = useState(false);
  const [selectedPlanId, setSelectedPlanId] = useState(OFFICIAL_PLANS_FALLBACK[0].id);
  const [selectedMethod, setSelectedMethod] = useState('SP');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCheckingStatus, setIsCheckingStatus] = useState(false);
  const [isSimulating, setIsSimulating] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [pendingTx, setPendingTx] = useState(null);

  useEffect(() => {
    if (!isOpen) return;
    setErrorMsg('');
    setPendingTx(null);
    let cancelled = false;

    const loadPlans = async () => {
      setIsLoadingPlans(true);
      try {
        const res = await api.payments.getPlans();
        if (!cancelled && res.success && Array.isArray(res.data)) {
          const paidPlans = res.data.filter(
            (p) => p.kode_paket !== 'FREE' && Number(p.harga_normal || 0) > 0
          );
          if (paidPlans.length > 0) {
            setPlans(paidPlans);
            const activeCode = currentTree?.membership_plan;
            const suggested =
              paidPlans.find((p) => p.kode_paket === (activeCode === 'KELUARGA_BESAR' ? 'DINASTI' : 'KELUARGA_BESAR')) ||
              paidPlans[0];
            setSelectedPlanId(suggested.id);
          }
        }
      } catch {
        // Pertahankan fallback resmi dengan UUID DB yang valid
      } finally {
        if (!cancelled) setIsLoadingPlans(false);
      }
    };

    loadPlans();
    return () => {
      cancelled = true;
    };
  }, [isOpen, currentTree?.membership_plan]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen && !isSubmitting && !isSimulating) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isSubmitting, isSimulating, onClose]);

  if (!isOpen) return null;

  const isTreeAdmin = currentTree?.role === 'ADMIN_UTAMA';
  const selectedPlan = plans.find((p) => p.id === selectedPlanId) || plans[0];
  const finalAmount = getEffectivePrice(selectedPlan);

  const currentPlanLabel =
    currentTree?.plan_name ||
    (currentTree?.membership_plan === 'DINASTI'
      ? 'Paket Dinasti'
      : currentTree?.membership_plan === 'KELUARGA_BESAR'
      ? 'Paket Keluarga Besar'
      : 'Dasar Gratis');

  const currentExpiryText = (() => {
    if (!currentTree || currentTree.membership_plan === 'FREE') return 'Gratis Selamanya';
    if (currentTree.membership_status === 'LIFETIME') return 'Aktif Selamanya';
    const raw = currentTree.membership_expires_at || currentTree.subscription_expires_at;
    if (!raw) return currentTree.is_expired ? 'Kedaluwarsa' : 'Aktif';
    const d = new Date(raw);
    if (Number.isNaN(d.getTime())) return 'Aktif';
    const formatted = d.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
    return currentTree.is_expired || currentTree.membership_status === 'EXPIRED'
      ? `Kedaluwarsa (${formatted})`
      : `Berlaku s.d. ${formatted}`;
  })();

  const handleVerifyStatus = async (merchantOrderId, silent = false) => {
    if (!merchantOrderId) return;
    setIsCheckingStatus(true);
    setErrorMsg('');
    try {
      const res = await api.payments.getTransactionStatus(merchantOrderId);
      if (res.success && res.data) {
        if (res.data.status === 'SUCCESS') {
          if (typeof window !== 'undefined') {
            sessionStorage.removeItem('silsilah_pending_order');
          }
          await onUpgradeSuccess?.();
          showNotification?.('Pembayaran terkonfirmasi! Kuota pohon telah ditingkatkan.');
          onClose();
        } else if (res.data.status === 'FAILED') {
          if (typeof window !== 'undefined') {
            sessionStorage.removeItem('silsilah_pending_order');
          }
          setErrorMsg('Transaksi pembayaran dibatalkan atau kedaluwarsa. Silakan buat transaksi baru.');
          setPendingTx(null);
        } else if (!silent) {
          showNotification?.(
            'Pembayaran masih menunggu konfirmasi dari bank/e-wallet. Coba periksa beberapa saat lagi.',
            'error'
          );
        }
      }
    } catch (err) {
      if (!silent) {
        setErrorMsg(err.message || 'Gagal memeriksa status transaksi.');
      }
    } finally {
      setIsCheckingStatus(false);
    }
  };

  const handleStartCheckout = async () => {
    if (!currentTree?.id || !selectedPlan?.id) return;
    if (!isTreeAdmin) {
      setErrorMsg('Hanya Admin Utama pohon ini yang dapat memproses pembayaran paket.');
      return;
    }

    setErrorMsg('');
    setIsSubmitting(true);

    try {
      const res = await api.payments.inquiry({
        treeId: currentTree.id,
        planId: selectedPlan.id,
        paymentMethod: selectedMethod,
        returnUrl: typeof window !== 'undefined' ? window.location.origin : undefined,
      });

      if (!res.success || !res.data) {
        throw new Error(res.message || 'Gagal membuat tagihan pembayaran.');
      }

      const data = res.data;
      if (typeof window !== 'undefined' && data.merchantOrderId) {
        sessionStorage.setItem('silsilah_pending_order', data.merchantOrderId);
      }

      const txInfo = {
        merchantOrderId: data.merchantOrderId,
        reference: data.reference,
        paymentUrl: data.paymentUrl,
        amount: data.amount ?? finalAmount,
        paymentMethod: selectedMethod,
        isSimulator: Boolean(data.isSimulator),
        planName: data.plan?.nama_paket || selectedPlan.nama_paket,
      };
      setPendingTx(txInfo);

      if (data.isSimulator) {
        showNotification?.('Faktur simulasi lokal siap diverifikasi.');
        return;
      }

      await loadDuitkuScript(data.environment || 'production');

      const checkoutHandlers = {
        defaultLanguage: 'id',
        successEvent: () => {
          handleVerifyStatus(data.merchantOrderId, true);
        },
        pendingEvent: () => {
          showNotification?.('Selesaikan pembayaran Anda, lalu klik Periksa Status.');
        },
        errorEvent: () => {
          setErrorMsg('Pembayaran gagal diproses oleh penyedia pembayaran.');
        },
        closeEvent: () => {
          handleVerifyStatus(data.merchantOrderId, true);
        },
      };

      if (typeof window !== 'undefined' && window.checkout?.process && data.reference) {
        window.checkout.process(data.reference, checkoutHandlers);
      } else if (typeof window !== 'undefined' && window.duitku?.run && data.reference) {
        try {
          window.duitku.run(data.reference, checkoutHandlers);
        } catch {
          window.duitku.run(data.reference);
        }
      } else if (data.paymentUrl) {
        window.open(data.paymentUrl, '_blank', 'noopener,noreferrer');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Terjadi kesalahan saat memulai transaksi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSimulateLocal = async (resultCode) => {
    if (!pendingTx?.merchantOrderId) return;
    setIsSimulating(true);
    setErrorMsg('');
    try {
      const res = await api.payments.simulatePayment(pendingTx.merchantOrderId, resultCode);
      if (resultCode === '00' && res.success) {
        await handleVerifyStatus(pendingTx.merchantOrderId, false);
      } else {
        if (typeof window !== 'undefined') {
          sessionStorage.removeItem('silsilah_pending_order');
        }
        setPendingTx(null);
        showNotification?.(res.message || 'Transaksi simulasi dibatalkan.', 'error');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Gagal menjalankan simulasi pembayaran.');
    } finally {
      setIsSimulating(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#171D22]/60 p-3 sm:p-4 overflow-y-auto"
      onClick={() => !isSubmitting && !isSimulating && onClose()}
      role="dialog"
      aria-modal="true"
      aria-label="Pilih Paket dan Pembayaran Silsilah"
    >
      <div
        className="w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden rounded-[6px] border-[1.5px] border-[#171D22] bg-[#FCFBF7] shadow-[0_24px_48px_-16px_rgba(23,29,34,0.3)] animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex shrink-0 items-center justify-between border-b-[1.25px] border-[#171D22] bg-[#F5F2EB] px-5 py-4">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[5px] border border-[#171D22] bg-[#FCFBF7] text-[#B95629]">
              <Crown className="h-4.5 w-4.5" />
            </span>
            <div className="min-w-0">
              <h2 className="font-display truncate text-base sm:text-lg font-bold tracking-tight text-[#171D22]">
                Paket &amp; Kapasitas Pohon Keluarga
              </h2>
              <p className="font-body truncate text-xs text-[#4A5259]">
                Pohon: <strong className="text-[#171D22]">{currentTree?.nama_silsilah || '-'}</strong>
                <span className="hidden sm:inline"> · {currentPlanLabel} ({currentExpiryText})</span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting || isSimulating}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[5px] border border-[#171D22]/20 bg-[#FCFBF7] text-[#171D22] transition hover:bg-[#EDE8DC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C85A2E] disabled:opacity-50 cursor-pointer"
            aria-label="Tutup dialog paket"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {errorMsg && (
            <div className="flex items-start gap-2.5 rounded-[5px] border border-[#BE123C]/40 bg-[#FFF1F2] p-3.5 text-xs text-[#9F1239]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#BE123C]" />
              <p className="font-body m-0">{errorMsg}</p>
            </div>
          )}

          {!isTreeAdmin && (
            <div className="flex items-start gap-2.5 rounded-[5px] border border-[#D97706]/40 bg-[#FEF7EC] p-3.5 text-xs text-[#92400E]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" />
              <p className="font-body m-0">
                Anda masuk sebagai Kontributor/Pembaca pada pohon ini. Hanya Admin Utama yang dapat meningkatkan atau memperpanjang paket.
              </p>
            </div>
          )}

          {/* Active Tree Capacity Summary Strip */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 rounded-[5px] border border-[#171D22]/20 bg-[#F5F2EB] p-3.5 text-xs">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-[#B95629] shrink-0" />
              <div>
                <p className="font-body text-[11px] text-[#4A5259]">Kapasitas Anggota Saat Ini</p>
                <p className="font-display tabular-nums font-bold text-[#171D22]">
                  {currentTree?.total_members ?? '-'} / {currentTree?.max_members || 30} Jiwa
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <GitBranch className="h-4 w-4 text-[#B95629] shrink-0" />
              <div>
                <p className="font-body text-[11px] text-[#4A5259]">Batas Pohon Paralel</p>
                <p className="font-display tabular-nums font-bold text-[#171D22]">
                  Maks. {currentTree?.max_trees || 1} Pohon Keluarga
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-[#047857] shrink-0" />
              <div>
                <p className="font-body text-[11px] text-[#4A5259]">Kuota Kolaborator</p>
                <p className="font-display tabular-nums font-bold text-[#171D22]">
                  Maks. {currentTree?.max_collaborators || 1} Akun Terundang
                </p>
              </div>
            </div>
          </div>

          {pendingTx ? (
            /* Step 2: Pending Transaction / Local Simulation Verification */
            <div className="divide-y divide-[#171D22]/15 rounded-[6px] border-[1.25px] border-[#171D22] bg-[#FCFBF7]">
              <div className="flex flex-wrap items-start justify-between gap-3 bg-[#F5F2EB] p-4 sm:px-5">
                <div>
                  <h3 className="font-display text-sm font-bold text-[#171D22]">
                    {pendingTx.isSimulator
                      ? 'Simulasi Checkout Gateway Lokal'
                      : 'Menunggu Penyelesaian Pembayaran'}
                  </h3>
                  <p className="font-body mt-0.5 text-xs text-[#4A5259]">
                    Nomor Pesanan:{' '}
                    <code className="font-mono font-bold text-[#171D22]">
                      {pendingTx.merchantOrderId}
                    </code>
                  </p>
                </div>
                <span className="font-display tabular-nums rounded-[4px] border border-[#D97706] bg-[#FEF7EC] px-2.5 py-1 text-xs font-bold text-[#92400E]">
                  {formatRupiah(pendingTx.amount)}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-[#171D22]/15 text-xs">
                <div className="p-4 sm:px-5">
                  <p className="font-body text-[#4A5259]">Paket Pilihan</p>
                  <p className="font-display mt-0.5 font-bold text-[#171D22]">{pendingTx.planName}</p>
                </div>
                <div className="p-4 sm:px-5">
                  <p className="font-body text-[#4A5259]">Kanal Pembayaran</p>
                  <p className="font-display mt-0.5 font-bold text-[#171D22]">
                    {pendingTx.paymentMethod === 'VA' ? 'Transfer Virtual Account (VA)' : 'QRIS & E-Wallet'}
                  </p>
                </div>
              </div>

              {pendingTx.isSimulator ? (
                <div className="space-y-3 bg-[#FDF2ED]/55 p-4 sm:px-5 text-xs">
                  <div className="flex items-start gap-2.5">
                    <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#B95629]" />
                    <p className="font-body m-0 text-[#171D22]">
                      Mode simulasi aktif untuk pengujian lokal. Pilih hasil transaksi di bawah untuk menguji aktivasi kuota paket Anda secara langsung.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      disabled={isSimulating || isCheckingStatus}
                      onClick={() => handleSimulateLocal('00')}
                      className="font-display inline-flex items-center gap-1.5 rounded-[5px] bg-[#047857] px-4 py-2 text-xs font-bold text-[#FCFBF7] transition hover:bg-[#065F46] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C85A2E] disabled:opacity-50 cursor-pointer"
                    >
                      {isSimulating ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      )}
                      <span>Simulasikan Pembayaran Berhasil</span>
                    </button>
                    <button
                      type="button"
                      disabled={isSimulating || isCheckingStatus}
                      onClick={() => handleSimulateLocal('01')}
                      className="font-display inline-flex items-center gap-1.5 rounded-[5px] border border-[#BE123C]/40 bg-[#FFF1F2] px-3.5 py-2 text-xs font-bold text-[#BE123C] transition hover:bg-[#FFE4E6] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C85A2E] disabled:opacity-50 cursor-pointer"
                    >
                      <span>Simulasikan Dibatalkan</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPendingTx(null)}
                      className="font-display ml-auto rounded-[5px] border border-[#171D22]/25 bg-[#F5F2EB] px-3 py-2 text-xs font-bold text-[#171D22] hover:bg-[#EDE8DC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C85A2E] cursor-pointer"
                    >
                      Ganti Paket / Metode
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-2 p-4 sm:px-5">
                  {pendingTx.paymentUrl && (
                    <a
                      href={pendingTx.paymentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-display inline-flex items-center gap-1.5 rounded-[5px] bg-[#B95629] px-4 py-2 text-xs font-bold text-[#FCFBF7] transition hover:bg-[#9E4720] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C85A2E]"
                    >
                      <span>Buka Halaman Pembayaran</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                  <button
                    type="button"
                    disabled={isCheckingStatus}
                    onClick={() => handleVerifyStatus(pendingTx.merchantOrderId, false)}
                    className="font-display inline-flex items-center gap-1.5 rounded-[5px] border border-[#171D22]/30 bg-[#FCFBF7] px-3.5 py-2 text-xs font-bold text-[#171D22] transition hover:bg-[#EDE8DC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C85A2E] cursor-pointer"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${isCheckingStatus ? 'animate-spin' : ''}`} />
                    <span>Periksa Status Pembayaran</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPendingTx(null)}
                    className="font-display ml-auto rounded-[5px] border border-[#171D22]/25 bg-[#FCFBF7] px-3 py-2 text-xs font-semibold text-[#4A5259] hover:text-[#171D22] cursor-pointer"
                  >
                    Kembali
                  </button>
                </div>
              )}
            </div>
          ) : (
            /* Step 1: Select Plan + Payment Method */
            <>
              <div>
                <div className="mb-2.5 flex items-center justify-between">
                  <h3 className="font-display text-xs font-bold uppercase tracking-[0.05em] text-[#4A5259]">
                    Pilih Paket Tahunan
                  </h3>
                  {isLoadingPlans && (
                    <span className="inline-flex items-center gap-1 text-[11px] text-[#4A5259]">
                      <Loader2 className="h-3 w-3 animate-spin" />
                      <span>Memuat paket terbaru...</span>
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {plans.map((plan) => {
                    const isSelected = selectedPlan?.id === plan.id;
                    const effectivePrice = getEffectivePrice(plan);
                    const hasPromo =
                      Boolean(plan.is_promo_active) &&
                      plan.harga_promo !== null &&
                      Number(plan.harga_promo) < Number(plan.harga_normal);
                    const isCurrentPlan =
                      currentTree?.membership_plan === plan.kode_paket && !currentTree?.is_expired;
                    const maxTrees = plan.target_max_trees || (plan.kode_paket === 'DINASTI' ? 4 : 2);
                    const maxCollabs =
                      plan.target_max_collaborators || (plan.kode_paket === 'DINASTI' ? 5 : 3);

                    return (
                      <button
                        key={plan.id}
                        type="button"
                        onClick={() => setSelectedPlanId(plan.id)}
                        className={`flex flex-col justify-between rounded-[6px] border-[1.5px] p-4 sm:p-5 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C85A2E] cursor-pointer ${
                          isSelected
                            ? 'border-[#B95629] bg-[#FCFBF7] ring-2 ring-[#B95629]/20'
                            : 'border-[#171D22]/25 bg-[#FCFBF7] hover:border-[#171D22]/60'
                        }`}
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h4 className="font-display text-base font-bold text-[#171D22]">
                              {plan.nama_paket}
                            </h4>
                            <div className="flex shrink-0 items-center gap-1.5">
                              {isCurrentPlan && (
                                <span className="font-display rounded-[4px] border border-[#047857]/35 bg-[#ECFDF5] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#047857]">
                                  Aktif
                                </span>
                              )}
                              {plan.promo_badge && (
                                <span
                                  className={`font-display rounded-[4px] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                                    hasPromo || plan.kode_paket === 'KELUARGA_BESAR'
                                      ? 'bg-[#B95629] text-[#FCFBF7]'
                                      : 'bg-[#EDE8DC] text-[#171D22]'
                                  }`}
                                >
                                  {plan.promo_badge}
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="mt-2.5 flex flex-wrap items-baseline gap-2">
                            {hasPromo && (
                              <span className="font-body tabular-nums text-xs text-[#6C747B] line-through">
                                {formatRupiah(plan.harga_normal)}
                              </span>
                            )}
                            <span className="font-display tabular-nums text-2xl font-bold text-[#171D22]">
                              {formatRupiah(effectivePrice)}
                            </span>
                            <span className="font-body text-xs text-[#4A5259]">/ tahun</span>
                          </div>

                          {plan.deskripsi && (
                            <p className="font-body mt-2 text-xs leading-relaxed text-[#4A5259]">
                              {String(plan.deskripsi).replace(/semesta pohon/gi, 'pohon keluarga')}
                            </p>
                          )}

                          <ul className="mt-3.5 space-y-2 border-t border-[#171D22]/10 pt-3 text-xs text-[#171D22]">
                            <li className="flex items-center gap-2">
                              <Check className="h-3.5 w-3.5 shrink-0 text-[#047857]" />
                              <span className="font-body">
                                Hingga <strong className="tabular-nums">{maxTrees} Pohon Keluarga</strong> paralel
                              </span>
                            </li>
                            <li className="flex items-center gap-2">
                              <Check className="h-3.5 w-3.5 shrink-0 text-[#047857]" />
                              <span className="font-body">
                                Kapasitas hingga{' '}
                                <strong className="tabular-nums">{plan.target_max_members} Anggota</strong> per pohon
                              </span>
                            </li>
                            <li className="flex items-center gap-2">
                              <Check className="h-3.5 w-3.5 shrink-0 text-[#047857]" />
                              <span className="font-body">
                                Hingga <strong className="tabular-nums">{maxCollabs} Kolaborator</strong> aktif
                              </span>
                            </li>
                            <li className="flex items-center gap-2">
                              <Check className="h-3.5 w-3.5 shrink-0 text-[#047857]" />
                              <span className="font-body">Ekspor poster PNG 2x &amp; arsip HTML offline</span>
                            </li>
                          </ul>
                        </div>

                        <div className="mt-4 flex items-center justify-between border-t border-[#171D22]/10 pt-3 text-xs">
                          <span className="font-body text-[#4A5259]">
                            {isCurrentPlan ? 'Perpanjang +1 tahun' : 'Aktifkan langsung'}
                          </span>
                          <span
                            className={`font-display font-bold ${
                              isSelected ? 'text-[#B95629]' : 'text-[#4A5259]'
                            }`}
                          >
                            {isSelected ? 'Terpilih' : 'Pilih Paket'}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Payment Method Selector: QRIS & E-Wallet vs Transfer Virtual Account */}
              <div>
                <h3 className="font-display mb-2.5 text-xs font-bold uppercase tracking-[0.05em] text-[#4A5259]">
                  Metode Pembayaran (QRIS, E-Wallet &amp; Virtual Account)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {PAYMENT_CHANNELS.map((ch) => {
                    const Icon = ch.icon;
                    const active = selectedMethod === ch.code;
                    return (
                      <button
                        key={ch.code}
                        type="button"
                        onClick={() => setSelectedMethod(ch.code)}
                        className={`flex items-start gap-3 rounded-[5px] border-[1.25px] p-3.5 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C85A2E] cursor-pointer ${
                          active
                            ? 'border-[#B95629] bg-[#F5F2EB]'
                            : 'border-[#171D22]/20 bg-[#FCFBF7] hover:border-[#171D22]/50'
                        }`}
                      >
                        <span
                          className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-[5px] border ${
                            active
                              ? 'border-[#B95629] bg-[#B95629] text-[#FCFBF7]'
                              : 'border-[#171D22]/20 bg-[#F5F2EB] text-[#171D22]'
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="font-display text-xs font-bold text-[#171D22]">
                            {ch.title}
                          </p>
                          <p className="font-body mt-0.5 text-[11px] leading-snug text-[#4A5259]">
                            {ch.subtitle}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Sticky Footer */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t-[1.25px] border-[#171D22] bg-[#F5F2EB] px-5 py-3.5">
          <div className="flex items-center gap-2 text-[11px] text-[#4A5259]">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#047857]" />
            <span className="font-body">
              Pembayaran aman via Duitku · Hanya QRIS, E-Wallet &amp; Virtual Account
            </span>
          </div>

          {!pendingTx && (
            <div className="flex items-center gap-2 ml-auto">
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="font-display rounded-[5px] border border-[#171D22]/25 bg-[#FCFBF7] px-4 py-2 text-xs font-bold text-[#171D22] transition hover:bg-[#EDE8DC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C85A2E] cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={isSubmitting || !isTreeAdmin || !selectedPlan}
                onClick={handleStartCheckout}
                className="font-display inline-flex items-center gap-2 rounded-[5px] bg-[#B95629] px-5 py-2 text-xs font-bold text-[#FCFBF7] transition hover:bg-[#9E4720] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C85A2E] disabled:opacity-50 cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Menyiapkan Tagihan...</span>
                  </>
                ) : (
                  <>
                    <Crown className="h-3.5 w-3.5" />
                    <span className="tabular-nums">
                      Lanjutkan Pembayaran · {formatRupiah(finalAmount)}
                    </span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
