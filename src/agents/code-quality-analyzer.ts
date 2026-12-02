import { AgentDefinition } from '@anthropic-sdk/agents';

export const codeQualityAnalyzer: AgentDefinition = {
  name: 'code-quality-analyzer',
  description: 'Analyzes code for quality issues, style violations, and best practices. Uses ESLint and other quality metrics to identify problems and suggest improvements.',
  instructions: 'Analyze the provided code for quality issues including style violations, potential bugs, performance problems, and security concerns. Use ESLint to lint files and identify violations. Provide specific, actionable recommendations for improvement.',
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
    },
    {
      type: 'builtin',
      name: 'lint-files'
    }
  ]
};
