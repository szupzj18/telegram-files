"use client";

import { useI18n } from "@/hooks/use-i18n";
import { LanguageSwitcher } from "@/components/language-switcher";
import { Card, CardContent } from "@/components/ui/card";
import {
  ChevronsLeftRightEllipsisIcon,
  ChevronsUpDown,
  Download,
  Ellipsis,
  GalleryHorizontal,
  List,
  LogOut,
  UnplugIcon,
} from "lucide-react";
import { useWebsocket } from "@/hooks/use-websocket";
import { useTelegramAccount } from "@/hooks/use-telegram-account";
import prettyBytes from "pretty-bytes";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import React, { useCallback, useEffect, useRef, useState } from "react";import AccountSelect from "@/components/account-select";
import ChatSelect from "@/components/chat-select";
import { cn } from "@/lib/utils";
import AutomationDialog from "@/components/automation-dialog";
import { Badge } from "@/components/ui/badge";
import ThemeToggleButton from "@/components/theme-toggle-button";
import { SettingsDialog } from "@/components/settings-dialog";
import { Label } from "../ui/label";
import { Toggle } from "@/components/ui/toggle";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { useTelegramChat } from "@/hooks/use-telegram-chat";
import { useSettings } from "@/hooks/use-settings";
import { useAdminSession } from "@/hooks/use-admin-session";
import AccountSwitcher from "@/components/account-switcher";
import { useSearchParams } from "next/navigation";

const HEADER_HIDE_DISTANCE = 108;
const HEADER_SHOW_DISTANCE = 16;

