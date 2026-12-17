import { DashboardSidebar } from '@/components/dashboard/dashboard-sidebar';
import { UploadVideo } from '@/components/video/uploadVideo';
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/components/ui/sidebar';
import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { Outlet, useNavigate } from 'react-router-dom';
import { Separator } from '@base-ui/react';

export const Dashboard = () => {
    const user = useSelector((state) => state.auth.user);
    const navigate = useNavigate();

    useEffect(() => {
        if (!user) {
            navigate('/login');
        }
    }, [navigate, user]);


    return (
        <SidebarProvider
            className="h-[calc(100svh-3.5rem)] min-h-0 overflow-hidden"
            style={
                {
                    "--sidebar-width": "calc(var(--spacing) * 72)",
                    "--header-height": "calc(var(--spacing) * 12)",
                }
            }
        >
            <DashboardSidebar
                variant="inset"
                className="top-14 h-[calc(100svh-3.5rem)]"
            />
            <SidebarInset
                className="hide-scrollbar min-h-0 overflow-y-auto"
                tabIndex={0}
            >
                <header className="flex h-(--header-height) shrink-0 items-center gap-2 border-b transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height)">
                    <div className="flex w-full items-center gap-1 px-4 lg:gap-2 lg:px-6">
                        <SidebarTrigger className="-ml-1" />
                        <Separator
                            orientation="vertical"
                            className="mx-2 data-[orientation=vertical]:h-4"
                        />
                    </div>
                </header>
                <Outlet />
            </SidebarInset>
        </SidebarProvider>
    )
}