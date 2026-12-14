import type { Metadata } from 'next';
import { SITE_URL } from '@/lib/seo';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ campus: string }>;
}): Promise<Metadata> {
  const { campus } = await params;
  return {
    robots: {
      index: false,
      follow: false,
    },
    // Self-canonical: otherwise it inherits /padres from the parent layout.
    alternates: {
      canonical: `${SITE_URL}/padres/${campus}`,
    },
  };
}

export default function CampusPortalLayout({ children }: { children: React.ReactNode }) {
  return children;
}
