import { AnimatePresence, motion } from 'framer-motion';
import { PartyPopper, PlusCircle, Sparkles } from 'lucide-react';

interface SuccessModalProps {
  open: boolean;
  count: number;
  simulated: boolean;
  onClose: () => void;
}

export function SuccessModal({ open, count, simulated, onClose }: SuccessModalProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="modal-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="success-title"
            initial={{ opacity: 0, scale: 0.86, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 18 }}
            transition={{ type: 'spring', stiffness: 320, damping: 24 }}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="modal-icon-wrap">
              <motion.div
                initial={{ rotate: -18, scale: 0.7 }}
                animate={{ rotate: [0, -8, 8, 0], scale: 1 }}
                transition={{ duration: 0.7, delay: 0.12 }}
              >
                <PartyPopper size={34} />
              </motion.div>
            </div>

            <h2 id="success-title" className="modal-title">
              ¡Gracias por compartir!
            </h2>

            <p className="modal-text">
              {count === 1
                ? 'Tu recuerdo ya forma parte de nuestra despedida de año 2026.'
                : `Tus ${count} recuerdos ya forman parte de nuestra despedida de año 2026.`}
            </p>

            {simulated && (
              <div className="demo-pill">
                <Sparkles size={14} />
                <span>Modo vista previa (API de Drive pendiente)</span>
              </div>
            )}

            <button type="button" className="primary-btn modal-btn" onClick={onClose}>
              <PlusCircle size={18} />
              <span>Subir más momentos</span>
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
