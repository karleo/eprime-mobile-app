import { Brand } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

/** Brand surface/text colors for the current color scheme. */
export function useBrand() {
  const scheme = useColorScheme();
  return scheme === 'dark' ? Brand.dark : Brand.light;
}
