"use client";

import { useId, useRef, useState } from "react";
import type { InstallOption } from "@/lib/install";
import { CommandLine } from "./copy-button";

export function InstallPicker({ options }: { options: InstallOption[] }) {
  const [selected, setSelected] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const id = useId();

  function onKeyDown(e: React.KeyboardEvent) {
    let next = selected;
    if (e.key === "ArrowRight") next = (selected + 1) % options.length;
    else if (e.key === "ArrowLeft") next = (selected - 1 + options.length) % options.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = options.length - 1;
    else return;
    e.preventDefault();
    setSelected(next);
    tabs.current[next]?.focus();
  }

  const current = options[selected];
  return (
    <div className="picker">
      <div className="tabs" role="tablist" aria-label="Install with" onKeyDown={onKeyDown}>
        {options.map((o, i) => (
          <button
            key={o.id}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`${id}-tab-${o.id}`}
            aria-selected={i === selected}
            aria-controls={`${id}-panel`}
            tabIndex={i === selected ? 0 : -1}
            className="tab"
            onClick={() => setSelected(i)}
          >
            {o.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab-${current.id}`}>
        <CommandLine command={current.command} label={`${current.label} command`} />
        <p className="hint">{current.note}</p>
      </div>
    </div>
  );
}
