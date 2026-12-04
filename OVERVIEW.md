# Paste as File

Attaches the text on your clipboard to the chat composer as a `.txt` file instead of inserting it inline, whatever its length. Your instruction stays short and readable, and the agent receives the pasted material as a file.

## How it works

The plugin wraps the clipboard text in a file named `pasted-text-<date>-<time>.txt` and hands it to the composer's own drop zone. Paseo uploads it and shows its normal attachment card, the same as dragging a file onto the composer.

## Use it

- Press Cmd+Shift+V (Ctrl+Shift+V on Windows and Linux) while the cursor is in a chat composer.
- Or press the "Paste as file" control in the composer toolbar.
- Or type `/paste-file` in a running agent's composer.

A plain Cmd+V keeps pasting inline.

## Limits

- Desktop and web app only. The control is hidden on iOS and Android.
- It relies on the composer's input element and its file drop handling, which are not a public plugin API, so a Paseo update can break it.
- Reads the clipboard only when you use one of the actions above, and only its plain text.
- The text goes where any attachment goes: it is uploaded to the Paseo host and stored under `~/.paseo/uploads`, which Paseo does not clean up automatically, and the agent can read it and send it to its model provider. The plugin has no server code and makes no network requests of its own.
- Requires Paseo 0.18.2 or later.
