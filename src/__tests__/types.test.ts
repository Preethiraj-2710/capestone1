/**
 * Tests for type definitions
 */

import type {
  OrchestratorConfig,
  OrchestratorResult,
  AnalysisResult,
  Finding,
  OrchestratorStatus,
  MCPServerConfig
} from '../types';

describe('Type Definitions', () => {
  describe('OrchestratorConfig', () => {
    it('should allow valid config object', () => {
      const config: OrchestratorConfig = {
        model: 'claude-opus-4-5',
        apiKey: 'api-key',
        githubToken: 'github-token',
        eslintConfig: '.eslintrc.json'
      };

      expect(config.model).toBeDefined();
      expect(config.apiKey).toBeDefined();
      expect(config.githubToken).toBeDefined();
    });
  });

  describe('Finding', () => {
    it('should allow critical severity', () => {
      const finding: Finding = {
        severity: 'critical',
        category: 'security',
        description: 'SQL injection vulnerability',
        file: 'src/db.ts',
        line: 42,
        suggestion: 'Use parameterized queries'
      };

      expect(finding.severity).toBe('critical');
      expect(finding.category).toBe('security');
    });

    it('should allow findings without optional fields', () => {
      const finding: Finding = {
        severity: 'low',
        category: 'style',
        description: 'Inconsistent indentation'
      };

      expect(finding.file).toBeUndefined();
      expect(finding.line).toBeUndefined();
      expect(finding.suggestion).toBeUndefined();
    });
  });

  describe('AnalysisResult', () => {
    it('should contain agent analysis details', () => {
      const result: AnalysisResult = {
        agent: 'CodeQualityAnalyzer',
        findings: [
          {
            severity: 'high',
            category: 'bug',
            description: 'Potential null pointer exception'
          }
        ],
        summary: 'Found 1 high severity issue',
        timestamp: new Date().toISOString()
      };

      expect(result.agent).toBe('CodeQualityAnalyzer');
      expect(result.findings.length).toBe(1);
      expect(result.timestamp).toBeDefined();
    });
  });

  describe('OrchestratorResult', () => {
    it('should represent successful analysis', () => {
      const result: OrchestratorResult = {
        prNumber: 123,
        status: 'success',
        results: [],
        aggregatedSummary: 'Analysis complete',
        timestamp: new Date().toISOString()
      };

      expect(result.status).toBe('success');
      expect(result.error).toBeUndefined();
    });

    it('should represent failed analysis with error', () => {
      const result: OrchestratorResult = {
        prNumber: 456,
        status: 'error',
        results: [],
        aggregatedSummary: '',
        timestamp: new Date().toISOString(),
        error: 'Failed to fetch PR data'
      };

      expect(result.status).toBe('error');
      expect(result.error).toBeDefined();
    });

    it('should represent partial analysis', () => {
      const result: OrchestratorResult = {
        prNumber: 789,
        status: 'partial',
        results: [
          {
            agent: 'CodeQualityAnalyzer',
            findings: [],
            summary: 'Completed',
            timestamp: new Date().toISOString()
          }
        ],
        aggregatedSummary: 'Partial results available',
        timestamp: new Date().toISOString()
      };

      expect(result.status).toBe('partial');
      expect(result.results.length).toBeGreaterThan(0);
    });
  });

  describe('OrchestratorStatus', () => {
    it('should contain capability information', () => {
      const status: OrchestratorStatus = {
        agents: [
          'CodeQualityAnalyzer',
          'TestCoverageAnalyzer',
          'RefactoringSuggester'
        ],
        mcpServers: ['github', 'eslint'],
        ready: true
      };

      expect(status.agents.length).toBe(3);
      expect(status.mcpServers.length).toBe(2);
      expect(status.ready).toBe(true);
    });
  });

  describe('MCPServerConfig', () => {
    it('should allow valid MCP server configuration', () => {
      const config: MCPServerConfig = {
        name: 'github',
        type: 'stdio',
        command: 'mcp-github',
        args: ['--token', 'secret']
      };

      expect(config.name).toBe('github');
      expect(config.type).toBe('stdio');
      expect(config.args).toBeDefined();
    });
  });
});
