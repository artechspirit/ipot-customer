import { env } from "@/src/config/env";

export class ApiClient {
  private baseURL: string;

  constructor() {
    this.baseURL = env.API_BASE_URL;
  }

  async get<T>(endpoint: string, params?: Record<string, string>): Promise<T> {
    const url = new URL(endpoint, this.baseURL);
    if (params) {
      Object.entries(params).forEach(([k, v]) => url.searchParams.append(k, v));
    }
    const res = await fetch(url.toString());
    if (!res.ok) throw new Error(`GET ${endpoint} failed: ${res.status}`);
    return res.json() as Promise<T>;
  }

  async post<T>(endpoint: string, body: unknown): Promise<T> {
    const res = await fetch(`${this.baseURL}${endpoint}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error(`POST ${endpoint} failed: ${res.status}`);
    return res.json() as Promise<T>;
  }
}

export const api = new ApiClient();
