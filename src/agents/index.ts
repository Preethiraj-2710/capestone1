export { codeQualityAnalyzer } from './code-quality-analyzer';
export { testCoverageAnalyzer } from './test-coverage-analyzer';
export { refactoringSuggester } from './refactoring-suggester';

import { codeQualityAnalyzer } from './code-quality-analyzer';
import { testCoverageAnalyzer } from './test-coverage-analyzer';
import { refactoringSuggester } from './refactoring-suggester';

export const allAgents = [
  codeQualityAnalyzer,
  testCoverageAnalyzer,
  refactoringSuggester
];
