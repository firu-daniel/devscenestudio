import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SafeMarkdown } from "../SafeMarkdown";

describe("SafeMarkdown", () => {
  it("renders sanitised markdown", () => {
    render(<SafeMarkdown markdown="**hi** [x](https://example.invalid/)" />);
    const root = screen.getByTestId("safe-markdown");
    expect(root.querySelector("strong")).toHaveTextContent("hi");
  });

  it("prevents a link's default navigation", () => {
    render(<SafeMarkdown markdown="**hi** [x](https://example.invalid/)" />);
    const link = screen.getByRole("link", { name: "x" });
    expect(fireEvent.click(link)).toBe(false);
  });

  it("renders no img for hostile input", () => {
    render(<SafeMarkdown markdown="<img src=x onerror=alert(1)>" />);
    expect(screen.getByTestId("safe-markdown").querySelector("img")).toBeNull();
  });
});
