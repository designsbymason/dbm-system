import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";

/**
 * What differs between browser engines, checked in Chromium, Firefox and WebKit (Safari's engine). Every other real-browser check runs in
 * Chromium only (`test:storybook`), so a fault only the other two have passes there: a native `<input>` is at least as tall as its font's
 * normal line in both, which made every field taller than the button beside it, and each engine sends its own events for typed text.
 * Kept small on purpose: add a case only for behaviour that an engine decides.
 */

const story = async (page: Page, id: string) => {
  await page.goto(`/iframe.html?viewMode=story&id=${id}`);
  await page.locator("#storybook-root > *").first().waitFor();
  await page.evaluate(() => document.fonts.ready);
};

test("every one-line field is as tall as a Button of its size", async ({ page }) => {
  await story(page, "atoms-inputs-input-checks--every-field-is-as-tall-as-a-button");
  await expect(page.locator("[data-size]")).toHaveCount(5);
  const wrong = await page.evaluate(() => {
    const found: string[] = [];
    for (const group of Array.from(document.querySelectorAll<HTMLElement>("[data-size]"))) {
      const button = group.querySelector("button")!.getBoundingClientRect().height;
      for (const field of Array.from(group.querySelectorAll<HTMLElement>("[data-field]"))) {
        // The box a field is drawn in: the outermost element with a border.
        const box = Array.from(field.querySelectorAll("*")).find((each) => {
          const style = getComputedStyle(each);
          return parseFloat(style.borderTopWidth) > 0 && style.position !== "absolute" && each.getBoundingClientRect().width > 24;
        });
        const height = box?.getBoundingClientRect().height ?? 0;
        if (Math.abs(height - button) >= 0.6) found.push(`${group.dataset.size} ${field.dataset.field}: ${height.toFixed(1)}px, a Button is ${button.toFixed(1)}px`);
      }
    }
    return found;
  });
  expect(wrong).toEqual([]);
});

test("a field keeps every character typed into it", async ({ page }) => {
  await story(page, "atoms-inputs-input-checks--typed-in-every-browser");

  const name = page.getByRole("textbox", { name: "Name" });
  await name.click();
  await page.keyboard.type("Ågot 42");
  await expect(name).toHaveValue("Ågot 42");

  const amount = page.getByRole("spinbutton", { name: "Amount" });
  await amount.click();
  await page.keyboard.type("1250");
  await expect(amount).toHaveValue(/^1,?250$/);

  const code = page.getByRole("textbox", { name: "Code" });
  await code.focus();
  await page.keyboard.type("123456");
  await expect(code).toHaveValue("123456");

  // A digit that can't start an hour of two digits is carried to the minutes.
  const time = page.getByRole("group", { name: "Start" });
  await time.getByRole("spinbutton").first().click();
  await page.keyboard.type("130p");
  await expect(time.getByRole("spinbutton").nth(0)).toHaveValue("01");
  await expect(time.getByRole("spinbutton").nth(1)).toHaveValue("30");

  const date = page.getByRole("group", { name: "Due" });
  await date.getByRole("spinbutton").first().click();
  await page.keyboard.type("26122026");
  await expect(date.getByRole("spinbutton").nth(0)).toHaveValue("26");
  await expect(date.getByRole("spinbutton").nth(1)).toHaveValue("12");
  await expect(date.getByRole("spinbutton").nth(2)).toHaveValue("2026");
});
