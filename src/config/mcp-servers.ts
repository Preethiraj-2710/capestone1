/**
 * MCP Server Configuration
 * Defines connections to GitHub and ESLint MCP servers
 */

export interface MCPServerConfig {
  name: string;
  command: string;
  args?: string[];
  env?: Record<string, string>;
}

export const mcpServers: Record<string, MCPServerConfig> = {
  github: {
    name: 'github',
    command: 'mcp-github',
    args: [],
    env: {
      GITHUB_PERSONAL_ACCESS_TOKEN: process.env.GITHUB_PERSONAL_ACCESS_TOKEN || ''
    }
  },
  eslint: {
    name: 'eslint',
    command: 'mcp-eslint',
    args: [],
    env: {
      ESLint_CONFIG_PATH: process.env.ESLINT_CONFIG_PATH || '.eslintrc.json'
    }
  }
};

/**
 * Get MCP server configuration by name
 */
export function getMCPServerConfig(name: string): MCPServerConfig | undefined {
  return mcpServers[name];
}

/**
 * Get all configured MCP servers
 */
export function getAllMCPServers(): MCPServerConfig[] {
  return Object.values(mcpServers);
}
