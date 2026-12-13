import { useState } from 'react';
import { motion } from 'framer-motion';

export interface CompanyLogo {
  src: string;
  alt: string;
  scale?: number;
}

/**
 * Coloca tus imágenes dentro de la carpeta `public/` y ajusta
 * las rutas aquí si usas otros nombres o quieres agregar más logos.
 */
const BASE_URL = import.meta.env.BASE_URL;

const COMPANY_LOGOS: CompanyLogo[] = [
  { src: `${BASE_URL}Innapsis.png`, alt: 'Innapsis', scale: 1.7 },
  { src: `${BASE_URL}Mantiz.png`, alt: 'Mantiz' },
  { src: `${BASE_URL}Cesionbnk.png`, alt: 'Cesionbnk', scale: 1.1 },
];

export function CompanyLogos() {
  const [failedSrcs, setFailedSrcs] = useState<Record<string, boolean>>({});

  return (
    <motion.div
      className="company-logos"
      initial={{ opacity: 0, scale: 0.92, y: -6 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ delay: 0.12, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      aria-label="Empresas anfitrionas"
    >
      {COMPANY_LOGOS.map((logo, index) => (
        <div key={logo.src} className="company-logo-slot">
          {index > 0 && <span className="company-logo-divider" aria-hidden="true" />}
          {failedSrcs[logo.src] ? (
            <div className="company-logo-placeholder" title={`Coloca ${logo.src} en public/`}>
              <span>{logo.alt}</span>
            </div>
          ) : (
            <div className="company-logo-frame">
              <img
                src={logo.src}
                alt={logo.alt}
                className="company-logo-img"
                style={logo.scale ? { transform: `scale(${logo.scale})` } : undefined}
                onError={() =>
                  setFailedSrcs((prev) => ({
                    ...prev,
                    [logo.src]: true,
                  }))
                }
              />
            </div>
          )}
        </div>
      ))}
    </motion.div>
  );
}
