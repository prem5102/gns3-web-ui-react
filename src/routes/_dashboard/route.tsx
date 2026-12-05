import { createFileRoute, Outlet, useNavigate } from "@tanstack/react-router";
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
	const navigate = useNavigate();
	const {
		theme,
		activeControllerId,
		isControllerAuthenticated,
		getActiveController,
	} = useUIStore();

	const activeController = getActiveController();

	// Guard: If no active controller or not authenticated, redirect to controller selection screen
	useEffect(() => {
		if (
			!activeControllerId ||
			!isControllerAuthenticated ||
			!activeController
		) {
			navigate({ to: "/" });
		} else {
			// Ensure API client targets the active controller URL
			gns3Api.setConfig({
				baseUrl: activeController.url,
				authToken: activeController.authToken || null,
			});
		}
	}, [
		activeControllerId,
		isControllerAuthenticated,
		activeController,
		navigate,
	]);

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

	if (!activeControllerId || !isControllerAuthenticated) {
		return null;
	}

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
