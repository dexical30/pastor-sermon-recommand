import { useCallback, useEffect, useMemo, useState } from "react";
import { Pressable, PressableProps, ActivityIndicator, StyleProp, ViewStyle } from "react-native";
import { StyleSheet } from "react-native-unistyles";
import Box from "../Box";
import Icon, { IconProps } from "../Icon";
import Text from "../Text";
import { Context, Slot, State, useButtonSlotRegister, useButtonContext } from "./context";

export type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "danger";
export type ButtonSize = "small" | "medium" | "large";

interface ButtonProps extends Omit<PressableProps, "style"> {
  children: React.ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
}

const Button = ({
  children,
  variant = "primary",
  size = "medium",
  loading = false,
  fullWidth = false,
  disabled,
  style,
  ...props
}: ButtonProps) => {

  const [state, setState] = useState<State>({
    slots: new Set(),
    disabled: !!disabled || loading,
    variant,
  })

  const [pressed, setPressed] = useState(false);

  const register = useCallback((slot: Slot) => {
    setState((prev) => ({ ...prev, slots: new Set(prev.slots).add(slot) }))
  }, [])

  const unregister = useCallback((slot: Slot) => {
    setState((prev) => {
      const slots = new Set(prev.slots);
      slots.delete(slot);
      return { ...prev, slots }
    });
  }, [])

  useEffect(() => {
    setState((prev) => ({ ...prev, disabled: !!disabled || loading, variant }))
  }, [disabled, loading, variant])

  const value = useMemo(() => ({ ...state, register, unregister }), [state, register, unregister])

  const hasIcon = state.slots.has('icon');
  const hasText = state.slots.has('text');

  const wrapperStyle = useMemo(() => {
    return [
      styles.wrapper,
      variant === 'primary' && !state.disabled && styles.primary,
      variant === 'secondary' && !state.disabled && styles.secondary,
      variant === 'outline' && !state.disabled && styles.outline,
      variant === 'ghost' && !state.disabled && styles.ghost,
      variant === 'danger' && !state.disabled && styles.danger,
      state.disabled && styles.disabled,
      pressed && !state.disabled && styles.pressed,
      size === 'small' && hasText && styles.small,
      size === 'medium' && hasText && styles.medium,
      size === 'large' && hasText && styles.large,
      hasIcon && !hasText && styles.iconOnly,
      fullWidth && styles.fullWidth,
      style,
    ];
  }, [variant, size, state.disabled, pressed, hasIcon, hasText, fullWidth, style]);

  const getLoadingColor = () => {
    if (variant === 'primary' || variant === 'danger') return '#FFFFFF';
    if (variant === 'outline') return '#000000';
    return '#000000';
  };

  return (
    <Context.Provider value={value}>
      <Pressable 
        disabled={state.disabled}
        onPressIn={() => setPressed(true)}
        onPressOut={() => setPressed(false)}
        style={wrapperStyle}
        {...props}
      >
        <Box style={styles.container} direction={hasIcon && hasText ? "row" : "column"} gap={hasIcon && hasText ? 1 : 0}>
          {loading && (
            <ActivityIndicator 
              size="small" 
              color={getLoadingColor()} 
              style={styles.loader}
            />
          )}
          {children}
        </Box>
      </Pressable>
    </Context.Provider>
  )
}

export const ButtonIcon = (props: IconProps) => {
  useButtonSlotRegister('icon')
  const { disabled } = useButtonContext();

  return (
    <Icon 
      {...props} 
      size={props.size || 20}
      color={props.color}
    />
  )
}

export const ButtonText = ({ children, style }: { children: React.ReactNode; style?: any }) => {
  useButtonSlotRegister('text')
  const { disabled, variant } = useButtonContext();
  
  const textStyle = useMemo(() => {
    const variantStyles = {
      primary: styles.textPrimary,
      secondary: styles.textSecondary,
      outline: styles.textOutline,
      ghost: styles.textGhost,
      danger: styles.textDanger,
    };
    
    return [
      styles.text,
      variant && variantStyles[variant],
      disabled && styles.textDisabled,
      style,
    ];
  }, [variant, disabled, style]);

  return (
    <Text style={textStyle}>
      {children}
    </Text>
  )
}

const styles = StyleSheet.create((theme) => ({
  wrapper: {
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primary: {
    backgroundColor: theme.colors.primary,
  },
  secondary: {
    backgroundColor: theme.colors.dimmed,
  },
  outline: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: theme.colors.primary,
    shadowOpacity: 0,
    elevation: 0,
  },
  ghost: {
    backgroundColor: 'transparent',
    shadowOpacity: 0,
    elevation: 0,
  },
  danger: {
    backgroundColor: theme.colors.error,
  },
  disabled: {
    opacity: 0.5,
    backgroundColor: theme.colors.dimmed,
  },
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  iconOnly: {
    width: 44,
    height: 44,
    borderRadius: 22,
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
  },
  small: {
    paddingVertical: theme.gap(0.75),
    paddingHorizontal: theme.gap(2),
    minHeight: 32,
  },
  medium: {
    paddingVertical: theme.gap(1.25),
    paddingHorizontal: theme.gap(3),
    minHeight: 44,
  },
  large: {
    paddingVertical: theme.gap(1.75),
    paddingHorizontal: theme.gap(4),
    minHeight: 52,
  },
  fullWidth: {
    width: '100%',
  },
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontWeight: '600',
    fontSize: theme.text.body,
  },
  textPrimary: {
    color: '#FFFFFF',
  },
  textSecondary: {
    color: theme.colors.text,
  },
  textOutline: {
    color: theme.colors.primary,
  },
  textGhost: {
    color: theme.colors.text,
  },
  textDanger: {
    color: '#FFFFFF',
  },
  textDisabled: {
    opacity: 0.6,
  },
  loader: {
    marginRight: 0,
  },
}));

export default Object.assign(Button, {
  Icon: ButtonIcon,
  Text: ButtonText,
})
