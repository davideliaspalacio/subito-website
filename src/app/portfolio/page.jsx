import LegacyPage from '@/components/LegacyPage';
import { html, script } from '@/legacy/portfolio';

export default function Page() {
  return <LegacyPage active="portfolio" html={html} script={script} />;
}
