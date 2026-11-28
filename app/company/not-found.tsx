import { NavButton } from '@/components/NavButton';
import { PageState } from '@/components/PageState';

export default function CompanyNotFound() {
  return <PageState kind="not-found" action={<NavButton href="/company/dashboard" variant="secondary" icon="arrow-left">Volver al inicio</NavButton>} />;
}
