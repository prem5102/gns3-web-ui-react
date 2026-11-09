import { Link, useLocation } from "@tanstack/react-router";
import { Cpu, FolderGit2, Network, Server, Settings } from "lucide-react";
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
	SidebarRail,
} from "@/components/ui/sidebar";
import { useUIStore } from "@/stores/ui-store";

export function DashboardSidebar() {
	const location = useLocation();
	const {
		setSettingsModalOpen,
		controllerConnectionStatus,
		controllers,
		activeControllerId,
		controllerUrl,
	} = useUIStore();

	const activeController = controllers.find((c) => c.id === activeControllerId);

	const sidebarMenuItems = [
		{
			id: "projects" as const,
			label: "Projects",
			icon: FolderGit2,
			url: "/projects" as const,
		},
		{
			id: "templates" as const,
			label: "Templates",
			icon: Cpu,
			url: "/templates" as const,
		},
		{
			id: "computes" as const,
			label: "Computes",
			icon: Server,
			url: "/computes" as const,
		},
	];

	return (
		<Sidebar collapsible="icon">
			{/* GNS3 Brand Header */}
			<SidebarHeader className="h-14 border-b border-sidebar-border flex flex-row items-center px-4 gap-3">
				<div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0 shadow-xs">
					<Network className="w-4 h-4" />
				</div>
				<div className="flex items-center gap-1.5 overflow-hidden group-data-[collapsible=icon]:hidden">
					<span className="font-bold text-sm tracking-tight text-sidebar-foreground">
						GNS3
					</span>
				</div>
			</SidebarHeader>

			<SidebarContent>
				{/* Main Menu Section */}
				<SidebarGroup>
					<SidebarGroupLabel>Main Menu</SidebarGroupLabel>
					<SidebarGroupContent>
						<SidebarMenu>
							{sidebarMenuItems.map((item) => {
								const Icon = item.icon;
								const isActive =
									location.pathname === item.url ||
									location.pathname.startsWith(`${item.url}/`);
								return (
									<SidebarMenuItem key={item.id}>
										<SidebarMenuButton
											asChild
											isActive={isActive}
											tooltip={item.label}
											className={
												isActive
													? "bg-primary/10 text-primary font-semibold shadow-xs"
													: "text-muted-foreground hover:text-foreground"
											}
										>
											<Link to={item.url}>
												<Icon className="w-4 h-4" />
												<span>{item.label}</span>
											</Link>
										</SidebarMenuButton>
									</SidebarMenuItem>
								);
							})}
						</SidebarMenu>
					</SidebarGroupContent>
				</SidebarGroup>
			</SidebarContent>

			{/* Controller Settings & Status Footer */}
			<SidebarFooter className="border-t border-sidebar-border p-2">
				<SidebarMenu>
					<SidebarMenuItem>
						<SidebarMenuButton
							onClick={() => setSettingsModalOpen(true)}
							tooltip="Controller Settings"
							className="text-muted-foreground hover:text-foreground justify-between"
						>
							<div className="flex items-center gap-2 min-w-0 overflow-hidden">
								<Settings className="w-4 h-4 shrink-0" />
								<div className="flex flex-col text-left truncate group-data-[collapsible=icon]:hidden">
									<span className="text-xs font-medium truncate text-foreground">
										{activeController?.name || "Controller"}
									</span>
									<span className="text-[10px] text-muted-foreground font-mono truncate">
										{activeController?.url || controllerUrl}
									</span>
								</div>
							</div>
							<span
								className={`w-2 h-2 rounded-full shrink-0 group-data-[collapsible=icon]:hidden ${
									controllerConnectionStatus === "connected"
										? "bg-emerald-500"
										: controllerConnectionStatus === "connecting"
											? "bg-amber-500 animate-pulse"
											: "bg-destructive"
								}`}
								title={`Status: ${controllerConnectionStatus}`}
							/>
						</SidebarMenuButton>
					</SidebarMenuItem>
				</SidebarMenu>
			</SidebarFooter>

			<SidebarRail />
		</Sidebar>
	);
}
