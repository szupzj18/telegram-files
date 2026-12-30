"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";

/**
 * Retired chat-grid page. The chat list now lives in the sidebar rail; deep
 * links to /chats land on the same chat-first view the rail would produce.
 */
export default function ChatsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams.get("id");

  useEffect(() => {
    router.replace(id ? `/accounts?id=${id}` : "/files");
  }, [id, router]);

  return null;
}
