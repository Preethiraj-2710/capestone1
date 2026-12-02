import { allAgents } from './index';
import type { AgentDefinition } from '@anthropic-sdk/agents';

/**
 * Orchestrator for specialized code analysis agents
 * Routes analysis requests to the appropriate agent based on task requirements
 */
export class AgentOrchestrator {
  private agents: Map<string, AgentDefinition>;

  constructor() {
    this.agents = new Map();
    allAgents.forEach(agent => {
      this.agents.set(agent.name, agent);
    });
  }

  /**
   * Get agent by name
   */
  getAgent(name: string): AgentDefinition | undefined {
    return this.agents.get(name);
  }

  /**
   * Get all available agents
   */
  getAllAgents(): AgentDefinition[] {
    return Array.from(this.agents.values());
  }

  /**
   * Route analysis task to appropriate agent
   * Returns the agent definition matching the task type
   */
  routeTask(taskType: 'quality' | 'coverage' | 'refactoring'): AgentDefinition | undefined {
    switch (taskType) {
      case 'quality':
        return this.getAgent('code-quality-analyzer');
      case 'coverage':
        return this.getAgent('test-coverage-analyzer');
      case 'refactoring':
        return this.getAgent('refactoring-suggester');
      default:
        return undefined;
    }
  }

  /**
   * Get agent descriptions for context
   */
  getAgentDescriptions(): Record<string, string> {
    const descriptions: Record<string, string> = {};
    this.agents.forEach(agent => {
      descriptions[agent.name] = agent.description;
    });
    return descriptions;
  }
}

export const orchestrator = new AgentOrchestrator();
