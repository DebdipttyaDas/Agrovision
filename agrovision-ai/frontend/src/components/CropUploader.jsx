import React, { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { UploadCloud, Sparkles, AlertTriangle } from 'lucide-react';
import AiLaserScannerMotion from './motion/AiLaserScannerMotion';
import api from '../services/api';
import { detectCropOrProduceImage } from '../utils/cropVisionDetector';

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
const MAX_SIZE_BYTES = 10 * 1024 * 1024;

const loadImageForAnalysis = (imgEl, url) =>
  new Promise((resolve, reject) => {
    if (imgEl && imgEl.complete && imgEl.naturalWidth > 0) {
      resolve(imgEl);
      return;
    }
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Unable to decode image'));
    img.src = url;
  });

const CropUploader = ({ weatherQuery, onAnalysisComplete }) => {
  const { t, i18n } = useTranslation();
  const fileInputRef = useRef(null);
  const previewImgRef = useRef(null);

  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [cropHint, setCropHint] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState('');

  const handleFileSelected = (file) => {
    setError('');
    if (!file) return;
    if (file.type && !ALLOWED_TYPES.includes(file.type.toLowerCase())) {
      setError(`${t('supportedFormats')} only`);
      return;
    }
    if (file.size > MAX_SIZE_BYTES) {
      setError(t('maxFileSize'));
      return;
    }
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    handleFileSelected(file);
  };

  const handleAnalyze = async () => {
    if (!selectedFile || isScanning) return;
    setError('');
    setIsScanning(true);
    try {
      let detectedLabels = '';
      try {
        const imgEl = await loadImageForAnalysis(previewImgRef.current, previewUrl);
        const visionResult = await detectCropOrProduceImage(imgEl, i18n.language || 'en');
        if (!visionResult.isValid) {
          setError(visionResult.errorMessage || t('invalidCropImage'));
          return;
        }
        if (visionResult.labels?.length) {
          detectedLabels = visionResult.labels.join(', ');
        }
      } catch (visionErr) {
        // If image decoding fails, block upload; otherwise fall back to server validation.
        if (visionErr?.message === 'Unable to decode image') {
          setError(t('invalidCropImage'));
          return;
        }
        console.warn('Client-side vision check skipped:', visionErr);
      }

      const formData = new FormData();
      formData.append('image', selectedFile);
      formData.append('language', i18n.language || 'en');
      if (cropHint.trim()) formData.append('cropHint', cropHint.trim());
      if (detectedLabels) formData.append('detectedLabels', detectedLabels);
      if (weatherQuery?.location) formData.append('location', weatherQuery.location);
      if (weatherQuery?.lat != null && weatherQuery?.lon != null) {
        formData.append('lat', String(weatherQuery.lat));
        formData.append('lon', String(weatherQuery.lon));
      }

      const res = await api.post('/crops/analyze', formData);
      onAnalysisComplete?.(res.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to analyze crop image');
    } finally {
      setIsScanning(false);
    }
  };

  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-xl mb-8">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <h2 className="text-lg font-bold text-white">{t('analyzeCrop')}</h2>
        <span className="text-xs text-white/50">
          {t('supportedFormats')} • {t('maxFileSize')}
        </span>
      </div>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => !isScanning && fileInputRef.current?.click()}
        className={`relative border-2 border-dashed rounded-xl p-6 text-center min-h-[240px] flex flex-col items-center justify-center cursor-pointer transition overflow-hidden ${
          isDragging
            ? 'border-emerald-400 bg-emerald-500/10'
            : 'border-white/20 hover:border-emerald-500/50 bg-slate-950/30'
        }`}
      >
        {previewUrl ? (
          <div className="relative w-full max-w-md mx-auto">
            <img
              ref={previewImgRef}
              src={previewUrl}
              alt={t('imagePreview')}
              className="w-full max-h-64 object-cover rounded-xl border border-white/10"
            />
            <AiLaserScannerMotion isScanning={isScanning} />
          </div>
        ) : (
          <>
            <UploadCloud className="w-12 h-12 text-emerald-400 mb-3" />
            <p className="text-white/75 text-sm max-w-sm">{t('dragAndDrop')}</p>
          </>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onClick={(e) => e.stopPropagation()}
          onChange={(e) => {
            handleFileSelected(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
      </div>

      <div className="mt-4 flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          value={cropHint}
          onChange={(e) => setCropHint(e.target.value)}
          placeholder={t('optionalCropName')}
          disabled={isScanning}
          className="flex-1 rounded-lg border border-white/15 bg-slate-900/70 px-3.5 py-2.5 text-sm text-white outline-none focus:border-emerald-400"
        />
        {previewUrl && (
          <button
            type="button"
            disabled={isScanning}
            onClick={() => fileInputRef.current?.click()}
            className="rounded-lg border border-white/15 bg-white/10 hover:bg-white/15 px-4 py-2.5 text-sm font-medium text-white transition cursor-pointer disabled:opacity-50"
          >
            {t('selectAnother')}
          </button>
        )}
        <button
          type="button"
          disabled={!selectedFile || isScanning}
          onClick={handleAnalyze}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-800/40 disabled:text-white/40 px-6 py-2.5 text-sm font-semibold text-white transition cursor-pointer disabled:cursor-not-allowed"
        >
          <Sparkles className="w-4 h-4" />
          {isScanning ? t('analyzing') : t('upload')}
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-3 flex items-start gap-2 text-sm text-rose-200 bg-rose-500/15 border border-rose-500/40 rounded-lg px-3.5 py-2.5"
        >
          <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
};

export default CropUploader;
