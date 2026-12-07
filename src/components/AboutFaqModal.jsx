import React, { useState, useEffect } from 'react';
import {
  X,
  Shield,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Check,
  AlertTriangle,
  BookOpen,
  Layers,
} from 'lucide-react';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';

const FAQ_ITEMS = [
  {
    q: 'Apakah orang asing atau Google bisa melihat pohon keluarga saya?',
    a: 'Tidak bisa. Semua pohon keluarga bersifat privat dan terpisah per akun pemilik. Tidak ada orang luar yang dapat membuka bagan Anda kecuali menerima tautan undangan khusus dari Admin Utama.',
  },
  {
    q: 'Apa perbedaan peran Admin Utama, Kontributor, dan Pembaca?',
    a: 'Admin Utama memegang kendali penuh, termasuk meninjau usulan perubahan dan mengatur kuota anggota. Kontributor dapat mengusulkan penambahan kerabat atau perbaikan biodata yang akan masuk ke daftar persetujuan Anda terlebih dahulu. Pembaca hanya dapat melihat dan menelusuri bagan.',
  },
  {
    q: 'Mengapa saat menambah anggota terkadang posisi kartu lain ikut bergeser?',
    a: 'Agar kartu anggota tidak saling menumpuk seiring bertambahnya anak dan pasangan, sistem merapikan letak kartu serta garis hubungan secara otomatis supaya tiap generasi tetap sejajar dan nyaman dibaca.',
  },
  {
    q: 'Bagaimana mencegah kesalahan seperti menantu tertukar menjadi anak kandung?',
    a: 'Gunakan tombol "+ Pasangan" saat menautkan suami atau istri, dan tombol "+ Anak" pada ikatan pernikahan atau kartu orang tua untuk mencatat keturunan. Sistem juga otomatis mencegah tautan yang keliru membalik urutan generasi.',
  },
  {
    q: 'Bagaimana cara mencetak bagan ukuran besar atau membukanya saat tidak ada internet?',
    a: 'Pilih tombol Unduh PNG di sudut kanan atas untuk menyimpan gambar resolusi tinggi siap cetak, atau pilih Arsip Offline (HTML) agar seluruh silsilah tersimpan dalam satu berkas interaktif yang bisa dibuka kapan saja tanpa internet.',
  },
];

