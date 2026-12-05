import { useNavigate } from "@tanstack/react-router";
import {
	ArrowRight,
	CheckCircle2,
	Edit,
	HardDrive,
	LogIn,
	Moon,
	Network,
	Plus,
	Server,
	Sun,
	Trash2,
} from "lucide-react";
import { useState } from "react";
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { useUIStore } from "@/stores/ui-store";
import type { GNS3Controller } from "@/types/gns3";
import { AddControllerDialog } from "./add-controller-dialog";
import { ControllerLoginDialog } from "./controller-login-dialog";

export function ControllerSelectionView() {
	const navigate = useNavigate();
	const {
		controllers,
		activeControllerId,
		isControllerAuthenticated,
		removeController,
		addController,
		theme,
		toggleTheme,
	} = useUIStore();

	const [searchQuery, setSearchQuery] = useState("");
	const [addDialogOpen, setAddDialogOpen] = useState(false);
	const [controllerToEdit, setControllerToEdit] =
		useState<GNS3Controller | null>(null);
	const [controllerToLogin, setControllerToLogin] =
		useState<GNS3Controller | null>(null);
	const [controllerToDelete, setControllerToDelete] =
		useState<GNS3Controller | null>(null);

	const activeController = controllers.find((c) => c.id === activeControllerId);

	const filteredControllers = controllers.filter((c) => {
		const q = searchQuery.toLowerCase().trim();
		if (!q) return true;
		return Boolean(
			c.name.toLowerCase().includes(q) ||
				c.url.toLowerCase().includes(q) ||
				c.version?.toLowerCase().includes(q),
		);
	});

	const handleAddLocalPreset = () => {
		const newCtrl = addController({
			name: "Local GNS3 Server",
			url: "http://127.0.0.1:3080",
			status: "disconnected",
		});
		setControllerToLogin(newCtrl);
	};

	const handleDeleteConfirm = () => {
		if (controllerToDelete) {
			removeController(controllerToDelete.id);
			setControllerToDelete(null);
		}
	};

	return (
		<div className="min-h-screen w-full bg-background flex flex-col p-4 sm:p-8 max-w-6xl mx-auto space-y-6 animate-in fade-in duration-200">
			{/* Top Branding & Actions Bar */}
			<div className="flex items-center justify-between border-b border-border/60 pb-5">
				<div className="flex items-center gap-3">
					<div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shadow-xs">
						<Network className="w-5 h-5" />
					</div>
					<div>
						<h1 className="text-xl font-bold tracking-tight text-foreground flex items-center gap-2">
							<span>GNS3 Web UI</span>
							<Badge variant="outline" className="text-[10px] font-mono">
								v3
							</Badge>
						</h1>
						<p className="text-xs text-muted-foreground">
							Select a GNS3 Controller to manage your network topologies.
						</p>
					</div>
				</div>

				<div className="flex items-center gap-2">
					<Button
						variant="outline"
						size="icon-sm"
						onClick={toggleTheme}
						title="Toggle Theme"
						className="h-8 w-8 text-muted-foreground hover:text-foreground"
					>
						{theme === "dark" ? (
							<Sun className="w-4 h-4" />
						) : (
							<Moon className="w-4 h-4" />
						)}
					</Button>
					<Button
						size="sm"
						onClick={() => {
							setControllerToEdit(null);
							setAddDialogOpen(true);
						}}
						className="gap-1.5 text-xs h-8"
					>
						<Plus className="w-3.5 h-3.5" />
						<span>Add Controller</span>
					</Button>
				</div>
			</div>

			{/* Active Controller Resume Banner */}
			{activeController && isControllerAuthenticated && (
				<div className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 flex items-center justify-between flex-wrap gap-3">
					<div className="flex items-center gap-3">
						<div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-500 flex items-center justify-center">
							<CheckCircle2 className="w-4 h-4" />
						</div>
						<div>
							<div className="flex items-center gap-2">
								<span className="font-semibold text-xs text-foreground">
									{activeController.name}
								</span>
								<Badge
									variant="outline"
									className="text-[10px] font-mono border-emerald-500/30 text-emerald-600 dark:text-emerald-400 bg-emerald-500/10"
								>
									Connected
								</Badge>
							</div>
							<span className="text-[11px] font-mono text-muted-foreground">
								{activeController.url}
							</span>
						</div>
					</div>

					<Button
						size="sm"
						onClick={() => navigate({ to: "/projects" })}
						className="gap-1.5 text-xs h-8 bg-emerald-600 hover:bg-emerald-700 text-white"
					>
						<span>Open Dashboard</span>
						<ArrowRight className="w-3.5 h-3.5" />
					</Button>
				</div>
			)}

			{/* Search Filter when controllers exist */}
			{controllers.length > 0 && (
				<div className="flex items-center justify-between gap-4">
					<Input
						placeholder="Filter controllers by name or URL..."
						value={searchQuery}
						onChange={(e) => setSearchQuery(e.target.value)}
						className="max-w-xs h-8 text-xs"
					/>
					<span className="text-xs text-muted-foreground">
						{controllers.length}{" "}
						{controllers.length === 1 ? "Controller" : "Controllers"} configured
					</span>
				</div>
			)}

			{/* Controllers Table */}
			{controllers.length === 0 ? (
				<div className="rounded-xl border border-dashed border-border/80 p-12 flex flex-col items-center justify-center text-center space-y-4 bg-muted/10">
					<div className="w-12 h-12 rounded-xl bg-muted/60 flex items-center justify-center text-muted-foreground">
						<Server className="w-6 h-6 stroke-1" />
					</div>
					<div className="space-y-1 max-w-sm">
						<h3 className="font-semibold text-sm text-foreground">
							No Controllers Configured
						</h3>
						<p className="text-xs text-muted-foreground leading-relaxed">
							Connect to your local GNS3 server instance or specify a remote
							controller endpoint.
						</p>
					</div>
					<div className="flex items-center gap-2 pt-2">
						<Button
							size="sm"
							onClick={handleAddLocalPreset}
							className="gap-1.5 text-xs h-8"
						>
							<HardDrive className="w-3.5 h-3.5" />
							<span>Add Local (127.0.0.1:3080)</span>
						</Button>
						<Button
							variant="outline"
							size="sm"
							onClick={() => {
								setControllerToEdit(null);
								setAddDialogOpen(true);
							}}
							className="gap-1.5 text-xs h-8"
						>
							<Plus className="w-3.5 h-3.5" />
							<span>Custom Server</span>
						</Button>
					</div>
				</div>
			) : (
				<div className="overflow-hidden rounded-xl border border-border/70 bg-card shadow-xs">
					<Table>
						<TableHeader className="bg-muted/40">
							<TableRow>
								<TableHead className="text-xs font-semibold text-muted-foreground">
									Controller
								</TableHead>
								<TableHead className="text-xs font-semibold text-muted-foreground">
									Endpoint URL
								</TableHead>
								<TableHead className="text-xs font-semibold text-muted-foreground">
									Server Version
								</TableHead>
								<TableHead className="text-xs font-semibold text-muted-foreground">
									Last Connected
								</TableHead>
								<TableHead className="text-right text-xs font-semibold text-muted-foreground">
									Actions
								</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{filteredControllers.length === 0 ? (
								<TableRow>
									<TableCell
										colSpan={5}
										className="h-28 text-center text-xs text-muted-foreground"
									>
										No controllers match your search query.
									</TableCell>
								</TableRow>
							) : (
								filteredControllers.map((controller) => {
									const isActive =
										activeControllerId === controller.id &&
										isControllerAuthenticated;

									return (
										<TableRow
											key={controller.id}
											className="hover:bg-muted/40 transition-colors"
										>
											<TableCell className="py-3">
												<div className="flex items-center gap-3">
													<div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0">
														<Server className="w-4 h-4" />
													</div>
													<div className="flex flex-col min-w-0">
														<div className="flex items-center gap-1.5">
															<span className="font-semibold text-xs text-foreground truncate">
																{controller.name}
															</span>
															{isActive && (
																<Badge
																	variant="secondary"
																	className="text-[9px] px-1 py-0 h-4 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
																>
																	Active
																</Badge>
															)}
														</div>
														<span className="text-[10px] text-muted-foreground font-mono truncate">
															ID: {controller.id}
														</span>
													</div>
												</div>
											</TableCell>

											<TableCell className="font-mono text-xs text-muted-foreground">
												{controller.url}
											</TableCell>

											<TableCell>
												{controller.version ? (
													<Badge
														variant="outline"
														className="text-[10px] font-mono"
													>
														GNS3 v{controller.version}
													</Badge>
												) : (
													<span className="text-xs text-muted-foreground italic">
														Not Connected
													</span>
												)}
											</TableCell>

											<TableCell className="text-xs text-muted-foreground">
												{controller.last_connected_at
													? new Date(
															controller.last_connected_at,
														).toLocaleString()
													: "Never"}
											</TableCell>

											<TableCell className="text-right">
												<div className="flex items-center justify-end gap-1.5">
													<Button
														size="sm"
														variant={isActive ? "secondary" : "default"}
														onClick={() => setControllerToLogin(controller)}
														className="h-7 px-2.5 text-xs gap-1"
													>
														<LogIn className="w-3 h-3" />
														<span>{isActive ? "Reconnect" : "Select"}</span>
													</Button>

													<Button
														size="icon-xs"
														variant="ghost"
														onClick={() => {
															setControllerToEdit(controller);
															setAddDialogOpen(true);
														}}
														title="Edit Controller"
														className="h-7 w-7 text-muted-foreground hover:text-foreground"
													>
														<Edit className="w-3.5 h-3.5" />
													</Button>

													<Button
														size="icon-xs"
														variant="ghost"
														onClick={() => setControllerToDelete(controller)}
														title="Delete Controller"
														className="h-7 w-7 text-destructive hover:bg-destructive/10"
													>
														<Trash2 className="w-3.5 h-3.5" />
													</Button>
												</div>
											</TableCell>
										</TableRow>
									);
								})
							)}
						</TableBody>
					</Table>
				</div>
			)}

			{/* Add / Edit Controller Dialog */}
			<AddControllerDialog
				open={addDialogOpen}
				onOpenChange={setAddDialogOpen}
				controllerToEdit={controllerToEdit}
				onSaved={(savedCtrl) => {
					// Open login dialog right after adding
					setControllerToLogin(savedCtrl);
				}}
			/>

			{/* Controller Login Dialog */}
			<ControllerLoginDialog
				controller={controllerToLogin}
				open={Boolean(controllerToLogin)}
				onOpenChange={(open) => !open && setControllerToLogin(null)}
				onSuccess={() => {
					setControllerToLogin(null);
					navigate({ to: "/projects" });
				}}
			/>

			{/* Delete Confirmation Dialog */}
			<AlertDialog
				open={Boolean(controllerToDelete)}
				onOpenChange={(open) => !open && setControllerToDelete(null)}
			>
				<AlertDialogContent>
					<AlertDialogHeader>
						<AlertDialogTitle>Delete Controller</AlertDialogTitle>
						<AlertDialogDescription>
							Are you sure you want to remove &quot;{controllerToDelete?.name}
							&quot; ({controllerToDelete?.url}) from your saved controllers?
						</AlertDialogDescription>
					</AlertDialogHeader>
					<AlertDialogFooter>
						<AlertDialogCancel>Cancel</AlertDialogCancel>
						<AlertDialogAction
							onClick={handleDeleteConfirm}
							className="bg-destructive hover:bg-destructive/90 text-destructive-foreground"
						>
							Delete Controller
						</AlertDialogAction>
					</AlertDialogFooter>
				</AlertDialogContent>
			</AlertDialog>
		</div>
	);
}
