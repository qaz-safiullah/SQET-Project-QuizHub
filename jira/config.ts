import dotenv from 'dotenv';
import { resolve } from 'path';
import { JiraConfig } from './types';

dotenv.config({ path: resolve(__dirname, '..', '.env') });

export function getJiraConfig(): JiraConfig {
  const baseUrl = process.env.JIRA_BASE_URL;
  const email = process.env.JIRA_EMAIL;
  const apiToken = process.env.JIRA_API_TOKEN;
  const projectKey = process.env.JIRA_PROJECT_KEY;

  const missing: string[] = [];
  if (!baseUrl) missing.push('JIRA_BASE_URL');
  if (!email) missing.push('JIRA_EMAIL');
  if (!apiToken) missing.push('JIRA_API_TOKEN');
  if (!projectKey) missing.push('JIRA_PROJECT_KEY');

  if (missing.length > 0) {
    throw new Error(
      `Missing Jira configuration: ${missing.join(', ')}. Set these in .env`
    );
  }

  return {
    baseUrl: baseUrl!.replace(/\/+$/, ''),
    email: email!,
    apiToken: apiToken!,
    projectKey: projectKey!,
  };
}
