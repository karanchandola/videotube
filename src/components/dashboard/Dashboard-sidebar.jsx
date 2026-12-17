import { useEffect } from "react"

import {
    Sidebar,
    SidebarContent,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from "@/components/ui/sidebar"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useSelector } from "react-redux";
import { Separator } from "@base-ui/react";

export function DashboardSidebar({ ...props }) {
    const user = useSelector((state) => state.auth.user);
    const navigate = useNavigate();
    const menuItems = [
        { label: "Dashboard", href: "/dashboard" },
        { content: "Videos", href: "/dashboard/videos" },
        { content: "Settings", href: "/dashboard/settings" },
        { content: "Send feedback", href: "/dashboard/feedback" },
    ]

    useEffect(() => {
        if (!user) {
            toast.error("You must be logged in to access the dashboard.");
            navigate("/login");
        }
    }, [navigate, user]);

    return (
        <Sidebar collapsible="offcanvas" {...props}>
            <SidebarHeader>
                <Avatar>
                    <AvatarImage
                        src={user?.avatar}
                        alt={user?.username || "User Avatar"}
                        className="grayscale"
                    />
                    <AvatarFallback>{user?.username?.charAt(0).toUpperCase() || "U"}</AvatarFallback>
                </Avatar>
                <span className="text-sm font-medium">{user?.username || "User"}</span>
                <Separator orientation="vertical" className="mx-2 data-[orientation=vertical]:h-4" />

            </SidebarHeader>
            <SidebarContent>
                <SidebarGroup>
                    <SidebarGroupLabel>Navigation</SidebarGroupLabel>
                    <SidebarGroupContent>
                        <SidebarMenu>
                            {menuItems.map((item, index) => (
                                <SidebarMenuItem key={index}>
                                    <SidebarMenuButton asChild>
                                        <a href={item.href}>
                                            {item.label || item.content}
                                        </a>
                                    </SidebarMenuButton>
                                </SidebarMenuItem>
                            ))}
                        </SidebarMenu>
                    </SidebarGroupContent>
                </SidebarGroup>
            </SidebarContent>
        </Sidebar>
    )
}