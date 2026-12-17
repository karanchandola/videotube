import { useEffect, useState } from "react"
import axios from "axios"
import {
    CircleAlert,
    LayoutDashboard,
    LogOut,
    MessageSquareText,
    Settings2,
} from "lucide-react"
import { useDispatch, useSelector } from "react-redux"
import { Link, useLocation, useNavigate } from "react-router-dom"
import { toast } from "sonner"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
    Popover,
    PopoverContent,
    PopoverDescription,
    PopoverHeader,
    PopoverTitle,
    PopoverTrigger,
} from "@/components/ui/popover"
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from "@/components/ui/sidebar"
import { logout } from "@/store/authSlice"
import { IconDuplicate } from "@tabler/icons-react"

const menuItems = [
    { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { label: "Content", href: "/dashboard/content", icon: IconDuplicate },
]

const footerItems = [
    { label: "Settings", href: "/dashboard/account/settings", icon: Settings2 },
    { label: "Send Feedback", href: "/dashboard/feedback", icon: MessageSquareText },
]

export function DashboardSidebar({ ...props }) {
    const user = useSelector((state) => state.auth.user)
    const dispatch = useDispatch()
    const location = useLocation()
    const navigate = useNavigate()
    const [logoutOpen, setLogoutOpen] = useState(false)
    const [isLoggingOut, setIsLoggingOut] = useState(false)

    useEffect(() => {
        if (!user) {
            toast.error("You must be logged in to access the dashboard.")
            navigate("/login")
        }
    }, [navigate, user])

    const handleLogout = async () => {
        setIsLoggingOut(true)
        try {
            await axios.post("/api/v1/users/logout")
            dispatch(logout())
            sessionStorage.removeItem("videotube.auth.user")
            toast.success("Logged out successfully!")
            setLogoutOpen(false)
            navigate("/")
        } catch (error) {
            console.error("Logout failed:", error)
            toast.error("Logout failed. Please try again.")
        } finally {
            setIsLoggingOut(false)
        }
    }

    const renderMenuItem = (item) => {
        const Icon = item.icon

        return (
            <SidebarMenuItem key={item.href}>
                <SidebarMenuButton
                    render={<Link to={item.href} />}
                    isActive={location.pathname === item.href}
                    tooltip={item.label}
                >
                    <Icon className="size-4 shrink-0" aria-hidden="true" />
                    <span className="min-w-0 flex-1 truncate">{item.label}</span>
                </SidebarMenuButton>
            </SidebarMenuItem>
        )
    }

    return (
        <Sidebar collapsible="offcanvas" {...props}>
            <SidebarHeader className="flex-row items-center gap-3 px-4 py-3">
                <Avatar className="size-9 shrink-0">
                    <AvatarImage
                        src={user?.avatar}
                        alt={user?.username || "User avatar"}
                    />
                    <AvatarFallback>
                        {user?.username?.charAt(0).toUpperCase() || "U"}
                    </AvatarFallback>
                </Avatar>
                <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">
                        {user?.username || "User"}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                        Account
                    </p>
                </div>
            </SidebarHeader>

            <SidebarContent>
                <SidebarGroup>
                    <SidebarGroupLabel>Navigation</SidebarGroupLabel>
                    <SidebarGroupContent>
                        <SidebarMenu>{menuItems.map(renderMenuItem)}</SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
            </SidebarContent>

            <SidebarFooter className="gap-2">
                <div aria-hidden="true" className="mx-2 border-t border-sidebar-border" />
                <SidebarGroup className="p-0">
                    <SidebarGroupLabel>Account</SidebarGroupLabel>
                    <SidebarGroupContent>
                        <SidebarMenu>
                            {footerItems.map(renderMenuItem)}
                            <SidebarMenuItem>
                                <Popover open={logoutOpen} onOpenChange={setLogoutOpen}>
                                    <PopoverTrigger
                                        render={
                                            <SidebarMenuButton
                                                className="w-full"
                                                tooltip="Log out"
                                            />
                                        }
                                    >
                                        <LogOut className="size-4 shrink-0" aria-hidden="true" />
                                        <span className="min-w-0 flex-1 truncate">Log out</span>
                                    </PopoverTrigger>
                                    <PopoverContent
                                        align="start"
                                        side="right"
                                        sideOffset={8}
                                        className="w-72 gap-4 p-4"
                                    >
                                        <PopoverHeader className="flex-row items-start gap-3">
                                            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                                                <CircleAlert className="size-4" aria-hidden="true" />
                                            </span>
                                            <div className="flex min-w-0 flex-col gap-1">
                                                <PopoverTitle>Log out?</PopoverTitle>
                                                <PopoverDescription>
                                                    Are you sure you want to log out of your account?
                                                </PopoverDescription>
                                            </div>
                                        </PopoverHeader>
                                        <div className="flex justify-end gap-2">
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                disabled={isLoggingOut}
                                                onClick={() => setLogoutOpen(false)}
                                            >
                                                Cancel
                                            </Button>
                                            <Button
                                                type="button"
                                                variant="destructive"
                                                size="sm"
                                                disabled={isLoggingOut}
                                                onClick={handleLogout}
                                            >
                                                {isLoggingOut ? "Logging out..." : "Log out"}
                                            </Button>
                                        </div>
                                    </PopoverContent>
                                </Popover>
                            </SidebarMenuItem>
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
            </SidebarFooter>
        </Sidebar>
    )
}
