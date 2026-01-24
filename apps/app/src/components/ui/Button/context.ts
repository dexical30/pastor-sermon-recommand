import { createContext, useContext, useEffect } from "react";

export type Slot = 'icon' | 'text';

export interface State {
  slots: Set<Slot>;
  disabled: boolean;
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
}

export interface Action {
  register: (slot: Slot) => void;
  unregister: (slot: Slot) => void;
}

export const Context = createContext<State & Action>({
  slots: new Set(),
  disabled: false,
  variant: 'primary',
  register: (slot: Slot) => { throw new Error('register not implemented') },
  unregister: (slot: Slot) => { throw new Error('unregister not implemented') },
})

export const useButtonContext = () => {
  const context = useContext(Context)
  if (!context) {
    throw new Error('useButtonContext must be used within a Button')
  }
  return context
}

export const useButtonSlotRegister = (
  slot: Slot,
) => {
  const { register, unregister } = useButtonContext()
  useEffect(() => {
    register(slot)
    return () => unregister(slot)
  }, [slot, register, unregister])
}
