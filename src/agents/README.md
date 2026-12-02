# Specialized Subagents

This directory contains definitions for three specialized subagents, each with distinct roles and responsibilities for code analysis and improvement.

## Agents

### 1. Code Quality Analyzer (`code-quality-analyzer.ts`)
**Purpose**: Analyzes code for quality issues, style violations, and best practices.

**Responsibilities**:
- Identify style violations using ESLint
- Detect potential bugs and security concerns
- Find performance problems
- Suggest best practice improvements

**Tools**:
- Read, Glob, Grep (file analysis)
- Skill (access to Claude skills)
- lint-files (ESLint integration)

### 2. Test Coverage Analyzer (`test-coverage-analyzer.ts`)
**Purpose**: Evaluates test coverage and identifies gaps in test suite.

**Responsibilities**:
- Analyze test coverage metrics
- Identify untested code paths
- Suggest missing tests for edge cases
- Evaluate test quality

**Tools**:
- Read, Glob, Grep (file analysis)
- Skill (access to Claude skills)

### 3. Refactoring Suggester (`refactoring-suggester.ts`)
**Purpose**: Identifies opportunities for code refactoring and architectural improvements.

**Responsibilities**:
- Detect code duplication
- Find overly complex functions
- Suggest architecture improvements
- Recommend maintainability enhancements

**Tools**:
- Read, Glob, Grep (file analysis)
- Skill (access to Claude skills)

## Usage

### Direct Agent Access
```typescript
import { codeQualityAnalyzer, testCoverageAnalyzer, refactoringSuggester } from './agents';
```

### Via Orchestrator
```typescript
import { orchestrator } from './agents/orchestrator';

const qualityAgent = orchestrator.getAgent('code-quality-analyzer');
const refactoringAgent = orchestrator.routeTask('refactoring');
```

## Agent Definition Structure

Each agent is typed as `AgentDefinition` with:
- **name**: Unique identifier for the agent
- **description**: Clear description of the agent's purpose
- **instructions**: Detailed instructions for the agent's behavior
- **model**: Set to 'inherit' to use parent model
- **tools**: Array of tools the agent can use

## Key Features

✅ **Clear Separation of Concerns**: Each agent has a specific, focused role
✅ **Proper Typing**: All agents are typed as AgentDefinition
✅ **Tool Access**: Each agent has the tools it needs (Read, Glob, Grep, Skill)
✅ **Extensibility**: Easy to add new agents following the same pattern
✅ **Orchestration**: Built-in routing and management via AgentOrchestrator
