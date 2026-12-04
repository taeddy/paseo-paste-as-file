import { type PluginClientContext, useComposer } from "@getpaseo/plugin/client";
import { Action } from "@getpaseo/plugin/client/ui";
import { installPasteShortcut, isWeb, pasteClipboardIntoFocusedComposer } from "./client/web";

function PasteAsFileAction() {
  const composer = useComposer();
  if (!isWeb) return null;
  return (
    <Action
      title="Paste as file (⌘⇧V)"
      icon="ClipboardPaste"
      onPress={async () => {
        await composer.focus();
        await pasteClipboardIntoFocusedComposer();
      }}
    />
  );
}

export default function contribute(client: PluginClientContext) {
  const removeShortcut = installPasteShortcut();

  client.addComposerItem({ id: "paste-as-file", Component: PasteAsFileAction });

  client.addSlashCommand({
    name: "paste-file",
    description: "Attach the clipboard text as a .txt file",
    argumentHint: "",
    context: "agent",
    async onSubmit({ agent, composers }) {
      const [composer] = composers({ agentId: agent.id });
      if (composer) await composer.focus();
      await pasteClipboardIntoFocusedComposer();
    },
  });

  return removeShortcut;
}
