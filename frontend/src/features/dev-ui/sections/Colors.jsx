import { ColorPalette } from '@/features/dev-ui/ColorPalette';

export const title = 'Kolory';

export function Preview() {
  return (
    <div className="grid grid-cols-2 gap-6">
      <div className="light">
        <ColorPalette name="Jasny motyw" />
      </div>
      <div className="dark">
        <ColorPalette name="Ciemny motyw" />
      </div>
    </div>
  );
}
