import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { CopyButton } from "@/components/copy-button";
import { InstallPicker } from "@/components/install-picker";
import { TriggerTester } from "@/components/trigger-tester";
import { installOptions } from "@/lib/install";

vi.mock("next/link", () => ({ default: ({ children, href, ...rest }: { children: React.ReactNode; href: string }) => <a href={href} {...rest}>{children}</a> }));

const skills = [
  { name: "ship", title: "Ship", description: "Merges and deploys", triggers: ["ship it"], should_trigger: ["merge and deploy"], should_not_trigger: ["review this PR"] },
  { name: "council", title: "Council", description: "Models review work", triggers: ["run the council"], should_trigger: ["council review"], should_not_trigger: [] },
];

describe("TriggerTester", () => {
  it("ranks matches and says it is a heuristic", () => {
    render(<TriggerTester skills={skills} focus="council" />);
    fireEvent.change(screen.getByLabelText(/what would you ask/i), { target: { value: "ship it now" } });
    const items = screen.getAllByRole("listitem");
    expect(items[0]).toHaveTextContent("Ship");
    expect(screen.getByTestId("focus-rank")).toHaveTextContent("Council does not match");
    expect(screen.getByText(/heuristic preview/i)).toBeInTheDocument();
  });

  it("fills the field from an example", () => {
    render(<TriggerTester skills={skills} examples={["run the council"]} />);
    fireEvent.click(screen.getByRole("button", { name: "run the council" }));
    expect(screen.getAllByRole("listitem")[0]).toHaveTextContent("Council");
  });
});

describe("CopyButton", () => {
  it("copies and announces it in a live region", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, { clipboard: { writeText } });
    render(<CopyButton text="npx skills add x" />);
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Copy command" })));
    expect(writeText).toHaveBeenCalledWith("npx skills add x");
    expect(screen.getByRole("status")).toHaveTextContent("Copied to clipboard");
  });
});

describe("InstallPicker", () => {
  it("switches tabs with arrow keys", () => {
    render(<InstallPicker options={installOptions({ name: "ship", repo: "dxbh0517/skill-ship", path: "skills/ship" })} />);
    const first = screen.getByRole("tab", { name: "npx skills" });
    expect(first).toHaveAttribute("aria-selected", "true");
    fireEvent.keyDown(first, { key: "ArrowRight" });
    expect(screen.getByRole("tab", { name: "Hub installer" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel")).toHaveTextContent("bash -s -- ship");
  });
});
