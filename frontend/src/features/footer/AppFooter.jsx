import { FooterBrand } from '@/features/footer/FooterBrand';
import { SocialLinks } from '@/features/footer/SocialLinks';

// Stopka pod treścią strony: autorzy po lewej, sociale koła po prawej
export function AppFooter() {
  return (
    <footer className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-border bg-surface px-8 py-4">
      <FooterBrand />
      <SocialLinks />
    </footer>
  );
}
