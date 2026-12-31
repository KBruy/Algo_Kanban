import { Box } from '@/shared/ui/Box';
import { Markdown } from '@/shared/ui/Markdown';

export const title = 'Markdown';

const EXAMPLE = `# Nagłówek 1
## Nagłówek 2
### Nagłówek 3
Tekst **pogrubiony**, *pochylony* i \`kod w linii\`.
Druga linia po jednym enterze i [link](https://algo.pwr.edu.pl).

- punkt
- punkt z listą
  - niżej

1. pierwszy
2. drugi

> Cytat

\`\`\`
def suma(a, b):
    return a + b
\`\`\`

---

Koniec`;

export function Preview() {
  return (
    <Box>
      <Markdown>{EXAMPLE}</Markdown>
    </Box>
  );
}
