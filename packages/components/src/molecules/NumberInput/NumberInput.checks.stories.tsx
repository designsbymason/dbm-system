import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor } from "storybook/test";
import { send } from "../CodeBlock/browserProtocol";
import { NumberInput } from "./NumberInput";

// Hidden real-browser checks (guidelines/adr/0013): what jsdom can't do, which is how a number field reports half-typed
// text and what React writes back into it.
const meta: Meta = {
  title: "Components/NumberInput/Checks",
  id: "molecules-inputs-numberinput-checks",
  tags: ["!dev"],
};

export default meta;

type Story = StoryObj;

// Text goes in through the browser one character at a time, so the field is drawn again between them.
async function type(text: string) {
  for (const character of text) {
    await send("Input.insertText", { text: character });
    await new Promise((resolve) => requestAnimationFrame(resolve));
  }
}

export const TypedTextIsLeftAlone: Story = {
  name: "Typed text is not rewritten",
  render: () => <NumberInput aria-label="Quantity" />,
  play: async ({ canvas }) => {
    const input = canvas.getByRole<HTMLInputElement>("spinbutton");
    for (const typed of ["1.05", "-0.05", "007", "1e3", "100.50"]) {
      input.focus();
      input.select();
      await type(typed);
      await expect(input.value).toBe(typed);
    }
  },
};

export const FormResetRestores: Story = {
  name: "A form reset restores the default value",
  render: () => (
    <form>
      <NumberInput aria-label="Quantity" defaultValue={5} />
      <button type="reset">Reset</button>
    </form>
  ),
  play: async ({ canvas }) => {
    const input = canvas.getByRole<HTMLInputElement>("spinbutton");
    input.focus();
    input.select();
    await type("42");
    await userEvent.click(canvas.getByRole("button", { name: "Reset" }));
    await waitFor(() => expect(input.value).toBe("5"));
    await userEvent.click(canvas.getByRole("button", { name: "Increase value" }));
    await expect(input.value).toBe("6");
  },
};
