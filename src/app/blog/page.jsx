import LegacyPage from '@/components/LegacyPage';
import { html, script } from '@/legacy/blog';

export default function Page() {
  return <LegacyPage active="blog" html={html} script={script} />;
}
