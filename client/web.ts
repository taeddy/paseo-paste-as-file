import { Platform } from "react-native";

// This plugin typechecks without the DOM library. Describe only the DOM pieces this module uses,
// and reach them through globalThis so nothing collides with React Native's globals.
interface ComposerElement {
  disabled: boolean;
  readOnly: boolean;
  dispatchEvent(event: unknown): boolean;
}

interface DomNode {
  closest?(selector: string): ComposerElement | null;
}

interface KeyEvent {
  code: string;
  key: string;
  metaKey: boolean;
  ctrlKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
  repeat: boolean;
  isComposing: boolean;
  defaultPrevented: boolean;
  target: DomNode | null;
  preventDefault(): void;
  stopImmediatePropagation(): void;
}

interface WebGlobals {
  document: {
    activeElement: DomNode | null;
    addEventListener(type: "keydown", handler: (event: KeyEvent) => void, capture: boolean): void;
    removeEventListener(type: "keydown", handler: (event: KeyEvent) => void, capture: boolean): void;
  };
  navigator: {
    platform?: string;
    userAgent?: string;
    clipboard?: { readText(): Promise<string> };
  };
  File: new (parts: string[], name: string, options: { type: string }) => unknown;
  DataTransfer: new () => { items: { add(file: unknown): unknown } };
  DragEvent: new (
    type: string,
    init: { bubbles: boolean; cancelable: boolean; dataTransfer: unknown },
  ) => unknown;
}

const COMPOSER_SELECTOR = "textarea[data-composer-input]";

function web(): WebGlobals {
  return globalThis as unknown as WebGlobals;
}

export const isWeb = Platform.OS === "web";

function composerFrom(node: DomNode | null | undefined): ComposerElement | null {
  const input = node?.closest?.(COMPOSER_SELECTOR) ?? null;
  if (!input || input.disabled || input.readOnly) return null;
  return input;
}

function fileName(): string {
  const now = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  const stamp =
    `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}` +
    `-${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
  return `pasted-text-${stamp}.txt`;
}

/**
 * Hands the text to the composer's own drop zone as a .txt file, so Paseo uploads it and shows
 * its normal attachment card, with its usual limits and draft ownership.
 */
function attachText(input: ComposerElement, text: string): void {
  const g = web();
  const transfer = new g.DataTransfer();
  transfer.items.add(new g.File([text], fileName(), { type: "text/plain" }));
  input.dispatchEvent(
    new g.DragEvent("drop", { bubbles: true, cancelable: true, dataTransfer: transfer }),
  );
}

async function readClipboardText(): Promise<string> {
  const clipboard = web().navigator.clipboard;
  if (!clipboard) throw new Error("Clipboard access is not available here.");
  const text = await clipboard.readText();
  if (!text) throw new Error("The clipboard has no text to attach.");
  return text;
}

/** Attaches the clipboard text to the focused composer. Throws a user-facing error on failure. */
export async function pasteClipboardIntoFocusedComposer(): Promise<void> {
  if (!isWeb) throw new Error("Paste as file works in the desktop and web app.");
  const input = composerFrom(web().document.activeElement);
  if (!input) throw new Error("Put the cursor in a chat composer first.");
  attachText(input, await readClipboardText());
}

function isShortcut(event: KeyEvent, mac: boolean): boolean {
  if (event.code !== "KeyV" || !event.shiftKey || event.altKey || event.repeat) return false;
  return mac ? event.metaKey && !event.ctrlKey : event.ctrlKey && !event.metaKey;
}

/** Cmd+Shift+V (Ctrl+Shift+V elsewhere) in a composer attaches the clipboard text as a file. */
export function installPasteShortcut(): () => void {
  if (!isWeb) return () => {};
  const { document, navigator } = web();
  const mac = /Mac|iPhone|iPad/i.test(navigator.platform || navigator.userAgent || "");

  function onKeyDown(event: KeyEvent) {
    if (event.defaultPrevented || event.isComposing || !isShortcut(event, mac)) return;
    const input = composerFrom(event.target);
    if (!input) return;
    // Stop the browser's own "paste as plain text" so the text is not inserted as well.
    event.preventDefault();
    event.stopImmediatePropagation();
    readClipboardText()
      .then((text) => attachText(input, text))
      .catch((error: unknown) => console.warn("[paste-as-file]", error));
  }

  document.addEventListener("keydown", onKeyDown, true);
  return () => document.removeEventListener("keydown", onKeyDown, true);
}
