import React, { useState, type ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { PanelLeft, Sun, Moon, Loader2, LogOut } from "lucide-react";

import { Sidebar, SidebarFooter, SidebarHeader } from "@/components/ui/sidebar";
import {
    Sheet,
    SheetContent,
    SheetFooter,
    SheetTrigger,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useCookies } from "react-cookie";
import { CookieTypes } from "@/config/cookie_config";
import { useTheme } from "./theme-provider";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import {useGetUserData} from "@/api/user.ts";

interface UserData {
    name: string;
    email: string;
    role?: string;
    profilePic?: string;
}

export function ProfileMenu({
    user,
    isLoading,
}: {
    user?: UserData;
    isLoading: boolean;
}) {
    const [, , removeCookie] = useCookies(CookieTypes);

    const handleLogout = () => {
        removeCookie("token", { path: "/" });
        window.location.reload();
    };

    const initials = user?.name
        ? user.name
              .split(" ")
              .map((p) => p.charAt(0))
              .slice(0, 2)
              .join("")
              .toUpperCase()
        : "?";

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button
                    variant="ghost"
                    size="icon"
                    className="rounded-full"
                    aria-label="Open profile menu"
                >
                    <Avatar className="h-8 w-8 border">
                        <AvatarImage src={user?.profilePic} alt={user?.name} />
                        <AvatarFallback className="text-xs font-semibold bg-primary/15 text-primary">
                            {initials}
                        </AvatarFallback>
                    </Avatar>
                </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="w-72 p-2">
                {isLoading ? (
                    <div className="flex items-center justify-center py-6">
                        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                    </div>
                ) : user ? (
                    <>
                        <DropdownMenuLabel className="flex items-center gap-3 p-3">
                            <Avatar className="h-11 w-11 border">
                                <AvatarImage
                                    src={user.profilePic}
                                    alt={user.name}
                                />
                                <AvatarFallback className="text-base font-semibold bg-primary/15 text-primary">
                                    {initials}
                                </AvatarFallback>
                            </Avatar>
                            <div className="flex flex-col min-w-0">
                                <span className="font-semibold text-sm truncate">
                                    {user.name}
                                </span>
                                <span className="text-xs text-muted-foreground truncate">
                                    {user.email}
                                </span>
                                {user.role && (
                                    <span className="mt-1 inline-flex w-fit items-center rounded bg-primary/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-primary">
                                        {user.role}
                                    </span>
                                )}
                            </div>
                        </DropdownMenuLabel>

                        <DropdownMenuSeparator />

                        <DropdownMenuItem
                            onClick={handleLogout}
                            className="cursor-pointer text-destructive focus:text-destructive"
                        >
                            <LogOut className="mr-2 h-4 w-4" /> Logout
                        </DropdownMenuItem>
                    </>
                ) : (
                    <DropdownMenuItem disabled>No user data</DropdownMenuItem>
                )}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}

function ThemeSwitch() {
    const { setTheme, theme } = useTheme();
    const toggleTheme = () => {
        setTheme(theme === "light" ? "dark" : "light");
    };

    return (
        <Button variant="ghost" size="icon" onClick={toggleTheme}>
            <Sun className="h-5 w-5 dark:hidden" />
            <Moon className="h-5 w-5 hidden dark:block" />
        </Button>
    );
}

export interface SidebarLink {
    name: string;
    icon: React.ReactNode;
    path: string;
    element: React.ReactNode;
}

export function SidebarLinks({ links }: { links: SidebarLink[] }) {
    const location = useLocation();
    const currentPath = location.pathname.endsWith("/")
        ? location.pathname.slice(0, -1)
        : location.pathname;

    return (
        <div className="flex flex-col px-3 pt-2 pb-6 grow overflow-auto scrollbar">
            <nav className="flex flex-col gap-1">
                {links.map((link) => {
                    const normalizedPath = link.path.endsWith("/")
                        ? link.path.slice(0, -1)
                        : link.path;

                    const active = currentPath === normalizedPath;

                    return (
                        <Link
                            key={normalizedPath}
                            to={normalizedPath}
                            aria-current={active ? "page" : undefined}
                            className={`group relative flex items-center gap-3 px-3 py-2.5 rounded-md transition-colors text-sm font-medium
                                ${
                                    active
                                        ? "bg-primary/10 text-primary"
                                        : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
                                }`}
                        >
                            <span
                                aria-hidden
                                className={`absolute left-0 top-1/2 -translate-y-1/2 h-5 w-0.5 rounded-full bg-primary transition-opacity
                                    ${
                                        active
                                            ? "opacity-100"
                                            : "opacity-0 group-hover:opacity-50"
                                    }`}
                            />

                            <span
                                className={`flex items-center justify-center w-4 h-4 transition-colors
                                    ${
                                        active
                                            ? "text-primary"
                                            : "text-muted-foreground group-hover:text-foreground"
                                    }`}
                                aria-hidden
                            >
                                {link.icon}
                            </span>

                            <span>{link.name}</span>
                        </Link>
                    );
                })}
            </nav>
        </div>
    );
}

export interface LayoutProps {
    name: string;
    rootPath: string;
    links: SidebarLink[];
    children?: ReactNode;
    footer?: ReactNode;
}

export default function Layout({
    name,
    rootPath,
    links,
    children,
    footer,
}: LayoutProps) {

    const { data, isLoading } = useGetUserData();
    const location = useLocation();
    const [mobileOpen, setMobileOpen] = useState(false);

    const getMobileLinkClasses = (currentPath: string, linkPath: string) => {
        const normCurrent = currentPath.endsWith("/")
            ? currentPath.slice(0, -1)
            : currentPath;
        const normLink = linkPath.endsWith("/")
            ? linkPath.slice(0, -1)
            : linkPath;
        return cn(
            "flex items-center gap-3 rounded-lg px-3 py-2.5 transition-all text-sm font-medium",
            normCurrent === normLink
                ? "bg-primary/10 text-sidebar-primary"
                : "text-sidebar-foreground hover:bg-muted/60"
        );
    };

    const footerContent = footer && (
        <footer className="border-t border-muted/30 bg-muted/20 px-4 py-3 text-sm text-muted-foreground text-center lg:px-6">
            {footer}
        </footer>
    );

    return (
        <div className="grid min-h-screen w-full md:grid-cols-[220px_1fr] lg:grid-cols-[260px_1fr]">
            <Sidebar className="hidden md:flex flex-col border-r border-sidebar-border bg-sidebar">
                <SidebarHeader className="px-4 py-4 border-b border-sidebar-border">
                    <Link
                        to={rootPath}
                        className="flex items-baseline gap-2 font-poppins"
                    >
                        <span className="text-2xl font-bold tracking-tight text-sidebar-primary">
                            Complaint
                        </span>
                        <span className="text-2xl font-bold tracking-tight text-sidebar-foreground">
                            Box
                        </span>
                    </Link>
                    <div className="mt-1 text-xs uppercase tracking-widest text-muted-foreground">
                        {name}
                    </div>
                </SidebarHeader>

                <SidebarLinks links={links} />

                <SidebarFooter className="p-0">{footerContent}</SidebarFooter>
            </Sidebar>

            <div className="flex flex-col min-w-0">
                <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b bg-background/95 backdrop-blur px-4 lg:h-[60px] lg:px-6">
                    <div className="flex items-center gap-3 min-w-0">
                        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                            <SheetTrigger asChild className="md:hidden">
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="shrink-0"
                                >
                                    <PanelLeft className="h-5 w-5" />
                                    <span className="sr-only">
                                        Toggle navigation menu
                                    </span>
                                </Button>
                            </SheetTrigger>

                            <SheetContent
                                side="left"
                                className="flex flex-col w-64 p-4 bg-sidebar text-sidebar-foreground"
                            >
                                <Link
                                    to={rootPath}
                                    onClick={() => setMobileOpen(false)}
                                    className="flex items-center gap-2 text-lg font-semibold mb-4 font-poppins px-2"
                                >
                                    <span className="text-xl font-bold text-sidebar-primary">
                                        Complaint
                                    </span>
                                    <span className="text-xl font-bold text-sidebar-foreground">
                                        Box
                                    </span>
                                </Link>

                                <nav className="grid gap-1 text-base font-medium flex-1">
                                    {links.map((link) => (
                                        <Link
                                            key={link.name}
                                            to={link.path}
                                            onClick={() => setMobileOpen(false)}
                                            className={getMobileLinkClasses(
                                                location.pathname,
                                                link.path
                                            )}
                                        >
                                            <span className="flex items-center justify-center w-4 h-4">
                                                {link.icon}
                                            </span>
                                            <span>{link.name}</span>
                                        </Link>
                                    ))}
                                </nav>

                                <SheetFooter className="p-0">{footerContent}</SheetFooter>
                            </SheetContent>
                        </Sheet>

                        <h1
                            className="text-base sm:text-lg font-semibold truncate"
                            title={data ? "Hello, " + data.name : name}
                        >
                            {data ? "Hello, " + data.name : name}
                        </h1>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                        <ThemeSwitch />
                        <ProfileMenu user={data} isLoading={isLoading} />
                    </div>
                </header>

                <main className="flex-1 overflow-auto bg-muted/20">
                    {children}
                </main>
            </div>
        </div>
    );
}
