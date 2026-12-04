import NetInfo from "@react-native-community/netinfo";
import { createSyncStoragePersister } from "@tanstack/query-sync-storage-persister";
import {
    focusManager,
    onlineManager,
    QueryClient,
} from "@tanstack/react-query";
import { AppState, Platform } from "react-native";
import { createMMKV } from "react-native-mmkv";

const nativeStorage = Platform.OS === "web" ? undefined : createMMKV();
const webStorage =
  Platform.OS === "web" && typeof window !== "undefined"
    ? window.localStorage
    : undefined;

const clientStorage = {
  setItem: (key: string, value: string) => {
    if (webStorage) {
      webStorage.setItem(key, value);
    } else {
      nativeStorage?.set(key, value);
    }
  },
  getItem: (key: string) =>
    webStorage?.getItem(key) ?? nativeStorage?.getString(key) ?? null,
  removeItem: (key: string) => {
    if (webStorage) {
      webStorage.removeItem(key);
    } else {
      nativeStorage?.remove(key);
    }
  },
};

export const persister = createSyncStoragePersister({ storage: clientStorage });

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      gcTime: 1000 * 60 * 60 * 24, // 24 hours
      retry: 2,
      networkMode: "always",
    },
  },
});

onlineManager.setEventListener((setOnline) => {
  const unsubscribe = NetInfo.addEventListener((state) =>
    setOnline(!!state.isConnected),
  );
  return unsubscribe;
});

focusManager.setEventListener((handleFocus) => {
  const subScription = AppState.addEventListener("change", (status) => {
    handleFocus(status === "active");
  });
  return () => subScription.remove();
});
