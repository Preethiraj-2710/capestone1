# Integration Guide

This guide shows how to integrate the Multi-Agent Orchestrator into various CI/CD pipelines and GitHub workflows.

## GitHub Actions Integration

### Setup Workflow

Create `.github/workflows/code-analysis.yml`:

```yaml
name: Multi-Agent Code Analysis

on:
  pull_request:
    types: [opened, synchronize, reopened]

jobs:
  analyze:
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v3

      - name: Setup Node
        uses: actions/setup-node@v3
        with:
          node-version: '18'

      - name: Install Dependencies
        run: npm install

      - name: Run Multi-Agent Analysis
        env:
          ANTHROPIC_API_KEY: ${{ secrets.ANTHROPIC_API_KEY }}
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
        run: npx ts-node scripts/analyze-pr.ts

      - name: Post Results as Comment
        if: always()
        uses: actions/github-script@v6
        with:
          script: |
            // Read analysis results from file
            const fs = require('fs');
            const results = JSON.parse(fs.readFileSync('analysis-results.json', 'utf8'));

            const comment = `## 🔍 Multi-Agent Code Analysis

            **Status**: ${results.status}

            ${results.aggregatedSummary}

            Generated at: ${results.timestamp}
            `;

            github.rest.issues.createComment({
              issue_number: context.issue.number,
              owner: context.repo.owner,
              repo: context.repo.repo,
              body: comment
            });
```

### Analysis Script

Create `scripts/analyze-pr.ts`:

```typescript
import { createOrchestrator } from '../src';
import * as fs from 'fs';

async function main() {
  const context = {
    owner: process.env.GITHUB_REPOSITORY?.split('/')[0] || '',
    repo: process.env.GITHUB_REPOSITORY?.split('/')[1] || '',
    prNumber: parseInt(process.env.GITHUB_EVENT_NUMBER || '0')
  };

  if (!context.owner || !context.repo || !context.prNumber) {
    console.error('Missing GitHub context');
    process.exit(1);
  }

  const orchestrator = createOrchestrator({
    model: 'claude-opus-4-5',
    apiKey: process.env.ANTHROPIC_API_KEY || '',
    githubToken: process.env.GITHUB_TOKEN || ''
  });

  console.log(`Analyzing PR #${context.prNumber} in ${context.owner}/${context.repo}...`);

  const result = await orchestrator.analyzePullRequest(
    context.owner,
    context.repo,
    context.prNumber
  );

  // Save results for use in next step
  fs.writeFileSync('analysis-results.json', JSON.stringify(result, null, 2));

  if (result.status === 'success') {
    console.log('✅ Analysis complete');
    process.exit(0);
  } else {
    console.error('❌ Analysis failed:', result.error);
    process.exit(1);
  }
}

main().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
```

## GitLab CI Integration

Create `.gitlab-ci.yml`:

```yaml
stages:
  - analyze

code-analysis:
  stage: analyze
  image: node:18-alpine

  before_script:
    - npm install
    - npm install ts-node typescript

  script:
    - |
      ANTHROPIC_API_KEY=$ANTHROPIC_API_KEY \
      GITHUB_TOKEN=$CI_JOB_TOKEN \
      npx ts-node scripts/gitlab-analyze.ts

  artifacts:
    reports:
      dotenv: analysis-report.env
    paths:
      - analysis-results.json

  only:
    - merge_requests

  environment:
    name: analysis
```

### GitLab Analysis Script

Create `scripts/gitlab-analyze.ts`:

```typescript
import { createOrchestrator } from '../src';
import * as fs from 'fs';

async function main() {
  const prNumber = parseInt(process.env.CI_MERGE_REQUEST_IID || '0');
  const owner = process.env.CI_PROJECT_NAMESPACE || '';
  const repo = process.env.CI_PROJECT_NAME || '';

  const orchestrator = createOrchestrator({
    model: 'claude-opus-4-5',
    apiKey: process.env.ANTHROPIC_API_KEY || '',
    githubToken: process.env.CI_JOB_TOKEN || ''
  });

  const result = await orchestrator.analyzePullRequest(owner, repo, prNumber);

  // Save results
  fs.writeFileSync('analysis-results.json', JSON.stringify(result, null, 2));

  // Create report for artifacts
  const report = `ANALYSIS_STATUS=${result.status}\nANALYSIS_TIMESTAMP=${result.timestamp}`;
  fs.writeFileSync('analysis-report.env', report);

  process.exit(result.status === 'success' ? 0 : 1);
}

main().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
```

## Jenkins Integration

### Jenkinsfile

```groovy
pipeline {
  agent any

  environment {
    ANTHROPIC_API_KEY = credentials('anthropic-api-key')
    GITHUB_TOKEN = credentials('github-token')
  }

  stages {
    stage('Checkout') {
      steps {
        checkout scm
      }
    }

    stage('Install Dependencies') {
      steps {
        sh 'npm install'
      }
    }

    stage('Multi-Agent Analysis') {
      steps {
        script {
          sh '''
            npm run analyze-pr -- \
              --owner ${GIT_REPO_OWNER} \
              --repo ${GIT_REPO_NAME} \
              --number ${CHANGE_ID}
          '''
        }
      }
    }

    stage('Post Results') {
      steps {
        script {
          def results = readJSON file: 'analysis-results.json'

          if (results.status == 'success') {
            echo "Analysis successful"
            currentBuild.result = 'SUCCESS'
          } else {
            echo "Analysis failed: ${results.error}"
            currentBuild.result = 'UNSTABLE'
          }
        }
      }
    }
  }

  post {
    always {
      archiveArtifacts artifacts: 'analysis-results.json'
    }
  }
}
```

## Local CLI Usage

### CLI Script

Create `scripts/cli-analyze.ts`:

```typescript
import { createOrchestrator } from '../src';
import * as fs from 'fs';
import * as path from 'path';

