import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../../constants/theme';

/**
 * Parametrik ve tekrar kullanılabilir Rozet (Badge) Bileşeni
 *
 * @param {string|React.ReactNode} label - Etiket metni
 * @param {'default' | 'primary'} [variant='default'] - Rozet renk stili varyantı
 * @param {React.ComponentType | React.ReactElement} [icon] - Lucide simgesi veya React elementi
 * @param {object} [style] - Dış konteyner stil ezmeleri
 * @param {object} [textStyle] - Metin stil ezmeleri
 */
const Badge = ({
  label,
  variant = 'default',
  icon: Icon,
  style,
  textStyle,
  ...rest
}) => {
  const isPrimary = variant === 'primary';
  const iconColor = isPrimary ? COLORS.primaryDark : COLORS.textDark;

  const renderIcon = () => {
    if (!Icon) return null;
    if (React.isValidElement(Icon)) {
      return Icon;
    }
    const IconComponent = Icon;
    return <IconComponent size={12} color={iconColor} />;
  };

  return (
    <View
      style={[
        styles.badge,
        isPrimary ? styles.primaryBadge : styles.defaultBadge,
        style,
      ]}
      {...rest}
    >
      {Icon && <View style={styles.iconContainer}>{renderIcon()}</View>}

      {typeof label === 'string' ? (
        <Text
          style={[
            styles.text,
            isPrimary ? styles.primaryText : styles.defaultText,
            textStyle,
          ]}
        >
          {label}
        </Text>
      ) : (
        label
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  iconContainer: {
    marginRight: 4,
  },
  defaultBadge: {
    backgroundColor: COLORS.secondary,
  },
  primaryBadge: {
    backgroundColor: COLORS.primaryLight,
  },
  text: {
    fontSize: 11,
    fontWeight: '600',
  },
  defaultText: {
    color: COLORS.textDark,
  },
  primaryText: {
    color: COLORS.primaryDark,
  },
});

export default Badge;
