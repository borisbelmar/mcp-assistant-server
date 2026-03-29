import { env } from "../config/env.js";

export interface ProviderConfigDTO {
  id: string;
  alias: string;
  type: string;
  isEnabled: boolean;
  [key: string]: unknown;
}

class BackendClient {
  private readonly baseUrl: string;
  private readonly apiKey: string;

  constructor() {
    this.baseUrl = env.BACKEND_API_URL;
    this.apiKey = env.BACKEND_INTERNAL_API_KEY;
  }

  private async request<T>(path: string, options: RequestInit = {}): Promise<T> {
    const res = await fetch(`${this.baseUrl}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        "X-Internal-Key": this.apiKey,
        ...(options.headers as Record<string, string>),
      },
    });

    if (!res.ok) {
      throw new Error(`Backend API error: ${res.status} ${res.statusText}`);
    }

    return res.json() as Promise<T>;
  }

  async getProviders(): Promise<ProviderConfigDTO[]> {
    return this.request<ProviderConfigDTO[]>("/internal/providers");
  }

  async updateTokens(providerId: string, tokens: unknown): Promise<void> {
    await this.request(`/internal/providers/${providerId}/tokens`, {
      method: "PATCH",
      body: JSON.stringify({ tokens }),
    });
  }
}

export const backendClient = new BackendClient();
