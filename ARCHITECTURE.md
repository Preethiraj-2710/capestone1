# Architecture Overview

## System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                         User Application                            │
│                                                                     │
│  ┌────────────────────────────────────────────────────────────┐   │
│  │  createOrchestrator(config)                                │   │
│  │  orchestrator.analyzePullRequest(owner, repo, prNumber)   │   │
│  └────────────────────────────────────────────────────────────┘   │
└──────────────────────────┬──────────────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    Main Orchestrator                                │
│              (src/orchestrator.ts)                                  │
│                                                                     │
│  ┌────────────────────────────────────────────────────────────┐   │
│  │  - buildQueryConfig()                                      │   │
│  │  - buildAllowedTools()                                     │   │
│  │  - buildMCPServers()                                       │   │
│  │  - analyzePullRequest()                                    │   │
│  └────────────────────────────────────────────────────────────┘   │
└──────────────────────────┬──────────────────────────────────────────┘
                           │
        ┌──────────────────┼──────────────────┐
        │                  │                  │
        ▼                  ▼                  ▼
┌──────────────────┐ ┌──────────────────┐ ┌──────────────────┐
│  Orchestrator    │ │   MCP Servers    │ │   Subagents      │
│    Prompt        │ │                  │ │                  │
│                  │ │  GitHub Server   │ │  (via Task tool) │
│  - Fetch PR      │ │  - get_PR        │ │                  │
│  - Invoke agents │ │  - get_PR_files  │ │  Code Quality    │
│  - Aggregate     │ │  - comments      │ │  Coverage        │
│    results       │ │                  │ │  Refactoring     │
│                  │ │  ESLint Server   │ │                  │
│                  │ │  - lint-files    │ │                  │
│                  │ │  - lint-dir      │ │                  │
└──────────────────┘ └──────────────────┘ └──────────────────┘
        │                  │                  │
        └──────────────────┼──────────────────┘
                           │
                           ▼
        ┌──────────────────────────────────┐
        │   Claude Agent SDK                │
        │  (client.messages.create)         │
        │                                  │
        │  - Query configuration           │
        │  - Tools execution               │
        │  - Agent spawning                │
        │  - Response aggregation          │
        └──────────────────────────────────┘
```

## Component Interaction Flow

```
1. User Request
   │
   └─► Orchestrator.analyzePullRequest()
       │
       ├─► Build QueryConfig
       │   ├─► Orchestrator Prompt (system message)
       │   ├─► Tools List (Task, GitHub, ESLint)
       │   ├─► Agent Definitions (3x)
       │   └─► MCP Servers (GitHub + ESLint)
       │
       └─► Call client.messages.create(queryConfig)
           │
           └─► Model Processes Prompt
               │
               ├─► Step 1: get_pull_request_files
               │   └─► Fetch changed files
               │
               ├─► Step 2: Task(codeQualityAnalyzer)
               │   ├─► Agent inherits model
               │   ├─► Agent gets tools: Read, Glob, Grep, Skill, lint-files
               │   └─► Analyzes code quality
               │
               ├─► Step 3: Task(testCoverageAnalyzer)
               │   ├─► Agent inherits model
               │   ├─► Agent gets tools: Read, Glob, Grep, Skill
               │   └─► Analyzes test coverage
               │
               ├─► Step 4: Task(refactoringSuggester)
               │   ├─► Agent inherits model
               │   ├─► Agent gets tools: Read, Glob, Grep, Skill
               │   └─► Suggests refactoring
               │
               └─► Step 5: Aggregate Results
                   └─► Compile into summary
                       │
                       └─► Return OrchestratorResult
```

## Tools Configuration Hierarchy

```
Orchestrator
│
├─► Built-in Tools
│   └─► Task
│       ├─► Spawns agents
│       └─► Coordinates subagent execution
│
├─► GitHub MCP Tools
│   ├─► get_pull_request
│   │   └─► Fetch PR metadata
│   │
│   ├─► get_pull_request_files ⭐ KEY
│   │   └─► Fetch changed files with patches
│   │
│   ├─► get_pull_request_comments
│   │   └─► Fetch PR comments
│   │
│   └─► create_pull_request_comment
│       └─► Add analysis comments to PR
│
└─► ESLint MCP Tools
    ├─► lint-files
    │   └─► Lint specific files
    │
    ├─► lint-directory
    │   └─► Lint entire directories
    │
    └─► get-eslint-config
        └─► Retrieve ESLint configuration
