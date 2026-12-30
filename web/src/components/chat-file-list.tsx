"use client";

import React from "react";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { useChatFileOverview } from "@/hooks/use-chat-overview";
import { useI18n } from "@/hooks/use-i18n";
import { ImageOff, MessagesSquare } from "lucide-react";
import { DotmTriangle2 } from "@/components/ui/dotm-triangle-2";

export function ChatFileList({ accountId }: { accountId: string | undefined }) {
  const { t } = useI18n();
  const { overview, isLoading } = useChatFileOverview(accountId);

  if (!accountId) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-border bg-muted/60">
          <MessagesSquare className="h-7 w-7 text-muted-foreground" />
        </div>
        <p className="text-sm text-muted-foreground">
          {t("Select an account to view chats")}
        </p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <DotmTriangle2
          size={32}
          dotSize={4}
          speed={1.4}
          opacityBase={0.1}
          opacityMid={0.4}
          opacityPeak={0.95}
          ariaLabel={t("Loading chats")}
        />
      </div>
    );
  }

  if (overview.length === 0) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-border bg-muted/60">
          <MessagesSquare className="h-7 w-7 text-muted-foreground" />
        </div>
        <p className="text-sm text-muted-foreground">{t("No chat found.")}</p>
      </div>
    );
  }

  const sorted = [...overview].sort((a, b) => b.fileCount - a.fileCount);

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
      {sorted.map((item) => (
        <Link
          key={item.chatId}
          href={`/accounts?id=${accountId}&chatId=${item.chatId}`}
          className="group"
        >
          <Card className="h-full overflow-hidden transition-colors hover:border-primary/40">
            <div className="relative aspect-square w-full overflow-hidden bg-muted">
              {item.lastThumbnail ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={`data:image/jpeg;base64,${item.lastThumbnail}`}
                  alt=""
                  className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-105"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                  <ImageOff className="h-8 w-8" />
                </div>
              )}
            </div>
            <CardContent className="p-2.5">
              <div className="truncate text-sm font-medium">
                {item.name || item.chatId}
              </div>
              <div className="truncate text-xs text-muted-foreground">
                {t("{count} files", { count: item.fileCount })}
              </div>
            </CardContent>
          </Card>
        </Link>
      ))}
    </div>
  );
}
