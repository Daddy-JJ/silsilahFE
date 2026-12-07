import React, { useState, useEffect } from 'react';
import Cropper from 'react-easy-crop';
import { getCroppedImg } from '../utils/cropUtils';
import { X, Check, ZoomIn, AlertCircle } from 'lucide-react';
import { useBodyScrollLock } from '../hooks/useBodyScrollLock';

export default function ImageCropperModal({ isOpen, imageSrc, onClose, onCropComplete }) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useBodyScrollLock(isOpen);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown, { capture: true });
    return () => window.removeEventListener('keydown', handleKeyDown, { capture: true });
  }, [isOpen, onClose]);

  if (!isOpen || !imageSrc) return null;

  const onCropAreaComplete = (_, areaPixels) => {
    setCroppedAreaPixels(areaPixels);
  };

  const handleConfirm = async () => {
    if (!croppedAreaPixels) return;
    setIsProcessing(true);
    setErrorMsg('');
    try {
      const croppedImageBlobUrl = await getCroppedImg(imageSrc, croppedAreaPixels, 0);
      onCropComplete(croppedImageBlobUrl);
    } catch (e) {
      setErrorMsg(e?.message || 'Gagal memproses dan memotong gambar. Silakan coba kembali.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-[#171D22]/70 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Sesuaikan Foto Profil"
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-[6px] border-[1.5px] border-[#171D22] bg-[#FCFBF7] shadow-[0_24px_48px_-16px_rgba(23,29,34,0.35)] animate-modal-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b-[1.25px] border-[#171D22] bg-[#F5F2EB] px-5 py-3.5">
          <h3 className="font-display text-sm font-bold text-[#171D22]">
            Sesuaikan Potongan Foto (1:1)
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-[5px] border border-[#171D22]/20 bg-[#FCFBF7] text-[#171D22] hover:bg-[#EDE8DC] cursor-pointer"
            aria-label="Tutup editor foto"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="relative h-72 w-full bg-[#171D22]">
          <Cropper
            image={imageSrc}
            crop={crop}
            zoom={zoom}
            aspect={1}
            cropShape="round"
            showGrid={false}
            onCropChange={setCrop}
            onCropComplete={onCropAreaComplete}
            onZoomChange={setZoom}
          />
        </div>

        <div className="space-y-4 p-5">
          {errorMsg && (
            <div className="flex items-start gap-2 rounded-[5px] border border-[#BE123C]/40 bg-[#FFF1F2] p-2.5 text-xs text-[#9F1239]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#BE123C]" />
              <span className="font-body">{errorMsg}</span>
            </div>
          )}

          <div className="flex items-center gap-3">
            <ZoomIn className="h-4 w-4 shrink-0 text-[#4A5259]" />
            <input
              type="range"
              min={1}
              max={3}
              step={0.05}
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
              className="w-full accent-[#B95629]"
              aria-label="Zoom foto"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="font-display rounded-[5px] border border-[#171D22]/25 bg-[#F5F2EB] px-4 py-2 text-xs font-bold text-[#171D22] hover:bg-[#EDE8DC] cursor-pointer"
            >
              Batal
            </button>
            <button
              type="button"
              disabled={isProcessing}
              onClick={handleConfirm}
              className="font-display inline-flex items-center gap-1.5 rounded-[5px] bg-[#B95629] px-4 py-2 text-xs font-bold text-[#FCFBF7] transition hover:bg-[#9E4720] disabled:opacity-50 cursor-pointer"
            >
              <Check className="h-3.5 w-3.5" />
              <span>{isProcessing ? 'Memproses...' : 'Terapkan Foto'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
