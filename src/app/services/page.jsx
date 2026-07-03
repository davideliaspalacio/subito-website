import LegacyPage from '@/components/LegacyPage';
import { html, script } from '@/legacy/services';

export default function Page() {
  return <LegacyPage active="services" html={html} script={script} />;
}
