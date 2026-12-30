"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ChatCommandList } from "@/components/chat-command-list";
import { useI18n } from "@/hooks/use-i18n";

/**
 * Full-screen chat picker used on mobile: tapping the header's chat name opens
 * this overlay, and picking a chat collapses it and loads that chat's files.
 */
export function ChatPicker({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { t } = useI18n();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex h-dvh max-h-dvh w-dvw max-w-none flex-col gap-0 rounded-none border-0 p-0">
        <DialogHeader className="h-14 shrink-0 justify-center border-b px-4 text-left">
          <DialogTitle>{t("Chats")}</DialogTitle>
        </DialogHeader>
        <div className="min-h-0 flex-1 overflow-hidden">
          <ChatCommandList
            onNavigate={() => onOpenChange(false)}
            autoFocusInput
            listClassName="max-h-[calc(100dvh-3.5rem)]"
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
