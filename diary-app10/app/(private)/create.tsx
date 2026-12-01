import { useState } from "react";
import { Button, Text, TextInput, View } from "react-native";
import { useRouter } from "expo-router";
import { today } from "../../src/api";
import { runDiary } from "../../src/diarySlice";
import { useAppDispatch, useAppSelector } from "../../src/store";
import { styles } from "../../src/ui";

export default function Create() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { busy, error } = useAppSelector((state) => state.diary);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [mood, setMood] = useState(" ");

  async function save() {
    try {
      await dispatch(
        runDiary({
          method: "POST",
          data: { title, body, mood, diary_date: today() },
        }),
      ).unwrap();
      router.back();
    } catch {
      // The rejected thunk exposes its message through Redux.
    }
  }

  return (
    <View style={styles.page}>
      <Text style={styles.title}>Tambah Diary</Text>
      <TextInput
        style={styles.input}
        placeholder="Judul"
        value={title}
        onChangeText={setTitle}
        maxLength={150}
      />
      <TextInput
        style={[styles.input, { minHeight: 120 }]}
        multiline
        placeholder="Isi diary"
        value={body}
        onChangeText={setBody}
        maxLength={15000}
      />
      <TextInput
        style={styles.input}
        value={mood}
        onChangeText={setMood}
        maxLength={20}
      />
      <Button
        title={busy ? "Menyimpan..." : "Simpan"}
        onPress={save}
        disabled={busy || !title.trim() || !body.trim()}
      />
      <Text style={styles.error}>{error}</Text>
    </View>
  );
}
