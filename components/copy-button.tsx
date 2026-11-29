"use client";

import { useEffect, useRef, useState } from "react";
import { CheckIcon, CopyIcon } from "./icons";

async function writeClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand("copy");
    } catch {
      ok = false;
    }
    ta.remove();
    return ok;
  }
}

export function CopyButton({ text, label = "Copy command", className = "" }: { text: string; label?: string; className?: string }) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  async function onClick() {
    const ok = await writeClipboard(text);
    setState(ok ? "copied" : "failed");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 2000);
  }

  return (
    <>
      <button type="button" className={`btn btn-quiet copy ${className}`} onClick={onClick} aria-label={label} data-state={state}>
        {state === "copied" ? <CheckIcon /> : <CopyIcon />}
        <span>{state === "copied" ? "Copied" : state === "failed" ? "Press Ctrl C" : "Copy"}</span>
      </button>
      <span className="visually-hidden" role="status" aria-live="polite">
        {state === "copied" ? "Copied to clipboard" : state === "failed" ? "Copy failed, select the text and copy it" : ""}
      </span>
    </>
  );
}

export function CommandLine({ command, label }: { command: string; label?: string }) {
  const multi = command.includes("\n");
  return (
    <div className="cmd">
      <pre className={multi ? "multi" : undefined} tabIndex={0} aria-label={label ?? "Command"}>
        <code>{command}</code>
      </pre>
      <CopyButton text={command} />
    </div>
  );
}
