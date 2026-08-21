import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { COLORS } from '../../constants/theme';

/**
 * Parametrik Kart (Wrapper) Bileşeni
 *
 * @param {React.ReactNode} children - Kart içerik elemanları
 * @param {Function} [onPress] - Tıklama olayı (varsa TouchableOpacity, yoksa View olarak davranır)
 * @param {'default' | 'compact'} [variant='default'] - Kart varyantı (radius ve padding farkları için)
 * @param {object} [style] - Dışarıdan verilecek stil ezmeleri
 * @param {number} [activeOpacity=0.85] - Tıklanma opaklığı
 */
const Card = ({
  children,
  onPress,
  variant = 'default',
  style,
  activeOpacity = 0.85,
  ...rest
}) => {
  const isCompact = variant === 'compact';

  const ContainerComponent = onPress ? TouchableOpacity : View;

  const containerProps = onPress
    ? { onPress, activeOpacity, ...rest }
    : { ...rest };

  return (
    <ContainerComponent
      style={[
        styles.card,
        isCompact ? styles.compact : styles.default,
        style,
      ]}
      {...containerProps}
    >
      {children}
    </ContainerComponent>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.cardBg,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
  default: {
    borderRadius: 20,
  },
  compact: {
    borderRadius: 16,
  },
});

export default Card;
