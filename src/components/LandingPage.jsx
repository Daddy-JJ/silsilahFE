import React, { useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  Crown,
  Download,
  Eye,
  FileCheck2,
  GitBranch,
  HelpCircle,
  Lock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';
import InteractiveSampleTree from './InteractiveSampleTree';
import ComplianceModal from './ComplianceModal';
import '../styles/landing-hero.css';

const PILLARS = [
  {
    id: 'layout',
    spec: 'Tata Letak Otomatis',
    title: 'Bagan Selalu Rapi Tanpa Bertabrakan',
    description:
      'Setiap pasangan dan garis keturunan tersusun seimbang dari leluhur hingga cucu secara otomatis. Posisi ikatan pernikahan serta cabang tiap anak tetap jelas terbaca walau anggota mencapai ratusan orang.',
    icon: GitBranch,
    accent: '#1D4ED8',
  },
  {
    id: 'collaboration',
    spec: 'Dengan Persetujuan Anda',
    title: 'Kerja Sama Aman dengan Kerabat',
    description:
      'Bagikan tautan lihat saja kepada keluarga luas atau undang kerabat terdekat ikut melengkapi biodata. Setiap usulan perubahan ditinjau Anda lebih dulu sebelum tampil di bagan utama.',
    icon: ShieldCheck,
    accent: '#B95629',
  },
  {
    id: 'export',
    spec: 'Gambar Cetak & Berkas Offline',
    title: 'Siap Cetak Spanduk & Dibuka Offline',
    description:
      'Unduh bagan keluarga beresolusi tinggi untuk dicetak menjadi poster atau spanduk reuni keluarga, serta simpan salinan berkas interaktif yang tetap dapat dibuka tanpa internet.',
    icon: Download,
    accent: '#047857',
  },
];

const START_STEPS = [
  {
    step: '01',
    title: 'Buat Akun & Pohon Pertama',
    body: 'Daftar gratis memakai email atau akun Google. Anda langsung mendapat kapasitas awal hingga 30 anggota tanpa perlu kartu kredit.',
  },
  {
    step: '02',
    title: 'Catat Leluhur, Pasangan & Keturunan',
    body: 'Tambahkan anggota langsung dari bagan. Pasangan lebih dari satu hingga garis keturunan tiap anak akan tertata rapi secara otomatis.',
  },
  {
    step: '03',
    title: 'Ajak Kerabat & Simpan Kenangan',
    body: 'Kirim tautan undangan sesuai peran masing-masing, tinjau usulan pembaruan data, lalu unduh hasilnya untuk dicetak atau disimpan.',
  },
];

const ROLES_MATRIX = [
  {
    key: 'ADMIN_UTAMA',
    badge: 'Admin Utama',
    summary: 'Pemilik & pengelola penuh arsip silsilah keluarga.',
    icon: Crown,
    badgeColor: '#B95629',
    permissions: [
      'Menambah, mengubah, atau menghapus data anggota keluarga kapan saja secara langsung.',
      'Meninjau, menyetujui, atau menolak setiap usulan pembaruan dari kerabat Kontributor.',
      'Mengundang maupun mencabut akses Kontributor dan Pembaca lewat tautan undangan.',
      'Mengelola kuota anggota serta mengunduh gambar siap cetak dan arsip offline.',
    ],
  },
  {
    key: 'KONTRIBUTOR',
    badge: 'Kontributor',
    summary: 'Kerabat yang Anda beri izin untuk ikut melengkapi data.',
    icon: UserCheck,
    badgeColor: '#1D4ED8',
    permissions: [
      'Menelusuri seluruh bagan silsilah lengkap dengan penyorot garis keturunan.',
      'Mengusulkan penambahan anggota baru atau perbaikan biodata dan tahun lahir.',
      'Setiap usulan masuk ke daftar tinjauan Anda agar tidak ada data yang keliru diubah.',
      'Memantau status usulan yang sedang menunggu persetujuan atau sudah diterapkan.',
    ],
  },
  {
    key: 'VIEWER',
    badge: 'Pembaca',
    summary: 'Akses lihat saja yang aman dibagikan saat acara keluarga.',
    icon: Eye,
    badgeColor: '#047857',
    permissions: [
      'Membuka bagan silsilah secara privat melalui akun yang telah diundang.',
      'Melihat profil lengkap, hubungan orang tua-anak, pasangan, dan urutan saudara.',
      'Tidak dapat mengubah susunan data maupun mengundang pihak luar.',
      'Aman dibagikan ke seluruh keluarga besar tanpa khawatir data berubah tanpa sengaja.',
    ],
  },
];

const PRICING_TIERS = [
  {
    id: 'FREE',
    name: 'Dasar (Gratis)',
    price: 'Rp 0',
    period: 'Selamanya',
    description: 'Pas untuk mulai memetakan keluarga inti hingga kakek-nenek dan cucu.',
    highlighted: false,
    ctaText: 'Mulai Gratis',
    specs: [
      '1 Pohon Keluarga aktif',
      'Kapasitas hingga 30 anggota keluarga',
      'Unduh gambar cetak (PNG) & berkas offline',
      'Berbagi tautan lihat saja (Pembaca)',
    ],
  },
  {
    id: 'KELUARGA_BESAR',
    name: 'Keluarga Besar',
    badge: 'PALING POPULER',
    price: 'Rp 67.000',
    period: '/ tahun (~Rp 5.580/bln)',
    description: 'Pilihan ideal untuk menggabungkan keluarga besar pihak ayah maupun ibu.',
    highlighted: true,
    ctaText: 'Pilih Keluarga Besar',
    specs: [
      'Hingga 2 Pohon Keluarga aktif',
      'Kapasitas hingga 100 anggota per pohon',
      'Hingga 3 kerabat Kontributor & Pembaca',
      'Fitur tinjauan & persetujuan perubahan',
    ],
  },
  {
    id: 'DINASTI',
    name: 'Dinasti',
    price: 'Rp 99.000',
    period: '/ tahun',
    description: 'Dirancang untuk keluarga besar lintas generasi—seperti trah, marga, maupun bani.',
    highlighted: false,
    ctaText: 'Pilih Dinasti',
    specs: [
      'Hingga 4 Pohon Keluarga terpisah',
      'Kapasitas hingga 200 anggota per pohon',
      'Hingga 5 kerabat dengan pembagian peran',
      'Unduh poster resolusi tinggi siap cetak',
    ],
  },
];

const LANDING_FAQS = [
  {
    q: 'Apakah data silsilah keluarga saya bisa ditemukan lewat pencarian Google?',
    a: 'Tidak. Seluruh pohon keluarga bersifat privat secara bawaan dan hanya dapat diakses oleh pemilik serta akun kerabat yang telah menerima tautan undangan khusus dari Anda.',
  },
  {
    q: 'Bagaimana cara kerja kolaborasi saat saudara ikut mengisi data keluarga?',
    a: 'Saat kerabat berstatus Kontributor menambahkan anggota atau mengubah biodata, perubahan tidak langsung menimpa bagan utama. Anda sebagai Admin Utama dapat memeriksa perbandingan data lama dan baru terlebih dahulu sebelum menyetujuinya.',
  },
  {
    q: 'Apa yang terjadi jika masa aktif paket Keluarga Besar atau Dinasti berakhir?',
    a: 'Data keluarga Anda tetap tersimpan aman tanpa dihapus, dan tidak ada tagihan otomatis tanpa persetujuan. Bagan tetap bisa dilihat dan diunduh; Anda cukup memperpanjang paket jika ingin menambah anggota di atas kuota paket Dasar.',
  },
  {
    q: 'Apakah paket berbayar memperpanjang tagihan secara otomatis tiap bulan?',
    a: 'Tidak. Pembayaran dilakukan sekali bayar untuk masa aktif 1 tahun penuh lewat gerbang pembayaran resmi Duitku (QRIS, Virtual Account Bank, maupun dompet digital).',
  },
  {
    q: 'Bisakah bagan keluarga dicetak untuk spanduk acara keluarga atau dibuka tanpa internet?',
    a: 'Bisa. Anda dapat mengunduh bagan ke gambar resolusi tinggi siap cetak (PNG) maupun menyimpan salinan berkas halaman interaktif yang dapat dibuka langsung di peramban tanpa koneksi internet.',
  },
];

const PAYMENT_CHANNELS = [
  'QRIS',
  'VA BCA',
  'VA Mandiri',
  'VA BRI',
  'VA BNI',
  'VA Permata',
  'OVO',
  'DANA',
  'ShopeePay',
  'LinkAja',
];

export default function LandingPage({ onOpenAuth, onOpenAboutFaq }) {
  const [activeRoleKey, setActiveRoleKey] = useState('ADMIN_UTAMA');
  const [openFaqIndex, setOpenFaqIndex] = useState(0);
  const [complianceModal, setComplianceModal] = useState({ open: false, tab: 'refund' });

  const activeRole = ROLES_MATRIX.find((r) => r.key === activeRoleKey) || ROLES_MATRIX[0];

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    } else if (id === 'hak-akses' || id === 'panduan') {
      onOpenAboutFaq?.();
    }
  };

  return (
    <div id="top" className="hero-comp-scope min-h-screen w-full bg-[#F5F2EB] text-[#171D22]">
      {/* FIRST VIEWPORT: Atlas Kartografi Kekerabatan */}
      <main
        className="hero-comp-frame atlas-paper-surface relative border-b border-[#171D22]/15"
        style={{ maxWidth: '1600px' }}
      >
        {/* Top Survey Header Bar */}
        <header
          className="r-nav-bar z-30 border-b-[1.25px] border-[#171D22] bg-[#F5F2EB]"
          data-region="nav-bar"
          style={{ transform: 'translateZ(0)' }}
        >
          <a
            href="#top"
            className="r-brand-logo block focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C85A2E]"
            data-region="brand-logo"
            aria-label="Silsilah Keluarga Indonesia Beranda"
          >
            <img
              src="/assets/plates/brand-logo.png"
              alt="Logo Silsilah Keluarga Indonesia"
              style={{ width: '100%', height: '100%', objectFit: 'contain', objectPosition: 'center' }}
            />
          </a>

          <span
            className="r-brand-name font-display flex items-center pl-[6px] pt-[3px] font-bold tracking-[-0.015em] text-[#0C0D0E]"
            data-region="brand-name"
            style={{ fontFamily: "'Heebo', sans-serif", fontSize: '21px', lineHeight: 1.05, whiteSpace: 'nowrap' }}
          >
            Silsilah Keluarga Indonesia
          </span>

          <div
            className="r-privacy-pill flex items-center justify-center gap-1.5 rounded-[5px] border border-[#171D22]/25 bg-[#EDE8DC]/75 px-2.5"
            data-region="privacy-pill"
          >
            <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#15803D]" aria-hidden="true" />
            <span
              className="font-display font-semibold uppercase tracking-[0.03em] text-[#171D22]"
              style={{ fontFamily: "'Heebo', sans-serif", fontSize: '13px', lineHeight: 1 }}
            >
              PRIVAT &amp; AMAN
            </span>
          </div>

          <nav aria-label="Navigasi utama">
            <button
              type="button"
              onClick={() => scrollToSection('harga')}
              className="r-nav-link-pricing font-display flex items-center justify-center pt-[4px] font-normal tracking-[-0.015em] text-[#0C0D0E] transition hover:text-[#B95629] cursor-pointer"
              data-region="nav-link-pricing"
              style={{ fontFamily: "'Heebo', sans-serif", fontSize: '17.5px', lineHeight: 1.05, whiteSpace: 'nowrap' }}
            >
              Paket &amp; Harga
            </button>

            <button
              type="button"
              onClick={() => onOpenAboutFaq?.()}
              className="r-nav-link-faq font-display flex items-center justify-center pt-[4px] font-normal tracking-[-0.01em] text-[#0C0D0E] transition hover:text-[#B95629] cursor-pointer"
              data-region="nav-link-faq"
              style={{ fontFamily: "'Heebo', sans-serif", fontSize: '17.5px', lineHeight: 1.05, whiteSpace: 'nowrap' }}
            >
              Tentang &amp; FAQ
            </button>

            <button
              type="button"
              onClick={() => onOpenAuth?.(false)}
              className="r-nav-link-login font-display flex items-center justify-center pt-[4px] font-normal tracking-[-0.015em] text-[#0C0D0E] transition hover:text-[#B95629] cursor-pointer"
              data-region="nav-link-login"
              style={{ fontFamily: "'Heebo', sans-serif", fontSize: '17.5px', lineHeight: 1.05, whiteSpace: 'nowrap' }}
            >
              Masuk
            </button>

            <div className="r-nav-cta flex items-center justify-center p-[2px]" data-region="nav-cta">
              <button
                type="button"
                onClick={() => onOpenAuth?.(true)}
                className="font-display flex h-full w-full items-center justify-center pt-[2px] rounded-[5px] bg-[#B95629] font-normal tracking-[-0.01em] text-[#F5F2EB] transition hover:bg-[#9E4720] cursor-pointer"
                style={{ fontFamily: "'Heebo', sans-serif", fontSize: '18px', lineHeight: 1 }}
              >
                Mulai Gratis
              </button>
            </div>
          </nav>
        </header>

        {/* Left Margin Archival Ruler */}
        <div
          aria-hidden="true"
          className="r-left-margin-ruler pointer-events-none"
          data-region="left-margin-ruler"
        >
          <div
            className="absolute bottom-2 left-0 top-0 w-[12px]"
            style={{
              backgroundImage: 'repeating-linear-gradient(to bottom, rgba(23,29,34,0.16) 0 1px, transparent 1px 16px)',
            }}
          />
          <div className="absolute bottom-2 right-[5px] top-0 w-[1px] bg-[#171D22]/40" />
        </div>

        {/* Left Editorial Hero Column */}
        <h1
          className="r-hero-headline font-display m-0 font-bold uppercase text-[#171D22]"
          data-region="hero-headline"
          style={{
            fontFamily: "'Heebo', sans-serif",
            fontWeight: 700,
            fontSize: '49px',
            lineHeight: 1.07,
            letterSpacing: '-0.02em',
          }}
        >
          SATUKAN JEJAK
          <br />
          KELUARGA BESAR
          <br />
          INDONESIA
        </h1>

        <p
          className="r-hero-subcopy font-body m-0 text-[#171D22]"
          data-region="hero-subcopy"
          style={{
            fontFamily: "'Martel Sans', sans-serif",
            fontWeight: 400,
            fontSize: '20px',
            lineHeight: 1.5,
          }}
        >
          Susun silsilah keluarga secara rapi bersama kerabat terdekat, dan simpan siap cetak
          <br className="hidden min-[1180px]:inline" />{' '}
          untuk acara temu keluarga.
        </p>

        <div className="hero-cta-row">
          <div className="r-hero-cta-primary flex items-center justify-center p-[3px]" data-region="hero-cta-primary">
            <button
              type="button"
              onClick={() => onOpenAuth?.(true)}
              className="font-display flex h-full w-full items-center justify-center rounded-[5px] bg-[#B95629] font-normal tracking-[-0.01em] text-[#F5F2EB] transition hover:bg-[#9E4720] cursor-pointer"
              style={{ fontFamily: "'Heebo', sans-serif", fontSize: '18.5px', lineHeight: 1 }}
            >
              Mulai Buat Silsilah (Gratis)
            </button>
          </div>

          <div className="r-hero-cta-secondary flex items-center justify-center p-[2px]" data-region="hero-cta-secondary">
            <button
              type="button"
              onClick={() => scrollToSection('hak-akses')}
              className="font-display flex h-full w-full items-center justify-center rounded-[6px] border-[1.75px] border-[#171D22] bg-[#F5F2EB] font-normal text-[#171D22] transition hover:bg-[#EDE8DC] cursor-pointer"
              style={{ fontFamily: "'Heebo', sans-serif", fontSize: '19.5px', lineHeight: 1, transform: 'translateZ(0)' }}
            >
              Lihat Hak Akses
            </button>
          </div>
        </div>

        {/* Paper Texture Plate Reference Region */}
        <div
          aria-hidden="true"
          className="r-paper-texture pointer-events-none"
          data-region="paper-texture"
          style={{
            backgroundImage: "url('/assets/plates/paper-texture.png')",
            backgroundRepeat: 'repeat',
          }}
        />

        {/* Right Interactive Cartographic Tree Canvas */}
        <div className="hero-sim-scroll-wrap">
          <InteractiveSampleTree onOpenExpandedInfo={onOpenAboutFaq} />
        </div>
        <p className="mt-2 px-4 text-center text-xs text-[#4A5259] min-[640px]:hidden">
          Ketuk nama pada bagan simulasi untuk menyorot garis darah &amp; pasangan
        </p>

        {/* Bottom Hairline Divider & Index Strip */}
        <div
          aria-hidden="true"
          className="r-bottom-divider pointer-events-none absolute inset-x-0 bg-[#F5F2EB]"
          style={{ top: '90.6%', bottom: 0, borderTop: '1.25px solid #171D22' }}
        >
          <div
            className="h-[6px] w-full"
            style={{
              backgroundImage: 'repeating-linear-gradient(to right, rgba(23,29,34,0.16) 0 1px, transparent 1px 32px)',
            }}
          />
        </div>
        <div
          className="r-bottom-index-strip font-display z-20 flex items-center justify-center whitespace-nowrap font-medium text-[#0A0A0A]"
          data-region="bottom-index-strip"
          style={{ fontFamily: "'Heebo', sans-serif", fontSize: '21.5px', lineHeight: 1.05 }}
        >
          <button
            type="button"
            onClick={() => scrollToSection('pilar')}
            className="hover:text-[#B95629] transition cursor-pointer"
          >
            Keunggulan Utama
          </button>
          <span className="mx-3 text-[#4A5259]">·</span>
          <button
            type="button"
            onClick={() => scrollToSection('panduan')}
            className="hover:text-[#B95629] transition cursor-pointer"
          >
            Cara Memulai &amp; Peran
          </button>
          <span className="mx-3 text-[#4A5259]">·</span>
          <button
            type="button"
            onClick={() => scrollToSection('harga')}
            className="hover:text-[#B95629] transition cursor-pointer"
          >
            Paket Dasar Rp 0 / Keluarga Besar Rp 67.000
          </button>
        </div>
      </main>

      {/* SECTION 1: KEUNGGULAN UTAMA */}
      <section
        id="pilar"
        className="mx-auto max-w-[1376px] border-x border-[#171D22]/15 bg-[#F5F2EB] px-4 py-14 sm:px-8 lg:px-14 lg:py-20"
      >
        <div className="mb-10 flex flex-col justify-between gap-4 border-b border-[#171D22] pb-6 md:flex-row md:items-end">
          <h2 className="font-display m-0 max-w-2xl text-2xl font-bold uppercase tracking-[-0.015em] text-[#171D22] sm:text-3xl lg:text-4xl">
            Mudah Disusun, Aman Dikelola Bersama
          </h2>
          <p className="font-body m-0 max-w-md text-sm leading-relaxed text-[#4A5259]">
            Dirancang untuk keluarga besar Indonesia agar silsilah lintas generasi tetap rapi, jelas dibaca semua usia, dan terjaga selamanya.
          </p>
        </div>

        <div className="divide-y divide-[#171D22]/20 rounded-[6px] border-[1.25px] border-[#171D22] bg-[#FCFBF7]">
          {PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <article
                key={pillar.id}
                className="flex flex-col gap-3.5 p-5 sm:p-7 lg:flex-row lg:items-center lg:gap-8"
              >
                <div className="flex items-start gap-3.5 lg:w-[44%] lg:shrink-0 lg:items-center">
                  <span
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-[5px] border border-[#171D22]/20 bg-[#F5F2EB]"
                    style={{ color: pillar.accent }}
                  >
                    <Icon className="h-5 w-5 stroke-[2]" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-display m-0 text-lg sm:text-xl font-bold leading-snug text-[#171D22]">
                      {pillar.title}
                    </h3>
                    <span className="font-display mt-1 inline-block rounded-[4px] border border-[#171D22]/15 bg-[#F5F2EB] px-2 py-0.5 text-[11px] font-semibold text-[#4A5259]">
                      {pillar.spec}
                    </span>
                  </div>
                </div>

                <p className="font-body m-0 flex-1 text-sm leading-relaxed text-[#4A5259]">
                  {pillar.description}
                </p>
              </article>
            );
          })}
        </div>
      </section>

      {/* SECTION 2: PANDUAN MEMULAI & HAK AKSES DUA LAPIS */}
      <section
        id="panduan"
        className="mx-auto max-w-[1376px] border-x border-t border-[#171D22]/15 bg-[#EDE8DC]/60 px-4 py-14 sm:px-8 lg:px-14 lg:py-20"
      >
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          {/* Left 5 cols: 3 Langkah Memulai */}
          <div className="lg:col-span-5">
            <h2 className="font-display mb-3 text-2xl font-bold uppercase tracking-[-0.015em] text-[#171D22] sm:text-3xl">
              Mulai dalam 3 Langkah Sederhana
            </h2>
            <p className="font-body mb-7 text-sm leading-relaxed text-[#4A5259]">
              Dari nol hingga siap dibagikan ke grup keluarga dalam hitungan menit, tanpa perlu pasang aplikasi tambahan.
            </p>

            <ol className="space-y-4">
              {START_STEPS.map((item) => (
                <li
                  key={item.step}
                  className="flex gap-4 rounded-[6px] border border-[#171D22]/30 bg-[#FCFBF7] p-4"
                >
                  <span className="font-display tabular-nums flex h-9 w-9 shrink-0 items-center justify-center rounded-[5px] border border-[#171D22] bg-[#F5F2EB] text-sm font-bold text-[#171D22]">
                    {item.step}
                  </span>
                  <div>
                    <h3 className="font-display mb-1 text-base font-bold text-[#171D22]">
                      {item.title}
                    </h3>
                    <p className="font-body m-0 text-xs leading-relaxed text-[#4A5259] sm:text-sm">
                      {item.body}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          {/* Right 7 cols: Pembagian Peran Interaktif */}
          <div
            id="hak-akses"
            className="rounded-[6px] border-[1.25px] border-[#171D22] bg-[#FCFBF7] p-5 sm:p-8 lg:col-span-7"
          >
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#171D22]/20 pb-4">
              <div>
                <h3 className="font-display text-xl font-bold text-[#171D22]">
                  Pembagian Peran &amp; Hak Akses
                </h3>
                <p className="font-body mt-0.5 text-xs text-[#4A5259]">
                  Pilih tiap peran untuk melihat batasan kewenangan anggota keluarga yang Anda undang.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#15803D]/35 bg-[#F5F2EB] px-3 py-1 text-xs font-semibold text-[#15803D]">
                <Lock className="h-3.5 w-3.5" />
                Dengan Persetujuan Admin
              </span>
            </div>

            <div className="mb-6 flex flex-wrap gap-2" role="tablist" aria-label="Pilih peran hak akses">
              {ROLES_MATRIX.map((role) => {
                const isActive = role.key === activeRoleKey;
                const Icon = role.icon;
                return (
                  <button
                    key={role.key}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveRoleKey(role.key)}
                    className={`font-display inline-flex items-center gap-2 rounded-[5px] border px-3.5 py-2 text-sm font-medium transition cursor-pointer ${
                      isActive
                        ? 'border-[#171D22] bg-[#171D22] text-[#FCFBF7]'
                        : 'border-[#171D22]/25 bg-[#F5F2EB] text-[#171D22] hover:bg-[#EDE8DC]'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{role.badge}</span>
                  </button>
                );
              })}
            </div>

            <div className="border-t border-[#171D22]/20 pt-5 transition-all duration-200">
              <div className="mb-4 flex items-center gap-3">
                <span
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[5px] text-[#FCFBF7]"
                  style={{ backgroundColor: activeRole.badgeColor }}
                >
                  <activeRole.icon className="h-4 w-4" />
                </span>
                <div>
                  <h4 className="font-display text-base font-bold text-[#171D22]">
                    {activeRole.badge}
                  </h4>
                  <p className="font-body text-xs text-[#4A5259]">{activeRole.summary}</p>
                </div>
              </div>

              <ul className="space-y-2.5">
                {activeRole.permissions.map((perm) => (
                  <li key={perm} className="flex items-start gap-2.5 text-sm text-[#171D22]">
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0"
                      style={{ color: activeRole.badgeColor }}
                    />
                    <span className="font-body leading-relaxed">{perm}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-2">
              <span className="font-body text-xs text-[#4A5259]">
                Ingin tahu cara menjaga urutan keluarga agar tidak tertukar?
              </span>
              <button
                type="button"
                onClick={() => onOpenAboutFaq?.()}
                className="font-display inline-flex items-center gap-1.5 text-sm font-semibold text-[#B95629] hover:text-[#9E4720] transition cursor-pointer"
              >
                <span>Lihat Panduan &amp; Tanya Jawab</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: PAKET & HARGA RESMI */}
      <section
        id="harga"
        className="mx-auto max-w-[1376px] border-x border-t border-[#171D22]/15 bg-[#F5F2EB] px-4 py-14 sm:px-8 lg:px-14 lg:py-20"
      >
        <div className="mb-10 flex flex-col justify-between gap-4 border-b border-[#171D22] pb-6 md:flex-row md:items-end">
          <div>
            <h2 className="font-display m-0 text-2xl font-bold uppercase tracking-[-0.015em] text-[#171D22] sm:text-3xl lg:text-4xl">
              Pilih Kapasitas Sesuai Besar Keluarga
            </h2>
            <p className="font-body mt-2 max-w-xl text-sm leading-relaxed text-[#4A5259]">
              Mulai gratis tanpa batas waktu. Tingkatkan kapasitas sekali bayar per tahun saat silsilah berkembang—tanpa perpanjangan otomatis.
            </p>
          </div>
          <div className="font-body inline-flex items-center gap-2 rounded-[5px] border border-[#171D22]/25 bg-[#FCFBF7] px-3.5 py-2 text-xs text-[#171D22]">
            <FileCheck2 className="h-4 w-4 text-[#15803D]" />
            <span>Semua paket termasuk unduh gambar cetak &amp; arsip offline</span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {PRICING_TIERS.map((tier) => (
            <div
              key={tier.id}
              className={`relative flex flex-col justify-between rounded-[6px] p-6 sm:p-7 transition ${
                tier.highlighted
                  ? 'border-[2px] border-[#171D22] bg-[#FCFBF7] shadow-[0_12px_28px_-12px_rgba(23,29,34,0.18)]'
                  : 'border-[1.25px] border-[#171D22]/60 bg-[#FCFBF7]'
              }`}
            >
              <div>
                <div className="mb-4 flex items-center justify-between gap-2">
                  <h3 className="font-display text-xl font-bold text-[#171D22]">{tier.name}</h3>
                  {tier.badge && (
                    <span className="font-display rounded-full bg-[#B95629] px-3 py-1 text-[11px] font-bold tracking-[0.04em] text-[#FCFBF7]">
                      {tier.badge}
                    </span>
                  )}
                </div>

                <div className="mb-3 flex items-baseline gap-2 border-b border-[#171D22]/15 pb-4">
                  <span className="font-display tabular-nums text-3xl font-bold text-[#171D22] sm:text-4xl">
                    {tier.price}
                  </span>
                  <span className="font-body text-xs text-[#4A5259]">{tier.period}</span>
                </div>

                <p className="font-body mb-5 text-sm leading-relaxed text-[#4A5259]">
                  {tier.description}
                </p>

                <ul className="mb-7 space-y-2.5">
                  {tier.specs.map((spec) => (
                    <li key={spec} className="flex items-start gap-2.5 text-sm text-[#171D22]">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#047857]" />
                      <span className="font-body">{spec}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => onOpenAuth?.(true)}
                className={`font-display flex w-full items-center justify-center gap-2 rounded-[5px] px-4 py-3 text-sm font-semibold transition cursor-pointer ${
                  tier.highlighted
                    ? 'bg-[#B95629] text-[#FCFBF7] hover:bg-[#9E4720]'
                    : 'border-[1.5px] border-[#171D22] bg-[#F5F2EB] text-[#171D22] hover:bg-[#EDE8DC]'
                }`}
              >
                <span>{tier.ctaText}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>

        {/* Duitku Official Trust Strip */}
        <div className="mt-8 rounded-[6px] border border-[#171D22]/25 bg-[#FCFBF7] p-5">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div>
              <p className="font-display text-sm font-bold text-[#171D22]">
                Pembayaran Aman &amp; Resmi via Duitku
              </p>
              <p className="font-body mt-0.5 text-xs text-[#4A5259]">
                Paket langsung aktif otomatis dalam hitungan detik setelah pembayaran berhasil.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-5">
              {PAYMENT_CHANNELS.map((ch) => (
                <span
                  key={ch}
                  className="font-display flex items-center justify-center whitespace-nowrap rounded-[4px] border border-[#171D22]/20 bg-[#F5F2EB] px-2.5 py-1 text-[11px] font-semibold text-[#171D22]"
                >
                  {ch}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4: PERTANYAAN UMUM */}
      <section
        id="faq"
        className="mx-auto max-w-[1376px] border-x border-t border-[#171D22]/15 bg-[#EDE8DC]/50 px-4 py-14 sm:px-8 lg:px-14 lg:py-20"
      >
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="font-display mb-3 text-2xl font-bold uppercase tracking-[-0.015em] text-[#171D22] sm:text-3xl">
              Pertanyaan Umum &amp; Keamanan
            </h2>
            <p className="font-body mb-5 text-sm leading-relaxed text-[#4A5259]">
              Transparansi privasi, hak akses keluarga, serta ketentuan paket layanan.
            </p>
            <button
              type="button"
              onClick={() => onOpenAboutFaq?.()}
              className="font-display inline-flex items-center gap-2 rounded-[5px] border-[1.5px] border-[#171D22] bg-[#FCFBF7] px-4 py-2.5 text-sm font-semibold text-[#171D22] transition hover:bg-[#EDE8DC] cursor-pointer"
            >
              <HelpCircle className="h-4 w-4 text-[#B95629]" />
              <span>Pelajari Fitur &amp; Panduan Lengkap</span>
            </button>
          </div>

          <div className="space-y-3 lg:col-span-8">
            {LANDING_FAQS.map((item, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={item.q}
                  className="overflow-hidden rounded-[6px] border border-[#171D22]/30 bg-[#FCFBF7]"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIndex(isOpen ? -1 : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition hover:bg-[#F5F2EB]/60 cursor-pointer"
                  >
                    <span className="font-display text-sm font-bold text-[#171D22] sm:text-base">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#4A5259] transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-[#B95629]' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-[#171D22]/15 bg-[#FCFBF7] px-5 py-4">
                      <p className="font-body m-0 text-sm leading-relaxed text-[#4A5259]">
                        {item.a}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FOOTER + KEBIJAKAN KEPATUHAN DUITKU */}
      <footer className="mx-auto max-w-[1376px] border-x border-t-[1.5px] border-[#171D22] bg-[#171D22] px-4 py-12 text-[#F5F2EB] sm:px-8 lg:px-14">
        <div className="grid grid-cols-1 gap-8 border-b border-[#F5F2EB]/15 pb-8 md:grid-cols-12">
          <div className="md:col-span-5">
            <div className="mb-3 flex items-center gap-3">
              <img
                src="/assets/plates/brand-logo.png"
                alt="Logo Silsilah Keluarga Indonesia"
                className="h-9 w-9 rounded-full bg-[#F5F2EB] p-0.5 object-contain"
              />
              <span className="font-display text-lg font-bold text-[#FCFBF7]">
                Silsilah Keluarga Indonesia
              </span>
            </div>
            <p className="font-body max-w-sm text-xs leading-relaxed text-[#D4CEC3]">
              Platform arsip silsilah keluarga privat untuk menjaga sejarah, hubungan darah, dan keakraban keluarga besar Indonesia.
            </p>
          </div>

          <div className="space-y-2 text-xs text-[#D4CEC3] md:col-span-4">
            <p className="font-display mb-2 text-xs font-bold uppercase tracking-[0.06em] text-[#FCFBF7]">
              Dukungan Resmi &amp; Operasional
            </p>
            <div className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#C85A2E]" />
              <span>
                Apt. Sentra Timur Residence O19 12B, Jl. Sentra Primer Timur, Cakung, Jakarta Timur 13950
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Mail className="h-3.5 w-3.5 shrink-0 text-[#C85A2E]" />
              <a href="mailto:support@silsilahkeluarga.id" className="hover:text-[#FCFBF7] underline-offset-2 hover:underline">
                support@silsilahkeluarga.id
              </a>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="h-3.5 w-3.5 shrink-0 text-[#C85A2E]" />
              <a
                href="https://wa.me/6281328219697"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#FCFBF7] underline-offset-2 hover:underline"
              >
                WhatsApp CS: 0813 2821 9697
              </a>
            </div>
          </div>

          <div className="flex flex-col items-start gap-2.5 text-xs md:col-span-3">
            <p className="font-display mb-1 text-xs font-bold uppercase tracking-[0.06em] text-[#FCFBF7]">
              Kebijakan &amp; Kepatuhan
            </p>
            <button
              type="button"
              onClick={() => setComplianceModal({ open: true, tab: 'refund' })}
              className="font-body text-[#D4CEC3] hover:text-[#FCFBF7] hover:underline cursor-pointer text-left"
            >
              Kebijakan Pengembalian Dana
            </button>
            <button
              type="button"
              onClick={() => setComplianceModal({ open: true, tab: 'privacy' })}
              className="font-body text-[#D4CEC3] hover:text-[#FCFBF7] hover:underline cursor-pointer text-left"
            >
              Kebijakan Privasi &amp; Keamanan Data
            </button>
            <button
              type="button"
              onClick={() => onOpenAboutFaq?.()}
              className="font-body text-[#D4CEC3] hover:text-[#FCFBF7] hover:underline cursor-pointer text-left"
            >
              Tentang Aplikasi &amp; FAQ Lengkap
            </button>
          </div>
        </div>

        <div className="mt-6 flex flex-col items-start justify-between gap-3 text-[11.5px] text-[#A8A297] sm:flex-row sm:items-center">
          <p className="m-0">
            &copy; {new Date().getFullYear()} Silsilah Keluarga Indonesia (silsilahkeluarga.id). Seluruh hak cipta dilindungi.
          </p>
          <p className="m-0 inline-flex items-center gap-1.5">
            <Users className="h-3.5 w-3.5 text-[#C85A2E]" />
            <span>Dikelola privat untuk keluarga Indonesia</span>
          </p>
        </div>
      </footer>

      <ComplianceModal
        isOpen={complianceModal.open}
        onClose={() => setComplianceModal((prev) => ({ ...prev, open: false }))}
        initialTab={complianceModal.tab}
      />
    </div>
  );
}
