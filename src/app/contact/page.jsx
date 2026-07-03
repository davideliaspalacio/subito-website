import LegacyPage from '@/components/LegacyPage';
import { html, script } from '@/legacy/contact';

export default function Page() {
  return <LegacyPage active="contact" html={html} script={script} />;
}
