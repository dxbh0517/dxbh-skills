"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { searchItems, type SearchItem } from "@/lib/search";
import { SearchIcon } from "./icons";

const OPEN_EVENT = "dxbh:open-search";
const KIND_LABEL: Record<SearchItem["kind"], string> = { skill: "Skill", trigger: "Trigger", file: "File", page: "Page" };

export function SearchButton() {
  return (
    <button
      type="button"
      className="btn search-trigger"
      onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))}
      aria-label="Search skills, triggers and files"
      aria-keyshortcuts="Meta+K Control+K /"
    >
      <span className="label">
        <SearchIcon />
        <span>Search</span>
      </span>
      <kbd>⌘&nbsp;K</kbd>
    </button>
  );
}

function isTyping(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null;
  return !!el && (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName));
}

export function SearchPalette({ items }: { items: SearchItem[] }) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const listId = useId();
  const results = useMemo(() => searchItems(items, query), [items, query]);

  const open = useCallback(() => {
    const d = dialog.current;
    if (!d || d.open) return;
    setQuery("");
    setActive(0);
    d.showModal();
    input.current?.focus();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        if (dialog.current?.open) dialog.current.close();
        else open();
      } else if (e.key === "/" && !isTyping(e.target) && !dialog.current?.open) {
        e.preventDefault();
        open();
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_EVENT, open);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(OPEN_EVENT, open);
    };
  }, [open]);

  function go(item: SearchItem | undefined) {
    if (!item) return;
    dialog.current?.close();
    router.push(item.href);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (e.key === "Home") {
      setActive(0);
    } else if (e.key === "End") {
      setActive(Math.max(results.length - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      go(results[active]);
    }
  }

  useEffect(() => {
    document.getElementById(`${listId}-${active}`)?.scrollIntoView({ block: "nearest" });
  }, [active, listId]);

  return (
    <dialog
      ref={dialog}
      className="palette"
      aria-label="Search"
      onClick={(e) => {
        if (e.target === dialog.current) dialog.current?.close();
      }}
    >
      <div className="palette-input">
        <SearchIcon />
        <input
          ref={input}
          type="text"
          role="combobox"
          aria-expanded="true"
          aria-controls={listId}
          aria-activedescendant={results.length ? `${listId}-${active}` : undefined}
          aria-autocomplete="list"
          aria-label="Search skills, triggers and files"
          placeholder="Search skills, triggers, files"
          autoComplete="off"
          spellCheck={false}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
          }}
          onKeyDown={onKeyDown}
        />
      </div>
      {results.length ? (
        <ul className="palette-list" id={listId} role="listbox" aria-label="Results">
          {results.map((item, i) => (
            <li
              key={`${item.kind}:${item.href}:${item.label}`}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              className="palette-item"
              onMouseMove={() => setActive(i)}
              onClick={() => go(item)}
            >
              <span className="kind">{KIND_LABEL[item.kind]}</span>
              <span>
                {item.kind === "file" || item.kind === "trigger" ? (
                  <code className="label">{item.label}</code>
                ) : (
                  <span className="label">{item.label}</span>
                )}
                <span className="detail">{item.detail}</span>
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="palette-empty" role="status">
          Nothing matches “{query}”. Try a skill name, a phrase like “ship it”, or a file such as SKILL.md.
        </p>
      )}
      <div className="palette-foot" aria-hidden="true">
        <span>
          <kbd>↑</kbd> <kbd>↓</kbd> to move
        </span>
        <span>
          <kbd>Enter</kbd> to open
        </span>
        <span>
          <kbd>Esc</kbd> to close
        </span>
      </div>
    </dialog>
  );
}
