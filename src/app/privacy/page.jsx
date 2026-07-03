import LegacyPage from '@/components/LegacyPage';
import { html, script } from '@/legacy/privacy';

export default function Page() {
  return <LegacyPage active="privacy" html={html} script={script} />;
}
