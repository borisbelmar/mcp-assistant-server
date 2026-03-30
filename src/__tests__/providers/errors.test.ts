import { describe, it, expect } from "vitest";
import {
  AuthRequiredError,
  ProviderNotFoundError,
  ProviderError,
} from "../../providers/errors.js";

describe("AuthRequiredError", () => {
  it("sets name, alias and providerType", () => {
    const err = new AuthRequiredError("work-gmail", "gmail");
    expect(err).toBeInstanceOf(Error);
    expect(err.name).toBe("AuthRequiredError");
    expect(err.alias).toBe("work-gmail");
    expect(err.providerType).toBe("gmail");
  });

  it("message mentions alias and panel web", () => {
    const err = new AuthRequiredError("my-account", "outlook");
    expect(err.message).toContain("my-account");
    expect(err.message).toContain("panel");
  });
});

describe("ProviderNotFoundError", () => {
  it("sets name, alias and available list", () => {
    const err = new ProviderNotFoundError("missing", ["gmail-work", "outlook-home"]);
    expect(err).toBeInstanceOf(Error);
    expect(err.name).toBe("ProviderNotFoundError");
    expect(err.alias).toBe("missing");
    expect(err.available).toEqual(["gmail-work", "outlook-home"]);
  });

  it("message shows available accounts", () => {
    const err = new ProviderNotFoundError("x", ["a", "b"]);
    expect(err.message).toContain("a");
    expect(err.message).toContain("b");
  });

  it("message handles empty available list", () => {
    const err = new ProviderNotFoundError("x", []);
    expect(err.message).toContain("(none configured)");
  });
});

describe("ProviderError", () => {
  it("sets name and message", () => {
    const err = new ProviderError("Something failed");
    expect(err).toBeInstanceOf(Error);
    expect(err.name).toBe("ProviderError");
    expect(err.message).toBe("Something failed");
  });

  it("accepts optional cause", () => {
    const cause = new Error("root cause");
    const err = new ProviderError("Wrapped", cause);
    expect(err.cause).toBe(cause);
  });
});
