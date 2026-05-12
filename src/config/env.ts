export const env = {
  API_BASE_URL:
    process.env.EXPO_PUBLIC_API_BASE_URL || "https://dev-api.ipot.com",
  WS_URL: process.env.EXPO_PUBLIC_WS_URL || "wss://dev-ws.ipot.com",
  ENV:
    (process.env.EXPO_PUBLIC_ENV as "development" | "staging" | "production") ||
    "development",
} as const;
