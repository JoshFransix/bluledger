"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ComponentType } from "react";
import {
  LayoutDashboard,
  FileBarChart,
  Settings,
  Wallet,
  CreditCard,
  LogOut,
  ChevronsUpDown,
  Check,
  Plus,
  Users,
  X,
} from "lucide-react";
import {
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem,
} from "@heroui/react";
import { CreateOrganizationModal } from "@/components/modals/CreateOrganizationModal";
import { useAuth } from "@/hooks/useAuth";
import { useOrganizations } from "@/hooks/useOrganizations";
import { cn } from "@/lib/utils";
import { Hint } from "./Hint";

interface NavLink {
  title: string;
  href: string;
  icon: ComponentType<{ className?: string }>;
}

const mainNavItems: NavLink[] = [
  { title: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { title: "Transactions", href: "/transactions", icon: CreditCard },
  { title: "Clients", href: "/clients", icon: Users },
  { title: "Reports", href: "/reports", icon: FileBarChart },
];

const secondaryNavItems: NavLink[] = [
  { title: "Settings", href: "/settings", icon: Settings },
];

const rowStyles =
  "flex h-11 w-full items-center gap-3 overflow-hidden rounded-lg px-3 text-left font-medium transition-colors";
const quietRow =
  "text-muted-foreground hover:bg-secondary/60 hover:text-foreground";

const initials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

interface SidebarProps {
  isCollapsed?: boolean;
  isMobile?: boolean;
  onClose?: () => void;
}

export function Sidebar({
  isCollapsed = false,
  isMobile = false,
  onClose,
}: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { organizations, currentOrg, setCurrentOrg } = useOrganizations();
  const { logout } = useAuth();
  const [isOrgModalOpen, setIsOrgModalOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  // Icons keep their place when the sidebar closes. Only the labels fade.
  const label = cn(
    "min-w-0 flex-1 truncate whitespace-nowrap transition-opacity duration-200",
    isCollapsed && "opacity-0"
  );

  const renderLinks = (items: NavLink[]) =>
    items.map(({ title, href, icon: Icon }) => {
      const isActive = pathname === href;
      return (
        <Hint
          key={href}
          label={title}
          placement="right"
          isDisabled={!isCollapsed}
        >
          <Link
            href={href}
            onClick={onClose}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              rowStyles,
              isActive ? "bg-primary/10 text-primary" : quietRow
            )}
          >
            <Icon className="h-5 w-5 shrink-0" />
            <span className={label}>{title}</span>
          </Link>
        </Hint>
      );
    });

  const orgRow = currentOrg && (
    <>
      <span
        className="-mx-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-md
                   bg-primary text-[11px] font-semibold text-primary-foreground"
      >
        {initials(currentOrg.name)}
      </span>
      <span className={cn(label, "text-sm")}>{currentOrg.name}</span>
    </>
  );

  return (
    <>
      <aside
        className={cn(
          "fixed left-0 top-0 flex h-screen flex-col overflow-hidden border-r border-sidebar-border bg-sidebar",
          "transition-[width] duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]",
          isMobile ? "z-50 w-70 shadow-2xl" : "z-30",
          !isMobile && (isCollapsed ? "w-[73px]" : "w-64")
        )}
      >
        <div className="flex h-16 shrink-0 items-center border-b border-sidebar-border px-4">
          <Link
            href="/dashboard"
            onClick={onClose}
            aria-label="BluLedger, go to dashboard"
            className="flex min-w-0 items-center gap-3"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary">
              <Wallet className="h-5 w-5 text-white" />
            </span>
            <span className={cn(label, "text-xl font-bold")}>BluLedger</span>
          </Link>
          {isMobile && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close menu"
              className="ml-auto -mr-2 flex h-11 w-11 items-center justify-center rounded-lg text-muted-foreground
                         transition-colors hover:bg-secondary hover:text-foreground"
            >
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {organizations.length > 0 && (
          <div className="space-y-1 border-b border-sidebar-border px-3.5 py-3">
            {!currentOrg ? (
              <div className="h-11 animate-pulse rounded-lg bg-secondary/50" />
            ) : organizations.length === 1 ? (
              <Hint
                label={currentOrg.name}
                placement="right"
                isDisabled={!isCollapsed}
              >
                <div className={cn(rowStyles, "bg-secondary/50")}>{orgRow}</div>
              </Hint>
            ) : (
              <Dropdown
                placement={isCollapsed ? "right-start" : "bottom-start"}
                classNames={{
                  content:
                    "min-w-[220px] border border-border bg-card shadow-xl",
                }}
              >
                <DropdownTrigger>
                  <button
                    type="button"
                    aria-label={`Organization, ${currentOrg.name}. Change`}
                    title={isCollapsed ? currentOrg.name : undefined}
                    className={cn(
                      rowStyles,
                      "bg-secondary/50 hover:bg-secondary aria-expanded:scale-100! aria-expanded:opacity-100!"
                    )}
                  >
                    {orgRow}
                    <ChevronsUpDown
                      className={cn(
                        "h-4 w-4 shrink-0 text-muted-foreground",
                        isCollapsed && "hidden"
                      )}
                    />
                  </button>
                </DropdownTrigger>
                <DropdownMenu
                  aria-label="Organization selection"
                  variant="flat"
                  selectionMode="single"
                  selectedKeys={[currentOrg.id]}
                  onSelectionChange={(keys) => {
                    const [selected] = Array.from(keys);
                    if (selected) setCurrentOrg(String(selected));
                  }}
                >
                  {organizations.map((org) => (
                    <DropdownItem
                      key={org.id}
                      textValue={org.name}
                      className="text-foreground data-[hover=true]:bg-secondary!"
                      endContent={
                        org.id === currentOrg.id ? (
                          <Check className="h-4 w-4 text-primary" />
                        ) : null
                      }
                    >
                      {org.name}
                    </DropdownItem>
                  ))}
                </DropdownMenu>
              </Dropdown>
            )}

            <Hint
              label="New organization"
              placement="right"
              isDisabled={!isCollapsed}
            >
              <button
                type="button"
                onClick={() => setIsOrgModalOpen(true)}
                aria-label="New organization"
                className={cn(rowStyles, quietRow, "text-sm")}
              >
                <Plus className="h-5 w-5 shrink-0" />
                <span className={label}>New organization</span>
              </button>
            </Hint>
          </div>
        )}

        <nav
          aria-label="Main"
          className="flex-1 space-y-1 overflow-y-auto overflow-x-hidden px-3.5 py-4"
        >
          {renderLinks(mainNavItems)}
          <hr className="my-3! border-sidebar-border" />
          {renderLinks(secondaryNavItems)}
        </nav>

        <div className="border-t border-sidebar-border px-3.5 py-3">
          <Hint label="Log out" placement="right" isDisabled={!isCollapsed}>
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Log out"
              className={cn(rowStyles, quietRow)}
            >
              <LogOut className="h-5 w-5 shrink-0" />
              <span className={label}>Log out</span>
            </button>
          </Hint>
        </div>
      </aside>

      <CreateOrganizationModal
        isOpen={isOrgModalOpen}
        onClose={() => setIsOrgModalOpen(false)}
      />
    </>
  );
}
