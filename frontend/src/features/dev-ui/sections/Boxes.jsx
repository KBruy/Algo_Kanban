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

      <Box className="w-72 space-y-3">
        <Text tone="muted">Kolumna: w-72</Text>
        <Box size="small">
          <Text>Testy API</Text>
        </Box>
        <Box size="small">
          <Text>Dłuższy tytuł zadania, który zawija się do kilku linii</Text>
        </Box>
        <Box size="small">
          <Text>
            https://github.com/KN-Algo/bardzo-dluga-nazwa-repozytorium
          </Text>
        </Box>
        <Box size="small">
          <Text>Nowa karta</Text>
        </Box>
        <Box size="small">
          <Text>Nowa karta</Text>
        </Box>
      </Box>
    </div>
  );
}
