import LegacyPage from '@/components/LegacyPage';
import { html, script } from '@/legacy/terms';

export default function Page() {
  return <LegacyPage active="terms" html={html} script={script} />;
}
