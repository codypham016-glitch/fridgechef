import { brand } from '@/constants/brand';
import { LegalText, SitePage } from '@/components/site/site-page';
import { LEGAL_DATE } from '@/constants/company';
import { privacySections } from '@/features/legal/pages';

export default function PrivacyScreen() {
  return (
    <SitePage title="Privacy policy" intro={`${brand.name}, ${LEGAL_DATE}`}>
      <LegalText sections={privacySections} />
    </SitePage>
  );
}