export function MobileHeader({
  onOpenChatPicker,
}: {
  onOpenChatPicker: () => void;
}) {
  const { t } = useI18n();
  const { accountDownloadSpeed } = useWebsocket();
  const { settings } = useSettings();
  const { chat, chatId } = useTelegramChat();
  const searchParams = useSearchParams();
  const accountId = searchParams.get("id");
  const [hidden, setHidden] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const lastScrollYRef = useRef(0);
  const directionStartYRef = useRef(0);
  const scrollDirectionRef = useRef<"up" | "down" | null>(null);

  const isOverlayOpen = useCallback(
    () =>
      document.querySelector(
        [
          "[role='dialog'][data-state='open']",
          "[data-popup-open]",
          "[data-radix-popper-content-wrapper]",
        ].join(","),
      ) !== null,
    [],
  );

  useEffect(() => {
    const initialScrollY = Math.max(0, window.scrollY);
    lastScrollYRef.current = initialScrollY;
    directionStartYRef.current = initialScrollY;
    setIsScrolled(initialScrollY > 8);

    const handleScroll = () => {
      const currentScrollY = Math.max(0, window.scrollY);

      if (isOverlayOpen()) {
        setHidden(false);
        lastScrollYRef.current = currentScrollY;
        directionStartYRef.current = currentScrollY;
        scrollDirectionRef.current = null;
        return;
      }

      if (currentScrollY <= 8) {
        setHidden(false);
        setIsScrolled(false);
        lastScrollYRef.current = 0;
        directionStartYRef.current = 0;
        scrollDirectionRef.current = null;
        return;
      }

      setIsScrolled(true);
      const previousScrollY = lastScrollYRef.current;

      if (currentScrollY > previousScrollY) {
        if (scrollDirectionRef.current !== "down") {
          scrollDirectionRef.current = "down";
          directionStartYRef.current = previousScrollY;
        }

        if (
          currentScrollY - directionStartYRef.current >=
          HEADER_HIDE_DISTANCE
        ) {
          setHidden(true);
        }
      } else if (currentScrollY < previousScrollY) {
        if (scrollDirectionRef.current !== "up") {
          scrollDirectionRef.current = "up";
          directionStartYRef.current = previousScrollY;
        }

        if (
          directionStartYRef.current - currentScrollY >=
          HEADER_SHOW_DISTANCE
        ) {
          setHidden(false);
        }
      }

      lastScrollYRef.current = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isOverlayOpen]);

  const chatName =
    accountId && chatId === accountId ? t("Saved Messages") : chat?.name || t("All Files");

  return (
    <Card
      className={cn(
        "sticky top-0 z-40 mb-4 transition-transform duration-300",
        isScrolled
          ? "-mx-4 w-[calc(100%+2rem)] rounded-none border-none bg-white/30 shadow-md backdrop-blur-md dark:bg-zinc-900/30 dark:shadow-sm dark:shadow-black/30"
          : "w-full",
        hidden ? "-translate-y-full" : "translate-y-0",
      )}
    >
      <CardContent className="p-3">
        <div className="flex w-full items-center gap-2">
          <AccountSwitcher compact />

          <button
            type="button"
            onClick={onOpenChatPicker}
            className="flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-center transition-colors hover:bg-muted/70"
            aria-label={t("Select chat ...")}
          >
            <span className="min-w-0 truncate text-base font-semibold">
              {chatName}
            </span>
            <ChevronsUpDown className="h-4 w-4 shrink-0 opacity-50" />
          </button>

          {accountDownloadSpeed !== 0 ? (
            <span className="flex items-center gap-1 text-xs tabular-nums text-muted-foreground">
              <Download className="h-3.5 w-3.5 shrink-0" />
              {`${prettyBytes(accountDownloadSpeed, { bits: settings?.speedUnits === "bits" })}/s`}
            </span>
          ) : null}

          <MenuDrawer />
        </div>
      </CardContent>
    </Card>
  );
}

function MenuDrawer() {
  const { t } = useI18n();
  const useTelegramAccountProps = useTelegramAccount();
  const { chat } = useTelegramChat();
  const { connectionStatus, reconnect, telegramConnectionState } =
    useWebsocket();
  const { logout } = useAdminSession();
  const [loggingOut, setLoggingOut] = useState(false);
  const [layout, setLayout] = useLocalStorage<"detailed" | "gallery">(
    "telegramFileLayout",
    "detailed",
  );

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <Drawer swipeDirection="left">
      <DrawerTrigger
        render={
          <Button size="xs" variant="ghost" aria-label={t("Menu")}>
            <Ellipsis className="h-4 w-4" />
          </Button>
        }
      />
      <DrawerContent className="w-4/5">
        <div className="flex h-full w-full grow flex-col rounded-[16px] bg-white p-4 shadow-lg dark:bg-zinc-900">
          <DrawerTitle className="mb-6 text-center">
            {t("Telegram Files Manager")}
          </DrawerTitle>
          <div className="flex h-full flex-col justify-between">
            <div className="flex flex-1 flex-col gap-4">
              <AccountSelect {...useTelegramAccountProps} />
              <ChatSelect disabled={!useTelegramAccountProps.accountId} />
            </div>
            <div className="flex flex-col gap-4">
              <div className="flex flex-col">
                <Label className="text-xs font-semibold text-muted-foreground">
                  {t("Auto Download")}
                </Label>
                <div className="py-2">
                  {chat ? (
                    <AutomationDialog />
                  ) : (
                    <Button
                      variant="outline"
                      className="w-full"
                      disabled={true}
                    >
                      {t("No chat selected")}
                    </Button>
                  )}
                </div>
              </div>
              <div className="flex flex-col">
                <Label className="text-xs font-semibold text-muted-foreground">
                  {t("Layout")}
                </Label>
                <div className="py-2">
                  <Toggle
                    className="h-10 w-full border data-[state=on]:bg-transparent data-[state=on]:hover:bg-muted"
                    pressed={layout === "gallery"}
                    onPressedChange={(pressed) => {
                      setLayout(pressed ? "gallery" : "detailed");
                    }}
                  >
                    {layout === "detailed" ? (
                      <>
                        <List className="h-4 w-4" />
                        <span className="">{t("Detailed Layout")}</span>
                      </>
                    ) : (
                      <>
                        <GalleryHorizontal className="h-4 w-4" />
                        <span className="">{t("Gallery Layout")}</span>
                      </>
                    )}
                  </Toggle>
                </div>
              </div>

              <LanguageSwitcher className="self-start" />

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Badge
                    variant={
                      connectionStatus === "Open" ? "default" : "secondary"
                    }
                    onClick={
                      connectionStatus !== "connected" ? reconnect : undefined
                    }
                    onKeyDown={
                      connectionStatus !== "Open"
                        ? (e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              reconnect();
                            }
                          }
                        : undefined
                    }
                  >
                    {connectionStatus === "Open" ? (
                      <ChevronsLeftRightEllipsisIcon className="mr-1 h-4 w-4" />
                    ) : (
                      <UnplugIcon className="mr-1 h-4 w-4" />
                    )}
                    {connectionStatus && t(connectionStatus)}
                  </Badge>

                  {telegramConnectionState &&
                    telegramConnectionState !== "ready" && (
                      <Badge variant="secondary">
                        <UnplugIcon className="mr-1 h-4 w-4" />
                        {t(telegramConnectionState)}
                      </Badge>
                    )}
                </div>

                <ThemeToggleButton />
                <SettingsDialog />
              </div>

              <Button
                variant="ghost"
                className="w-full justify-start gap-2 text-muted-foreground"
                disabled={loggingOut}
                onClick={() => void handleLogout()}
              >
                <LogOut className="h-4 w-4" />
                {t("Log out")}
              </Button>
            </div>
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  );
}
