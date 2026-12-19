import { ColorPalette } from '@/features/dev-ui/ColorPalette';

export const title = 'Kolory';

export function Preview() {
  return (
    <div className="grid grid-cols-2 gap-6">
      <ColorPalette name="Jasny motyw" />
      <div className="dark">
        <ColorPalette name="Ciemny motyw" />
      </div>
    </div>
  );
}
