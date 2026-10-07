import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, BORDER_RADIUS, SPACING } from '../../constants/theme';

interface BadgeProps {
  label: string;
  variant?: 'primary' | 'warning' | 'success' | 'danger' | 'neutral';
}

export const Badge: React.FC<BadgeProps> = ({ label, variant = 'neutral' }) => {
  const getColors = () => {
    switch (variant) {
      case 'primary': return { bg: 'rgba(13, 148, 136, 0.2)', text: COLORS.primary };
      case 'warning': return { bg: 'rgba(245, 158, 11, 0.2)', text: COLORS.warning };
      case 'success': return { bg: 'rgba(16, 185, 129, 0.2)', text: COLORS.success };
      case 'danger': return { bg: 'rgba(239, 68, 68, 0.2)', text: COLORS.danger };
      default: return { bg: COLORS.cardBorder, text: COLORS.textSecondary };
    }
  };

  const { bg, text } = getColors();

  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={[styles.text, { color: text }]}>{label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 3,
    borderRadius: BORDER_RADIUS.full,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: 10,
    fontWeight: '800',
    textTransform: 'uppercase',
  },
});
