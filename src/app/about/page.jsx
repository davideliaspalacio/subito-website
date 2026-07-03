import LegacyPage from '@/components/LegacyPage';
import { html, script } from '@/legacy/about';

export default function Page() {
  return <LegacyPage active="about" html={html} script={script} />;
}
