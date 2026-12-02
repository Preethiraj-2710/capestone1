# Multi-Agent Orchestrator System

A comprehensive code analysis system using Claude Agent SDK to coordinate specialized agents for pull request analysis.

## Architecture Overview

The orchestrator coordinates three specialized agents to perform comprehensive code analysis:

```
User Request (PR Analysis)
        ↓
   Orchestrator
        ↓
   ┌───┴───┬───────────┬──────────────┐
   ↓       ↓           ↓              ↓
GitHub   Code        Test           Refactoring
 MCP    Quality      Coverage        Suggester
        Analyzer     Analyzer
   ↓       ↓           ↓              ↓
   └───┬───┴───────────┴──────────────┘
       ↓
  Aggregated Results
```

## Components

### 1. Orchestrator (`src/orchestrator.ts`)
Main coordinator class that:
- Configures SDK with all tools and agents
- Fetches PR data via GitHub MCP
- Invokes subagents using the Task tool
- Aggregates and formats results

**Key Methods:**
- `analyzePullRequest(owner, repo, prNumber)` - Analyze a specific PR
- `getStatus()` - Get orchestrator capabilities

### 2. Agents (`src/agents/`)
Three specialized agents:

#### Code Quality Analyzer
- Analyzes code style and conventions
- Detects potential bugs using ESLint
- Identifies security concerns
- Suggests best practice improvements
- **Tools**: Read, Glob, Grep, Skill, lint-files

#### Test Coverage Analyzer
- Evaluates test coverage metrics
- Identifies untested code paths
- Suggests missing tests
- Analyzes test quality
- **Tools**: Read, Glob, Grep, Skill

#### Refactoring Suggester
- Detects code duplication
- Finds overly complex functions
- Suggests architectural improvements
- Recommends maintainability enhancements
- **Tools**: Read, Glob, Grep, Skill

### 3. MCP Servers (`src/config/mcp-servers.ts`)
Manages connections to external servers:

#### GitHub MCP
- `get_pull_request` - Fetch PR metadata
- `get_pull_request_files` - Get changed files with patches
- `get_pull_request_comments` - Retrieve PR comments
- `create_pull_request_comment` - Add analysis comments

#### ESLint MCP
- `lint-files` - Run ESLint on specific files
- `lint-directory` - Lint entire directories
- `get-eslint-config` - Retrieve ESLint configuration

### 4. Configuration & Types
- `src/config/mcp-servers.ts` - MCP server setup
- `src/types/index.ts` - Type definitions
- `src/prompts/orchestrator.prompt.ts` - System prompt

## Execution Flow

### Standard PR Analysis

```
1. User Request
   └─> analyzePullRequest(owner, repo, prNumber)

2. Orchestrator Initialization
   └─> Build query config with:
       - Orchestrator system prompt
       - All agents (3x)
       - All tools (GitHub + ESLint + Task)
       - MCP servers (GitHub + ESLint)

3. SDK Query Execution
   └─> Model receives orchestrator prompt + user request

4. Model Actions (via orchestrator prompt)
   ├─> Uses get_pull_request_files to fetch PR data
   ├─> Invokes Code Quality Analyzer (via Task tool)
   ├─> Invokes Test Coverage Analyzer (via Task tool)
   ├─> Invokes Refactoring Suggester (via Task tool)
   └─> Aggregates results

5. Return Results
   └─> OrchestratorResult with:
       - status (success/error/partial)
       - aggregatedSummary
       - timestamp
       - individual agent results
```

## Usage

### Basic Usage

```typescript
import { createOrchestrator } from './orchestrator';

const orchestrator = createOrchestrator({
  model: 'claude-opus-4-5',
  apiKey: process.env.ANTHROPIC_API_KEY,
  githubToken: process.env.GITHUB_TOKEN,
  eslintConfig: '.eslintrc.json'
});

const result = await orchestrator.analyzePullRequest('owner', 'repo', 123);
console.log(result.aggregatedSummary);
```

### Configuration

```typescript
interface OrchestratorConfig {
  model: string;              // Claude model ID
  apiKey: string;             // Anthropic API key
  githubToken: string;        // GitHub PAT
  eslintConfig?: string;      // Path to ESLint config
}
```

### Result Structure

```typescript
interface OrchestratorResult {
  prNumber: number;
  status: 'success' | 'error' | 'partial';
  results: AnalysisResult[];
  aggregatedSummary: string;
  timestamp: string;
  error?: string;
}
```

## Tools Configuration

### Allowed Tools List

The orchestrator provides these tools to the model:

**Built-in Tools:**
- `Task` - Spawn subagents for specialized analysis

**GitHub MCP Tools:**
- `get_pull_request` - Fetch PR metadata
- `get_pull_request_files` - Get changed files
- `get_pull_request_comments` - Get PR comments
- `create_pull_request_comment` - Add comments

**ESLint MCP Tools:**
- `lint-files` - Lint specific files
- `lint-directory` - Lint directory
- `get-eslint-config` - Get ESLint config

## MCP Servers

### GitHub Server Configuration

```typescript
{
  type: 'stdio',
  command: 'mcp-github',
  env: {
    GITHUB_PERSONAL_ACCESS_TOKEN: '<token>'
  }
}
```

### ESLint Server Configuration

```typescript
{
  type: 'stdio',
  command: 'mcp-eslint',
  env: {
    ESLINT_CONFIG_PATH: '.eslintrc.json'
  }
}
```

## Orchestrator Prompt Strategy

The orchestrator prompt (`src/prompts/orchestrator.prompt.ts`) instructs the model to:

1. **Fetch PR Data First**
   - Use `get_pull_request_files` to retrieve changed files
   - Gather context about the changes

2. **Invoke Subagents in Sequence**
   - Use Task tool to spawn Code Quality Analyzer
   - Use Task tool to spawn Test Coverage Analyzer
   - Use Task tool to spawn Refactoring Suggester

3. **Aggregate Results**
   - Compile findings from all agents
   - Prioritize by severity
   - Create comprehensive report

## Key Features

✅ **Modular Design**
- Each agent has clear, focused responsibility
- Easy to add new agents

✅ **Comprehensive Analysis**
- Quality, coverage, and refactoring in one pass
- Leverages specialized agents for best results

✅ **MCP Integration**
- Uses GitHub MCP for PR data
- Uses ESLint MCP for code quality checks
- Extensible for additional MCP servers

✅ **Task Coordination**
- Uses built-in Task tool for agent spawning
- Proper tool registration and configuration
- Coordinated execution flow

✅ **Type Safety**
- Full TypeScript support
- Proper type definitions
- IDE autocomplete support

## Environment Variables

```bash
ANTHROPIC_API_KEY=<your-api-key>
GITHUB_TOKEN=<your-github-token>
ESLINT_CONFIG_PATH=.eslintrc.json
```

## Examples

See `src/example-usage.ts` for:
- Analyzing a single PR
- Analyzing multiple PRs in sequence
- Checking orchestrator capabilities

## Troubleshooting

### MCP Server Connection Issues
- Verify `GITHUB_TOKEN` is valid
- Ensure MCP servers are installed: `npm install @anthropic-sdk/mcp-github @anthropic-sdk/mcp-eslint`
- Check server command paths in `src/config/mcp-servers.ts`

### Agent Invocation Failures
- Verify agents are properly exported from `src/agents/index.ts`
- Check agent tools match what they need
- Ensure Task tool is in allowed tools list

### No Results from Analysis
- Check orchestrator prompt instructions
- Verify MCP servers are connected
- Check API response for error details
