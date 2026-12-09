import { useSyncExternalStore } from "react";

let items = [];
let counter = 0;
const listeners = new Set();

const emit = () => listeners.forEach((listener) => listener());

function push(kind, title, description) {
  const id = ++counter;
  items = [...items, { id, kind, title, description }];
  emit();
  setTimeout(() => {
    items = items.filter((item) => item.id !== id);
    emit();
  }, 4000);
}

export const toast = {
  success: (title, description) => push("success", title, description),
  error: (title, description) => push("error", title, description),
  info: (title, description) => push("info", title, description),
};

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const useToasts = () => useSyncExternalStore(subscribe, () => items, () => items);
