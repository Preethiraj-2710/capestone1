import { AgentDefinition } from '@anthropic-sdk/agents';

export const testCoverageAnalyzer: AgentDefinition = {
  name: 'test-coverage-analyzer',
  description: 'Analyzes test coverage and identifies gaps in test suite. Evaluates existing tests for quality and suggests areas that need additional test coverage.',
  instructions: 'Examine the codebase and test suite to identify coverage gaps and areas lacking adequate test coverage. Analyze test quality, identify untested edge cases, and recommend specific tests to add. Use file reading tools to examine both source and test files.',
  model: 'inherit',
  tools: [
    {
      type: 'builtin',
      name: 'read'
    },
    {
      type: 'builtin',
      name: 'glob'
    },
    {
      type: 'builtin',
      name: 'grep'
    },
    {
      type: 'builtin',
      name: 'skill'
    }
  ]
};
