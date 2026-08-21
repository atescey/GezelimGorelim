import React from 'react';
import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import { COLORS } from '../../constants/theme';

/**
 * Parametrik ve tekrar kullanılabilir Buton Bileşeni
 *
 * @param {'primary' | 'secondary' | 'icon' | 'text'} [variant='primary'] - Buton tipi/stili
 * @param {Function} onPress - Tıklanma olayı işleyicisi
 * @param {string|React.ReactNode} [label] - Buton metni (children ile de verilebilir)
 * @param {React.ReactNode} [children] - Buton içeriği
 * @param {React.ComponentType | React.ReactElement} [icon] - Lucide simgesi veya React elementi
 * @param {'left' | 'right'} [iconPosition='left'] - İkonun yerleşimi
 * @param {boolean} [disabled=false] - Butonun devre dışı durumu
 * @param {object} [style] - Dışarıdan verilecek konteyner stil ezmeleri
 * @param {object} [textStyle] - Dışarıdan verilecek metin stil ezmeleri
 * @param {number} [activeOpacity=0.8] - Tıklanma opaklığı
 */
const Button = ({
  variant = 'primary',
  onPress,
  label,
  children,
  icon: Icon,
  iconPosition = 'left',
  disabled = false,
  style,
  textStyle,
  activeOpacity = 0.8,
  ...rest
}) => {
  const isPrimary = variant === 'primary';
  const isSecondary = variant === 'secondary';
  const isIcon = variant === 'icon';
  const isText = variant === 'text';

  const defaultIconColor = isPrimary ? '#FFFFFF' : COLORS.primaryDark;

  const defaultIconSize = isIcon ? 20 : 18;

  const renderIcon = () => {
    if (!Icon) return null;
    if (React.isValidElement(Icon)) {
      return Icon;
    }
    const IconComponent = Icon;
    return <IconComponent size={defaultIconSize} color={defaultIconColor} />;
  };

  const buttonContent = children || label;

  return (
    <TouchableOpacity
      activeOpacity={activeOpacity}
      onPress={onPress}
      disabled={disabled}
      style={[
        styles.base,
        isPrimary && styles.primary,
        isSecondary && styles.secondary,
        isIcon && styles.iconOnly,
        isText && styles.textOnly,
        disabled && styles.disabled,
        style,
      ]}
      {...rest}
    >
      {Icon && iconPosition === 'left' && (
        <View style={buttonContent ? styles.iconLeft : null}>{renderIcon()}</View>
      )}

      {buttonContent ? (
        typeof buttonContent === 'string' ? (
          <Text
            style={[
              styles.baseText,
              isPrimary && styles.primaryText,
              isSecondary && styles.secondaryText,
              isText && styles.textOnlyText,
              textStyle,
            ]}
          >
            {buttonContent}
          </Text>
        ) : (
          buttonContent
        )
      ) : null}

      {Icon && iconPosition === 'right' && (
        <View style={buttonContent ? styles.iconRight : null}>{renderIcon()}</View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  primary: {
    backgroundColor: COLORS.primary,
    height: 48,
    borderRadius: 24,
    paddingHorizontal: 20,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 8,
  },
  secondary: {
    backgroundColor: COLORS.primaryLight,
    height: 48,
    borderRadius: 24,
    paddingHorizontal: 16,
  },
  iconOnly: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 0,
  },
  textOnly: {
    backgroundColor: 'transparent',
    paddingHorizontal: 0,
    paddingVertical: 4,
  },
  disabled: {
    opacity: 0.5,
  },
  baseText: {
    fontSize: 14,
    fontWeight: '600',
  },
  primaryText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 15,
  },
  secondaryText: {
    color: COLORS.primaryDark,
    fontWeight: '600',
  },
  textOnlyText: {
    color: COLORS.primaryDark,
    fontSize: 13,
    fontWeight: '700',
  },
  iconLeft: {
    marginRight: 8,
  },
  iconRight: {
    marginLeft: 8,
  },
});

export default Button;
