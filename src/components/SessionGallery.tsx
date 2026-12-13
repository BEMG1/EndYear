import { motion } from 'framer-motion';
import { Check, ExternalLink } from 'lucide-react';
import type { UploadedMemory } from '../types';

interface SessionGalleryProps {
  memories: UploadedMemory[];
}

export function SessionGallery({ memories }: SessionGalleryProps) {
  if (memories.length === 0) return null;

  return (
    <motion.section
      className="session-gallery"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
    >
      <div className="session-header">
        <span className="session-title">Recuerdos enviados hoy</span>
        <span className="session-count">{memories.length}</span>
      </div>

      <div className="session-strip">
        {memories.map((memory, idx) => (
          <motion.div
            key={memory.id}
            className="session-item"
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: Math.min(idx * 0.05, 0.25) }}
          >
            <img src={memory.previewUrl} alt={memory.name} className="session-thumb" />
            <span className="session-check" aria-hidden="true">
              <Check size={11} />
            </span>
            {memory.driveUrl && (
              <a
                href={memory.driveUrl}
                target="_blank"
                rel="noreferrer"
                className="session-link"
                aria-label="Ver en Google Drive"
              >
                <ExternalLink size={12} />
              </a>
            )}
          </motion.div>
        ))}
      </div>
    </motion.section>
  );
}
