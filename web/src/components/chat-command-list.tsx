"use client";

import { useEffect, useState } from "react";
import { Archive, Bookmark, Check, Ellipsis, List } from "lucide-react";
import { Button } from "./ui/button";
import { Toggle } from "./ui/toggle";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "./ui/command";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { TooltipWrapper } from "@/components/ui/tooltip";
import { useTelegramChat } from "@/hooks/use-telegram-chat";
import { useI18n } from "@/hooks/use-i18n";
import { cn } from "@/lib/utils";
import { CommandLoading } from "cmdk";

interface ChatCommandListProps {
  /** Called after the user picks a chat or Saved Messages, so the container can close. */
  onNavigate?: () => void;
  className?: string;
  listClassName?: string;
  autoFocusInput?: boolean;
}

/**
 * Searchable, archivable chat command list shared by the desktop dropdown and
 * the full-screen mobile picker.
 */
export function ChatCommandList({
  onNavigate,
  className,
  listClassName,
  autoFocusInput,
}: ChatCommandListProps) {
  const { t } = useI18n();
  const [search, setSearch] = useState("");
  const [archived, setArchived] = useState(false);
  const {
    isLoading,
    handleQueryChange,
    chats,
    chat: selectedChat,
    handleChatChange,
    handleSavedMessages,
    handleArchivedChange,
  } = useTelegramChat();

  useEffect(() => {
    handleQueryChange(search);
  }, [search, handleQueryChange]);

  useEffect(() => {
    handleArchivedChange(archived);
  }, [archived, handleArchivedChange]);

  return (
    <Command shouldFilter={false} className={cn("rounded-none", className)}>
      <div className="flex w-full border-b bg-muted/30">
        <TooltipWrapper
          content={archived ? t("Show main chats") : t("Show archived chats")}
        >
          <Toggle
            className="h-10 shrink-0 rounded-none border-r px-3"
            pressed={archived}
            onPressedChange={setArchived}
            aria-label={
              archived ? t("Show main chats") : t("Show archived chats")
            }
          >
            {archived ? <Archive /> : <List />}
          </Toggle>
        </TooltipWrapper>
        <TooltipWrapper content={t("Open Saved Messages")}>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-10 w-10 shrink-0 rounded-none border-r"
            aria-label={t("Open Saved Messages")}
            onClick={() => {
              handleSavedMessages();
              onNavigate?.();
            }}
          >
            <Bookmark />
          </Button>
        </TooltipWrapper>
        <div className="min-w-0 flex-1">
          <CommandInput
            placeholder={t("Search chat...")}
            className="h-10"
            value={search}
            onValueChange={setSearch}
            autoFocus={autoFocusInput}
          />
        </div>
      </div>
      <CommandList
        className={cn(
          "relative max-h-72 touch-pan-y overscroll-contain md:max-h-[min(22rem,calc(100vh-12rem))]",
          listClassName,
        )}
      >
        {isLoading && (
          <CommandLoading>
            <div className="absolute inset-x-0 top-2 flex justify-center">
              <div className="rounded-full bg-background px-2 py-1 shadow-sm">
                <Ellipsis className="animate-pulse" />
              </div>
            </div>
          </CommandLoading>
        )}
        <CommandEmpty>
          {!isLoading && chats.length === 0 && t("No chat found.")}
        </CommandEmpty>
        <CommandGroup>
          {chats.map((chat) => (
            <CommandItem
              key={String(chat.id)}
              value={String(chat.id)}
              onSelect={() => {
                handleChatChange(String(chat.id));
                onNavigate?.();
              }}
              className="px-2 py-2"
            >
              <div className="flex min-w-0 items-center gap-2">
                <div
                  className={cn(
                    "h-6 w-1 shrink-0 rounded-full bg-primary opacity-0",
                    {
                      "opacity-100":
                        chat.auto?.download.enabled ||
                        chat.auto?.preload.enabled ||
                        chat.auto?.transfer.enabled,
                    },
                  )}
                />
                <Avatar className="size-7 shrink-0">
                  <AvatarImage src={`data:image/png;base64,${chat.avatar}`} />
                  <AvatarFallback>
                    {chat.name?.[0] ?? chat.id[0]}
                  </AvatarFallback>
                </Avatar>
                <div className="flex min-w-0 flex-col">
                  <span className="truncate font-medium">
                    {(chat.name ?? "").length > 0 ? chat.name : chat.id}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {t("{type} • {count} unread", {
                      type: t(chat.type),
                      count: chat.unreadCount ?? 0,
                    })}
                  </span>
                </div>
              </div>
              <Check
                className={cn(
                  "ml-auto shrink-0",
                  String(selectedChat?.id) === String(chat.id)
                    ? "opacity-100"
                    : "opacity-0",
                )}
              />
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </Command>
  );
}
