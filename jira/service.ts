import { JiraConfig, JiraIssue } from './types';

function authHeader(config: JiraConfig): string {
  return 'Basic ' + Buffer.from(`${config.email}:${config.apiToken}`).toString('base64');
}

async function jiraFetch<T>(
  config: JiraConfig,
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${config.baseUrl}/rest/api/3${path}`;
  const response = await fetch(url, {
    ...options,
    headers: {
      Authorization: authHeader(config),
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    },
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Jira API error ${response.status} for ${options.method || 'GET'} ${path}: ${body.slice(0, 500)}`);
  }

  if (response.status === 204) return {} as T;
  return response.json();
}

export async function createIssue(
  config: JiraConfig,
  summary: string,
  descriptionMarkdown: string,
  issueType = 'Bug',
  priority = 'Medium'
): Promise<JiraIssue> {
  const description = {
    type: 'doc' as const,
    version: 1,
    content: descriptionMarkdown.split('\n').map((line) => ({
      type: 'paragraph' as const,
      content: line
        ? [{ type: 'text' as const, text: line }]
        : [],
    })),
  };

  return jiraFetch(config, '/issue', {
    method: 'POST',
    body: JSON.stringify({
      fields: {
        project: { key: config.projectKey },
        summary,
        description,
        issuetype: { name: issueType },
        priority: { name: priority },
      },
    }),
  });
}

export async function getIssue(config: JiraConfig, issueKey: string): Promise<any> {
  return jiraFetch(config, `/issue/${issueKey}`);
}

export async function transitionIssue(
  config: JiraConfig,
  issueKey: string,
  transitionId: string
): Promise<void> {
  await jiraFetch(config, `/issue/${issueKey}/transitions`, {
    method: 'POST',
    body: JSON.stringify({ transition: { id: transitionId } }),
  });
}

export async function getAvailableTransitions(
  config: JiraConfig,
  issueKey: string
): Promise<any[]> {
  const result: any = await jiraFetch(config, `/issue/${issueKey}/transitions`);
  return result.transitions || [];
}

export async function findExistingBug(
  config: JiraConfig,
  scenarioName: string
): Promise<JiraIssue | null> {
  const safeName = scenarioName.replace(/["\\]/g, ' ');
  const jql = `project = ${config.projectKey} AND summary ~ "${safeName}" AND issuetype = Bug AND status != Done AND status != Closed`;
  const result: any = await jiraFetch(config, `/search?jql=${encodeURIComponent(jql)}&maxResults=1`);
  return result.issues?.length > 0 ? result.issues[0] : null;
}

export async function addComment(
  config: JiraConfig,
  issueKey: string,
  commentText: string
): Promise<void> {
  const body = {
    body: {
      type: 'doc' as const,
      version: 1,
      content: [
        {
          type: 'paragraph',
          content: [{ type: 'text', text: commentText }],
        },
      ],
    },
  };

  await jiraFetch(config, `/issue/${issueKey}/comment`, {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export async function linkIssues(
  config: JiraConfig,
  inwardKey: string,
  outwardKey: string,
  linkType = 'Relates to'
): Promise<void> {
  await jiraFetch(config, '/issueLink', {
    method: 'POST',
    body: JSON.stringify({
      type: { name: linkType },
      inwardIssue: { key: inwardKey },
      outwardIssue: { key: outwardKey },
    }),
  });
}

export async function updateIssueFields(
  config: JiraConfig,
  issueKey: string,
  fields: Record<string, any>
): Promise<void> {
  await jiraFetch(config, `/issue/${issueKey}`, {
    method: 'PUT',
    body: JSON.stringify({ fields }),
  });
}

export async function addAttachment(
  config: JiraConfig,
  issueKey: string,
  filePath: string
): Promise<void> {
  const fs = await import('fs');
  const { resolve } = await import('path');

  if (!fs.existsSync(resolve(filePath))) {
    console.warn(`  ⚠️  Screenshot not found at: ${filePath}`);
    return;
  }

  const fileBuffer = fs.readFileSync(resolve(filePath));
  const fileName = filePath.split(/[/\\]/).pop() || 'screenshot.png';

  const url = `${config.baseUrl}/rest/api/3/issue/${issueKey}/attachments`;
  const formData = new FormData();
  const blob = new Blob([fileBuffer], { type: 'image/png' });
  formData.append('file', blob, fileName);

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: authHeader(config),
      'X-Atlassian-Token': 'no-check',
    },
    body: formData,
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Jira attachment error ${response.status}: ${body.slice(0, 300)}`);
  }

  console.log(`  ✅ Screenshot attached: ${fileName}`);
}
