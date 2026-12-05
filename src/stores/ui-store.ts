import { create } from "zustand";
import { persist } from "zustand/middleware";
import { gns3Api } from "@/lib/gns3-api";
import type { ControllerConnectionStatus, GNS3Controller } from "@/types/gns3";

export interface ControllerEvent {
	id: string;
	timestamp: string;
	level: "info" | "warning" | "error" | "success";
	message: string;
	source?: string;
}

export type SidebarTab =
	| "projects"
	| "devices"
	| "nodes"
	| "links"
	| "consoles";
export type BottomTab = "consoles" | "editor" | "events" | "logs";
export type { ControllerConnectionStatus, GNS3Controller };

const DEFAULT_CONTROLLERS: GNS3Controller[] = [
	{
		id: "default-local",
		name: "Local GNS3 Server",
		url: "http://127.0.0.1:3080",
		status: "disconnected",
	},
];

interface UIState {
	// Panels
	sidebarOpen: boolean;
	activeSidebarTab: SidebarTab;
	rightPanelOpen: boolean;
	bottomPanelOpen: boolean;
	bottomPanelHeight: number;
	activeBottomTab: BottomTab;

	// Theme
	theme: "dark" | "light";

	// Controllers & Auth
	settingsModalOpen: boolean;
	controllers: GNS3Controller[];
	activeControllerId: string | null;
	isControllerAuthenticated: boolean;

	// WebSocket / Event Connection Status
	controllerConnectionStatus: ControllerConnectionStatus;
	setControllerConnectionStatus: (status: ControllerConnectionStatus) => void;

	// Consoles & Editor
	openConsoles: string[]; // nodeIds
	activeConsoleNodeId: string | null;
	activeEditorNodeId: string | null;
	editorOpen: boolean;

	// Logs & Events
	events: ControllerEvent[];

	// Actions
	setSidebarOpen: (open: boolean) => void;
	toggleSidebar: () => void;
	setActiveSidebarTab: (tab: SidebarTab) => void;
	setRightPanelOpen: (open: boolean) => void;
	toggleRightPanel: () => void;
	setBottomPanelOpen: (open: boolean) => void;
	toggleBottomPanel: () => void;
	setBottomPanelHeight: (height: number) => void;
	setActiveBottomTab: (tab: BottomTab) => void;
	setTheme: (theme: "dark" | "light") => void;
	toggleTheme: () => void;
	setSettingsModalOpen: (open: boolean) => void;

	// Controller Management
	addController: (
		ctrl: Omit<GNS3Controller, "id"> & { id?: string },
	) => GNS3Controller;
	updateController: (id: string, updates: Partial<GNS3Controller>) => void;
	removeController: (id: string) => void;
	selectController: (id: string) => void;
	setControllerAuthenticated: (authenticated: boolean) => void;
	disconnectController: () => void;
	getActiveController: () => GNS3Controller | null;

	// Consoles & Editor
	openConsoleForNode: (nodeId: string) => void;
	closeConsoleForNode: (nodeId: string) => void;
	closeAllConsoles: () => void;
	setActiveConsoleNodeId: (nodeId: string | null) => void;
	openEditorForNode: (nodeId: string) => void;
	closeEditor: () => void;
	addEvent: (event: Omit<ControllerEvent, "id" | "timestamp">) => void;
	clearEvents: () => void;
}

