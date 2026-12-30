import { ChevronsUpDown } from "lucide-react";
import { Button } from "./ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { useState } from "react";
import { useTelegramChat } from "@/hooks/use-telegram-chat";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ChatCommandList } from "@/components/chat-command-list";
import useIsMobile from "@/hooks/use-is-mobile";
import { useI18n } from "@/hooks/use-i18n";

export default function ChatSelect({ disabled }: { disabled: boolean }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const isMobile = useIsMobile();
  const { chat: selectedChat } = useTelegramChat();

  const selectedChatName =
    selectedChat && (selectedChat.name || selectedChat.id);

  const trigger = (
    <Button
      variant="outline"
      role="combobox"
      aria-expanded={open}
      disabled={disabled}
      className="h-10 w-full justify-between gap-3 px-3 md:w-[250px]"
      onClick={isMobile ? () => setOpen((value) => !value) : undefined}
    >
      {selectedChat ? (
        <div className="flex min-w-0 items-center gap-2">
          <Avatar className="size-6">
            <AvatarImage src={`data:image/png;base64,${selectedChat.avatar}`} />
            <AvatarFallback>
              {selectedChat.name?.[0] ?? selectedChat.id[0]}
            </AvatarFallback>
          </Avatar>
          <span className="min-w-0 truncate">{selectedChatName}</span>
        </div>
      ) : (
        <span className="text-muted-foreground">{t("Select chat ...")}</span>
      )}
      <ChevronsUpDown className="opacity-50" />
    </Button>
  );

  const chatCommand = (
    <ChatCommandList onNavigate={() => setOpen(false)} autoFocusInput={!isMobile} />
  );

  if (isMobile) {
    return (
      <div className="w-full">
        {trigger}
        {open && (
          <div className="mt-2 w-full overflow-hidden rounded-md border bg-popover text-popover-foreground shadow-md">
            {chatCommand}
          </div>
        )}
      </div>
    );
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent
        align="start"
        sideOffset={8}
        collisionPadding={12}
        className="w-[var(--radix-popover-trigger-width)] min-w-0 overflow-hidden p-0 sm:min-w-[300px]"
      >
        {chatCommand}
      </PopoverContent>
    </Popover>
  );
}
