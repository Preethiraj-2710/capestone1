# Multi-Agent Orchestrator for Code Analysis

A sophisticated system using the Claude Agent SDK to coordinate three specialized agents for comprehensive pull request analysis. The orchestrator leverages MCP servers to fetch PR data and perform linting while delegating focused analysis tasks to specialized subagents.

## 🎯 Overview

This system provides comprehensive code analysis across three dimensions:

1. **Code Quality** - Style, bugs, and security issues
2. **Test Coverage** - Coverage gaps and test recommendations
3. **Refactoring** - Opportunities for improvement and architectural suggestions

The orchestrator coordinates these analyses seamlessly using the Claude Agent SDK and MCP servers.

## 📁 Project Structure

```
src/
├── orchestrator.ts                 # Main orchestrator class
├── index.ts                        # Main entry point
├── agents/
│   ├── code-quality-analyzer.ts   # Code quality agent definition
│   ├── test-coverage-analyzer.ts  # Test coverage agent definition
│   ├── refactoring-suggester.ts   # Refactoring agent definition
│   ├── orchestrator.ts            # Agent router/coordinator
│   └── index.ts                   # Agent exports
├── config/
│   ├── mcp-servers.ts             # MCP server configuration
│   └── orchestrator-config.ts     # Orchestrator configuration
├── types/
│   └── index.ts                   # Type definitions
├── prompts/
│   └── orchestrator.prompt.ts     # Orchestrator system prompt
└── example-usage.ts               # Usage examples

ORCHESTRATOR.md                     # Detailed orchestrator documentation
README.md                           # This file
```

## 🚀 Quick Start

### Installation

```bash
npm install @anthropic-sdk/sdk @anthropic-sdk/agents
export ANTHROPIC_API_KEY=your-api-key
export GITHUB_TOKEN=your-github-token
```

### Basic Usage

```typescript
import { createOrchestrator } from './src/orchestrator';

const orchestrator = createOrchestrator({
  model: 'claude-opus-4-5',
  apiKey: process.env.ANTHROPIC_API_KEY,
  githubToken: process.env.GITHUB_TOKEN
});

const result = await orchestrator.analyzePullRequest('owner', 'repo', 123);
console.log(result.aggregatedSummary);
```

## 🔧 Configuration

### Environment Variables

```bash
ANTHROPIC_API_KEY       # Your Anthropic API key (required)
GITHUB_TOKEN            # GitHub personal access token (required)
MODEL                   # Claude model to use (default: claude-opus-4-5)
ESLINT_CONFIG_PATH      # Path to ESLint config (default: .eslintrc.json)
```

### Configuration Object

```typescript
interface OrchestratorConfig {
  model: string;              // Claude model ID
  apiKey: string;             // Anthropic API key
  githubToken: string;        // GitHub PAT
  eslintConfig?: string;      // Path to ESLint config
}
```

## 🤖 Agents

### Code Quality Analyzer
- Analyzes code style and conventions
- Detects potential bugs and security issues
- Runs ESLint for code quality checks
- Suggests best practice improvements
- **Tools**: Read, Glob, Grep, Skill, lint-files

### Test Coverage Analyzer
- Evaluates test coverage metrics
- Identifies untested code paths and edge cases
- Suggests missing tests and improvements
- Analyzes test quality
- **Tools**: Read, Glob, Grep, Skill

### Refactoring Suggester
- Detects code duplication
- Finds overly complex functions
- Suggests architectural improvements
- Recommends maintainability enhancements
- **Tools**: Read, Glob, Grep, Skill

## 🔗 MCP Servers

The orchestrator integrates with two MCP servers:

### GitHub MCP
Provides access to GitHub API for:
- Fetching PR metadata and files
- Retrieving comments and discussions
- Creating PR comments with findings

**Tools**:
- `get_pull_request` - Fetch PR data
- `get_pull_request_files` - Get changed files
- `get_pull_request_comments` - Get comments
- `create_pull_request_comment` - Add analysis comments

### ESLint MCP
Provides code linting capabilities:
- Linting specific files
- Directory-wide linting
- ESLint configuration retrieval

**Tools**:
- `lint-files` - Lint specific files
- `lint-directory` - Lint directory
- `get-eslint-config` - Get ESLint config

## 📊 Execution Flow

1. **User Request**
   - Initiates PR analysis via `analyzePullRequest(owner, repo, prNumber)`

2. **Orchestrator Initialization**
   - Builds query configuration with:
     - System prompt (from `src/prompts/orchestrator.prompt.ts`)
     - All three agents
     - Combined tool set (GitHub + ESLint + Task)
     - MCP server connections

3. **Model Execution**
   - Receives orchestrator prompt and PR request
   - Fetches PR data via `get_pull_request_files`
   - Invokes each agent using the Task tool
   - Waits for agent responses
   - Aggregates findings

4. **Result Return**
   - Returns `OrchestratorResult` with:
     - Overall status (success/error/partial)
     - Aggregated summary from all agents
     - Individual agent findings
     - Timestamp

## 🛠️ Tools Configuration

### Built-in Tools
- **Task** - Spawns specialized subagents

### GitHub MCP Tools
- `get_pull_request` - Fetch PR metadata
- `get_pull_request_files` - Get changed files with diffs
- `get_pull_request_comments` - Retrieve PR comments
- `create_pull_request_comment` - Add analysis comments

