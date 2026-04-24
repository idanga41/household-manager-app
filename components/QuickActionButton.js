import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius, shadows, spacing } from '../theme';

export default function QuickActionButton({ icon, label, onPress, tint, compact = false, carousel = false }) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.button,
        compact && styles.buttonCompact,
        carousel && styles.buttonCarousel,
        pressed && styles.buttonPressed,
      ]}
      onPress={onPress}
    >
      <View
        style={[
          styles.iconWrap,
          compact && styles.iconWrapCompact,
          carousel && styles.iconWrapCarousel,
          { backgroundColor: `${tint}20` },
        ]}
      >
        <Text style={[styles.icon, compact && styles.iconCompact, carousel && styles.iconCarousel, { color: tint }]}>{icon}</Text>
      </View>
      <Text style={[styles.label, compact && styles.labelCompact, carousel && styles.labelCarousel]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: '48%',
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.md,
    alignItems: 'flex-end',
    borderWidth: 1,
    borderColor: colors.borderSoft,
    ...shadows.soft,
  },
  buttonCompact: {
    width: '31.5%',
    minHeight: 132,
  },
  buttonCarousel: {
    width: 108,
    minHeight: 0,
    marginLeft: spacing.sm,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    alignItems: 'center',
  },
  buttonPressed: {
    transform: [{ scale: 0.98 }],
  },
  iconWrap: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  iconWrapCompact: {
    width: 46,
    height: 46,
    borderRadius: 23,
  },
  iconWrapCarousel: {
    width: 54,
    height: 54,
    borderRadius: 27,
    marginBottom: spacing.sm,
  },
  icon: {
    fontSize: 24,
    fontWeight: '700',
  },
  iconCompact: {
    fontSize: 20,
  },
  iconCarousel: {
    fontSize: 22,
  },
  label: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
    textAlign: 'right',
  },
  labelCompact: {
    fontSize: 15,
    lineHeight: 21,
  },
  labelCarousel: {
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'center',
  },
});
