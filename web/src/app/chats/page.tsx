"use client";

import React from "react";
import { AppShell } from "@/components/app-shell";
import AccountSelect from "@/components/account-select";
import { ChatFileList } from "@/components/chat-file-list";
import { useTelegramAccount } from "@/hooks/use-telegram-account";
import { useI18n } from "@/hooks/use-i18n";

export default function ChatsPage() {
  const { t } = useI18n();
  const accountProps = useTelegramAccount();

  return (
    <AppShell
      title={t("Chats")}
      headerLeft={
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <div className="min-w-0 max-w-[180px] md:max-w-[220px]">
            <AccountSelect {...accountProps} />
          </div>
        </div>
      }
      contentClassName="p-4 md:p-5"
    >
      <ChatFileList accountId={accountProps.accountId} />
    </AppShell>
  );
}
