/**
 * Type stubs for @anthropic-sdk/agents
 */

export interface AgentDefinition {
  name: string;
  description: string;
  instructions: string;
  tools?: unknown[];
  model?: string;
}

export interface Agent {
  name: string;
  definition: AgentDefinition;
}

export type { AgentDefinition as default };
