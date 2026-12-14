import type { Metadata } from 'next';
import { SITE_URL } from '@/lib/seo';
import HomeClient from './HomeClient';

// Server wrapper so the home page can declare its own canonical. The root
// layout no longer sets one: every route used to inherit the homepage URL.
export const metadata: Metadata = {
  alternates: {
    canonical: SITE_URL,
  },
};

export default function Home() {
  return <HomeClient />;
}
