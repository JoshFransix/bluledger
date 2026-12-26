"use client";

import {
  Menu,
  PanelLeft,
  Bell,
  Search,
  User,
  LogOut,
  Settings as SettingsIcon,
  UserPlus,
} from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import { SearchModal } from "./SearchModal";
import { NotificationPanel } from "./NotificationPanel";
import { Hint } from "./Hint";
import { useAuth } from "@/hooks/useAuth";
import { useNotifications } from "@/hooks/useNotifications";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem,
  DropdownSection,
  Avatar,
  User as HeroUser,
} from "@heroui/react";

interface NavbarProps {
  onMenuClick: () => void;
  onToggleSidebar: () => void;
  isSidebarCollapsed: boolean;
  title?: string;
}

export function Navbar({
  onMenuClick,
  onToggleSidebar,
  isSidebarCollapsed,
  title = "Dashboard",
}: NavbarProps) {
  const { user, logout } = useAuth();
  const { unread } = useNotifications();
  const router = useRouter();
  const [showSearch, setShowSearch] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const handleLogout = async () => {
    try {
      await logout();
      router.push("/login");
    } catch (error) {
      console.error("Logout failed:", error);
      // Clear local state even if API call fails
      if (typeof window !== "undefined") {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("currentOrgId");
      }
      router.push("/login");
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!e.metaKey && !e.ctrlKey) return;
      if (e.key === "k") {
        e.preventDefault();
        setShowSearch(true);
      } else if (e.key === "b") {
        e.preventDefault();
        onToggleSidebar();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onToggleSidebar]);

  const modifier =
    typeof navigator !== "undefined" && navigator.platform.startsWith("Mac")
      ? "⌘"
      : "Ctrl ";

  return (
    <>
      <header
        className="h-16 bg-card/80 backdrop-blur-xl border-b border-border 
                 flex items-center justify-between px-4 lg:px-6
                 sticky top-0 z-40 print:hidden"
      >
        {/* Left Section */}
        <div className="flex items-center gap-4">
          <button
            onClick={onMenuClick}
            className="lg:hidden p-2 rounded-lg hover:bg-secondary transition-colors"
            aria-label="Toggle menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <Hint
            label={isSidebarCollapsed ? "Open sidebar" : "Close sidebar"}
            keys={`${modifier}B`}
            placement="bottom-start"
          >
            <button
              type="button"
              onClick={onToggleSidebar}
              aria-expanded={!isSidebarCollapsed}
              aria-label="Sidebar"
              className="-ml-2 hidden h-10 w-10 items-center justify-center rounded-lg text-muted-foreground
                         transition-colors hover:bg-secondary hover:text-foreground lg:flex"
            >
              <PanelLeft className="h-5 w-5" />
            </button>
          </Hint>

          <h1 className="text-xl font-semibold hidden sm:block">{title}</h1>
        </div>

        {/* Center - Search */}
        <div className="flex-1 max-w-xl mx-4 hidden md:block">
          <button
            type="button"
            onClick={() => setShowSearch(true)}
            className="flex h-10 w-full items-center gap-3 rounded-lg border border-border bg-secondary/50 px-3
                       text-left text-sm text-muted-foreground transition-colors hover:border-primary/50"
          >
            <Search className="h-4 w-4 shrink-0" />
            <span className="flex-1 truncate">
              Search transactions, reports...
            </span>
            <kbd className="hidden rounded bg-muted px-2 py-0.5 font-sans text-xs lg:inline-block">
              {modifier}K
            </kbd>
          </button>
        </div>

        {/* Right Section */}
        <div className="flex items-center gap-2">
          <Hint label="Notifications">
            <button
              type="button"
              onClick={() => setShowNotifications(true)}
              className="relative p-2.5 rounded-lg hover:bg-secondary transition-colors"
              aria-label={
                unread > 0 ? `Notifications, ${unread} unread` : "Notifications"
              }
            >
              <Bell className="w-5 h-5" />
              {unread > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-primary rounded-full" />
              )}
            </button>
          </Hint>

          <ThemeToggle />

          <Dropdown
            placement="bottom-end"
            classNames={{
              base: "before:bg-background",
              content: "bg-card border border-border shadow-2xl min-w-[240px]",
            }}
          >
            <DropdownTrigger>
              <button
                type="button"
                className="ml-2 flex items-center gap-2 p-1.5 pr-3 rounded-lg 
                         hover:bg-secondary transition-colors
                         aria-expanded:scale-100! aria-expanded:opacity-100!"
              >
                <Avatar
                  icon={<User className="w-4 h-4" />}
                  classNames={{
                    base: "bg-linear-to-br from-primary to-accent",
                    icon: "text-white",
                  }}
                  size="sm"
                />
                <span className="font-medium text-sm hidden lg:block">
                  {user?.name || user?.email?.split("@")[0] || "User"}
                </span>
              </button>
            </DropdownTrigger>
            <DropdownMenu
              aria-label="User menu actions"
              variant="flat"
              classNames={{
                base: "p-0",
                list: "p-0",
              }}
            >
              <DropdownSection showDivider classNames={{ base: "mb-0" }}>
                <DropdownItem
                  key="profile"
                  isReadOnly
                  className="h-14 gap-2 opacity-100 cursor-default hover:bg-transparent!"
                  classNames={{
                    base: "data-[hover=true]:bg-transparent",
                  }}
                >
                  <HeroUser
                    name={user?.name || "User"}
                    description={user?.email}
                    classNames={{
                      name: "text-sm font-semibold",
                      description: "text-xs text-muted-foreground",
                    }}
                    avatarProps={{
                      size: "sm",
                      icon: <User className="w-4 h-4" />,
                      classNames: {
                        base: "bg-linear-to-br from-primary to-accent",
                        icon: "text-white",
                      },
                    }}
                  />
                </DropdownItem>
              </DropdownSection>
              <DropdownSection classNames={{ base: "mb-0" }}>
                <DropdownItem
                  key="settings"
                  startContent={<SettingsIcon className="w-4 h-4" />}
                  onClick={() => router.push("/settings")}
                  className="text-foreground hover:bg-secondary! data-[hover=true]:bg-secondary!"
                >
                  Settings
                </DropdownItem>
                <DropdownItem
                  key="manage-team"
                  startContent={<UserPlus className="w-4 h-4" />}
                  onClick={() => router.push("/settings?tab=team")}
                  className="text-foreground hover:bg-secondary! data-[hover=true]:bg-secondary!"
                >
                  Manage Team
                </DropdownItem>
                <DropdownItem
                  key="logout"
                  startContent={<LogOut className="w-4 h-4" />}
                  onClick={handleLogout}
                  className="text-danger hover:bg-danger/10! data-[hover=true]:bg-danger/10!"
                  color="danger"
                >
                  Log Out
                </DropdownItem>
              </DropdownSection>
            </DropdownMenu>
          </Dropdown>
        </div>
      </header>

      {/* Search Modal */}
      <SearchModal isOpen={showSearch} onClose={() => setShowSearch(false)} />

      {/* Notification Panel */}
      <NotificationPanel
        isOpen={showNotifications}
        onClose={() => setShowNotifications(false)}
      />
    </>
  );
}
