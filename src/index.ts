/**
 * Main Entry Point
 * Multi-Agent Orchestrator System
 */

// Orchestrator
export { Orchestrator, createOrchestrator, default } from './orchestrator';

// Agents
export { codeQualityAnalyzer, testCoverageAnalyzer, refactoringSuggester } from './agents';
export { orchestrator } from './agents/orchestrator';

// Configuration
export { getMCPServerConfig, getAllMCPServers } from './config/mcp-servers';
export {
  loadOrchestratorConfig,
  validateOrchestratorConfig,
  createTestConfig,
  defaultOrchestratorConfig
} from './config/orchestrator-config';

// Types
export type {
  OrchestratorConfig,
  OrchestratorResult,
  AgentTask,
  AnalysisResult,
  Finding,
  PRContext,
  PRFile,
  QueryConfig,
  QueryTool,
  QueryMCPServer
} from './types';

// Prompts
export { getOrchestratorPrompt, orchestratorPrompt } from './prompts/orchestrator.prompt';
