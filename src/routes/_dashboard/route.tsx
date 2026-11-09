import { createFileRoute, Outlet } from "@tanstack/react-router";
import { useEffect } from "react";
import { DashboardSidebar } from "@/components/layout/dashboard-sidebar";
import { SettingsModal } from "@/components/settings/settings-modal";
import {
	SidebarInset,
	SidebarProvider,
	SidebarTrigger,
} from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { gns3Api } from "@/lib/gns3-api";
import { useUIStore } from "@/stores/ui-store";

export const Route = createFileRoute("/_dashboard")({
	component: DashboardLayout,
});

function DashboardLayout() {
	const { theme, controllerUsername, controllerPassword } = useUIStore();

	// Auto-login on mount if not authenticated using configured credentials
	useEffect(() => {
		if (!gns3Api.getAuthToken()) {
			gns3Api.autoLogin(controllerUsername, controllerPassword).catch(() => {});
		}
	}, [controllerUsername, controllerPassword]);

	// Sync active theme to document root
	useEffect(() => {
		if (typeof document !== "undefined") {
			if (theme === "dark") {
				document.documentElement.classList.add("dark");
				document.documentElement.classList.remove("light");
			} else {
				document.documentElement.classList.remove("dark");
				document.documentElement.classList.add("light");
			}
		}
	}, [theme]);

	return (
		<TooltipProvider delayDuration={200}>
			<div
				className={`min-h-screen w-full bg-background ${theme} flex flex-col antialiased`}
			>
				<SettingsModal />

				<SidebarProvider>
					<DashboardSidebar />

					{/* Main App Workspace */}
					<SidebarInset className="flex-1 flex flex-col min-w-0 overflow-y-auto bg-background">
						{/* Top Navbar: only collapsible sidebar trigger, no border or other items */}
						<header className="p-4 flex items-center sticky top-0 z-10">
							<SidebarTrigger className="text-muted-foreground hover:text-foreground" />
						</header>

						{/* Dynamic Active Feature View */}
						<main className="flex-1 flex flex-col min-w-0">
							<Outlet />
						</main>
					</SidebarInset>
				</SidebarProvider>
			</div>
		</TooltipProvider>
	);
}
