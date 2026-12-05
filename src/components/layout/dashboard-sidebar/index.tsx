import { Link, useLocation } from "@tanstack/react-router";
import { Cpu, FolderGit2, Server, Settings } from "lucide-react";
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
import { ControllerSwitcher } from "./controller-switcher";

export function DashboardSidebar() {
	const location = useLocation();
	const { setSettingsModalOpen } = useUIStore();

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
			{/* Controller Switcher Dropdown Header */}
			<SidebarHeader className="border-b border-sidebar-border">
				<ControllerSwitcher />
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

			{/* Settings Footer (Controller removed from footer) */}
			<SidebarFooter className="border-t border-sidebar-border p-2">
				<SidebarMenu>
					<SidebarMenuItem>
						<SidebarMenuButton
							onClick={() => setSettingsModalOpen(true)}
							tooltip="Settings"
							className="text-muted-foreground hover:text-foreground"
						>
							<Settings className="w-4 h-4 shrink-0" />
							<span className="text-xs group-data-[collapsible=icon]:hidden">
								Settings & Appearance
							</span>
						</SidebarMenuButton>
					</SidebarMenuItem>
				</SidebarMenu>
			</SidebarFooter>

			<SidebarRail />
		</Sidebar>
	);
}