```

## Agent Hierarchy and Tool Assignment

```
Orchestrator (main)
│
├─► Agent: Code Quality Analyzer
│   ├─► Tools:
│   │   ├─► Read (file reading)
│   │   ├─► Glob (file pattern matching)
│   │   ├─► Grep (content search)
│   │   ├─► Skill (Claude skills library)
│   │   └─► lint-files (ESLint linting) ⭐ UNIQUE
│   │
│   └─► Responsibilities:
│       ├─► Detect code style violations
│       ├─► Identify potential bugs
│       ├─► Find security concerns
│       └─► Suggest best practices
│
├─► Agent: Test Coverage Analyzer
│   ├─► Tools:
│   │   ├─► Read (file reading)
│   │   ├─► Glob (file pattern matching)
│   │   ├─► Grep (content search)
│   │   └─► Skill (Claude skills library)
│   │
│   └─► Responsibilities:
│       ├─► Evaluate test coverage
│       ├─► Identify coverage gaps
│       ├─► Suggest missing tests
│       └─► Analyze test quality
│
└─► Agent: Refactoring Suggester
    ├─► Tools:
    │   ├─► Read (file reading)
    │   ├─► Glob (file pattern matching)
    │   ├─► Grep (content search)
    │   └─► Skill (Claude skills library)
    │
    └─► Responsibilities:
        ├─► Detect code duplication
        ├─► Find complex functions
        ├─► Suggest architectural improvements
        └─► Recommend maintainability enhancements
```

## MCP Server Architecture

```
MCP Server Layer
│
├─► GitHub MCP Server
│   │
│   ├─► Connection
│   │   └─► type: stdio
│   │       command: mcp-github
│   │       env: GITHUB_PERSONAL_ACCESS_TOKEN
│   │
│   └─► Tools Provided
│       ├─► get_pull_request
│       ├─► get_pull_request_files ⭐
│       ├─► get_pull_request_comments
│       └─► create_pull_request_comment
│
└─► ESLint MCP Server
    │
    ├─► Connection
    │   └─► type: stdio
    │       command: mcp-eslint
    │       env: ESLINT_CONFIG_PATH
    │
    └─► Tools Provided
        ├─► lint-files
        ├─► lint-directory
        └─► get-eslint-config
```

## Query Configuration Structure

```
QueryConfig
│
├─► model: string
│   └─► 'claude-opus-4-5'
│
├─► systemPrompt: string
│   └─► Orchestrator prompt from src/prompts/orchestrator.prompt.ts
│
├─► tools: QueryTool[]
│   │
│   ├─► { type: 'builtin', name: 'Task' }
│   │
│   ├─► GitHub Tools
│   │   ├─► { type: 'mcp', name: 'get_pull_request' }
│   │   ├─► { type: 'mcp', name: 'get_pull_request_files' } ⭐
│   │   ├─► { type: 'mcp', name: 'get_pull_request_comments' }
│   │   └─► { type: 'mcp', name: 'create_pull_request_comment' }
│   │
│   └─► ESLint Tools
│       ├─► { type: 'mcp', name: 'lint-files' }
│       ├─► { type: 'mcp', name: 'lint-directory' }
│       └─► { type: 'mcp', name: 'get-eslint-config' }
│
├─► agents: AgentDefinition[]
│   ├─► codeQualityAnalyzer
│   ├─► testCoverageAnalyzer
│   └─► refactoringSuggester
│
└─► mcpServers: QueryMCPServer[]
    ├─► GitHub server config
    └─► ESLint server config
```

## Execution Sequence Diagram

```
Time ──────────────────────────────────────────────────────────────────►

User
  │
  ├─► createOrchestrator(config)
  │
  └─► analyzePullRequest('owner', 'repo', 123)
       │
       ▼
Orchestrator
  │
  ├─► buildQueryConfig()
  │   ├─► Orchestrator prompt
  │   ├─► Tools (Task + GitHub + ESLint)
  │   ├─► Agents (3x)
  │   └─► MCP servers (2x)
  │
  └─► client.messages.create(queryConfig)
       │
       ▼
