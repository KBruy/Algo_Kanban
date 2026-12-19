import { Heading } from '@/shared/ui/Heading';

// Każdy plik z sections/ pojawia się na /dev/ui sam; eksportuje title i Preview
const modules = import.meta.glob('./sections/*.jsx', { eager: true });
const sections = Object.entries(modules);

export function SectionList() {
  return sections.map(([path, { title, Preview }]) => (
    <section key={path} className="mt-8 space-y-4">
      <Heading level={2}>{title}</Heading>
      <Preview />
    </section>
  ));
}
