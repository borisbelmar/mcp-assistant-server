import { describe, it, expect, vi, afterEach } from "vitest";

// Mock fetch globally before importing the module
const mockFetch = vi.fn();
vi.stubGlobal("fetch", mockFetch);

const { backendClient } = await import("../../api/backendClient.js");

function mockResponse(body: unknown, status = 200) {
  mockFetch.mockResolvedValueOnce({
    ok: status >= 200 && status < 300,
    status,
    statusText: status === 200 ? "OK" : "Error",
    json: () => Promise.resolve(body),
  });
}

describe("BackendClient", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  describe("getProviders", () => {
    it("fetches /internal/providers with internal key header", async () => {
      const providers = [{ id: "1", alias: "gmail-work", type: "gmail", isEnabled: true }];
      mockResponse(providers);

      const result = await backendClient.getProviders();

      expect(result).toEqual(providers);
      expect(mockFetch).toHaveBeenCalledWith(
        "http://localhost:3001/internal/providers",
        expect.objectContaining({
          headers: expect.objectContaining({
            "X-Internal-Key": "test-internal-key",
          }),
        })
      );
    });

    it("throws when the API returns a non-ok status", async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 503,
        statusText: "Service Unavailable",
        json: () => Promise.resolve({}),
      });

      await expect(backendClient.getProviders()).rejects.toThrow("503");
    });
  });

  describe("updateTokens", () => {
    it("sends PATCH with tokens payload", async () => {
      mockResponse({});

      const tokens = { access_token: "abc", refresh_token: "xyz" };
      await backendClient.updateTokens("provider-123", tokens);

      expect(mockFetch).toHaveBeenCalledWith(
        "http://localhost:3001/internal/providers/provider-123/tokens",
        expect.objectContaining({
          method: "PATCH",
          body: JSON.stringify({ tokens }),
        })
      );
    });
  });
});
