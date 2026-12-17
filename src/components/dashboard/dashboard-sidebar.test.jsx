import { renderToString } from "react-dom/server"
import { Provider } from "react-redux"
import { configureStore } from "@reduxjs/toolkit"
import { MemoryRouter } from "react-router-dom"
import { describe, expect, it } from "vitest"

import { DashboardSidebar } from "./dashboard-sidebar"
import { SidebarProvider } from "@/components/ui/sidebar"

describe("DashboardSidebar", () => {
    it("renders dashboard navigation and an aligned icon for each item", () => {
        const store = configureStore({
            reducer: {
                auth: (state = { user: { username: "test-user", avatar: "" } }) => state,
            },
        })

        const markup = renderToString(
            <Provider store={store}>
                <MemoryRouter initialEntries={["/dashboard"]}>
                    <SidebarProvider>
                        <DashboardSidebar />
                    </SidebarProvider>
                </MemoryRouter>
            </Provider>,
        )

        for (const label of ["Dashboard", "Content", "Settings", "Send Feedback", "Log out"]) {
            expect(markup).toContain(label)
        }

        expect(markup.match(/<svg/g)).toHaveLength(5)
        expect(markup).toContain("aria-hidden=\"true\"")
    })
})
