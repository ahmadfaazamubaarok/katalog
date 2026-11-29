import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  TextInput,
  StyleSheet,
  TextInputProps,
  Animated,
  ViewStyle,
  Text,
} from 'react-native';
import { Colors, Radius } from '../constants/theme';

interface FloatingInputProps extends TextInputProps {
  label: string;
  prefix?: string;
  containerStyle?: ViewStyle | (ViewStyle | false | undefined)[];
  rightAction?: React.ReactNode;
}

export const FloatingInput: React.FC<FloatingInputProps> = ({
  label,
  value = '',
  onChangeText,
  prefix,
  containerStyle,
  rightAction,
  style,
  multiline = false,
  ...rest
}) => {
  const [isFocused, setIsFocused] = useState(false);

  const isFloating = isFocused || (value && value.toString().length > 0);
  const animatedValue = useRef(new Animated.Value(isFloating ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(animatedValue, {
      toValue: isFloating ? 1 : 0,
      duration: 150,
      useNativeDriver: false,
    }).start();
  }, [isFloating]);

  const labelTop = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [multiline ? 16 : 16, 7],
  });

  const labelFontSize = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [15, 11],
  });

  const labelColor = isFocused ? Colors.eagerGreen : Colors.pencilGray;

  return (
    <View
      style={[
        styles.container,
        multiline && styles.containerMultiline,
        isFocused && styles.containerFocused,
        containerStyle,
      ]}
    >
      <Animated.Text
        style={[
          styles.label,
          {
            top: labelTop,
            fontSize: labelFontSize,
            color: labelColor,
          },
        ]}
        pointerEvents="none"
      >
        {label}
      </Animated.Text>

      <View style={[styles.inputRow, multiline && styles.inputRowMultiline]}>
        {prefix && isFloating && (
          <Text style={styles.prefixText}>{prefix}</Text>
        )}

        <TextInput
          style={[styles.input, multiline && styles.inputMultiline, style]}
          value={value}
          onChangeText={onChangeText}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholderTextColor="transparent"
          multiline={multiline}
          {...rest}
        />

        {rightAction && <View style={styles.rightActionBox}>{rightAction}</View>}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#f7f9fa',
    borderWidth: 1.2,
    borderColor: Colors.borderLight,
    borderRadius: Radius.button,
    paddingHorizontal: 16,
    height: 58,
    justifyContent: 'center',
    marginBottom: 14,
    position: 'relative',
  },
  containerMultiline: {
    height: 110,
    justifyContent: 'flex-start',
    paddingTop: 10,
  },
  containerFocused: {
    borderColor: Colors.eagerGreen,
    backgroundColor: Colors.paperWhite,
  },
  label: {
    position: 'absolute',
    left: 16,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 14,
  },
  inputRowMultiline: {
    marginTop: 18,
    alignItems: 'flex-start',
  },
  prefixText: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.charcoal,
    marginRight: 4,
  },
  input: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: Colors.nightInk,
    paddingVertical: 0,
    margin: 0,
  },
  inputMultiline: {
    height: 70,
    textAlignVertical: 'top',
  },
  rightActionBox: {
    padding: 4,
    marginLeft: 4,
  },
});
