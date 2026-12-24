import { LegalText, SitePage } from '@/components/site/site-page';
import { LEGAL_DATE } from '@/constants/company';
import { termsSections } from '@/features/legal/pages';

export default function TermsScreen() {
  return (
    <SitePage title="Terms of use" intro={`FridgeChef, ${LEGAL_DATE}`}>
      <LegalText sections={termsSections} />
    </SitePage>
  );
}
