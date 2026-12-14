import type { Metadata } from 'next';
import { SITE_URL, SITE_NAME } from '@/lib/seo';

// Index of the /informacion SEO pages. The page itself is a client
// component, so its metadata lives here. Child /informacion/[slug] routes
// set their own title, description and canonical, which override these.
const title = 'Recursos para familias: información por campus y nivel';
const description =
  'Encuentra información detallada sobre nuestros programas educativos en cada campus y zona de Querétaro y San Miguel de Allende.';
const url = `${SITE_URL}/informacion`;

export const metadata: Metadata = {
  title,
  description,
  openGraph: {
    title: `${title} — ${SITE_NAME}`,
    description,
    url,
  },
  alternates: {
    canonical: url,
  },
};

export default function InformacionIndexLayout({ children }: { children: React.ReactNode }) {
  return children;
}
