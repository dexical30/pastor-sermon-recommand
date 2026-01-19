import { useCallback, useEffect, useMemo, useState } from "react";
import { Pressable, PressableProps } from "react-native";
import { StyleSheet } from "react-native-unistyles";
import Box from "../Box";
import Icon, { IconProps } from "../Icon";
import Text from "../Text";
import { Context, Slot, State, useButtonSlotRegister } from "./context";


interface ButtonProps extends PressableProps {
  children: React.ReactNode;
}

const Button = ({
  children,
  ...props
}: ButtonProps) => {

  const [state, setState] = useState<State>({
    slots: new Set(),
    disabled: !!props.disabled,
  })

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
    setState((prev) => ({ ...prev, disabled: !!props.disabled }))
  }, [props.disabled])

  

  const value = useMemo(() => ({ ...state, register, unregister }), [state, register, unregister])

  styles.useVariants({ icon: state.slots.has('icon'), text: state.slots.has('text') })

  return (
    <Context.Provider value={value}>
      <Pressable disabled={state.disabled} {...props}>
        <Box style={styles.wrapper}>
          {children}
        </Box>
      </Pressable>
    </Context.Provider>
  )
}



export const ButtonIcon = (props: IconProps) => {
  useButtonSlotRegister('icon')


  return (
    <Icon {...props} />
  )
}

export const ButtonText = ({ children }: { children: React.ReactNode }) => {
  useButtonSlotRegister('text')
  

  return (
    <Box>
      <Text>{children}</Text>
    </Box>
  )
}


const styles = StyleSheet.create((theme) => ({
  wrapper: {
    padding: 4,
    variants: {
      icon: {
        true: {},
        false: {},
      },
      text: {
        true: {},
        false: {},
      },
    },
    compoundVariants: [
      {
        icon: true,
        text: false,
        styles: {
          width: theme.size.md,
          height: theme.size.md,
          borderRadius: theme.size.md,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        },
      },
    ]
  },
}));

export default Object.assign(Button, {
  Icon: ButtonIcon,
  Text: ButtonText,
})