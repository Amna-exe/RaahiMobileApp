import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useTranslation } from '@/hooks/useTranslation';

/** An arrow or chevron that turns around in right-to-left layouts. */
export function DirectionalIcon({
  name,
  size,
  color,
}: {
  name: 'arrow-back' | 'arrow-forward' | 'chevron-right';
  size: number;
  color: string;
}) {
  const { rtl } = useTranslation();
  return <MaterialIcons name={name} size={size} color={color} style={rtl ? { transform: [{ scaleX: -1 }] } : undefined} />;
}
