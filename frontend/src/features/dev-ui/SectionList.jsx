// Każdy plik z sections/ pojawia się na /dev/ui sam; eksportuje title i Preview
const modules = import.meta.glob('./sections/*.jsx', { eager: true });
const sections = Object.entries(modules);

export function SectionList() {
  return sections.map(([path, { title, Preview }]) => (
    <section key={path} className="mt-8">
      <h2 className="mb-4 text-xl font-semibold">{title}</h2>
      <Preview />
    </section>
  ));
}
