import LegacyPage from '@/components/LegacyPage';
import { html, script } from '@/legacy/individual-blog';

export default function Page() {
  return <LegacyPage active="individual-blog" html={html} script={script} />;
}
