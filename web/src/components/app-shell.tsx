"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronsLeftRightEllipsisIcon,
  Download,
  LogOut,
  Menu,
  Network,
  UnplugIcon,
  Workflow,
  X,
} from "lucide-react";
import prettyBytes from "pretty-bytes";
import { cn } from "@/lib/utils";
import { useI18n } from "@/hooks/use-i18n";
import { useWebsocket } from "@/hooks/use-websocket";
import { useSettings } from "@/hooks/use-settings";
import { useAdminSession } from "@/hooks/use-admin-session";
import { PlatformTelegramIcon } from "@/components/platform-telegram-icon";
import { LanguageSwitcher } from "@/components/language-switcher";
import ThemeToggleButton from "@/components/theme-toggle-button";
import { SettingsDialog } from "@/components/settings-dialog";
import { TooltipWrapper } from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import AccountSwitcher from "@/components/account-switcher";
import ChatRail from "@/components/chat-rail";

interface AppShellProps {
  title?: React.ReactNode;
  headerLeft?: React.ReactNode;
  headerRight?: React.ReactNode;
  /** Replaces the top bar on mobile (below the md breakpoint). */
  mobileHeader?: React.ReactNode;
  children: React.ReactNode;
  contentClassName?: string;
}

export function AppShell({
  title,
  headerLeft,
  headerRight,
  mobileHeader,
  children,
  contentClassName,
}: AppShellProps) {
  const { t } = useI18n();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const {
    connectionStatus,
    accountDownloadSpeed,
    reconnect,
    telegramConnectionState,
  } = useWebsocket();
  const { settings } = useSettings();
  const { logout } = useAdminSession();

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
    } finally {
      setLoggingOut(false);
    }
  };

  const renderNonChatLink = (
    href: string,
    label: string,
    icon: React.ReactNode,
    active: boolean,
    onNavigate?: () => void,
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
      <span className="truncate">{label}</span>
    </Link>
  );

  const renderRail = (onNavigate?: () => void) => (
    <div className="flex h-full flex-col">
      {/* Brand */}
      <div className="flex h-14 shrink-0 items-center gap-2.5 border-b border-sidebar-border px-3">
        <Link
          href="/files"
          onClick={onNavigate}
          className="flex min-w-0 items-center gap-2.5 text-sidebar-foreground transition-opacity hover:opacity-85"
          aria-label={t("Home")}
        >
          <PlatformTelegramIcon className="size-6 shrink-0" />
          <span className="truncate text-sm font-semibold tracking-tight">
            Telegram Files
          </span>
        </Link>
      </div>

      {/* Account switcher */}
      <div className="shrink-0 border-b border-sidebar-border px-2 py-2">
        <AccountSwitcher onAccountChange={onNavigate} />
      </div>

      {/* Chat rail */}
      <div className="min-h-0 flex-1">
        <ChatRail onNavigate={onNavigate} />
      </div>

      {/* Non-chat entries */}
      <div className="shrink-0 border-t border-sidebar-border">
        <nav className="flex flex-col gap-0.5 p-2">
          {renderNonChatLink(
            "/automations",
            t("Automations"),
            <Workflow className="h-4 w-4" />,
            pathname.startsWith("/automations"),
            onNavigate,
          )}
          {renderNonChatLink(
            "/share",
            t("Sharing"),
            <Network className="h-4 w-4" />,
            pathname.startsWith("/share"),
            onNavigate,
          )}
        </nav>
        <div className="flex items-center justify-between gap-1 border-t border-sidebar-border p-2">
          <div className="flex items-center gap-0.5">
            <SettingsDialog />
            <LanguageSwitcher />
            <ThemeToggleButton />
          </div>
          <TooltipWrapper content={t("Log out")} side="top">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-muted-foreground hover:text-foreground"
              aria-label={t("Log out")}
              disabled={loggingOut}
              onClick={() => void handleLogout()}
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </TooltipWrapper>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen w-full bg-background">
      {/* Desktop sidebar (chat rail) */}
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 border-r border-sidebar-border bg-sidebar md:block">
        {renderRail()}
      </aside>

      {/* Mobile drawer overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex h-full w-64 flex-col border-r border-sidebar-border bg-sidebar shadow-xl">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={t("Close")}
              className="absolute right-2 top-3 z-10 h-8 w-8"
              onClick={() => setMobileMenuOpen(false)}
            >
              <X className="h-4 w-4" />
            </Button>
            {renderRail(() => setMobileMenuOpen(false))}
          </aside>
        </div>
      )}

      {/* Main column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {mobileHeader && <div className="md:hidden">{mobileHeader}</div>}

        {/* Top bar */}
        <header
          className={cn(
            "sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-border bg-background/85 px-4 backdrop-blur-md",
            mobileHeader && "hidden md:flex",
          )}
        >
          <div className="flex min-w-0 flex-1 items-center gap-2">
            {!mobileHeader && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-8 w-8 shrink-0 md:hidden"
                aria-label={t("Open navigation")}
                onClick={() => setMobileMenuOpen(true)}
              >
                <Menu className="h-4 w-4" />
              </Button>
            )}

            {title && (
              <h1 className="truncate text-sm font-semibold text-foreground md:text-base">
                {title}
              </h1>
            )}

            {headerLeft}
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {accountDownloadSpeed !== 0 && (
              <TooltipWrapper content={t("Current account download speed")}>
                <div className="hidden items-center gap-1.5 rounded-full border border-sky-500/25 bg-sky-500/10 px-2.5 py-1 text-xs font-medium text-sky-700 tabular-nums dark:text-sky-300 sm:flex">
                  <Download className="h-3.5 w-3.5 shrink-0" />
                  <span className="text-nowrap">
                    {`${prettyBytes(accountDownloadSpeed, { bits: settings?.speedUnits === "bits" })}/s`}
                  </span>
                </div>
              </TooltipWrapper>
            )}

            {connectionStatus && (
              <TooltipWrapper
                content={
                  connectionStatus === "Open"
                    ? t("Live updates connected")
                    : t("Live updates disconnected — click to reconnect")
                }
              >
                <Badge
                  variant="outline"
                  className={cn(
                    "gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium",
                    connectionStatus === "Open"
                      ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                      : "cursor-pointer border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
                  )}
                  role={connectionStatus !== "Open" ? "button" : undefined}
                  tabIndex={connectionStatus !== "Open" ? 0 : undefined}
                  aria-label={
                    connectionStatus !== "Open"
                      ? t("Reconnect live updates")
                      : undefined
                  }
                  onClick={connectionStatus !== "Open" ? reconnect : undefined}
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
                    <ChevronsLeftRightEllipsisIcon className="h-3.5 w-3.5" />
                  ) : (
                    <UnplugIcon className="h-3.5 w-3.5" />
                  )}
                  <span className="hidden sm:inline">{t(connectionStatus)}</span>
                </Badge>
              </TooltipWrapper>
            )}

            {telegramConnectionState && telegramConnectionState !== "ready" && (
              <TooltipWrapper content={t("Telegram connection state")}>
                <Badge
                  variant="outline"
                  className="hidden gap-1 rounded-full border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-xs text-amber-700 dark:text-amber-300 sm:inline-flex"
                >
                  <UnplugIcon className="h-3.5 w-3.5" />
                  Telegram: {t(telegramConnectionState)}
                </Badge>
              </TooltipWrapper>
            )}

            {headerRight}
          </div>
        </header>

        {/* Page content */}
        <main className={cn("min-w-0 flex-1 p-4 md:p-6", contentClassName)}>
          {children}
        </main>
      </div>
    </div>
  );
}
