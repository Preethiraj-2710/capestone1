/**
 * Example Usage of the Multi-Agent Orchestrator
 * Demonstrates how to use the orchestrator for comprehensive code analysis
 */

import { createOrchestrator } from './orchestrator';

/**
 * Example 1: Analyze a pull request
 */
export async function analyzePRExample() {
  try {
    const orchestrator = createOrchestrator({
      model: 'claude-opus-4-5',
      apiKey: process.env.ANTHROPIC_API_KEY || '',
      githubToken: process.env.GITHUB_TOKEN || '',
      eslintConfig: '.eslintrc.json'
    });

    console.log('Starting pull request analysis...');
    console.log('Orchestrator status:', orchestrator.getStatus());

    const result = await orchestrator.analyzePullRequest('anthropics', 'claude-code', 123);

    if (result.status === 'success') {
      console.log('\n✅ Analysis Complete');
      console.log(`PR #${result.prNumber}`);
      console.log('\nAggregated Summary:');
      console.log(result.aggregatedSummary);
    } else {
      console.log('\n❌ Analysis Failed');
      console.log('Error:', result.error);
    }

    console.log('\nTimestamp:', result.timestamp);
  } catch (error) {
    console.error('Fatal error:', error);
    process.exit(1);
  }
}

/**
 * Example 2: Multiple pull requests in sequence
 */
export async function analyzeMultiplePRs() {
  const orchestrator = createOrchestrator({
    model: 'claude-opus-4-5',
    apiKey: process.env.ANTHROPIC_API_KEY || '',
    githubToken: process.env.GITHUB_TOKEN || '',
    eslintConfig: '.eslintrc.json'
  });

  const prs = [
    { owner: 'anthropics', repo: 'claude-code', number: 120 },
    { owner: 'anthropics', repo: 'claude-code', number: 121 },
    { owner: 'anthropics', repo: 'claude-code', number: 122 }
  ];

  for (const pr of prs) {
    console.log(`\nAnalyzing PR #${pr.number}...`);
    const result = await orchestrator.analyzePullRequest(pr.owner, pr.repo, pr.number);
    console.log(`Status: ${result.status}`);
  }
}

/**
 * Example 3: Get orchestrator capabilities
 */
export function checkCapabilities() {
  const orchestrator = createOrchestrator({
    model: 'claude-opus-4-5',
    apiKey: process.env.ANTHROPIC_API_KEY || '',
    githubToken: process.env.GITHUB_TOKEN || ''
  });

  const status = orchestrator.getStatus();
  console.log('Orchestrator Capabilities:');
  console.log(JSON.stringify(status, null, 2));
}

// Uncomment to run examples
// analyzePRExample().catch(console.error);
// analyzeMultiplePRs().catch(console.error);
// checkCapabilities();