async function main() {
  const args = process.argv.slice(2);

  let owner = '';
  let repo = '';
  let prNumber = 0;
  let outputFile = 'analysis-results.json';

  for (let i = 0; i < args.length; i++) {
    switch (args[i]) {
      case '--owner':
        owner = args[++i];
        break;
      case '--repo':
        repo = args[++i];
        break;
      case '--number':
        prNumber = parseInt(args[++i]);
        break;
      case '--output':
        outputFile = args[++i];
        break;
    }
  }

  if (!owner || !repo || !prNumber) {
    console.error('Usage: ts-node scripts/cli-analyze.ts --owner <owner> --repo <repo> --number <pr-number>');
    process.exit(1);
  }

  const orchestrator = createOrchestrator({
    model: 'claude-opus-4-5',
    apiKey: process.env.ANTHROPIC_API_KEY || '',
    githubToken: process.env.GITHUB_TOKEN || ''
  });

  console.log(`\n🔍 Analyzing PR #${prNumber} in ${owner}/${repo}...\n`);

  const result = await orchestrator.analyzePullRequest(owner, repo, prNumber);

  // Save results
  fs.writeFileSync(outputFile, JSON.stringify(result, null, 2));

  // Display results
  console.log(`Status: ${result.status}`);
  console.log(`\nAnalysis Summary:\n${result.aggregatedSummary}\n`);
  console.log(`Results saved to: ${path.resolve(outputFile)}`);

  process.exit(result.status === 'success' ? 0 : 1);
}

main().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});
```

### package.json Scripts

Add to `package.json`:

```json
{
  "scripts": {
    "analyze-pr": "ts-node scripts/cli-analyze.ts",
    "analyze:local": "npm run analyze-pr -- --owner $GITHUB_REPO_OWNER --repo $GITHUB_REPO_NAME --number $PR_NUMBER"
  }
}
```

## Configuration Management

### Environment Setup

Create `.env.example`:

```bash
# Required
ANTHROPIC_API_KEY=your-api-key
GITHUB_TOKEN=your-github-token

# Optional
MODEL=claude-opus-4-5
ESLINT_CONFIG_PATH=.eslintrc.json
```

### Docker Integration

Create `Dockerfile`:

```dockerfile
FROM node:18-alpine

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm ci

# Copy source
COPY . .

# Build if TypeScript
RUN npm run build

# Set entrypoint
ENTRYPOINT ["npm", "run", "analyze-pr", "--"]
```

### docker-compose.yml

```yaml
version: '3.8'

services:
  analyzer:
    build: .
    environment:
      - ANTHROPIC_API_KEY=${ANTHROPIC_API_KEY}
      - GITHUB_TOKEN=${GITHUB_TOKEN}
      - MODEL=claude-opus-4-5
    volumes:
      - ./results:/app/results
    command: --owner anthropics --repo claude-code --number 123
```

## Monitoring and Logging

### Logging Configuration

Create `src/utils/logger.ts`:

```typescript
export interface LogEntry {
  timestamp: string;
  level: 'info' | 'warn' | 'error' | 'debug';
  message: string;
  context?: Record<string, unknown>;
}

export class Logger {
  private logs: LogEntry[] = [];

  log(level: LogEntry['level'], message: string, context?: Record<string, unknown>) {
    const entry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      message,
      context
    };

    this.logs.push(entry);
    console.log(`[${entry.level.toUpperCase()}] ${message}`, context || '');
  }

  getLogs(): LogEntry[] {
    return this.logs;
  }

  saveLogs(filePath: string) {
    const fs = require('fs');
    fs.writeFileSync(filePath, JSON.stringify(this.logs, null, 2));
  }
}

export const logger = new Logger();
```

## Health Checks

Create `scripts/health-check.ts`:

```typescript
import { createOrchestrator } from '../src';

async function healthCheck() {
  try {
    const orchestrator = createOrchestrator({
      model: 'claude-opus-4-5',
      apiKey: process.env.ANTHROPIC_API_KEY || '',
      githubToken: process.env.GITHUB_TOKEN || ''
    });

    const status = orchestrator.getStatus();

    console.log('✅ Orchestrator Status:');
    console.log(JSON.stringify(status, null, 2));

    process.exit(0);
  } catch (error) {
    console.error('❌ Health check failed:', error);
    process.exit(1);
  }
}

healthCheck();
```

## Best Practices

1. **Secrets Management**
   - Use CI/CD platform's secret management
   - Never commit tokens or credentials
   - Rotate tokens regularly

2. **Error Handling**
   - Implement proper error logging
   - Use health checks before analysis
   - Save results even on partial failure

3. **Performance**
   - Cache analysis results when possible
   - Limit concurrent analyses
   - Use appropriate models for trade-offs

4. **Monitoring**
   - Log all orchestrator actions
   - Track analysis metrics
   - Monitor MCP server health

5. **Testing**
   - Test integration with mock data
   - Verify GitHub/ESLint connectivity
   - Test error scenarios