export const useUIStore = create<UIState>()(
	persist(
		(set, get) => ({
			sidebarOpen: true,
			activeSidebarTab: "devices",
			rightPanelOpen: true,
			bottomPanelOpen: false,
			bottomPanelHeight: 280,
			activeBottomTab: "consoles",

			theme: "dark",

			settingsModalOpen: false,
			controllers: DEFAULT_CONTROLLERS,
			activeControllerId: null,
			isControllerAuthenticated: false,
			controllerConnectionStatus: "disconnected",
			setControllerConnectionStatus: (controllerConnectionStatus) =>
				set({ controllerConnectionStatus }),

			openConsoles: [],
			activeConsoleNodeId: null,
			activeEditorNodeId: null,
			editorOpen: false,

			events: [],

			setSidebarOpen: (open) => set({ sidebarOpen: open }),
			toggleSidebar: () =>
				set((state) => ({ sidebarOpen: !state.sidebarOpen })),
			setActiveSidebarTab: (tab) =>
				set({ activeSidebarTab: tab, sidebarOpen: true }),
			setRightPanelOpen: (open) => set({ rightPanelOpen: open }),
			toggleRightPanel: () =>
				set((state) => ({ rightPanelOpen: !state.rightPanelOpen })),
			setBottomPanelOpen: (open) => set({ bottomPanelOpen: open }),
			toggleBottomPanel: () =>
				set((state) => ({ bottomPanelOpen: !state.bottomPanelOpen })),
			setBottomPanelHeight: (height) => set({ bottomPanelHeight: height }),
			setActiveBottomTab: (tab) =>
				set({ activeBottomTab: tab, bottomPanelOpen: true }),

			setTheme: (theme) => {
				set({ theme });
				if (typeof document !== "undefined") {
					if (theme === "dark") {
						document.documentElement.classList.add("dark");
					} else {
						document.documentElement.classList.remove("dark");
					}
				}
			},
			toggleTheme: () => {
				const next = get().theme === "dark" ? "light" : "dark";
				get().setTheme(next);
			},

			setSettingsModalOpen: (open) => set({ settingsModalOpen: open }),

			addController: (ctrlData) => {
				const id = ctrlData.id || `ctrl-${Date.now()}`;
				const newController: GNS3Controller = {
					...ctrlData,
					id,
					url: ctrlData.url.trim().replace(/\/+$/, ""),
					status: ctrlData.status || "disconnected",
				};
				set((state) => ({
					controllers: [
						...state.controllers.filter((c) => c.id !== id),
						newController,
					],
				}));
				return newController;
			},

			updateController: (id, updates) => {
				set((state) => {
					const updated = state.controllers.map((c) => {
						if (c.id === id) {
							const cleanUrl = updates.url
								? updates.url.trim().replace(/\/+$/, "")
								: c.url;
							return { ...c, ...updates, url: cleanUrl };
						}
						return c;
					});
					return { controllers: updated };
				});

				// Sync API config if updating active controller
				if (get().activeControllerId === id) {
					const active = get().controllers.find((c) => c.id === id);
					if (active) {
						gns3Api.setConfig({
							baseUrl: active.url,
							authToken: active.authToken || null,
						});
					}
				}
			},

			removeController: (id) => {
				set((state) => {
					const remaining = state.controllers.filter((c) => c.id !== id);
					const isActiveRemoved = state.activeControllerId === id;
					return {
						controllers: remaining,
						activeControllerId: isActiveRemoved
							? null
							: state.activeControllerId,
						isControllerAuthenticated: isActiveRemoved
							? false
							: state.isControllerAuthenticated,
					};
				});
			},

			selectController: (id) => {
				const ctrl = get().controllers.find((c) => c.id === id);
				if (ctrl) {
					set({
						activeControllerId: id,
					});
					gns3Api.setConfig({
						baseUrl: ctrl.url,
						authToken: ctrl.authToken || null,
					});
				}
			},

			setControllerAuthenticated: (authenticated) => {
				set({ isControllerAuthenticated: authenticated });
				if (!authenticated) {
					gns3Api.logout();
				}
			},

			disconnectController: () => {
				gns3Api.logout();
				set({
					isControllerAuthenticated: false,
					activeControllerId: null,
				});
			},

			getActiveController: () => {
				const { controllers, activeControllerId } = get();
				if (!activeControllerId) return null;
				return controllers.find((c) => c.id === activeControllerId) || null;
			},

			openConsoleForNode: (nodeId) => {
				const { openConsoles } = get();
				if (!openConsoles.includes(nodeId)) {
					set({
						openConsoles: [...openConsoles, nodeId],
						activeConsoleNodeId: nodeId,
						bottomPanelOpen: true,
						activeBottomTab: "consoles",
					});
				} else {
					set({
						activeConsoleNodeId: nodeId,
						bottomPanelOpen: true,
						activeBottomTab: "consoles",
					});
				}
			},

			closeConsoleForNode: (nodeId) => {
				const { openConsoles, activeConsoleNodeId } = get();
				const nextOpen = openConsoles.filter((id) => id !== nodeId);
				set({
					openConsoles: nextOpen,
					activeConsoleNodeId:
						activeConsoleNodeId === nodeId
							? nextOpen[nextOpen.length - 1] || null
							: activeConsoleNodeId,
					bottomPanelOpen: nextOpen.length > 0,
				});
			},

			closeAllConsoles: () =>
				set({
					openConsoles: [],
					activeConsoleNodeId: null,
					bottomPanelOpen: false,
				}),

			setActiveConsoleNodeId: (nodeId) =>
				set({
					activeConsoleNodeId: nodeId,
					bottomPanelOpen: true,
					activeBottomTab: "consoles",
				}),

			openEditorForNode: (nodeId) =>
				set({
					activeEditorNodeId: nodeId,
					editorOpen: true,
					bottomPanelOpen: true,
					activeBottomTab: "editor",
				}),

			closeEditor: () =>
				set({
					editorOpen: false,
					activeEditorNodeId: null,
				}),

			addEvent: (event) =>
				set((state) => ({
					events: [
						{
							...event,
							id: Math.random().toString(36).substring(2, 9),
							timestamp: new Date().toLocaleTimeString(),
						},
						...state.events.slice(0, 99), // keep last 100
					],
				})),

			clearEvents: () => set({ events: [] }),
		}),
		{
			name: "gns3-ui-storage",
			partialize: (state) => ({
				theme: state.theme,
				controllers: state.controllers,
				activeControllerId: state.activeControllerId,
				isControllerAuthenticated: state.isControllerAuthenticated,
				sidebarOpen: state.sidebarOpen,
				rightPanelOpen: state.rightPanelOpen,
				bottomPanelHeight: state.bottomPanelHeight,
			}),
			onRehydrateStorage: () => (state) => {
				if (state && typeof document !== "undefined") {
					if (state.theme === "dark") {
						document.documentElement.classList.add("dark");
						document.documentElement.classList.remove("light");
					} else {
						document.documentElement.classList.remove("dark");
						document.documentElement.classList.add("light");
					}

					// Sync active controller URL to API client on startup
					if (state.activeControllerId && state.isControllerAuthenticated) {
						const active = state.controllers.find(
							(c) => c.id === state.activeControllerId,
						);
						if (active) {
							gns3Api.setConfig({
								baseUrl: active.url,
								authToken: active.authToken || null,
							});
						}
					}
				}
			},
		},
	),
);
