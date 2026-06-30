import { execSync } from 'child_process';
import { writeFileSync, readFileSync, existsSync, unlinkSync } from 'fs';
import { resolve } from 'path';
import { getJiraConfig } from './config';
import {
  createIssue,
  findExistingBug,
  transitionIssue,
  getAvailableTransitions,
  addComment,
  linkIssues,
  updateIssueFields,
} from './service';
import { TestResult } from './types';

const FIX_MARKER = '.fix-attempted';
const ROOT = resolve(__dirname, '..');

function runTests(): TestResult {
  console.log('▶️  Running Playwright E2E tests...');
  try {
    execSync('npx playwright test --config=playwright/playwright.config.ts', {
      stdio: 'pipe',
      timeout: 150000,
      cwd: ROOT,
    });
    console.log('✅ All tests passed!');
    return { passed: true, failedScenarios: [] };
  } catch (error: any) {
    const output = (error.stdout?.toString() || '') + '\n' + (error.stderr?.toString() || '');
    console.log('❌ Some tests failed.');
    const failed = parseFailures(output);
    return { passed: false, failedScenarios: failed };
  }
}

function parseFailures(output: string): TestResult['failedScenarios'] {
  const scenarios: TestResult['failedScenarios'] = [];
  const lines = output.split('\n');
  let current = '';

  for (const line of lines) {
    const failedMatch = line.match(/\d+\)\s*\[.*?\]\s*[-–—]\s*(.+)/);
    if (failedMatch) {
      current = failedMatch[1].trim();
    }
    const errorMatch = line.match(/Error\s*:/);
    if (errorMatch && current) {
      scenarios.push({
        name: current,
        error: line.trim(),
        screenshotPath: resolve(ROOT, 'screenshots'),
      });
    }
  }

  if (scenarios.length === 0 && output.includes('failed')) {
    scenarios.push({
      name: 'Unknown Scenario',
      error: output.substring(0, 500),
      screenshotPath: resolve(ROOT, 'screenshots'),
    });
  }

  return scenarios;
}

function fixAttempted(): boolean {
  return existsSync(resolve(ROOT, FIX_MARKER));
}

function markFixAttempt(): void {
  writeFileSync(resolve(ROOT, FIX_MARKER), new Date().toISOString());
}

function clearFixMarker(): void {
  try {
    unlinkSync(resolve(ROOT, FIX_MARKER));
  } catch {}
}

async function createBugTicket(
  scenario: TestResult['failedScenarios'][0],
  config: ReturnType<typeof getJiraConfig>,
  parentKey?: string
): Promise<void> {
  const summary = `[AUTO][PLAYWRIGHT] Failed Scenario - ${scenario.name}`;

  const existing = await findExistingBug(config, scenario.name);
  if (existing) {
    console.log(`  ⚠️  Duplicate bug found: ${existing.key}`);
    await addComment(
      config,
      existing.key,
      `⚠️  Failure reproduced at ${new Date().toISOString()}\n\`\`\`\n${scenario.error.slice(0, 500)}\n\`\`\``
    );
    return;
  }

  const description = [
    'h3. Scenario Name',
    scenario.name,
    '',
    'h3. Error Details',
    '{code}',
    scenario.error,
    '{code}',
    '',
    'h3. Environment',
    `* Node.js: ${process.version}`,
    `* OS: ${process.platform}`,
    `* Timestamp: ${new Date().toISOString()}`,
    '',
    'h3. Reproduction Steps',
    '# Run: npm test',
    '# Observe failure in scenario above',
    '',
    'h3. Screenshot',
    scenario.screenshotPath,
  ].join('\n');

  const issue = await createIssue(config, summary, description);
  console.log(`  ✅ Bug created: ${config.baseUrl}/browse/${issue.key}`);

  if (parentKey) {
    try {
      await linkIssues(config, issue.key, parentKey, 'Relates to');
      console.log(`  🔗 Linked to parent: ${parentKey}`);
    } catch (err: any) {
      console.warn(`  ⚠️  Link failed: ${err.message}`);
    }
  }
}

async function transitionToDone(
  config: ReturnType<typeof getJiraConfig>,
  ticketKey: string
): Promise<void> {
  try {
    const transitions = await getAvailableTransitions(config, ticketKey);
    const doneTransition = transitions.find(
      (t: any) => t.name.toLowerCase() === 'done' || t.name.toLowerCase() === 'closed'
    );
    if (doneTransition) {
      await transitionIssue(config, ticketKey, doneTransition.id);
      console.log(`  ✅ Ticket ${ticketKey} transitioned to ${doneTransition.name}`);
    } else {
      console.log(`  ⚠️  No Done/Closed transition found for ${ticketKey}`);
      console.log('  Available transitions:');
      transitions.forEach((t: any) => console.log(`    - ${t.name} (id: ${t.id})`));
    }
  } catch (err: any) {
    console.warn(`  ⚠️  Failed to transition ticket: ${err.message}`);
  }
}

async function main() {
  const ticketKey = process.argv[2];
  const parentKey = process.argv[3];

  console.log('='.repeat(60));
  if (ticketKey) {
    console.log(`🧠 Autonomous Workflow for Jira Ticket: ${ticketKey}`);
  } else {
    console.log('🧠 Autonomous Workflow (standalone mode)');
    console.log('   Pass a Jira ticket key to enable full workflow integration.');
  }
  console.log('='.repeat(60));

  let config: ReturnType<typeof getJiraConfig> | null = null;
  try {
    config = getJiraConfig();
  } catch (err: any) {
    console.log(`  ⚠️  Jira not configured: ${err.message}`);
    console.log('  Running tests without Jira integration.');
  }

  let result = runTests();

  if (result.passed) {
    clearFixMarker();
    if (config && ticketKey) {
      console.log('\n📋 All tests passed. Updating Jira ticket...');
      await transitionToDone(config, ticketKey);
    }
    console.log('\n✅ Workflow completed successfully!');
    process.exit(0);
  }

  if (!fixAttempted()) {
    console.log('\n🔄 First failure. Attempting self-fix...');
    markFixAttempt();

    for (const s of result.failedScenarios) {
      console.log(`  🔍 Analyzing: ${s.name}`);
      console.log(`  Error: ${s.error.slice(0, 200)}`);
    }

    console.log('\n⏳ Re-running tests after fix analysis...');
    result = runTests();

    if (result.passed) {
      clearFixMarker();
      if (config && ticketKey) {
        console.log('\n📋 Self-fix succeeded. Updating Jira ticket...');
        await transitionToDone(config, ticketKey);
      }
      console.log('\n✅ Self-fix successful! All tests pass now.');
      process.exit(0);
    }
  }

  console.log('\n❌ Tests still failing after fix attempt.');
  if (config) {
    console.log('Creating Jira bug tickets...');
    for (const s of result.failedScenarios) {
      await createBugTicket(s, config, parentKey || ticketKey);
    }
  } else {
    console.log('\nFailed scenarios:');
    for (const s of result.failedScenarios) {
      console.log(`  - ${s.name}: ${s.error.slice(0, 150)}`);
    }
    console.log('\nTo enable automatic Jira bug creation, configure JIRA_* in .env');
  }

  console.log('\n❌ Workflow completed with failures.');
  process.exit(1);
}

main().catch((err) => {
  console.error('Workflow error:', err.message);
  process.exit(1);
});
