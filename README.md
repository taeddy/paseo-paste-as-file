# Paste as File for Paseo

Attach the text on your clipboard to the Paseo chat composer as a `.txt` file instead of pasting it inline, whatever its length.

Long logs, stack traces and documents stay out of your prompt: the composer shows Paseo's normal attachment card, and the agent receives the text as a file it can read.

## Use

| Action | Where |
| --- | --- |
| <kbd>⌘</kbd><kbd>⇧</kbd><kbd>V</kbd> (<kbd>Ctrl</kbd><kbd>Shift</kbd><kbd>V</kbd> on Windows and Linux) | With the cursor in a chat composer |
| **Paste as file** control | Composer toolbar |
| `/paste-file` | A running agent's composer |

A plain <kbd>⌘</kbd><kbd>V</kbd> still pastes inline. The file is named `pasted-text-<date>-<time>.txt`.

## Install

From the Paseo plugin registry, once listed, or directly from this repository:

```bash
paseo plugin add git:taeddy/paseo-paste-as-file
```

Requires Paseo 0.18.2 or later, with plugins enabled.

## How it works

The plugin wraps the clipboard text in a `File` and dispatches a `drop` event on the composer input, so Paseo's own drop handling uploads it and shows the attachment card, with its usual limits and draft ownership. It reads the clipboard only when you use one of the actions above. It has no server code and makes no network requests of its own.

## Limits

- Desktop and web app only. On iOS and Android the control is hidden.
- It relies on the composer's input element (`textarea[data-composer-input]`) and its file drop handling, which are not a public plugin API, so a Paseo update can break it.
- Uploaded files are stored on the Paseo host under `~/.paseo/uploads` like any other attachment, and Paseo does not remove them automatically.

## Develop

```bash
npm install
npm run typecheck
paseo plugin install "$PWD"
paseo plugin reload paste-as-file
```

## License

MIT
