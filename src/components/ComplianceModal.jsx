import React, { useState, useEffect } from 'react';
import {
  X,
  ShieldCheck,
  RefreshCw,
  Lock,
  FileText,
  Mail,
  Phone,
  MapPin,
  CheckCircle2,
} from 'lucide-react';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';

export default function ComplianceModal({
  isOpen,
  onClose,
  initialTab = 'refund', // 'refund' | 'privacy'
}) {
  const [activeTab, setActiveTab] = useState(initialTab);

  useBodyScrollLock(isOpen);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
    }
  }, [isOpen, initialTab]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#171D22]/55 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Informasi Legal dan Kepatuhan"
    >
      <div
        className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-[6px] border-[1.5px] border-[#171D22] bg-[#FCFBF7] shadow-[0_24px_48px_-16px_rgba(23,29,34,0.3)] animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Bar */}
        <div className="flex shrink-0 items-center justify-between border-b-[1.25px] border-[#171D22] bg-[#F5F2EB] px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-[5px] border border-[#171D22] bg-[#FCFBF7] text-[#B95629]">
              <FileText className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-display text-sm font-bold text-[#171D22] sm:text-base">
                Kebijakan Layanan &amp; Kepatuhan Hukum
              </h2>
              <p className="font-body text-[11px] text-[#4A5259]">
                Silsilah Keluarga Indonesia · silsilahkeluarga.id
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-[5px] border border-[#171D22]/20 bg-[#FCFBF7] text-[#171D22] transition hover:bg-[#EDE8DC] cursor-pointer"
            aria-label="Tutup modal kebijakan"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex shrink-0 border-b border-[#171D22]/20 bg-[#EDE8DC]/50 px-5 pt-2.5 gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('refund')}
            className={`font-display flex items-center gap-2 rounded-t-[5px] border-t border-x px-4 py-2.5 text-xs font-bold transition cursor-pointer ${
              activeTab === 'refund'
                ? 'border-[#171D22]/30 bg-[#FCFBF7] text-[#171D22] -mb-[1px] pb-[11px]'
                : 'border-transparent text-[#4A5259] hover:text-[#171D22]'
            }`}
          >
            <RefreshCw className="h-3.5 w-3.5 text-[#B95629]" />
            <span>Kebijakan Pengembalian Dana</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('privacy')}
            className={`font-display flex items-center gap-2 rounded-t-[5px] border-t border-x px-4 py-2.5 text-xs font-bold transition cursor-pointer ${
              activeTab === 'privacy'
                ? 'border-[#171D22]/30 bg-[#FCFBF7] text-[#171D22] -mb-[1px] pb-[11px]'
                : 'border-transparent text-[#4A5259] hover:text-[#171D22]'
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5 text-[#15803D]" />
            <span>Kebijakan Privasi &amp; Keamanan</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 space-y-5 overflow-y-auto p-6 text-sm leading-relaxed text-[#171D22]">
          {activeTab === 'refund' ? (
            <>
              <div className="rounded-[5px] border border-[#171D22]/25 bg-[#F5F2EB] p-4">
                <p className="font-display mb-1 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.04em] text-[#B95629]">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Garansi Kepuasan 7 Hari Pembelian Paket</span>
                </p>
                <p className="font-body text-xs text-[#4A5259]">
                  Pembelian paket keanggotaan tahunan (Keluarga Besar &amp; Dinasti) melalui gerbang pembayaran Duitku dilindungi oleh ketentuan pengembalian dana transparan di bawah ini.
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <h3 className="font-display mb-1 text-sm font-bold text-[#171D22]">
                    1. Ketentuan Pengajuan Pengembalian Dana (Refund)
                  </h3>
                  <ul className="font-body list-disc space-y-1.5 pl-5 text-xs text-[#4A5259]">
                    <li>
                      Pengguna berhak mengajukan pengembalian dana penuh (100% dari nilai bersih transaksi sebelum biaya administrasi pihak ketiga, jika ada) dalam waktu maksimal <strong className="text-[#171D22]">7 hari kalender</strong> sejak tanggal pembayaran berhasil dikonfirmasi apabila terjadi kegagalan sistem yang menghalangi fungsi utama layanan.
                    </li>
                    <li>
                      Kelebihan pembayaran atau transaksi ganda (*double charge*) akibat gangguan jaringan bank/Duitku akan dikembalikan 100% setelah verifikasi nomor referensi transaksi.
                    </li>
                  </ul>
                </div>

                <div>
                  <h3 className="font-display mb-1 text-sm font-bold text-[#171D22]">
                    2. Sistem Pembayaran Satu Kali (Tanpa Auto-Debit)
                  </h3>
                  <p className="font-body text-xs text-[#4A5259]">
                    Seluruh paket berbayar berlaku untuk masa aktif <strong className="text-[#171D22]">1 tahun (365 hari)</strong> dengan skema transfer sekali bayar. Kami tidak melakukan pemotongan otomatis (*auto-renewal*) setelah masa berlaku habis.
                  </p>
                </div>

                <div>
                  <h3 className="font-display mb-1 text-sm font-bold text-[#171D22]">
                    3. Prosedur Permintaan &amp; Waktu Proses
                  </h3>
                  <p className="font-body text-xs text-[#4A5259]">
                    Kirimkan email ke <strong className="text-[#171D22]">support@silsilahkeluarga.id</strong> atau pesan WhatsApp ke <strong className="text-[#171D22]">0813 2821 9697</strong> dengan menyertakan email akun terdaftar dan nomor referensi transaksi Duitku. Dana diselesaikan maksimal 3–7 hari kerja ke rekening asal.
                  </p>
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="rounded-[5px] border border-[#171D22]/25 bg-[#F5F2EB] p-4">
                <p className="font-display mb-1 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.04em] text-[#15803D]">
                  <Lock className="h-4 w-4" />
                  <span>Privat Secara Bawaan — Bukan Direktori Publik</span>
                </p>
                <p className="font-body text-xs text-[#4A5259]">
                  Pohon silsilah, nama anggota keluarga, tanggal kelahiran, dan relasi kekerabatan Anda bersifat pribadi dan tidak pernah diindeks mesin pencari publik.
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <h3 className="font-display mb-1 text-sm font-bold text-[#171D22]">
                    1. Data yang Dikumpulkan &amp; Tujuannya
                  </h3>
                  <ul className="font-body list-disc space-y-1.5 pl-5 text-xs text-[#4A5259]">
                    <li>
                      <strong className="text-[#171D22]">Data Akun:</strong> Nama lengkap dan alamat email untuk autentikasi terenkripsi serta pemulihan sandi.
                    </li>
                    <li>
                      <strong className="text-[#171D22]">Data Silsilah:</strong> Informasi anggota keluarga dan struktur tautan kekerabatan yang diinput pengguna untuk dirender ke kanvas dan arsip HTML/PNG.
                    </li>
                    <li>
                      <strong className="text-[#171D22]">Transaksi:</strong> Status tagihan dan nomor referensi pembayaran Duitku tanpa pernah menyimpan detail kartu kredit ataupun kredensial perbankan pribadi.
                    </li>
                  </ul>
                </div>

                <div>
                  <h3 className="font-display mb-1 text-sm font-bold text-[#171D22]">
                    2. Keamanan Penyimpanan &amp; Larangan Penjualan Data
                  </h3>
                  <p className="font-body text-xs text-[#4A5259]">
                    Kata sandi dilindungi hashing kriptografi satu arah (Bcrypt) dan komunikasi sesi menggunakan token bertanda tangan (JWT). Silsilah Keluarga Indonesia berkomitmen tidak pernah menjual, menyewakan, atau menukar data keluarga pengguna kepada pihak ketiga mana pun.
                  </p>
                </div>

                <div>
                  <h3 className="font-display mb-1 text-sm font-bold text-[#171D22]">
                    3. Hak Penghapusan Data Permanen
                  </h3>
                  <p className="font-body text-xs text-[#4A5259]">
                    Sebagai pemilik pohon (<strong className="text-[#171D22]">Admin Utama</strong>), Anda dapat menghapus data anggota, mencabut tautan kolaborator kapan saja, atau meminta penghapusan akun serta seluruh pohon keluarga secara permanen lewat kontak dukungan di bawah ini.
                  </p>
                </div>
              </div>
            </>
          )}

          {/* Kontak Resmi Duitku Compliance */}
          <div className="border-t border-[#171D22]/15 pt-4 text-xs text-[#4A5259]">
            <p className="font-display mb-2 font-bold text-[#171D22]">
              Alamat Pengelola &amp; Kontak Dukungan Resmi:
            </p>
            <div className="space-y-1.5">
              <p className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#B95629]" />
                <span>Apt. Sentra Timur Residence O19 12B, Jl. Sentra Primer Timur, Cakung, Jakarta Timur 13950</span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 shrink-0 text-[#B95629]" />
                <span>support@silsilahkeluarga.id</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 shrink-0 text-[#B95629]" />
                <span>WhatsApp Layanan Pelanggan: 0813 2821 9697</span>
              </p>
            </div>
          </div>
        </div>

        {/* Footer Action */}
        <div className="flex shrink-0 justify-end border-t border-[#171D22]/15 bg-[#F5F2EB] px-5 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="font-display rounded-[5px] bg-[#171D22] px-5 py-2 text-xs font-semibold text-[#FCFBF7] transition hover:bg-[#2A333B] cursor-pointer"
          >
            Tutup Dokumen
          </button>
        </div>
      </div>
    </div>
  );
}
