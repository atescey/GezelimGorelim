import React from 'react';
import { View, TextInput, StyleSheet } from 'react-native';
import { COLORS } from '../../constants/theme';

/**
 * Parametrik ve tekrar kullanılabilir Input (Girdi) Bileşeni
 *
 * @param {string} value - Input değeri
 * @param {Function} onChangeText - Metin değiştiğinde tetiklenecek fonksiyon
 * @param {string} [placeholder] - Yer tutucu metin
 * @param {React.ComponentType | React.ReactElement} [icon] - Sol tarafta gösterilecek ikon
 * @param {object} [style] - Dış konteyner stil ezmeleri
 * @param {object} [inputStyle] - TextInput bileşeni için stil ezmeleri
 * @param {string} [placeholderTextColor] - Yer tutucu metin rengi (Varsayılan: COLORS.textMuted)
 */
const Input = ({
  value,
  onChangeText,
  placeholder,
  icon: Icon,
  style,
  inputStyle,
  placeholderTextColor = COLORS.textMuted,
  ...rest
}) => {
  const renderIcon = () => {
    if (!Icon) return null;
    if (React.isValidElement(Icon)) {
      return Icon;
    }
    const IconComponent = Icon;
    return <IconComponent size={18} color={COLORS.textMuted} />;
  };

  return (
    <View style={[styles.container, style]}>
      {Icon && <View style={styles.iconContainer}>{renderIcon()}</View>}
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={placeholderTextColor}
        style={[styles.input, Icon ? styles.inputWithIcon : null, inputStyle]}
        {...rest}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.cardBg,
    borderRadius: 24,
    paddingHorizontal: 14,
    height: 48,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  iconContainer: {
    marginRight: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: COLORS.textDark,
    height: '100%',
  },
  inputWithIcon: {
    marginLeft: 0,
  },
});

export default Input;
