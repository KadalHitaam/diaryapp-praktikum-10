import { useEffect, useState } from "react";
import { Button, Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { runDiary } from "../../../src/diarySlice";
import { useAppDispatch, useAppSelector } from "../../../src/store";
import { styles } from "../../../src/ui";

export default function Detail() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const dispatch = useAppDispatch();
  const { entries, busy, error } = useAppSelector((state) => state.diary);
  const entry = entries.find((item) => item.id === Number(id));
  const [confirm, setConfirm] = useState(false);

  useEffect(() => {
    void dispatch(runDiary({ method: "GET" }));
  }, [dispatch]);

  async function remove() {
    if (!entry) return;
    try {
      await dispatch(
        runDiary({ method: "DELETE", id: entry.id }),
      ).unwrap();
      router.replace("/");
    } catch {
      // The rejected thunk exposes its message through Redux.
    }
  }

  if (!entry) {
    return (
      <View style={styles.page}>
        <Text>{busy ? "Memuat..." : error || "Diary tidak ditemukan"}</Text>
        <Button title="Home" onPress={() => router.replace("/")} />
      </View>
    );
  }

  return (
    <View style={styles.page}>
      <Text style={styles.title}>
        {entry.mood} {entry.title}
      </Text>
      <Text>{entry.diary_date}</Text>
      <Text>{entry.body}</Text>
      <Button
        title="Edit"
        disabled={busy}
        onPress={() =>
          router.push({
            pathname: "/edit/[id]",
            params: { id: String(entry.id) },
          })
        }
      />
      {confirm ? (
        <>
          <Text>Hapus catatan ini secara permanen?</Text>
          <Button
            title="Ya, hapus"
            color="#B91C1C"
            disabled={busy}
            onPress={remove}
          />
          <Button title="Batal" onPress={() => setConfirm(false)} />
        </>
      ) : (
        <Button
          title="Hapus"
          disabled={busy}
          onPress={() => setConfirm(true)}
        />
      )}
      <Text style={styles.error}>{error}</Text>
    </View>
  );
}
