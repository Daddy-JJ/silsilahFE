import React, { useEffect } from 'react';
import {
  X,
  BookOpen,
  MousePointerClick,
  Search,
  Download,
  ShieldCheck,
  Heart,
  Move,
} from 'lucide-react';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';

const GUIDE_CARDS = [
  {
    icon: MousePointerClick,
    title: 'Tambah & Ubah Anggota Langsung',
    body: 'Klik kartu anggota untuk membuka Profil di kanan, atau klik "+ Pasangan" / "+ Anak" di bawah setiap kartu untuk menambah hubungan baru.',
  },
  {
    icon: Heart,
    title: 'Ikatan Pernikahan (Tanda Cincin)',
    body: 'Titik cincin di antara suami dan istri menautkan anak kandung dari kedua orang tua. Jika jarak kartu terasa rapat pada keluarga dengan beberapa pernikahan, klik Rapikan Bagan.',
  },
  {
    icon: Search,
    title: 'Cari Nama Cepat (Ctrl/Cmd + K)',
    body: 'Tekan Ctrl+K (atau Cmd+K di Mac) pada bilah atas untuk langsung mencari nama anggota, melompat ke kartunya, dan menyorot garis leluhur hingga keturunan.',
  },
  {
    icon: Move,
    title: 'Geser Bagan, Perbesar & Urutan Anak',
    body: 'Gulir layar atau cubit dengan dua jari untuk memperbesar/memperkecil bagan. Di Panel Profil, pakai panah atas/bawah untuk mengurutkan anak Sulung hingga Bungsu.',
  },
  {
    icon: ShieldCheck,
    title: 'Kerja Sama Aman dengan Persetujuan',
    body: 'Kontributor dapat mengusulkan anggota atau pembaruan data tanpa langsung menimpa bagan utama. Admin Utama meninjau perbandingan data lama dan baru di menu Usulan.',
  },
  {
    icon: Download,
    title: 'Simpan Poster PNG & Berkas Offline',
    body: 'Gunakan tombol di sudut kanan atas bagan untuk mengunduh gambar beresolusi tinggi siap cetak atau menyimpan salinan offline yang dapat dibuka tanpa internet.',
  },
];

export default function UserGuideModal({ isOpen, onClose }) {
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/45 p-4 backdrop-blur-[1px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Panduan Penggunaan Kanvas Silsilah"
    >
      <div
        className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-[10px] border border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-surface,#FFFFFF)] text-[var(--ws-ink,#1E293B)] shadow-[0_24px_48px_-16px_rgba(15,23,42,0.22)] animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex shrink-0 items-center justify-between border-b border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-card-header,#F8FAFC)] px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-[6px] border border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-surface,#FFFFFF)] text-[var(--ws-accent,#0369A1)]">
              <BookOpen className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-display text-sm font-bold text-[var(--ws-ink,#1E293B)] sm:text-base">
                Panduan Penggunaan &amp; Pintasan Bagan
              </h2>
              <p className="font-body text-[11px] text-[var(--ws-ink-muted,#64748B)]">
                Cara mudah menyusun anggota, menelusuri nasab, dan bekerja sama
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-[6px] border border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-surface,#FFFFFF)] text-[var(--ws-ink,#1E293B)] transition hover:bg-[var(--ws-surface-muted,#F1F5F9)] cursor-pointer"
            aria-label="Tutup panduan"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {GUIDE_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.title}
                  className="flex flex-col rounded-[8px] border border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-card-header,#F8FAFC)] p-4"
                >
                  <div className="mb-2 flex items-center gap-2.5">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-[5px] border border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-surface,#FFFFFF)] text-[var(--ws-accent,#0369A1)]">
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                    <h3 className="font-display text-xs font-bold leading-snug text-[var(--ws-ink,#1E293B)]">
                      {card.title}
                    </h3>
                  </div>
                  <p className="font-body m-0 text-xs leading-relaxed text-[var(--ws-ink-muted,#64748B)]">
                    {card.body}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex shrink-0 justify-end border-t border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-card-header,#F8FAFC)] px-5 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="font-display rounded-[6px] bg-[var(--ws-accent,#0369A1)] px-5 py-2 text-xs font-bold text-[#FFFFFF] transition hover:bg-[var(--ws-accent-hover,#075985)] cursor-pointer shadow-xs"
          >
            Tutup Panduan
          </button>
        </div>
      </div>
    </div>
  );
}
