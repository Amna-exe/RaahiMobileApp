import { Platform, StyleSheet, Text as NativeText, type TextProps } from 'react-native';
import { useTranslation } from '@/hooks/useTranslation';

const URDU = /[\u0600-\u06FF]/;

function plainText(children: TextProps['children']): string {
  return Array.isArray(children) ? children.map(plainText).join('') : String(children ?? '');
}

/**
 * Text for the whole app. Plain interface text is translated, and Urdu, whether
 * translated or from the question bank, gets its own font, line height and direction.
 */
export function Text({ style, children, ...props }: TextProps) {
  const { t, rtl } = useTranslation();
  const content = typeof children === 'string' ? t(children) : children;
  const isUrdu = URDU.test(plainText(content));
  const flat = StyleSheet.flatten(style) ?? {};
  const size = flat.fontSize ?? 14;

  // Styles that name a side mean that side of the screen. Otherwise Urdu starts
  // on the right and anything else follows the layout.
  let side = flat.textAlign ?? (isUrdu || rtl ? 'right' : undefined);
  // In a right-to-left layout React Native swaps left and right; browsers do not.
  if (rtl && Platform.OS !== 'web') {
    if (side === 'right') side = 'left';
    else if (side === 'left') side = 'right';
  }

  return (
    <NativeText
      {...props}
      style={[
        style,
        { textAlign: side },
        isUrdu && {
          // Nastaliq is much taller than Latin text and is clipped by Latin line heights.
          fontFamily: /600|700/.test(flat.fontFamily ?? '')
            ? 'NotoNastaliqUrdu_700Bold'
            : 'NotoNastaliqUrdu_400Regular',
          lineHeight: Math.max(flat.lineHeight ?? 0, Math.round(size * 2)),
          letterSpacing: 0,
          writingDirection: 'rtl',
        },
      ]}
    >
      {content}
    </NativeText>
  );
}
