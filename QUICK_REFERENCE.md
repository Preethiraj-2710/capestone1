# Quick Reference Guide

## 🎯 Key Requirements Met

### ✅ Orchestrator Requirements
- [x] Uses Claude Agent SDK's query method
- [x] Connects GitHub and ESLint MCP servers
- [x] Task tool in allowed tools (not wildcard)
- [x] All three agents registered
- [x] Orchestrator prompt fetches PR data first
- [x] Uses `get_pull_request_files` (not `list_`)
- [x] Invokes agents via Task tool
- [x] ESLint tools in allowed tools list

## 📂 Key Files

| File | Purpose |
|------|---------|
| `src/orchestrator.ts` | Main orchestrator class |
| `src/prompts/orchestrator.prompt.ts` | System prompt for orchestrator |
| `src/config/mcp-servers.ts` | MCP server configuration |
| `src/agents/index.ts` | Agent definitions |
| `src/types/index.ts` | Type definitions |

## 🔧 Quick Setup

```bash
# 1. Set environment variables
export ANTHROPIC_API_KEY=your-key
export GITHUB_TOKEN=your-token

# 2. Create orchestrator
const orchestrator = createOrchestrator({
  model: 'claude-opus-4-5',
  apiKey: process.env.ANTHROPIC_API_KEY,
  githubToken: process.env.GITHUB_TOKEN
});

# 3. Analyze PR
const result = await orchestrator.analyzePullRequest('owner', 'repo', 123);
```

## 🛠️ Tools Configuration

### Built-in
- `Task` - Spawn subagents

### GitHub MCP
- `get_pull_request`
- `get_pull_request_files` ✨ (KEY)
- `get_pull_request_comments`
- `create_pull_request_comment`

### ESLint MCP
- `lint-files`
- `lint-directory`
- `get-eslint-config`

## 🤖 Agents

| Agent | Responsibility |
|-------|-----------------|
| Code Quality Analyzer | Bugs, security, style |
| Test Coverage Analyzer | Test gaps, coverage |
| Refactoring Suggester | Opportunities, architecture |

## 📊 Result Structure

```typescript
{
  prNumber: number;
  status: 'success' | 'error' | 'partial';
  results: AnalysisResult[];
  aggregatedSummary: string;
  timestamp: string;
  error?: string;
}
```

## 🚀 Usage Examples

### Basic Analysis
```typescript
const result = await orchestrator.analyzePullRequest('owner', 'repo', 123);
console.log(result.aggregatedSummary);
```

### Check Status
```typescript
const status = orchestrator.getStatus();
// { model, agents, mcpServers, timestamp }
```

### Error Handling
```typescript
const result = await orchestrator.analyzePullRequest('owner', 'repo', 123);
if (result.status === 'error') {
  console.error(result.error);
}
```

## 🔍 MCP Server Setup

### GitHub
```typescript
{
  type: 'stdio',
  command: 'mcp-github',
  env: { GITHUB_PERSONAL_ACCESS_TOKEN: token }
}
```

### ESLint
```typescript
{
  type: 'stdio',
  command: 'mcp-eslint',
  env: { ESLINT_CONFIG_PATH: '.eslintrc.json' }
}
```

## 📋 Orchestrator Prompt

The prompt instructs the model to:
1. Fetch PR files using `get_pull_request_files`
2. Invoke Code Quality Analyzer (Task tool)
3. Invoke Test Coverage Analyzer (Task tool)
4. Invoke Refactoring Suggester (Task tool)
5. Aggregate and prioritize findings

## 🔗 Execution Flow

```
Request → Orchestrator → Build Config → Query Model →
Fetch PR → Task(Quality) → Task(Coverage) → Task(Refactoring) →
Aggregate → Return Results
```

## 📚 Documentation

- **README.md** - Project overview and setup
- **ORCHESTRATOR.md** - Detailed component descriptions
- **INTEGRATION.md** - CI/CD integration examples
- **IMPLEMENTATION_SUMMARY.md** - Complete requirements checklist

## 🧪 Testing

```bash
# Check orchestrator status
npm run health-check

# Analyze PR via CLI
npm run analyze-pr -- --owner anthropics --repo claude-code --number 123

# Run examples
npm run analyze:local
```

## ⚙️ Configuration

### Environment Variables
```bash
ANTHROPIC_API_KEY=<required>
GITHUB_TOKEN=<required>
MODEL=claude-opus-4-5
ESLINT_CONFIG_PATH=.eslintrc.json
```

### OrchestratorConfig
```typescript
{
  model: string;
  apiKey: string;
  githubToken: string;
  eslintConfig?: string;
}
```

## 🎯 Common Tasks

### Analyze Single PR
```typescript
const result = await orchestrator.analyzePullRequest('owner', 'repo', 123);
```

### Analyze Multiple PRs
```typescript
for (const pr of prs) {
  await orchestrator.analyzePullRequest(pr.owner, pr.repo, pr.number);
}
```

### Get Agent Descriptions
```typescript
const descriptions = orchestrator.getStatus();
```

### Save Results
```typescript
const result = await orchestrator.analyzePullRequest('owner', 'repo', 123);
fs.writeFileSync('results.json', JSON.stringify(result, null, 2));
```

## 🚨 Troubleshooting

| Issue | Solution |
|-------|----------|
| MCP connection fails | Check GITHUB_TOKEN and ESLINT_CONFIG_PATH |
| Agents not found | Verify agents exported from src/agents/index.ts |
| Empty results | Check orchestrator prompt and MCP servers |
| API errors | Verify ANTHROPIC_API_KEY is valid |

## 📞 Support Resources

1. **ORCHESTRATOR.md** - Detailed architecture and flow
2. **INTEGRATION.md** - CI/CD integration examples
3. **src/example-usage.ts** - Code examples
4. **src/agents/README.md** - Agent details
