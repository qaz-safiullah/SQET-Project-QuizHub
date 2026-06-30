import { existsSync } from 'fs';
import { resolve } from 'path';
import { getJiraConfig } from './config';
import {
  createIssue,
  findExistingBug,
  addAttachment,
  addComment,
  linkIssues,
} from './service';
import { BugPayload } from './types';

function parseArgs(): {
  payload: BugPayload;
  parentKey?: string;
} {
  const args = process.argv.slice(2);
  if (args.length < 2) {
    console.error(
      'Usage: npx ts-node jira/create-bug.ts <scenarioName> <errorLog> [expectedResult] [actualResult] [screenshotPath] [parentKey]'
    );
    process.exit(1);
  }
  return {
    payload: {
      scenarioName: args[0],
      errorLogs: args[1],
      expectedResult: args[2] || 'Test should pass',
      actualResult: args[3] || 'Test failed during execution',
      screenshotPath: args[4] || 'screenshots/',
    },
    parentKey: args[5],
  };
}

function buildDescription(p: BugPayload): string {
  const lines = [
    'h3. Scenario Name',
    p.scenarioName,
    '',
    'h3. Expected Result',
    p.expectedResult,
    '',
    'h3. Actual Result',
    p.actualResult,
    '',
    'h3. Error Logs',
    '{code}',
    p.errorLogs,
    '{code}',
    '',
    'h3. Screenshot Path',
    p.screenshotPath,
    '',
    'h3. Reproduction Steps',
    '# Run the Playwright E2E test suite',
    '# Navigate to the failing scenario',
    '# Observe the failure',
    '',
    'h3. Environment',
    `* Node.js: ${process.version}`,
    `* OS: ${process.platform}`,
    `* Timestamp: ${new Date().toISOString()}`,
  ];
  return lines.join('\n');
}

async function main() {
  const { payload, parentKey } = parseArgs();
  const config = getJiraConfig();
  const summary = `[AUTO][PLAYWRIGHT] Failed Scenario - ${payload.scenarioName}`;

  console.log('🔍 Checking for duplicate bug...');
  const existing = await findExistingBug(config, payload.scenarioName);
  if (existing) {
    console.log(`⚠️  Duplicate found: ${existing.key}`);
    await addComment(
      config,
      existing.key,
      `⚠️  Failure reproduced again at ${new Date().toISOString()}\nError: ${payload.errorLogs.slice(0, 500)}`
    );
    console.log('✅ Comment added to existing bug.');
    process.exit(0);
  }

  console.log(`🐛 Creating bug: ${summary}`);
  const issue = await createIssue(config, summary, buildDescription(payload));

  console.log(`✅ Bug created: ${config.baseUrl}/browse/${issue.key}`);

  if (payload.screenshotPath) {
    const paths = [
      payload.screenshotPath,
      resolve(payload.screenshotPath),
    ];
    for (const p of paths) {
      if (existsSync(p)) {
        try {
          await addAttachment(config, issue.key, p);
        } catch (err: any) {
          console.warn(`  ⚠️  Failed to attach screenshot: ${err.message}`);
        }
        break;
      }
    }
  }

  if (parentKey) {
    try {
      await linkIssues(config, issue.key, parentKey, 'Relates to');
      console.log(`🔗 Linked to parent: ${parentKey}`);
    } catch (err: any) {
      console.warn(`  ⚠️  Failed to link to parent: ${err.message}`);
    }
  }
}

main().catch((err) => {
  console.error('❌ Jira bug creation failed:', err.message);
  process.exit(1);
});
