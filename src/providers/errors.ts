export class AuthRequiredError extends Error {
  constructor(
    public readonly alias: string,
    public readonly providerType: string
  ) {
    super(
      `Account "${alias}" (${providerType}) requires authentication. ` +
        `Please go to the MCP Assistant web panel to connect this account.`
    );
    this.name = "AuthRequiredError";
  }
}

export class ProviderNotFoundError extends Error {
  constructor(
    public readonly alias: string,
    public readonly available: string[]
  ) {
    super(
      `Account "${alias}" not found. Available accounts: ${available.join(", ") || "(none configured)"}`
    );
    this.name = "ProviderNotFoundError";
  }
}

export class ProviderError extends Error {
  constructor(
    message: string,
    public readonly cause?: unknown
  ) {
    super(message);
    this.name = "ProviderError";
  }
}
