import { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";
import { Stack } from "expo-router";
import { Provider } from "react-redux";
import { api, ApiError } from "../src/api";
import type { User } from "../src/api";
import { signedIn, signedOut } from "../src/authSlice";
import { clearToken, loadToken } from "../src/session";
import { store, useAppDispatch, useAppSelector } from "../src/store";

function Navigation() {
  const dispatch = useAppDispatch();
  const { ready, token } = useAppSelector((state) => state.auth);

  useEffect(() => {
    let active = true;

    async function restore() {
      try {
        const saved = await loadToken();
        if (!saved) {
          if (active) dispatch(signedOut());
          return;
        }
        const user = await api<User>("/api/auth/me", "GET", undefined, saved);
        if (active) dispatch(signedIn({ token: saved, user }));
      } catch (error) {
        try {
          await clearToken();
        } finally {
          if (active) dispatch(signedOut());
        }
        if (!(error instanceof ApiError) || error.status !== 401) {
          console.error("Gagal memulihkan sesi:", error);
        }
      }
    }

    void restore().catch((error: unknown) => {
      console.error("Gagal menyiapkan sesi:", error);
    });
    return () => {
      active = false;
    };
  }, [dispatch]);

  if (!ready) {
    return (
      <View style={{ flex: 1, justifyContent: "center" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={!token}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
      <Stack.Protected guard={!!token}>
        <Stack.Screen name="(private)" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <Provider store={store}>
      <Navigation />
    </Provider>
  );
}
