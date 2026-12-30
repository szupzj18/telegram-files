"use client";

import { useState } from "react";
import { ChevronsUpDown, UserCircle2, UserPlus } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { AccountDialog } from "@/components/account-dialog";
import { useTelegramAccount } from "@/hooks/use-telegram-account";
import { useI18n } from "@/hooks/use-i18n";
import { cn } from "@/lib/utils";

function accountAvatarSrc(avatar?: string) {
  return avatar ? `data:image/jpeg;base64,${avatar}` : undefined;
}

/**
 * Compact account switcher shown at the top of the chat rail (and reused by the
 * mobile header). Displays the active account and lets the user switch account,
 * which loads that account's chat list in the rail.
 */
export default function AccountSwitcher({
  compact = false,
  onAccountChange,
}: {
  compact?: boolean;
  /** Called after the user switches account, so e.g. the mobile drawer can close. */
  onAccountChange?: () => void;
}) {
  const { t } = useI18n();
  const { isLoading, getAccounts, account, handleAccountChange } =
    useTelegramAccount();
  const accounts = getAccounts();
  const [open, setOpen] = useState(false);

  const displayName =
    account?.name || account?.phoneNumber || account?.id || t("Select account ...");

  const statusDotClass = account
    ? account.sleeping
      ? "bg-amber-500"
      : account.status === "active"
        ? "bg-emerald-500"
        : "bg-muted-foreground/50"
    : "bg-muted-foreground/50";

  const avatar = (
    <span className="relative shrink-0">
      <Avatar className={compact ? "h-8 w-8" : "h-7 w-7 border border-border/60"}>
        {account?.avatar && (
          <AvatarImage src={accountAvatarSrc(account.avatar)} alt={displayName} />
        )}
        <AvatarFallback className={compact ? "text-xs" : "text-[11px]"}>
          {account?.name?.[0] ?? <UserCircle2 className="h-4 w-4" />}
        </AvatarFallback>
      </Avatar>
      <span
        className={cn(
          "absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full ring-2 ring-sidebar",
          statusDotClass,
        )}
        aria-hidden="true"
      />
    </span>
  );

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className={cn(
            "flex items-center text-sm font-medium text-sidebar-foreground transition-colors hover:bg-muted/70 hover:text-foreground",
            compact
              ? "h-9 w-9 shrink-0 justify-center rounded-full"
              : "h-11 w-full gap-2.5 rounded-md px-2.5 text-left",
          )}
        >
          {avatar}
          {!compact && (
            <>
              <span className="min-w-0 flex-1 truncate">{displayName}</span>
              <ChevronsUpDown className="h-3.5 w-3.5 shrink-0 opacity-50" />
            </>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        sideOffset={6}
        className="w-64 overflow-hidden p-0"
      >
        <div className="max-h-[min(24rem,calc(100vh-8rem))] overflow-y-auto p-1">
          {isLoading && (
            <div className="px-2 py-3 text-center text-xs text-muted-foreground">
              {t("Loading account")}
            </div>
          )}
          {!isLoading &&
            accounts.map((item) => {
              const isSelected = account?.id === item.id;
              const itemName = item.name || item.phoneNumber || item.id;
              const dotClass = item.sleeping
                ? "bg-amber-500"
                : item.status === "active"
                  ? "bg-emerald-500"
                  : "bg-muted-foreground/50";
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    handleAccountChange(item.id);
                    setOpen(false);
                    onAccountChange?.();
                  }}
                  className={cn(
                    "flex w-full items-center gap-2.5 rounded-md px-2 py-2 text-left text-sm transition-colors hover:bg-accent hover:text-accent-foreground",
                    isSelected && "bg-accent text-accent-foreground",
                  )}
                >
                  <span className="relative shrink-0">
                    <Avatar className="h-7 w-7">
                      {item.avatar && (
                        <AvatarImage
                          src={accountAvatarSrc(item.avatar)}
                          alt={itemName}
                        />
                      )}
                      <AvatarFallback className="text-[11px]">
                        {item.name?.[0] ?? <UserCircle2 className="h-4 w-4" />}
                      </AvatarFallback>
                    </Avatar>
                    <span
                      className={cn(
                        "absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full ring-2 ring-popover",
                        dotClass,
                      )}
                      aria-hidden="true"
                    />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate font-medium">{itemName}</span>
                    {item.phoneNumber && (
                      <span className="truncate text-xs text-muted-foreground">
                        {item.phoneNumber}
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
        </div>
        <div className="border-t border-border p-1">
          <AccountDialog isAdd>
            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-start gap-2"
            >
              <UserPlus className="h-4 w-4" />
              {t("Add Account")}
            </Button>
          </AccountDialog>
        </div>
      </PopoverContent>
    </Popover>
  );
}
