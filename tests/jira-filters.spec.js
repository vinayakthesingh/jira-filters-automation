import "dotenv/config";
import { test, expect } from "@playwright/test";

const OPEN_STATUSES = ["Idea", "In Progress", "In Review", "To Do"];
const CLOSED_STATUSES = ["Done", "Closed"];

function buildStatusJQL(allowedStatuses) {
  const quotedStatuses = allowedStatuses.map((status) => `"${status}"`);
  const joinedStatuses = quotedStatuses.join(",");
  return `status in (${joinedStatuses})`;
}

test.describe("Jira Filters Workflow", () => {
  test("Create and validate Open and Closed filters", async ({ page }) => {
    const baseUrl = process.env.JIRA_BASE_URL;
    const email = process.env.JIRA_EMAIL;
    const password = process.env.JIRA_PASSWORD;

    if (!baseUrl || !email || !password) {
      throw new Error("Missing environment variables.");
    }

    // Log into the system
    await page.goto(baseUrl);
    await page.fill('input[name="username"]', email);
    await page.click('button[type="submit"]');

    await page.fill('input[name="password"]', password);
    await page.click('button[type="submit"]');

    await page.waitForURL("**.atlassian.net/**", { timeout: 30000 });

    async function createAndValidateFilter(filterName, allowedStatuses) {
      const statusJql = buildStatusJQL(allowedStatuses);

      await page.goto(`${baseUrl}/issues`, { waitUntil: "domcontentloaded" });

      // Adding the JQL into the JQL input area
      const jqlEditor = page.locator('div[role="combobox"][data-testid="jql-editor-input"]');
      await jqlEditor.waitFor({ state: "visible", timeout: 15000 });

      await jqlEditor.focus();
      const modifier = process.platform === 'darwin' ? 'Meta' : 'Control'; // These two lines, I took help from AI as I got stuck because input editor here is rich text editor
      await page.keyboard.press(`${modifier}+A`);
      await page.keyboard.press("Backspace");
      await page.keyboard.type(statusJql);
      
      // Hit search icon
      const searchBtn = page.locator('button[data-testid="jql-editor-search"]');
      await searchBtn.click();

      // Results validation
      const statusChips = page.locator('[data-testid="issue-field-status.ui.status-view.transition"]');
      try {
        await statusChips.first().waitFor({ state: "visible", timeout: 10000 });
      } catch (e) {
        console.log(`No issues found for: ${filterName}`);
      }

      const count = await statusChips.count();
      if (count > 0) {
        for (let i = 0; i < Math.min(count, 3); i++) {
          const statusText = (await statusChips.nth(i).innerText()).trim(); // Took help of AI for the formula creation
          expect(allowedStatuses).toContain(statusText);
        }
      }

      // Saving the filter
      const saveAsBtn = page.locator('button:has-text("Save filter")');
      const saveBtn = page.locator('button[data-testid="save-filter-dialog.ui.save-filter-dialog.button"]');
      
      if (await saveAsBtn.isVisible()) {
        await saveAsBtn.click();
      } else {
        await saveBtn.click();
      }

      const filterNameInput = page.locator('input[data-testid="shareable-entity-dialog.text-field"]');
      await filterNameInput.fill(filterName);

      const confirmSave = page.locator('button[type="submit"]:has-text("Save")');
      await confirmSave.click();

      await expect(page.locator(`text=${filterName}`).first()).toBeVisible({ timeout: 10000 });
      console.log(`Filter "${filterName}" created successfully!`);
    }

    await createAndValidateFilter("Open Items - Automation", OPEN_STATUSES);
    await createAndValidateFilter("Closed Items - Automation", CLOSED_STATUSES);
  });
});