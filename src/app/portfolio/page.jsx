import { notFound } from 'next/navigation';
import LegacyPage from '@/components/LegacyPage';
import { ONLY_HOME } from '@/lib/flags';
import { html, script } from '@/legacy/portfolio';

export default function Page() {
  if (ONLY_HOME) notFound();
  return <LegacyPage active="portfolio" html={html} script={script} />;
}
