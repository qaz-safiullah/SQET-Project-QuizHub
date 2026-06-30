export interface JiraConfig {
  baseUrl: string;
  email: string;
  apiToken: string;
  projectKey: string;
}

export interface JiraIssue {
  id: string;
  key: string;
  self: string;
}

export interface BugPayload {
  scenarioName: string;
  expectedResult: string;
  actualResult: string;
  errorLogs: string;
  screenshotPath: string;
}

export interface TestResult {
  passed: boolean;
  failedScenarios: Array<{
    name: string;
    error: string;
    screenshotPath: string;
  }>;
}
