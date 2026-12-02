/**
 * Type Definitions
 */

import type { AgentDefinition } from '@anthropic-sdk/agents';

export interface OrchestratorConfig {
  model: string;
  apiKey: string;
  githubToken: string;
  eslintConfig?: string;
}

export interface AgentTask {
  type: 'quality' | 'coverage' | 'refactoring';
  prNumber: number;
  owner: string;
  repo: string;
  context?: Record<string, unknown>;
}

export interface AnalysisResult {
  agent: string;
  findings: Finding[];
  summary: string;
  timestamp: string;
}

export interface Finding {
  severity: 'critical' | 'high' | 'medium' | 'low';
  category: string;
  description: string;
  file?: string;
  line?: number;
  suggestion?: string;
}

export interface OrchestratorResult {
  prNumber: number;
  status: 'success' | 'error' | 'partial';
  results: AnalysisResult[];
  aggregatedSummary: string;
  timestamp: string;
  error?: string;
}

export interface QueryConfig {
  model: string;
  systemPrompt: string;
  tools: QueryTool[];
  agents: AgentDefinition[];
  mcpServers?: QueryMCPServer[];
}

export interface QueryTool {
  type: 'builtin' | 'mcp';
  name: string;
}

export interface QueryMCPServer {
  type: 'stdio';
  command: string;
  args?: string[];
  env?: Record<string, string>;
}

export interface PRContext {
  number: number;
  title: string;
  owner: string;
  repo: string;
  branch: string;
  files: PRFile[];
  additions: number;
  deletions: number;
}

export interface PRFile {
  filename: string;
  status: 'added' | 'modified' | 'deleted';
  additions: number;
  deletions: number;
  patch?: string;
}

export interface OrchestratorStatus {
  agents: string[];
  mcpServers: string[];
  ready: boolean;
}

export interface MCPServerConfig {
  name: string;
  type: 'stdio';
  command: string;
  args?: string[];
  env?: Record<string, string>;
}
