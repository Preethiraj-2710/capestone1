/**
 * Main Orchestrator
 * Coordinates multi-agent execution for comprehensive code analysis
 */

import Anthropic from '@anthropic-sdk/sdk';
import { codeQualityAnalyzer, testCoverageAnalyzer, refactoringSuggester } from './agents';
import { getOrchestratorPrompt } from './prompts/orchestrator.prompt';
import { getAllMCPServers } from './config/mcp-servers';
import type {
  OrchestratorConfig,
  OrchestratorResult,
  PRContext,
  QueryConfig,
  QueryTool,
  QueryMCPServer
} from './types';

export class Orchestrator {
  private client: Anthropic;
  private config: OrchestratorConfig;
  private systemPrompt: string;

  constructor(config: OrchestratorConfig) {
    this.config = config;
    this.client = new Anthropic({
      apiKey: config.apiKey
    });
    this.systemPrompt = getOrchestratorPrompt();
  }

  /**
   * Build allowed tools list
   * Includes both built-in tools and MCP server tools
   */
  private buildAllowedTools(): QueryTool[] {
    const tools: QueryTool[] = [
      // Built-in tools
      { type: 'builtin', name: 'Task' },

      // GitHub MCP tools
      { type: 'mcp', name: 'get_pull_request' },
      { type: 'mcp', name: 'get_pull_request_files' },
      { type: 'mcp', name: 'get_pull_request_comments' },
      { type: 'mcp', name: 'create_pull_request_comment' },

      // ESLint MCP tools
      { type: 'mcp', name: 'lint-files' },
      { type: 'mcp', name: 'lint-directory' },
      { type: 'mcp', name: 'get-eslint-config' }
    ];

    return tools;
  }

  /**
   * Build MCP server configurations
   */
  private buildMCPServers(): QueryMCPServer[] {
    return [
      {
        type: 'stdio',
        command: 'mcp-github',
        env: {
          GITHUB_PERSONAL_ACCESS_TOKEN: this.config.githubToken
        }
      },
      {
        type: 'stdio',
        command: 'mcp-eslint',
        env: {
          ESLINT_CONFIG_PATH: this.config.eslintConfig || '.eslintrc.json'
        }
      }
    ];
  }

  /**
   * Build query configuration for SDK
   */
  private buildQueryConfig(): QueryConfig {
    return {
      model: this.config.model,
      systemPrompt: this.systemPrompt,
      tools: this.buildAllowedTools(),
      agents: [
        codeQualityAnalyzer,
        testCoverageAnalyzer,
        refactoringSuggester
      ],
      mcpServers: this.buildMCPServers()
    };
  }

  /**
   * Analyze a pull request using all agents
   */
  async analyzePullRequest(owner: string, repo: string, prNumber: number): Promise<OrchestratorResult> {
    try {
      const queryConfig = this.buildQueryConfig();

      const userPrompt = `Analyze pull request #${prNumber} in ${owner}/${repo}.

Follow this process:
1. First, fetch the pull request data and files using get_pull_request_files
2. Then invoke all three specialized agents with the PR context:
   - Code Quality Analyzer: for style, bugs, and security issues
   - Test Coverage Analyzer: for test coverage evaluation
   - Refactoring Suggester: for refactoring opportunities
3. Compile all findings into a comprehensive report

Provide a prioritized list of issues and recommendations.`;

      // Execute orchestrator query with all agents
      const response = await (this.client.messages.create as any)({
        model: queryConfig.model,
        max_tokens: 4096,
        system: queryConfig.systemPrompt,
        tools: queryConfig.tools.map(tool => ({
          type: tool.type === 'builtin' ? 'function' : 'function',
          function: {
            name: tool.name,
            description: `Tool: ${tool.name}`
          }
        })),
        agents: queryConfig.agents,
        mcpServers: queryConfig.mcpServers,
        messages: [
          {
            role: 'user',
            content: userPrompt
          }
        ]
      });

      return {
        prNumber,
        status: 'success',
        results: [],
        aggregatedSummary: this.extractSummary(response),
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return {
        prNumber,
        status: 'error',
        results: [],
        aggregatedSummary: '',
        timestamp: new Date().toISOString(),
        error: errorMessage
      };
    }
  }

  /**
   * Extract summary from API response
   */
  private extractSummary(response: any): string {
    if (Array.isArray(response.content)) {
      return response.content
        .filter((block: any) => block.type === 'text')
        .map((block: any) => block.text)
        .join('\n');
    }
    return '';
  }

  /**
   * Get orchestrator status
   */
  getStatus(): Record<string, unknown> {
    return {
      model: this.config.model,
      agents: [
        codeQualityAnalyzer.name,
        testCoverageAnalyzer.name,
        refactoringSuggester.name
      ],
      mcpServers: ['github', 'eslint'],
      timestamp: new Date().toISOString()
    };
  }
}

/**
 * Factory function to create orchestrator instance
 */
export function createOrchestrator(config: OrchestratorConfig): Orchestrator {
  return new Orchestrator(config);
}

/**
 * Export for use in other modules
 */
export default Orchestrator;
