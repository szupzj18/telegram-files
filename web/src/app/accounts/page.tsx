"use client";

import React, { useState } from "react";
import { useSearchParams } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { EmptyState } from "@/components/empty-state";
import Files from "@/components/files";
import ParseLinkButton from "@/components/parse-link";
import AutomationDialog from "@/components/automation-dialog";
import { PlatformBindingShortcut } from "@/components/platform-binding-shortcut";
import { ChatPicker } from "@/components/mobile/chat-picker";
import { MobileHeader } from "@/components/mobile/mobile-header";
import { useTelegramAccount } from "@/hooks/use-telegram-account";
import { useTelegramChat } from "@/hooks/use-telegram-chat";
import { useI18n } from "@/hooks/use-i18n";

export default function AccountPage() {
  const { t } = useI18n();
  const { account } = useTelegramAccount();
  const { chat } = useTelegramChat();
  const searchParams = useSearchParams();
  const accountId = searchParams.get("id");
  const chatId = searchParams.get("chatId");
  const messageThreadId = searchParams.get("messageThreadId")
    ? Number(searchParams.get("messageThreadId"))
    : undefined;
  const link = searchParams.get("link") ?? undefined;
  const [chatPickerOpen, setChatPickerOpen] = useState(false);

  // Saved Messages is the account's own chat, modelled by chatId === accountId.
  const chatName =
    accountId && chatId === accountId ? t("Saved Messages") : chat?.name;
  const title = chatName || account?.name || t("All Files");

  return (
    <AppShell
      title={title}
      mobileHeader={
        <MobileHeader onOpenChatPicker={() => setChatPickerOpen(true)} />
      }
      headerRight={
        <div className="flex items-center gap-1.5">
          {!messageThreadId && <AutomationDialog />}
          <PlatformBindingShortcut />
        </div>
      }
      contentClassName="p-4 md:p-5"
    >
      <ChatPicker open={chatPickerOpen} onOpenChange={setChatPickerOpen} />

      {(accountId && chatId) || (accountId && link) ? (
        <Files
          accountId={accountId}
          chatId={chatId ?? "-1"}
          messageThreadId={messageThreadId}
          link={link}
        />
      ) : (
        <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
          <EmptyState
            hasAccounts={true}
            message={t("Select a chat to view files")}
          />
          {accountId && <ParseLinkButton accountId={accountId} />}
        </div>
      )}
    </AppShell>
  );
}
