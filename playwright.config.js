import "dotenv/config";
import { defineConfig } from "@playwright/test";

export default defineConfig({
  timeout: 120_000,
  retries: 1,
  use: {
    channel: "chrome",
    headless: true,
    screenshot: "only-on-failure",
    video: "off",
    trace: "off"
  }
});