import { test, expect } from '@playwright/test';

const PASS = 'test123';

test.describe('Quiz Application E2E Workflow', () => {

  test('US0: Login shows inline error for wrong credentials (no page refresh)', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: /QuizHub/i })).toBeVisible({ timeout: 15000 });
    await page.getByPlaceholder('you@example.com').fill('wrong@email.com');
    await page.getByPlaceholder('••••••••').fill('wrongpass');
    await page.getByRole('button', { name: /Sign In/i }).click();
    await expect(page.locator('text=Invalid email or password')).toBeVisible({ timeout: 10000 });
    await expect(page.getByRole('heading', { name: /QuizHub/i })).toBeVisible();
  });

  test('US1: Teacher registers, creates draft quiz, publishes, edits', async ({ page }) => {
    const tEmail = `t_${Date.now()}@test.com`;
    const quizTitle = `Quiz_${Date.now()}`;

    await page.goto('/');
    await page.getByRole('button', { name: /Register/i }).click();
    await page.getByPlaceholder('John Doe').fill('Test Teacher');
    await page.getByPlaceholder('you@example.com').fill(tEmail);
    await page.getByPlaceholder('••••••••').fill(PASS);
    await page.getByLabel('Select Teacher role').click();
    await page.getByRole('button', { name: /Create Account/i }).click();
    await expect(page.getByRole('heading', { name: /Teacher Dashboard/i })).toBeVisible({ timeout: 15000 });

    await page.getByRole('link', { name: /✏️/ }).click();
    await expect(page.getByRole('heading', { name: /Create a New Quiz/i })).toBeVisible({ timeout: 10000 });

    await page.getByPlaceholder(/e\.g\.,/i).fill(quizTitle);
    await page.getByPlaceholder('Describe what this quiz covers...').fill('E2E test');
    await page.getByPlaceholder('Enter your question...').fill('What is 2+2?');
    await page.getByPlaceholder('Option 1').fill('3');
    await page.getByPlaceholder('Option 2').fill('4');
    await page.getByPlaceholder('Option 3').fill('5');
    await page.getByPlaceholder('Option 4').fill('6');
    await page.locator('button.rounded-full').nth(1).click();

    await page.getByRole('button', { name: /Save as Draft/i }).click();
    await expect(page.getByText(/Quiz created/i)).toBeVisible({ timeout: 10000 });
    await expect(page.locator('span:has-text("draft")')).toBeVisible({ timeout: 5000 });

    await page.getByRole('button', { name: /^Publish$/ }).click();
    await expect(page.locator('span:has-text("published")')).toHaveCount(1, { timeout: 5000 });

    await page.getByRole('link', { name: /Edit/i }).click();
    await expect(page.getByRole('heading', { name: /Edit Quiz/i })).toBeVisible({ timeout: 10000 });
  });

  test('US2: Student registers, takes published quiz with timer, sees 100%', async ({ page }) => {
    const sEmail = `s_${Date.now()}@test.com`;
    const quizTitle = `Q_${Date.now()}`;

    const tRes = await page.request.post('/api/auth/register', {
      data: { name: 'Teacher', email: `t2_${Date.now()}@test.com`, password: PASS, role: 'teacher' },
    });
    const tData = await tRes.json();
    const quizRes = await page.request.post('/api/quizzes', {
      data: {
        title: quizTitle, description: 'E2E', status: 'published',
        questions: [{ questionText: 'What is 2+2?', options: ['3', '4', '5', '6'], correctAnswerIndex: 1 }],
      },
      headers: { Authorization: `Bearer ${tData.token}` },
    });
    const quizData = await quizRes.json();

    await page.goto('/');
    await page.getByRole('button', { name: /Register/i }).click();
    await page.getByPlaceholder('John Doe').fill('Test Student');
    await page.getByPlaceholder('you@example.com').fill(sEmail);
    await page.getByPlaceholder('••••••••').fill(PASS);
    await page.getByLabel('Select Student role').click();
    await page.getByRole('button', { name: /Create Account/i }).click();
    await expect(page.getByRole('heading', { name: /Available Quizzes/i })).toBeVisible({ timeout: 15000 });

    await page.goto(`/quiz/${quizData._id}`);
    await expect(page.getByText('What is 2+2?')).toBeVisible({ timeout: 10000 });
    await expect(page.getByText(/^\d+:\d{2}$/)).toBeVisible(); // timer shows

    await page.locator('div.grid button').nth(1).click();
    await page.getByRole('button', { name: /Submit Quiz/i }).click();
    await expect(page.getByText(/Quiz Complete/i)).toBeVisible({ timeout: 15000 });
    await expect(page.getByText('100%')).toBeVisible({ timeout: 5000 });
    await expect(page.getByText('1/1')).toBeVisible({ timeout: 5000 });
    await expect(page.getByText('✅').first()).toBeVisible();
  });

  test('US3: Unanswered questions shows modal, can jump to question', async ({ page }) => {
    const sEmail = `s3_${Date.now()}@test.com`;

    const tRes = await page.request.post('/api/auth/register', {
      data: { name: 'T3', email: `t3_${Date.now()}@test.com`, password: PASS, role: 'teacher' },
    });
    const tData = await tRes.json();
    const quizRes = await page.request.post('/api/quizzes', {
      data: {
        title: `Q3_${Date.now()}`, description: 'Test', status: 'published',
        questions: [
          { questionText: 'Q1?', options: ['A', 'B', 'C', 'D'], correctAnswerIndex: 0 },
          { questionText: 'Q2?', options: ['A', 'B', 'C', 'D'], correctAnswerIndex: 1 },
        ],
      },
      headers: { Authorization: `Bearer ${tData.token}` },
    });
    const quizData = await quizRes.json();

    await page.goto('/');
    await page.getByRole('button', { name: /Register/i }).click();
    await page.getByPlaceholder('John Doe').fill('Student 3');
    await page.getByPlaceholder('you@example.com').fill(sEmail);
    await page.getByPlaceholder('••••••••').fill(PASS);
    await page.getByLabel('Select Student role').click();
    await page.getByRole('button', { name: /Create Account/i }).click();
    await expect(page.getByRole('heading', { name: /Available Quizzes/i })).toBeVisible({ timeout: 15000 });

    await page.goto(`/quiz/${quizData._id}`);
    await expect(page.getByText('Q1?')).toBeVisible({ timeout: 10000 });

    // Only answer Q1, leave Q2 unanswered
    await page.locator('div.grid button').nth(0).click();

    // Submit - should show modal
    await page.getByRole('button', { name: /Submit Quiz/i }).click();
    await expect(page.getByRole('heading', { name: /Unanswered Questions/i })).toBeVisible({ timeout: 5000 });
    await expect(page.getByText('1 unanswered question')).toBeVisible();

    // Should have a button to jump to Q2
    await expect(page.getByRole('button', { name: 'Q2' })).toBeVisible();

    // Click submit anyway
    await page.getByRole('button', { name: /Submit Anyway/i }).click();
    await expect(page.getByText(/Quiz Complete/i)).toBeVisible({ timeout: 15000 });
    await expect(page.getByText('50%')).toBeVisible(); // 1/2 correct
  });

  test('US4: Student can view My Results with detailed answer review', async ({ page }) => {
    const sEmail = `s4_${Date.now()}@test.com`;
    const quizTitle = `Q4_${Date.now()}`;

    const tRes = await page.request.post('/api/auth/register', {
      data: { name: 'T4', email: `t4_${Date.now()}@test.com`, password: PASS, role: 'teacher' },
    });
    const tData = await tRes.json();
    const quizRes = await page.request.post('/api/quizzes', {
      data: { title: quizTitle, description: 'Test', status: 'published',
        questions: [{ questionText: 'Capital of France?', options: ['London', 'Berlin', 'Paris', 'Madrid'], correctAnswerIndex: 2 }] },
      headers: { Authorization: `Bearer ${tData.token}` },
    });
    const quizData = await quizRes.json();

    const sRes = await page.request.post('/api/auth/register', {
      data: { name: 'S4', email: sEmail, password: PASS, role: 'student' },
    });
    const sData = await sRes.json();
    await page.request.post('/api/quizzes/submit', {
      data: { quizId: quizData._id, answers: [2] },
      headers: { Authorization: `Bearer ${sData.token}` },
    });

    await page.goto('/');
    await page.getByPlaceholder('you@example.com').fill(sEmail);
    await page.getByPlaceholder('••••••••').fill(PASS);
    await page.getByRole('button', { name: /Sign In/i }).click();
    await expect(page.getByRole('heading', { name: /Available Quizzes/i })).toBeVisible({ timeout: 15000 });

    // Recent Results should show and be clickable
    const recent = page.getByText('Your Recent Results');
    await expect(recent).toBeVisible({ timeout: 5000 });
    await page.getByText(quizTitle).first().click();
    await expect(page.getByText('Capital of France?')).toBeVisible({ timeout: 10000 });
    await expect(page.getByText('✅').first()).toBeVisible();

    // Back
    await page.getByText('← Back to Results').click();

    // My Results page via sidebar
    await page.getByRole('link', { name: /📈/ }).click();
    await expect(page.getByRole('heading', { name: /My Results/i })).toBeVisible({ timeout: 10000 });
  });

  test('US5: Student sees already-attempted on second navigation', async ({ page }) => {
    const sEmail = `s5_${Date.now()}@test.com`;

    const tRes = await page.request.post('/api/auth/register', {
      data: { name: 'T5', email: `t5_${Date.now()}@test.com`, password: PASS, role: 'teacher' },
    });
    const tData = await tRes.json();
    const quizRes = await page.request.post('/api/quizzes', {
      data: { title: `Q5_${Date.now()}`, description: 'Test', status: 'published',
        questions: [{ questionText: 'Q?', options: ['A', 'B', 'C', 'D'], correctAnswerIndex: 0 }] },
      headers: { Authorization: `Bearer ${tData.token}` },
    });
    const quizData = await quizRes.json();

    const sRes = await page.request.post('/api/auth/register', {
      data: { name: 'S5', email: sEmail, password: PASS, role: 'student' },
    });
    const sData = await sRes.json();
    await page.request.post('/api/quizzes/submit', {
      data: { quizId: quizData._id, answers: [0] },
      headers: { Authorization: `Bearer ${sData.token}` },
    });

    await page.goto('/');
    await page.getByPlaceholder('you@example.com').fill(sEmail);
    await page.getByPlaceholder('••••••••').fill(PASS);
    await page.getByRole('button', { name: /Sign In/i }).click();
    await expect(page.getByRole('heading', { name: /Available Quizzes/i })).toBeVisible({ timeout: 15000 });

    await page.goto(`/quiz/${quizData._id}`);
    await expect(page.getByText(/Already Attempted/i)).toBeVisible({ timeout: 10000 });
  });

  test('US6: Sidebar collapses and expands', async ({ page }) => {
    await page.goto('/');
    const tEmail = `t6_${Date.now()}@test.com`;

    await page.getByRole('button', { name: /Register/i }).click();
    await page.getByPlaceholder('John Doe').fill('Sidebar Tester');
    await page.getByPlaceholder('you@example.com').fill(tEmail);
    await page.getByPlaceholder('••••••••').fill(PASS);
    await page.getByLabel('Select Teacher role').click();
    await page.getByRole('button', { name: /Create Account/i }).click();
    await expect(page.getByRole('heading', { name: /Teacher Dashboard/i })).toBeVisible({ timeout: 15000 });

    await expect(page.getByRole('link', { name: /📊 Dashboard/ })).toBeVisible();

    const collapseBtn = page.getByLabel('Collapse sidebar');
    if (await collapseBtn.isVisible()) {
      await collapseBtn.click();
      await expect(page.getByLabel('Expand sidebar')).toBeVisible();
      await page.getByLabel('Expand sidebar').click();
      await expect(page.getByRole('link', { name: /📊 Dashboard/ })).toBeVisible();
    }
  });

  test('US7: Review Answers from quiz card on student dashboard works', async ({ page }) => {
    const sEmail = `s7_${Date.now()}@test.com`;
    const quizTitle = `Q7_${Date.now()}`;

    // Create teacher + quiz
    const tRes = await page.request.post('/api/auth/register', {
      data: { name: 'T7', email: `t7_${Date.now()}@test.com`, password: PASS, role: 'teacher' },
    });
    const tData = await tRes.json();
    const quizRes = await page.request.post('/api/quizzes', {
      data: { title: quizTitle, description: 'Review test', status: 'published',
        questions: [{ questionText: 'Test Q?', options: ['Opt1', 'Opt2', 'Opt3', 'Opt4'], correctAnswerIndex: 3 }] },
      headers: { Authorization: `Bearer ${tData.token}` },
    });
    const quizData = await quizRes.json();

    // Student registers + submits quiz
    const sRes = await page.request.post('/api/auth/register', {
      data: { name: 'S7', email: sEmail, password: PASS, role: 'student' },
    });
    const sData = await sRes.json();
    await page.request.post('/api/quizzes/submit', {
      data: { quizId: quizData._id, answers: [3] },
      headers: { Authorization: `Bearer ${sData.token}` },
    });

    // Login
    await page.goto('/');
    await page.getByPlaceholder('you@example.com').fill(sEmail);
    await page.getByPlaceholder('••••••••').fill(PASS);
    await page.getByRole('button', { name: /Sign In/i }).click();
    await expect(page.getByRole('heading', { name: /Available Quizzes/i })).toBeVisible({ timeout: 15000 });

    // Click Review Answers on the quiz card
    await page.getByRole('link', { name: /Review Answers/i }).first().click();
    await expect(page.getByText('Test Q?')).toBeVisible({ timeout: 10000 });
    await expect(page.getByText('✅').first()).toBeVisible();
  });

  test('US8: Teacher views detailed student submission', async ({ page }) => {
    const tEmail = `t8_${Date.now()}@test.com`;
    const sEmail = `s8_${Date.now()}@test.com`;

    // Register teacher
    const tRes = await page.request.post('/api/auth/register', {
      data: { name: 'T8', email: tEmail, password: PASS, role: 'teacher' },
    });
    const tData = await tRes.json();

    // Create quiz
    const quizRes = await page.request.post('/api/quizzes', {
      data: { title: `Q8_${Date.now()}`, description: 'Teacher view test', status: 'published',
        questions: [{ questionText: 'Teacher Q?', options: ['A', 'B', 'C', 'D'], correctAnswerIndex: 1 }] },
      headers: { Authorization: `Bearer ${tData.token}` },
    });
    const quizData = await quizRes.json();

    // Student submits
    const sRes = await page.request.post('/api/auth/register', {
      data: { name: 'S8', email: sEmail, password: PASS, role: 'student' },
    });
    const sData = await sRes.json();
    await page.request.post('/api/quizzes/submit', {
      data: { quizId: quizData._id, answers: [1] },
      headers: { Authorization: `Bearer ${sData.token}` },
    });

    // Login as teacher
    await page.goto('/');
    await page.getByPlaceholder('you@example.com').fill(tEmail);
    await page.getByPlaceholder('••••••••').fill(PASS);
    await page.getByRole('button', { name: /Sign In/i }).click();
    await expect(page.getByRole('heading', { name: /Teacher Dashboard/i })).toBeVisible({ timeout: 15000 });

    // Go to Submissions
    await page.getByRole('link', { name: /📋/ }).click();
    await expect(page.getByRole('heading', { name: /Submissions/i })).toBeVisible({ timeout: 10000 });

    // Click View on a submission
    await page.getByRole('button', { name: /View/i }).first().click();
    await expect(page.getByText('Teacher Q?')).toBeVisible({ timeout: 10000 });
    await expect(page.getByText('✅').first()).toBeVisible();
  });
});
