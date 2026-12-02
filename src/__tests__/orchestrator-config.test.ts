/**
 * Tests for orchestrator configuration
 */

import {
  loadOrchestratorConfig,
  validateOrchestratorConfig,
  createTestConfig,
  defaultOrchestratorConfig
} from '../config/orchestrator-config';
import type { OrchestratorConfig } from '../types';

describe('Orchestrator Configuration', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.resetModules();
    process.env = { ...originalEnv };
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  describe('loadOrchestratorConfig', () => {
    it('should load config from environment variables', () => {
      process.env.ANTHROPIC_API_KEY = 'test-api-key';
      process.env.GITHUB_TOKEN = 'test-github-token';
      process.env.MODEL = 'claude-opus-4-5';

      const config = loadOrchestratorConfig();

      expect(config.apiKey).toBe('test-api-key');
      expect(config.githubToken).toBe('test-github-token');
      expect(config.model).toBe('claude-opus-4-5');
    });

    it('should throw error if ANTHROPIC_API_KEY is missing', () => {
      delete process.env.ANTHROPIC_API_KEY;
      process.env.GITHUB_TOKEN = 'test-github-token';

      expect(() => loadOrchestratorConfig()).toThrow('ANTHROPIC_API_KEY environment variable is required');
    });

    it('should throw error if GITHUB_TOKEN is missing', () => {
      process.env.ANTHROPIC_API_KEY = 'test-api-key';
      delete process.env.GITHUB_TOKEN;

      expect(() => loadOrchestratorConfig()).toThrow('GITHUB_TOKEN environment variable is required');
    });

    it('should use default model if MODEL env var not set', () => {
      process.env.ANTHROPIC_API_KEY = 'test-api-key';
      process.env.GITHUB_TOKEN = 'test-github-token';
      delete process.env.MODEL;

      const config = loadOrchestratorConfig();

      expect(config.model).toBe('claude-opus-4-5');
    });
  });

  describe('validateOrchestratorConfig', () => {
    it('should validate a complete config', () => {
      const config: OrchestratorConfig = {
        model: 'claude-opus-4-5',
        apiKey: 'valid-api-key',
        githubToken: 'valid-github-token',
        eslintConfig: '.eslintrc.json'
      };

      expect(validateOrchestratorConfig(config)).toBe(true);
    });

    it('should fail if model is missing', () => {
      const config: OrchestratorConfig = {
        model: '',
        apiKey: 'valid-api-key',
        githubToken: 'valid-github-token'
      };

      expect(validateOrchestratorConfig(config)).toBe(false);
    });

    it('should fail if apiKey is missing', () => {
      const config: OrchestratorConfig = {
        model: 'claude-opus-4-5',
        apiKey: '',
        githubToken: 'valid-github-token'
      };

      expect(validateOrchestratorConfig(config)).toBe(false);
    });

    it('should fail if githubToken is missing', () => {
      const config: OrchestratorConfig = {
        model: 'claude-opus-4-5',
        apiKey: 'valid-api-key',
        githubToken: ''
      };

      expect(validateOrchestratorConfig(config)).toBe(false);
    });
  });

  describe('createTestConfig', () => {
    it('should create config from environment variables', () => {
      process.env.ANTHROPIC_API_KEY = 'env-api-key';
      process.env.GITHUB_TOKEN = 'env-github-token';

      const config = createTestConfig();

      expect(config.apiKey).toBe('env-api-key');
      expect(config.githubToken).toBe('env-github-token');
    });

    it('should use TEST_API_KEY as fallback', () => {
      delete process.env.ANTHROPIC_API_KEY;
      process.env.TEST_API_KEY = 'test-api-key';
      process.env.GITHUB_TOKEN = 'github-token';

      const config = createTestConfig();

      expect(config.apiKey).toBe('test-api-key');
    });

    it('should throw error if no API key is provided', () => {
      delete process.env.ANTHROPIC_API_KEY;
      delete process.env.TEST_API_KEY;
      process.env.GITHUB_TOKEN = 'github-token';

      expect(() => createTestConfig()).toThrow('requires ANTHROPIC_API_KEY/TEST_API_KEY and GITHUB_TOKEN/TEST_GITHUB_TOKEN');
    });

    it('should throw error if no GitHub token is provided', () => {
      process.env.ANTHROPIC_API_KEY = 'api-key';
      delete process.env.GITHUB_TOKEN;
      delete process.env.TEST_GITHUB_TOKEN;

      expect(() => createTestConfig()).toThrow('requires ANTHROPIC_API_KEY/TEST_API_KEY and GITHUB_TOKEN/TEST_GITHUB_TOKEN');
    });
  });

  describe('defaultOrchestratorConfig', () => {
    it('should have default model set', () => {
      expect(defaultOrchestratorConfig.model).toBe('claude-opus-4-5');
    });

    it('should have default eslintConfig set', () => {
      expect(defaultOrchestratorConfig.eslintConfig).toBe('.eslintrc.json');
    });
  });
});
