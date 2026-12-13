import { useCallback, useEffect, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import confetti from 'canvas-confetti';
import { motion } from 'framer-motion';
import {
  Camera,
  ImagePlus,
  Loader2,
  Sparkles,
  UserRound,
  MessageSquareHeart,
  Info,
} from 'lucide-react';
import { CompanyLogos } from './components/CompanyLogos';
import { FestiveBackground } from './components/FestiveBackground';
import { PhotoPreviewGrid } from './components/PhotoPreviewGrid';
import { SessionGallery } from './components/SessionGallery';
import { SuccessModal } from './components/SuccessModal';
import { isDriveConfigured, uploadPhotoToDrive } from './services/driveApi';
import type { PhotoItem, UploadedMemory } from './types';

function createId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function fireCelebrationConfetti() {
  const colors = ['#f4d06f', '#ffe8a3', '#d4a24c', '#ffffff', '#f7b267'];

  confetti({
    particleCount: 70,
    spread: 72,
    origin: { y: 0.65 },
    colors,
    scalar: 0.95,
  });

  window.setTimeout(() => {
    confetti({
      particleCount: 40,
      angle: 60,
      spread: 58,
      origin: { x: 0.1, y: 0.72 },
      colors,
      scalar: 0.9,
    });
    confetti({
      particleCount: 40,
      angle: 120,
      spread: 58,
      origin: { x: 0.9, y: 0.72 },
      colors,
      scalar: 0.9,
    });
  }, 220);
}

export function App() {
  const [photos, setPhotos] = useState<PhotoItem[]>([]);
  const [memories, setMemories] = useState<UploadedMemory[]>([]);
  const [author, setAuthor] = useState('');
  const [note, setNote] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);
  const [successInfo, setSuccessInfo] = useState<{ open: boolean; count: number; simulated: boolean }>({
    open: false,
    count: 0,
    simulated: false,
  });

  const galleryInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const createdUrlsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const urls = createdUrlsRef.current;
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  const addFiles = useCallback((fileList: FileList | File[]) => {
    const incoming = Array.from(fileList).filter((file) => file.type.startsWith('image/'));
    if (incoming.length === 0) {
      setFeedbackError('Selecciona únicamente archivos de imagen (JPG, PNG, HEIC o WebP).');
      return;
    }

    setFeedbackError(null);
    const nextItems: PhotoItem[] = incoming.map((file) => {
      const previewUrl = URL.createObjectURL(file);
      createdUrlsRef.current.add(previewUrl);
      return {
        id: createId(),
        file,
        previewUrl,
        status: 'idle',
        progress: 0,
      };
    });

    setPhotos((prev) => [...prev, ...nextItems]);
  }, []);

  const handleFileInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files.length > 0) {
      addFiles(event.target.files);
    }
    event.target.value = '';
  };

  const handleRemovePhoto = (id: string) => {
    setPhotos((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target) {
        URL.revokeObjectURL(target.previewUrl);
        createdUrlsRef.current.delete(target.previewUrl);
      }
      return prev.filter((item) => item.id !== id);
    });
  };

  const pendingPhotos = photos.filter((p) => p.status === 'idle' || p.status === 'error');
  const overallProgress =
    photos.length === 0
      ? 0
      : Math.round(photos.reduce((sum, item) => sum + item.progress, 0) / photos.length);

  const handleUploadAll = async () => {
    if (pendingPhotos.length === 0 || isUploading) return;

    setIsUploading(true);
    setFeedbackError(null);

    let successCount = 0;
    let errorCount = 0;
    let usedSimulation = false;
    const newMemories: UploadedMemory[] = [];

    for (const item of pendingPhotos) {
      setPhotos((prev) =>
        prev.map((p) =>
          p.id === item.id ? { ...p, status: 'uploading', progress: 4, errorMessage: undefined } : p,
        ),
      );

      try {
        const result = await uploadPhotoToDrive(
          item.file,
          { author: author.trim(), note: note.trim() },
          (progress) => {
            setPhotos((prev) =>
              prev.map((p) => (p.id === item.id ? { ...p, progress } : p)),
            );
          },
        );

        successCount += 1;
        if (result.simulated) usedSimulation = true;

        setPhotos((prev) =>
          prev.map((p) => (p.id === item.id ? { ...p, status: 'success', progress: 100 } : p)),
        );

        newMemories.push({
          id: item.id,
          name: result.name || item.file.name,
          previewUrl: item.previewUrl,
          author: author.trim() || undefined,
          note: note.trim() || undefined,
          uploadedAt: Date.now(),
          driveUrl: result.url,
          simulated: result.simulated,
        });
      } catch (err) {
        errorCount += 1;
        const message = err instanceof Error ? err.message : 'Error al subir la foto.';
        setPhotos((prev) =>
          prev.map((p) =>
            p.id === item.id ? { ...p, status: 'error', progress: 0, errorMessage: message } : p,
          ),
        );
      }
    }

    if (newMemories.length > 0) {
      setMemories((prev) => [...newMemories, ...prev]);
    }

    setIsUploading(false);

    if (successCount > 0) {
      fireCelebrationConfetti();
      setSuccessInfo({ open: true, count: successCount, simulated: usedSimulation });
    }

    if (errorCount > 0) {
      setFeedbackError(
        errorCount === 1
          ? '1 foto no pudo subirse. Puedes intentarlo de nuevo.'
          : `${errorCount} fotos no pudieron subirse. Puedes intentarlo de nuevo.`,
      );
    }
  };

  const handleCloseSuccess = () => {
    setSuccessInfo((prev) => ({ ...prev, open: false }));
    setPhotos((prev) => prev.filter((p) => p.status !== 'success'));
    setNote('');
  };

  return (
    <div className="app-shell">
      <div className="ambient-glow glow-top" aria-hidden="true" />
      <div className="ambient-glow glow-bottom" aria-hidden="true" />
      <FestiveBackground />

      <main className="mobile-stage">
        <motion.header
          className="hero"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <CompanyLogos />

          <h1 className="hero-title">
            <span className="hero-title-main">Despedida de año</span>
            <span className="hero-year">2026</span>
          </h1>

          <div className="gold-divider" aria-hidden="true">
            <span className="divider-line" />
            <span className="divider-diamond" />
            <span className="divider-line" />
          </div>

          <motion.p
            className="hero-subtitle"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.28, duration: 0.6 }}
          >
            Este año dejó huella en cada uno de nosotros, y cada mirada cuenta una parte de la historia. Sube aquí los momentos que capturaste para que, al reunirlos todos, podamos ver el año completo y despedirlo juntos.
          </motion.p>
        </motion.header>

        <motion.section
          className="upload-card"
          initial={{ opacity: 0, y: 26 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        >
          {!isDriveConfigured && (
            <div className="config-banner" role="status">
              <Info size={15} className="config-icon" />
              <span>
                Vista previa activa: configura <code>VITE_DRIVE_API_URL</code> para enviar las
                fotos a tu Google Drive.
              </span>
            </div>
          )}

          <div className="meta-fields">
            <label className="input-group">
              <UserRound size={16} className="input-icon" />
              <input
                type="text"
                placeholder="Tu nombre (opcional)"
                value={author}
                disabled={isUploading}
                maxLength={60}
                onChange={(event) => setAuthor(event.target.value)}
              />
            </label>

            <label className="input-group">
              <MessageSquareHeart size={16} className="input-icon" />
              <input
                type="text"
                placeholder="Un mensaje breve sobre estos momentos (opcional)"
                value={note}
                disabled={isUploading}
                maxLength={140}
                onChange={(event) => setNote(event.target.value)}
              />
            </label>
          </div>

          <div className="picker-actions">
            <motion.button
              whileTap={{ scale: 0.96 }}
              type="button"
              className="picker-btn picker-btn-primary"
              disabled={isUploading}
              onClick={() => galleryInputRef.current?.click()}
            >
              <ImagePlus size={20} />
              <span>Galería</span>
            </motion.button>

            <motion.button
              whileTap={{ scale: 0.96 }}
              type="button"
              className="picker-btn picker-btn-secondary"
              disabled={isUploading}
              onClick={() => cameraInputRef.current?.click()}
            >
              <Camera size={20} />
              <span>Tomar foto</span>
            </motion.button>

            <input
              ref={galleryInputRef}
              type="file"
              accept="image/*"
              multiple
              hidden
              onChange={handleFileInputChange}
            />
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              hidden
              onChange={handleFileInputChange}
            />
          </div>

          {feedbackError && (
            <motion.p
              className="error-message"
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {feedbackError}
            </motion.p>
          )}

          <PhotoPreviewGrid
            photos={photos}
            disabled={isUploading}
            onRemove={handleRemovePhoto}
          />

          {isUploading && (
            <div className="overall-progress">
              <div className="overall-progress-meta">
                <span>Guardando en Google Drive…</span>
                <span>{overallProgress}%</span>
              </div>
              <div className="overall-progress-track">
                <motion.div
                  className="overall-progress-fill"
                  initial={{ width: 0 }}
                  animate={{ width: `${overallProgress}%` }}
                  transition={{ ease: 'easeOut', duration: 0.25 }}
                />
              </div>
            </div>
          )}

          <motion.button
            whileTap={pendingPhotos.length > 0 && !isUploading ? { scale: 0.97 } : undefined}
            type="button"
            className={`primary-btn submit-btn ${pendingPhotos.length > 0 ? 'is-ready' : ''}`}
            disabled={pendingPhotos.length === 0 || isUploading}
            onClick={handleUploadAll}
          >
            {isUploading ? (
              <>
                <Loader2 size={19} className="spin" />
                <span>Subiendo recuerdos…</span>
              </>
            ) : (
              <>
                <Sparkles size={18} />
                <span>
                  {pendingPhotos.length === 0
                    ? 'Selecciona fotos para compartir'
                    : pendingPhotos.length === 1
                      ? 'Guardar 1 recuerdo'
                      : `Guardar ${pendingPhotos.length} recuerdos`}
                </span>
              </>
            )}
          </motion.button>
        </motion.section>

        <SessionGallery memories={memories} />

        <footer className="footer">
          <p>Hecho con cariño para recordar este 2026 ✨</p>
        </footer>
      </main>

      <SuccessModal
        open={successInfo.open}
        count={successInfo.count}
        simulated={successInfo.simulated}
        onClose={handleCloseSuccess}
      />
    </div>
  );
}
