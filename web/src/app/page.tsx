"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/app-shell";
import { EmptyState } from "@/components/empty-state";
import { useTelegramAccount } from "@/hooks/use-telegram-account";
import { useI18n } from "@/hooks/use-i18n";

export default function Home() {
  const { t } = useI18n();
  const router = useRouter();
  const { getAccounts, handleAccountChange, isLoading } = useTelegramAccount();
  const accounts = getAccounts();
  const hasAccounts = (accounts ?? []).length > 0;

  // Chat-first landing: with at least one account, `/` drops you on the global
  // "All Files" view; without accounts it stays as the account setup page.
  useEffect(() => {
    if (!isLoading && hasAccounts) {
      router.replace("/files");
    }
  }, [isLoading, hasAccounts, router]);

  if (isLoading) {
    return (
      <AppShell title={t("Overview")}>
        <EmptyState isLoadingAccount hasAccounts={false} />
      </AppShell>
    );
  }

  if (hasAccounts) {
    // Redirecting to the chat-first landing.
    return <AppShell title={t("Overview")}>{null}</AppShell>;
  }

  return (
    <AppShell title={t("Overview")}>
      <EmptyState
        hasAccounts={false}
        accounts={accounts}
        onSelectAccount={handleAccountChange}
      />
    </AppShell>
  );
}
