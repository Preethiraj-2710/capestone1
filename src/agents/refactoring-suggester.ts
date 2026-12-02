import { AgentDefinition } from '@anthropic-sdk/agents';

export const refactoringSuggester: AgentDefinition = {
  name: 'refactoring-suggester',
  description: 'Identifies opportunities for code refactoring, improved architecture, and enhanced maintainability. Suggests concrete refactoring strategies tailored to the codebase.',
  instructions: 'Analyze the codebase for refactoring opportunities including code duplication, overly complex functions, poor separation of concerns, and architectural improvements. Suggest specific refactoring strategies with concrete examples. Consider performance, maintainability, and readability in recommendations.',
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
