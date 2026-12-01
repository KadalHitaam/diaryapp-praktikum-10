export type User = {
  id: number;
  name: string;
  email: string;
};

export type Diary = {
  id: number;
  user_id: number;
  title: string;
  diary_date: string;
  body: string;
  mood: string;
};

export type Draft = Pick<Diary, "title" | "diary_date" | "body" | "mood">;

export type LoginResult = {
  token: string;
  user: User;
};

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export async function api<T>(
  path: string,
  method = "GET",
  body?: object,
  token?: string,
): Promise<T> {
  const base = process.env.EXPO_PUBLIC_API_URL;
  if (!base) {
    throw new Error("Alamat API belum diatur");
  }

  const response = await fetch(base + path, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new ApiError(
      response.status,
      data &&
        typeof data === "object" &&
        typeof data.message === "string"
        ? data.message
        : "Request gagal",
    );
  }
  return data as T;
}

export function today(): string {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
