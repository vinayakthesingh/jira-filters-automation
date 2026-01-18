# Jira Filters Workflow Automation (Playwright)

## Overview
This project automates a Jira Filters workflow using Playwright (JavaScript).
It creates and validates two Jira filters based on issue status:

1. Open Items - Automation
2. Closed Items - Automation

The automation uses Jira Issue Navigator and enters JQL inside Jira's rich text editor
(ProseMirror-based JQL editor).

---

## Tech Stack
- Playwright Test
- JavaScript (Node.js)
- Jira Cloud UI

---

## What This Automation Covers

### 1) Open Items Filter
Creates a filter with JQL:
status in ("Idea","In Progress","In Review","To Do")

Validates that returned issues have statuses only from:
- Idea
- In Progress
- In Review
- To Do

### 2) Closed Items Filter
Creates a filter with JQL:
status in ("Done","Closed")

Validates that returned issues have statuses only from:
- Done
- Closed

---

## Validations / Assertions
- Jira JQL search executes successfully
- Returned issue statuses match expected status list
- Filter is saved successfully
- Saved filter name becomes visible after saving

---

## Prerequisites
- Node.js installed (v16+ recommended)
- Jira Cloud account with access to Issue Navigator
- Permission to create and save filters in Jira

---

## Project Setup

### 1) Install dependencies
Run this inside the project folder:
```bash
npm install

---

## Install browsers
npx playwright install

---

## Environment Variables

Create a .env file in the root project directory:

JIRA_BASE_URL=https://your-domain.atlassian.net
JIRA_EMAIL=your-email@example.com
JIRA_PASSWORD=your-password

## How to Run the Test
npx playwright test tests/jira-filters.spec.js --headed