### ESLint MCP Tools
- `lint-files` - Run ESLint on specific files
- `lint-directory` - Lint entire directories
- `get-eslint-config` - Retrieve ESLint configuration

## 📝 Orchestrator Prompt

The orchestrator uses a structured prompt that:

1. **Fetches PR Data**
   - Uses `get_pull_request_files` to retrieve changed files
   - Gathers context about the PR

2. **Coordinates Agents**
   - Invokes Code Quality Analyzer via Task tool
   - Invokes Test Coverage Analyzer via Task tool
   - Invokes Refactoring Suggester via Task tool

3. **Aggregates Results**
   - Compiles findings from all agents
   - Prioritizes by severity
   - Creates comprehensive report

## 📖 Examples

### Analyze a Single PR

```typescript
import { createOrchestrator } from './src';

const orchestrator = createOrchestrator({
  model: 'claude-opus-4-5',
  apiKey: process.env.ANTHROPIC_API_KEY,
  githubToken: process.env.GITHUB_TOKEN
});

const result = await orchestrator.analyzePullRequest('anthropics', 'claude-code', 123);

if (result.status === 'success') {
  console.log('Analysis Results:');
  console.log(result.aggregatedSummary);
} else {
  console.error('Analysis failed:', result.error);
}
```

### Analyze Multiple PRs

```typescript
const prs = [
  { owner: 'anthropics', repo: 'claude-code', number: 120 },
  { owner: 'anthropics', repo: 'claude-code', number: 121 },
  { owner: 'anthropics', repo: 'claude-code', number: 122 }
];

for (const pr of prs) {
  const result = await orchestrator.analyzePullRequest(pr.owner, pr.repo, pr.number);
  console.log(`PR #${pr.number}: ${result.status}`);
}
```

### Check Orchestrator Capabilities

```typescript
const capabilities = orchestrator.getStatus();
console.log('Available agents:', capabilities.agents);
console.log('MCP servers:', capabilities.mcpServers);
```

## 🔍 Result Structure

```typescript
interface OrchestratorResult {
  prNumber: number;
  status: 'success' | 'error' | 'partial';
  results: AnalysisResult[];         // Per-agent results
  aggregatedSummary: string;          // Combined findings
  timestamp: string;                  // ISO timestamp
  error?: string;                     // Error message if applicable
}

interface AnalysisResult {
  agent: string;                      // Agent name
  findings: Finding[];                // List of findings
  summary: string;                    // Agent summary
  timestamp: string;                  // When analysis completed
}

interface Finding {
  severity: 'critical' | 'high' | 'medium' | 'low';
  category: string;
  description: string;
  file?: string;
  line?: number;
  suggestion?: string;
}
```

## ✅ Key Features

✅ **Modular Architecture**
- Each agent has focused responsibility
- Easy to add new specialized agents
- Clear separation of concerns

✅ **Comprehensive Analysis**
- Quality, coverage, and refactoring in one pass
- Leverages specialized agents for best results
- Coordinated multi-agent execution

✅ **MCP Integration**
- Uses GitHub MCP for PR data and GitHub operations
- Uses ESLint MCP for code quality checks
- Easily extensible for additional MCP servers

✅ **Task Coordination**
- Uses built-in Task tool for agent spawning
- Proper tool registration and configuration
- Coordinated execution flow

✅ **Type Safety**
- Full TypeScript support
- Comprehensive type definitions
- IDE autocomplete support

✅ **Easy Configuration**
- Environment-based setup
- Default configuration provided
- Validation utilities included

## 🔐 Security Considerations

- Use environment variables for sensitive tokens
- Validate all configuration values
- Ensure GitHub token has appropriate scopes
- Use HTTPS for all external connections
- Validate PR data before processing

## 📚 Documentation

- **ORCHESTRATOR.md** - Detailed orchestrator documentation
- **src/agents/README.md** - Agent system documentation
- **Example Usage** - See `src/example-usage.ts`

## 🚨 Troubleshooting

### MCP Server Connection Issues
```
Error: Failed to connect to GitHub MCP server

Solution:
1. Verify GITHUB_TOKEN is set and valid
2. Ensure mcp-github is installed
3. Check network connectivity
4. Verify server command path in mcp-servers.ts
```

### Agent Invocation Failures
```
Error: Agent not found in agents array

Solution:
1. Verify agents are exported from src/agents/index.ts
2. Check agent definitions have correct structure
3. Ensure all required fields are present
4. Verify agents array is passed to query config
```

### No Analysis Results
```
Error: Empty aggregatedSummary

Solution:
1. Check orchestrator prompt instructions
2. Verify MCP servers are connected
3. Check API rate limits
4. Review error details in OrchestratorResult.error
```

## 📝 License

This project is part of the Claude Code ecosystem.

## 🤝 Contributing

Contributions welcome! Please ensure:
- Code follows existing patterns
- All types are properly defined
- Configuration is validated
- Examples are updated
- Documentation is complete

## 📞 Support

For issues or questions:
- Check ORCHESTRATOR.md for detailed documentation
- Review example-usage.ts for usage patterns
- Check GitHub issues for known problems
- Report new issues with detailed context