SDK/Model
  │
  ├─► Receive orchestrator prompt
  │
  ├─► get_pull_request_files
  │   └─► GitHub MCP → Return PR files
  │
  ├─► Task(codeQualityAnalyzer, context)
  │   └─► Model: Code Quality Analysis
  │       └─► Uses: lint-files, Read, Grep, etc.
  │       └─► Return: Quality findings
  │
  ├─► Task(testCoverageAnalyzer, context)
  │   └─► Model: Coverage Analysis
  │       └─► Uses: Read, Glob, Grep, etc.
  │       └─► Return: Coverage findings
  │
  ├─► Task(refactoringSuggester, context)
  │   └─► Model: Refactoring Analysis
  │       └─► Uses: Read, Glob, Grep, etc.
  │       └─► Return: Refactoring suggestions
  │
  └─► Aggregate Results
       └─► Return response
           │
           ▼
Orchestrator
  │
  └─► extractSummary(response)
       └─► Return OrchestratorResult
            │
            ├─► status: 'success'
            ├─► results: []
            ├─► aggregatedSummary: string
            └─► timestamp: string
                 │
                 ▼
            User Receives Results
```

## Data Flow

```
PR Analysis Request
      │
      ▼
┌──────────────────────────┐
│  Orchestrator Prompt     │
│  - System message        │
│  - Instructions          │
└──────────────────────────┘
      │
      ▼
┌──────────────────────────┐
│  PR File Fetch           │
│  get_pull_request_files  │
└──────────────────────────┘
      │
      ▼
   ┌──┴──┬──────┬──────────┐
   │     │      │          │
   ▼     ▼      ▼          ▼
Quality Coverage Refactoring
Agent  Agent    Agent
   │     │      │
   ├─────┴──────┤
   │            │
   ▼            ▼
Findings    Findings
   │            │
   └─────┬──────┘
         │
         ▼
    Aggregate
      Summary
         │
         ▼
   OrchestratorResult
```

## Configuration Layers

```
Layer 1: Environment Variables
  │
  ├─► ANTHROPIC_API_KEY
  ├─► GITHUB_TOKEN
  ├─► MODEL
  └─► ESLINT_CONFIG_PATH
      │
      ▼
Layer 2: OrchestratorConfig
  │
  ├─► model
  ├─► apiKey
  ├─► githubToken
  └─► eslintConfig
      │
      ▼
Layer 3: Orchestrator Instance
  │
  ├─► buildMCPServers()
  ├─► buildAllowedTools()
  ├─► buildQueryConfig()
  └─► analyzePullRequest()
      │
      ▼
Layer 4: QueryConfig
  │
  ├─► model, systemPrompt
  ├─► tools, agents
  └─► mcpServers
      │
      ▼
Layer 5: SDK Execution
  │
  └─► client.messages.create()
```

## File Structure Mapping

```
src/
│
├─► orchestrator.ts
│   └─► Main orchestrator class
│       ├─► Configuration building
│       ├─► Query execution
│       └─► Result processing
│
├─► agents/
│   ├─► code-quality-analyzer.ts
│   │   └─► Code quality agent definition
│   │
│   ├─► test-coverage-analyzer.ts
│   │   └─► Test coverage agent definition
│   │
│   ├─► refactoring-suggester.ts
│   │   └─► Refactoring agent definition
│   │
│   ├─► orchestrator.ts
│   │   └─► Agent router/coordinator
│   │
│   └─► index.ts
│       └─► Agent exports
│
├─► config/
│   ├─► mcp-servers.ts
│   │   └─► MCP server configuration
│   │
│   └─► orchestrator-config.ts
│       └─► Configuration management
│
├─► prompts/
│   └─► orchestrator.prompt.ts
│       └─► Orchestrator system prompt
│
├─► types/
│   └─► index.ts
│       └─► Type definitions
│
└─► index.ts
    └─► Main entry point
```

## Integration Points

```
Multi-Agent Orchestrator
        │
   ┌────┼────┐
   │    │    │
   ▼    ▼    ▼
  SDK  MCP  Agents
   │    │    │
   │    ├─► GitHub MCP
   │    │   └─► GitHub API
   │    │
   │    └─► ESLint MCP
   │        └─► ESLint Engine
   │
   ├─► Claude Agent SDK
   │   └─► Model execution
   │
   └─► Subagents
       ├─► Code Quality
       ├─► Coverage
       └─► Refactoring
```

This architecture provides:
- ✅ Modular design with clear separation of concerns
- ✅ Flexible MCP server configuration
- ✅ Coordinated multi-agent execution
- ✅ Type-safe implementation
- ✅ Scalable framework for adding new agents or servers
