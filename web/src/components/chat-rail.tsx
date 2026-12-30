"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Archive, Bookmark, FolderOpen, List, Search } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Toggle } from "@/components/ui/toggle";
import { TooltipWrapper } from "@/components/ui/tooltip";
import { useChatFileOverview } from "@/hooks/use-chat-overview";
import { useI18n } from "@/hooks/use-i18n";
import { useTelegramAccount } from "@/hooks/use-telegram-account";
import { useTelegramChat } from "@/hooks/use-telegram-chat";
import { cn } from "@/lib/utils";
import { type TelegramChat } from "@/lib/types";

function hasAutomation(chat: TelegramChat) {
  return Boolean(
    chat.auto?.download.enabled ||
      chat.auto?.preload.enabled ||
      chat.auto?.transfer.enabled,
  );
}

/**
 * Scrollable chat list that is the heart of the chat-first navigation: a search
 * box, the pinned "All Files" / "Saved Messages" virtual chats, and every real
 * chat of the selected account, ordered by file count.
 */
export default function ChatRail({ onNavigate }: { onNavigate?: () => void }) {
  const { t } = useI18n();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  // The rail is driven directly by the URL so it never lags behind a navigation
  // (useTelegramAccount mirrors the URL but only catches up in an effect).
  const accountId = searchParams.get("id") ?? undefined;
  const { getAccounts } = useTelegramAccount();
  const { chats, chatId, handleQueryChange, archived, handleArchivedChange } =
    useTelegramChat();
  const { overviewMap } = useChatFileOverview(accountId);
  const [search, setSearch] = useState("");

  const accounts = getAccounts();
  const hasAccounts = accounts.length > 0;

  const fileCountOf = (id: string) => overviewMap.get(id)?.fileCount;

  const sortedChats = [...chats].sort((a, b) => {
    const countA = fileCountOf(a.id) ?? -1;
    const countB = fileCountOf(b.id) ?? -1;
    return countB - countA;
  });

  const activeChatId = pathname.startsWith("/accounts") ? chatId : undefined;
  const isAllFiles = pathname.startsWith("/files");

  const pinnedRow = (
    href: string,
    label: string,
    icon: ReactNode,
    active: boolean,
  ) => (
    <Link
      href={href}
      onClick={onNavigate}
      className={cn(
        "flex h-9 items-center gap-2.5 rounded-md px-2.5 text-sm font-medium transition-colors",
        active
          ? "bg-sidebar-accent text-sidebar-accent-foreground"
          : "text-sidebar-foreground/80 hover:bg-muted/70 hover:text-foreground",
      )}
    >
      <span className="flex h-5 w-5 shrink-0 items-center justify-center">
        {icon}
      </span>
      <span className="min-w-0 flex-1 truncate">{label}</span>
    </Link>
  );

  return (
    <div className="flex h-full flex-col">
      {/* Search + archived toggle */}
      <div className="shrink-0 space-y-1.5 px-2 pt-2">
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              handleQueryChange(event.target.value);
            }}
            placeholder={t("Search chat...")}
            disabled={!accountId}
            className="h-8 bg-sidebar-accent/40 pl-8 text-sm"
          />
        </div>
        <div className="flex items-center justify-between px-0.5">
          <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            {t("Chats")}
          </span>
          <TooltipWrapper
            content={archived ? t("Show main chats") : t("Show archived chats")}
          >
            <Toggle
              size="sm"
              pressed={archived}
              onPressedChange={handleArchivedChange}
              disabled={!accountId}
              aria-label={
                archived ? t("Show main chats") : t("Show archived chats")
              }
              className="h-6 w-6 p-0 data-[state=on]:bg-sidebar-accent"
            >
              {archived ? (
                <Archive className="h-3.5 w-3.5" />
              ) : (
                <List className="h-3.5 w-3.5" />
              )}
            </Toggle>
          </TooltipWrapper>
        </div>
      </div>

      {/* Pinned virtual chats + real chats */}
      <div className="flex-1 overflow-y-auto px-2 pb-3 pt-1">
        <div className="flex flex-col gap-0.5">
          {pinnedRow(
            "/files",
            t("All Files"),
            <FolderOpen className="h-4 w-4" />,
            isAllFiles,
          )}
          {accountId &&
            pinnedRow(
              `/accounts?id=${accountId}&chatId=${accountId}`,
              t("Saved Messages"),
              <Bookmark className="h-4 w-4" />,
              activeChatId === accountId,
            )}

          {!accountId && (
            <p className="px-2.5 py-3 text-xs leading-relaxed text-muted-foreground">
              {hasAccounts
                ? t("Select an account to view chats")
                : t("Add a Telegram account to see your chats")}
            </p>
          )}

          {accountId &&
            sortedChats.map((chat) => {
              const active = activeChatId === String(chat.id);
              const name = (chat.name ?? "").length > 0 ? chat.name : chat.id;
              const count = fileCountOf(String(chat.id));
              return (
                <Link
                  key={String(chat.id)}
                  href={`/accounts?id=${accountId}&chatId=${chat.id}`}
                  onClick={onNavigate}
                  className={cn(
                    "flex h-9 items-center gap-2.5 rounded-md px-2.5 text-sm transition-colors",
                    active
                      ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground"
                      : "text-sidebar-foreground/80 hover:bg-muted/70 hover:text-foreground",
                  )}
                >
                  <span className="relative shrink-0">
                    <Avatar className="h-6 w-6">
                      {chat.avatar && (
                        <AvatarImage
                          src={`data:image/png;base64,${chat.avatar}`}
                          alt={name}
                        />
                      )}
                      <AvatarFallback className="text-[10px]">
                        {name[0]}
                      </AvatarFallback>
                    </Avatar>
                    {hasAutomation(chat) && (
                      <span
                        className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-sky-500 ring-2 ring-sidebar"
                        aria-hidden="true"
                      />
                    )}
                  </span>
                  <span className="min-w-0 flex-1 truncate">{name}</span>
                  {count !== undefined && (
                    <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                      {count}
                    </span>
                  )}
                </Link>
              );
            })}
        </div>
      </div>
    </div>
  );
}
