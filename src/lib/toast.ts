import { useSyncExternalStore } from 'react';

export type ToastState = { id: number; text: string } | null;

let current: ToastState = null;
let counter = 0;
let timer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

const emit = () => listeners.forEach((listener) => listener());
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export function toast(text: string, duration = 2400): void {
  current = { id: ++counter, text };
  emit();
  clearTimeout(timer);
  timer = setTimeout(() => {
    current = null;
    emit();
  }, duration);
}

export const useToast = (): ToastState => useSyncExternalStore(subscribe, () => current, () => null);