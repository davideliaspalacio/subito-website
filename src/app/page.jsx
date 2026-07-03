import LegacyPage from '@/components/LegacyPage';
import { html, script } from '@/legacy/home';

export default function Page() {
  return <LegacyPage active="home" html={html} script={script} />;
}
