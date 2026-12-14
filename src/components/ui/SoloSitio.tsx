'use client';

import { usePathname } from 'next/navigation';

// Partes de la web pública (cabecera, pie, WhatsApp, Analytics) que no van en la agenda privada.
export default function SoloSitio({ children }: { children: React.ReactNode }) {
  const ruta = usePathname();
  if (ruta === '/agenda' || ruta?.startsWith('/agenda/')) return null;
  return children;
}
