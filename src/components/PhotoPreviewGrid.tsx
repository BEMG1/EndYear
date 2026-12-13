import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Loader2, X } from 'lucide-react';
import type { PhotoItem } from '../types';

interface PhotoPreviewGridProps {
  photos: PhotoItem[];
  disabled: boolean;
  onRemove: (id: string) => void;
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function PhotoPreviewGrid({ photos, disabled, onRemove }: PhotoPreviewGridProps) {
  if (photos.length === 0) return null;

  return (
    <div className="preview-section">
      <div className="preview-header">
        <span className="preview-count">
          {photos.length} {photos.length === 1 ? 'momento listo' : 'momentos listos'}
        </span>
      </div>

      <div className="preview-grid">
        <AnimatePresence mode="popLayout">
          {photos.map((photo, index) => (
            <motion.div
              key={photo.id}
              layout
              initial={{ opacity: 0, scale: 0.85, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.78 }}
              transition={{
                type: 'spring',
                stiffness: 360,
                damping: 26,
                delay: Math.min(index * 0.04, 0.2),
              }}
              className={`preview-card is-${photo.status}`}
            >
              <img src={photo.previewUrl} alt={photo.file.name} className="preview-img" />

              {!disabled && photo.status !== 'uploading' && (
                <button
                  type="button"
                  className="remove-btn"
                  onClick={() => onRemove(photo.id)}
                  aria-label={`Quitar ${photo.file.name}`}
                >
                  <X size={14} />
                </button>
              )}

              <div className="preview-overlay">
                {photo.status === 'idle' && (
                  <span className="size-pill">{formatFileSize(photo.file.size)}</span>
                )}

                {photo.status === 'uploading' && (
                  <div className="status-stack">
                    <Loader2 size={18} className="spin gold-icon" />
                    <span className="status-text">{photo.progress}%</span>
                    <div className="mini-progress">
                      <motion.div
                        className="mini-progress-fill"
                        initial={{ width: 0 }}
                        animate={{ width: `${photo.progress}%` }}
                        transition={{ ease: 'easeOut', duration: 0.2 }}
                      />
                    </div>
                  </div>
                )}

                {photo.status === 'success' && (
                  <motion.div
                    initial={{ scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="status-badge success"
                  >
                    <CheckCircle2 size={16} />
                    <span>Guardada</span>
                  </motion.div>
                )}

                {photo.status === 'error' && (
                  <div className="status-badge error" title={photo.errorMessage}>
                    <AlertCircle size={16} />
                    <span>Error</span>
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
