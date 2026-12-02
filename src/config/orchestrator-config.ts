/**
 * Orchestrator Configuration
 * Default settings and utilities for orchestrator initialization
 */

import type { OrchestratorConfig } from '../types';

/**
 * Default orchestrator configuration
 */
export const defaultOrchestratorConfig: Partial<OrchestratorConfig> = {
  model: 'claude-opus-4-5',
  eslintConfig: '.eslintrc.json'
};

/**
 * Load orchestrator config from environment
 */
export function loadOrchestratorConfig(): OrchestratorConfig {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  const githubToken = process.env.GITHUB_TOKEN;

  if (!apiKey) {
    throw new Error('ANTHROPIC_API_KEY environment variable is required');
  }

  if (!githubToken) {
    throw new Error('GITHUB_TOKEN environment variable is required');
  }

  return {
    model: process.env.MODEL || 'claude-opus-4-5',
    apiKey,
    githubToken,
    eslintConfig: process.env.ESLINT_CONFIG_PATH || '.eslintrc.json'
  };
}

/**
 * Validate orchestrator configuration
 */
export function validateOrchestratorConfig(config: OrchestratorConfig): boolean {
  if (!config.model) return false;
  if (!config.apiKey) return false;
  if (!config.githubToken) return false;
  return true;
}

/**
 * Create a test configuration (for development)
 * Uses environment variables or raises an error
 */
export function createTestConfig(): OrchestratorConfig {
  const apiKey = process.env.ANTHROPIC_API_KEY || process.env.TEST_API_KEY;
  const githubToken = process.env.GITHUB_TOKEN || process.env.TEST_GITHUB_TOKEN;

  if (!apiKey || !githubToken) {
    throw new Error(
      'Test configuration requires ANTHROPIC_API_KEY/TEST_API_KEY and GITHUB_TOKEN/TEST_GITHUB_TOKEN environment variables'
    );
  }

  return {
    model: process.env.MODEL || 'claude-opus-4-5',
    apiKey,
    githubToken,
    eslintConfig: process.env.ESLINT_CONFIG_PATH || '.eslintrc.json'
  };
}
