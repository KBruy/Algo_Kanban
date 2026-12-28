import { Box } from '@/shared/ui/Box';
import { Text } from '@/shared/ui/Text';

export const title = 'Boxy';

export function Preview() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 items-start gap-6">
        <Box size="small">
          <Text>Mały</Text>
        </Box>
        <Box>
          <Text>Średni (domyślny)</Text>
        </Box>
        <Box size="large">
          <Text>Duży</Text>
        </Box>
      </div>

      <Box layer="subtle" className="w-72 space-y-3">
        <Text tone="muted">Kolumna: w-72</Text>
        <Box size="small" layer="raised">
          <Text>Testy API</Text>
        </Box>
        <Box size="small" layer="raised">
          <Text>Dłuższy tytuł zadania, który zawija się do kilku linii</Text>
        </Box>
        <Box size="small" layer="raised">
          <Text>
            https://github.com/KN-Algo/bardzo-dluga-nazwa-repozytorium
          </Text>
        </Box>
        <Box size="small" layer="raised">
          <Text>Nowa karta</Text>
        </Box>
        <Box size="small" layer="raised">
          <Text>Nowa karta</Text>
        </Box>
      </Box>
    </div>
  );
}
