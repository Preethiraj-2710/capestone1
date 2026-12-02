/**
 * Type stubs for @anthropic-sdk/sdk
 */

export interface AnthropicClient {
  apiKey: string;
  messages: {
    create: (params: unknown) => Promise<unknown>;
  };
}

export interface ClientOptions {
  apiKey: string;
}

export type { AnthropicClient as default };