export default function AboutFaqModal({ isOpen, onClose }) {
  const [activeFaq, setActiveFaq] = useState(0);

  useBodyScrollLock(isOpen);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#171D22]/55 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Tentang Silsilah Keluarga Indonesia dan FAQ"
    >
      <div
        className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-[6px] border-[1.5px] border-[#171D22] bg-[#FCFBF7] shadow-[0_24px_48px_-16px_rgba(23,29,34,0.3)] animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between border-b-[1.25px] border-[#171D22] bg-[#F5F2EB] px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-[5px] border border-[#171D22] bg-[#FCFBF7] text-[#B95629]">
              <BookOpen className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-display text-sm font-bold text-[#171D22] sm:text-base">
                Tentang Silsilah Keluarga Indonesia &amp; FAQ
              </h2>
              <p className="font-body text-[11px] text-[#4A5259]">
                Cara kerja bagan, pembagian peran kerabat, dan jawaban pertanyaan umum
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-[5px] border border-[#171D22]/20 bg-[#FCFBF7] text-[#171D22] transition hover:bg-[#EDE8DC] cursor-pointer"
            aria-label="Tutup modal FAQ"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-6 overflow-y-auto p-6">
          {/* Intro */}
          <div className="rounded-[5px] border border-[#171D22]/25 bg-[#F5F2EB] p-4">
            <h3 className="font-display mb-1.5 flex items-center gap-2 text-sm font-bold text-[#171D22]">
              <Layers className="h-4 w-4 text-[#B95629]" />
              <span>Dirancang Khusus untuk Keluarga Besar Indonesia</span>
            </h3>
            <p className="font-body text-xs leading-relaxed text-[#4A5259]">
              Membantu Anda mencatat silsilah puluhan hingga ratusan kerabat lintas generasi agar tetap rapi, mudah dibaca semua usia, dan aman dikerjakan bersama keluarga besar.
            </p>
          </div>

          {/* 5 Highlight Fitur */}
          <div>
            <h4 className="font-display mb-3 text-xs font-bold uppercase tracking-[0.06em] text-[#4A5259]">
              5 Kemampuan Utama Aplikasi
            </h4>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {[
                ['Garis Keturunan Rapi Otomatis', 'Cabang anak dan pasangan tersusun seimbang tanpa saling bertabrakan.'],
                ['Penghubung Ikatan Pernikahan', 'Penanda cincin di antara suami dan istri menjaga letak anak kandung tetap teratur.'],
                ['Persetujuan Admin Sebelum Tayang', 'Kerabat dapat mengusulkan data baru; hanya Anda yang mengesahkannya.'],
                ['Cari Nama & Telusuri Nasab', 'Ketik nama kerabat lalu sorot langsung garis leluhur hingga anak cucu.'],
                ['Siap Cetak PNG & Dibuka Offline', 'Gambar beresolusi tinggi siap cetak plus berkas yang dapat dibuka tanpa internet.'],
              ].map(([title, desc]) => (
                <div key={title} className="flex items-start gap-2.5 rounded-[5px] border border-[#171D22]/20 bg-[#FCFBF7] p-3">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#047857]" />
                  <div>
                    <p className="font-display text-xs font-bold text-[#171D22]">{title}</p>
                    <p className="font-body mt-0.5 text-[11px] leading-relaxed text-[#4A5259]">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Anti-Siklus Note */}
          <div className="flex items-start gap-3 rounded-[5px] border border-[#D97706]/40 bg-[#FEF7EC] p-3.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" />
            <div className="text-xs leading-relaxed text-[#4A5259]">
              <strong className="font-display text-[#171D22]">Perlindungan Hubungan Keluarga:</strong>{' '}
              Sistem otomatis mencegah tautan yang tidak masuk akal (misalnya menjaga agar anak tidak keliru tersambung sebagai orang tua dari kakek/leluhurnya sendiri).
            </div>
          </div>

          {/* Accordion FAQ */}
          <div>
            <h4 className="font-display mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.06em] text-[#4A5259]">
              <HelpCircle className="h-3.5 w-3.5 text-[#B95629]" />
              <span>Pertanyaan yang Sering Diajukan</span>
            </h4>
            <div className="space-y-2">
              {FAQ_ITEMS.map((item, idx) => {
                const isOpen = activeFaq === idx;
                return (
                  <div
                    key={item.q}
                    className="overflow-hidden rounded-[5px] border border-[#171D22]/25 bg-[#FCFBF7]"
                  >
                    <button
                      type="button"
                      onClick={() => setActiveFaq(isOpen ? null : idx)}
                      className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-[#F5F2EB] cursor-pointer"
                    >
                      <span className="font-display text-xs font-bold text-[#171D22] sm:text-sm">
                        {item.q}
                      </span>
                      {isOpen ? (
                        <ChevronUp className="h-4 w-4 shrink-0 text-[#B95629]" />
                      ) : (
                        <ChevronDown className="h-4 w-4 shrink-0 text-[#4A5259]" />
                      )}
                    </button>
                    {isOpen && (
                      <div className="border-t border-[#171D22]/15 bg-[#F5F2EB]/60 px-4 py-3">
                        <p className="font-body text-xs leading-relaxed text-[#4A5259]">
                          {item.a}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Privacy Guarantee */}
          <div className="flex items-start gap-2.5 border-t border-[#171D22]/15 pt-4 text-xs text-[#4A5259]">
            <Shield className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]" />
            <p className="font-body m-0">
              Seluruh silsilah Anda dilindungi akses berbasis akun serta tidak dipublikasikan ke direktori terbuka.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex shrink-0 justify-end border-t border-[#171D22]/15 bg-[#F5F2EB] px-5 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="font-display rounded-[5px] bg-[#171D22] px-5 py-2 text-xs font-semibold text-[#FCFBF7] transition hover:bg-[#2A333B] cursor-pointer"
          >
            Mengerti
          </button>
        </div>
      </div>
    </div>
  );
}
