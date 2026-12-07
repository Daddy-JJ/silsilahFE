import React, { useState, useEffect } from 'react';
import {
  X,
  MessageSquarePlus,
  Send,
  AlertCircle,
  Bug,
  Lightbulb,
  MessageCircle,
  Sparkles,
  CreditCard,
} from 'lucide-react';
import { api } from '../services/api';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';

const CATEGORIES = [
  {
    id: 'GENERAL_INQUIRY',
    label: 'Pertanyaan & Saran Umum',
    description: 'Pertanyaan umum, masukan pelayanan, atau aspirasi',
    icon: MessageCircle,
  },
  {
    id: 'BUG_REPORT',
    label: 'Laporan Kendala / Eror',
    description: 'Bagikan kendala teknis atau ketidaksesuaian sistem',
    icon: Bug,
  },
  {
    id: 'FEATURE_REQUEST',
    label: 'Usulan Fitur Baru',
    description: 'Ide kemampuan baru untuk mempermudah keluarga besar',
    icon: Lightbulb,
  },
  {
    id: 'UI_UX_FEEDBACK',
    label: 'Tampilan & Antarmuka',
    description: 'Masukan tata letak bagan atau kemudahan navigasi',
    icon: Sparkles,
  },
  {
    id: 'BILLING_ISSUE',
    label: 'Langganan & Pembayaran',
    description: 'Kendala aktivasi paket, pembayaran Duitku, atau kuota',
    icon: CreditCard,
  },
];

export default function FeedbackModal({ isOpen, onClose, user, showNotification }) {
  const [category, setCategory] = useState('GENERAL_INQUIRY');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useBodyScrollLock(isOpen);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!message.trim()) {
      setErrorMessage('Tuliskan masukan atau laporan Anda terlebih dahulu.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage('');

    try {
      const res = await api.feedback.send({
        category,
        message: message.trim(),
      });
      if (res && res.success === false) {
        throw new Error(res.message || 'Gagal mengirim masukan.');
      }

      if (showNotification) {
        showNotification('Terima kasih! Masukan Anda telah diterima oleh tim pengembang.', 'success');
      }
      setMessage('');
      onClose();
    } catch (err) {
      setErrorMessage(err.message || 'Terjadi kendala saat mengirim masukan.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/45 p-4 backdrop-blur-[1px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Kirim Masukan dan Laporan"
    >
      <div
        className="flex max-h-[88vh] w-full max-w-lg flex-col overflow-hidden rounded-[10px] border border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-surface,#FFFFFF)] text-[var(--ws-ink,#1E293B)] shadow-[0_24px_48px_-16px_rgba(15,23,42,0.22)] animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex shrink-0 items-center justify-between border-b border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-card-header,#F8FAFC)] px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-[6px] border border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-surface,#FFFFFF)] text-[var(--ws-accent,#0369A1)]">
              <MessageSquarePlus className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-display text-sm font-bold text-[var(--ws-ink,#1E293B)]">
                Beri Masukan &amp; Laporan
              </h2>
              <p className="font-body text-[11px] text-[var(--ws-ink-muted,#64748B)]">
                Dikirim dari akun {user?.email || 'terdaftar'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-[6px] border border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-surface,#FFFFFF)] text-[var(--ws-ink,#1E293B)] transition hover:bg-[var(--ws-surface-muted,#F1F5F9)] cursor-pointer"
            aria-label="Tutup dialog"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 space-y-4 overflow-y-auto p-5">
          {errorMessage && (
            <div className="flex items-start gap-2 rounded-[6px] border border-[#FDA4AF] bg-[#FFF1F2] p-3 text-xs text-[#9F1239]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#BE123C]" />
              <span className="font-body">{errorMessage}</span>
            </div>
          )}

          <div>
            <label className="font-display mb-2 block text-xs font-bold uppercase tracking-[0.04em] text-[var(--ws-ink-muted,#64748B)]">
              Kategori Masukan
            </label>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {CATEGORIES.map((cat, idx) => {
                const Icon = cat.icon;
                const isSelected = category === cat.id;
                const isLast = idx === CATEGORIES.length - 1;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`flex items-start gap-2.5 rounded-[6px] border p-2.5 text-left transition cursor-pointer ${
                      isLast ? 'sm:col-span-2' : ''
                    } ${
                      isSelected
                        ? 'border-[var(--ws-accent,#0369A1)] bg-[var(--ws-accent-soft,#E0F2FE)]/60 ring-1 ring-[var(--ws-accent,#0369A1)]'
                        : 'border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-surface,#FFFFFF)] hover:bg-[var(--ws-surface-muted,#F1F5F9)]'
                    }`}
                  >
                    <Icon
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        isSelected ? 'text-[var(--ws-accent,#0369A1)]' : 'text-[var(--ws-ink-muted,#64748B)]'
                      }`}
                    />
                    <div className="min-w-0">
                      <p className="font-display text-xs font-bold text-[var(--ws-ink,#1E293B)]">
                        {cat.label}
                      </p>
                      <p className="font-body text-[10px] leading-snug text-[var(--ws-ink-muted,#64748B)]">
                        {cat.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="font-display mb-1.5 block text-xs font-bold uppercase tracking-[0.04em] text-[var(--ws-ink-muted,#64748B)]">
              Pesan Anda *
            </label>
            <textarea
              required
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Ceritakan detail saran, fitur yang Anda butuhkan, atau kendala yang dialami..."
              className="font-body w-full rounded-[6px] border border-[var(--ws-card-border,#CBD5E1)] bg-[#FFFFFF] p-3 text-xs leading-relaxed text-[var(--ws-ink,#1E293B)] focus:border-[var(--ws-accent,#0369A1)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--ws-focus-ring,#0284C7)]"
            />
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="font-display rounded-[6px] border border-[var(--ws-card-border,#CBD5E1)] bg-[var(--ws-surface-muted,#F1F5F9)] px-4 py-2.5 text-xs font-bold text-[var(--ws-ink,#1E293B)] hover:bg-[var(--ws-surface-hover,#F8FAFC)] cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="font-display inline-flex items-center gap-1.5 rounded-[6px] bg-[var(--ws-accent,#0369A1)] px-5 py-2.5 text-xs font-bold text-[#FFFFFF] transition hover:bg-[var(--ws-accent-hover,#075985)] disabled:opacity-50 cursor-pointer shadow-xs"
            >
              <Send className="h-3.5 w-3.5" />
              <span>{isSubmitting ? 'Mengirim...' : 'Kirim Masukan'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
