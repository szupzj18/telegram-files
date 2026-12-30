"use client";

import useSWR from "swr";
import { useMemo } from "react";

export type ChatFileOverviewItem = {
  chatId: number;
  fileCount: number;
  lastThumbnail?: string | null;
  name?: string | null;
};

export function useChatFileOverview(accountId: string | undefined) {
  const { data, isLoading, error } = useSWR<ChatFileOverviewItem[]>(
    accountId ? `/telegram/${accountId}/chats/overview` : null,
  );

  const overviewMap = useMemo(() => {
    const map = new Map<string, ChatFileOverviewItem>();
    (data ?? []).forEach((item) => map.set(String(item.chatId), item));
    return map;
  }, [data]);

  return { overview: data ?? [], overviewMap, isLoading, error };
}
