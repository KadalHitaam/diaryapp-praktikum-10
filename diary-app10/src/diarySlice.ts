import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { api, ApiError } from "./api";
import type { Diary, Draft } from "./api";
import { signedOut } from "./authSlice";
import { clearToken } from "./session";

type Job = {
  method: "GET" | "POST" | "PUT" | "DELETE";
  id?: number;
  data?: Draft;
};

type DiaryState = {
  entries: Diary[];
  busy: boolean;
  error: string;
  requestId: string;
};

type DiaryThunkState = {
  auth: {
    token: string | null;
  };
};

const initialState: DiaryState = {
  entries: [],
  busy: false,
  error: "",
  requestId: "",
};

export const runDiary = createAsyncThunk<
  Diary[],
  Job,
  { state: DiaryThunkState }
>("diary/run", async (job, ctx) => {
  const token = ctx.getState().auth.token;
  if (!token) {
    throw new Error("Login dahulu");
  }

  try {
    if (job.method !== "GET") {
      const suffix = job.id === undefined ? "" : `/${job.id}`;
      await api<unknown>(
        `/api/diaries${suffix}`,
        job.method,
        job.data,
        token,
      );
    }
    return await api<Diary[]>("/api/diaries", "GET", undefined, token);
  } catch (error) {
    if (
      error instanceof ApiError &&
      error.status === 401 &&
      ctx.getState().auth.token === token
    ) {
      try {
        await clearToken();
      } finally {
        ctx.dispatch(signedOut());
      }
    }
    throw error;
  }
});

const slice = createSlice({
  name: "diary",
  initialState,
  reducers: {},
  extraReducers: (builder) =>
    builder
      .addCase(signedOut, () => initialState)
      .addCase(runDiary.pending, (state, action) => {
        state.busy = true;
        state.error = "";
        state.requestId = action.meta.requestId;
      })
      .addCase(runDiary.fulfilled, (state, action) => {
        if (state.requestId !== action.meta.requestId) return;
        state.entries = action.payload;
        state.busy = false;
      })
      .addCase(runDiary.rejected, (state, action) => {
        if (state.requestId !== action.meta.requestId) return;
        state.busy = false;
        state.error = action.error.message || "Request gagal";
      }),
});

export default slice.reducer;
