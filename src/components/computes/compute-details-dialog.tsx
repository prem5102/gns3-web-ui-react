import {
	Activity,
	AlertCircle,
	CheckCircle2,
	Cpu,
	HardDrive,
	Info,
	Link2,
	Server,
	Unlink,
	XCircle,
	Zap,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Compute } from "@/types/gns3";

export interface ComputeDetailsDialogProps {
	compute: Compute | null;
	open: boolean;
	onOpenChange: (open: boolean) => void;
	onConnect?: (computeId: string) => void;
	onDisconnect?: (computeId: string) => void;
	isConnecting?: boolean;
	isDisconnecting?: boolean;
}

function formatBytes(bytes?: number): string {
	if (!bytes || bytes <= 0) return "N/A";
	const units = ["B", "KB", "MB", "GB", "TB"];
	let size = bytes;
	let unitIndex = 0;
	while (size >= 1024 && unitIndex < units.length - 1) {
		size /= 1024;
		unitIndex++;
	}
	return `${size.toFixed(1)} ${units[unitIndex]}`;
}

export function ComputeDetailsDialog({
	compute,
	open,
	onOpenChange,
	onConnect,
	onDisconnect,
	isConnecting,
	isDisconnecting,
}: ComputeDetailsDialogProps) {
	if (!compute) return null;

	const isController = compute.is_controller || compute.compute_id === "local";
	const capabilities = compute.capabilities;
	const nodeTypes = capabilities?.node_types ?? [];

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-[620px] p-0 overflow-hidden border-border bg-card shadow-2xl">
				<DialogHeader className="sr-only">
					<DialogTitle>
						{compute.name || compute.compute_id} Details
					</DialogTitle>
					<DialogDescription>
						Compute node specifications, hypervisors, and resource usage.
					</DialogDescription>
				</DialogHeader>

				{/* Dialog Top Header */}
				<div className="bg-muted/40 border-b border-border p-5">
					<div className="flex items-start justify-between gap-4">
						<div className="flex items-center gap-3.5">
							<div className="w-10 h-10 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0">
								<Server className="w-5 h-5" />
							</div>
							<div>
								<div className="flex items-center gap-2 flex-wrap">
									<h2 className="text-base font-bold text-foreground">
										{compute.name || compute.compute_id}
									</h2>
									<Badge
										variant={compute.connected ? "secondary" : "destructive"}
										className={
											compute.connected
												? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20 text-[10px] gap-1 px-1.5 py-0.5"
												: "bg-destructive/10 text-destructive border-destructive/20 text-[10px] gap-1 px-1.5 py-0.5"
										}
									>
										<span
											className={`w-1.5 h-1.5 rounded-full ${compute.connected ? "bg-emerald-500" : "bg-destructive"}`}
										/>
										{compute.connected ? "Connected" : "Disconnected"}
									</Badge>
									<Badge
										variant="outline"
										className="text-[10px] font-mono text-muted-foreground"
									>
										{isController ? "Primary Controller" : "Remote Compute"}
									</Badge>
								</div>
								<p className="text-xs text-muted-foreground font-mono mt-0.5">
									{compute.protocol}://{compute.host}:{compute.port}
								</p>
							</div>
						</div>
					</div>
				</div>

				{/* Error Alert if any */}
				{compute.last_error && (
					<div className="mx-5 mt-4 p-3 rounded-md bg-destructive/10 border border-destructive/20 text-destructive text-xs flex items-start gap-2">
						<AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
						<div className="flex-1">
							<span className="font-semibold">Last Connection Error: </span>
							<span>{compute.last_error}</span>
						</div>
					</div>
				)}

				{/* Tabs Navigation */}
				<Tabs defaultValue="overview" className="w-full">
					<div className="px-5 pt-3 border-b border-border">
						<TabsList className="bg-transparent h-9 p-0 gap-4">
							<TabsTrigger
								value="overview"
								className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-1 pb-2 text-xs"
							>
								Overview & Hardware
							</TabsTrigger>
							<TabsTrigger
								value="capabilities"
								className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-1 pb-2 text-xs"
							>
								Capabilities & Emulators
							</TabsTrigger>
							<TabsTrigger
								value="resources"
								className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-1 pb-2 text-xs"
							>
								Resource Usage
							</TabsTrigger>
						</TabsList>
					</div>

					{/* Overview Tab */}
					<TabsContent
						value="overview"
						className="p-5 space-y-4 max-h-[340px] overflow-y-auto m-0"
					>
						<div className="grid grid-cols-2 gap-3 text-xs">
							<div className="p-3 rounded-lg border border-border/70 bg-muted/20 flex flex-col gap-1">
								<span className="text-[11px] text-muted-foreground">
									Compute ID
								</span>
								<span className="font-mono font-semibold text-foreground truncate">
									{compute.compute_id}
								</span>
							</div>

							<div className="p-3 rounded-lg border border-border/70 bg-muted/20 flex flex-col gap-1">
								<span className="text-[11px] text-muted-foreground">
									Platform / OS
								</span>
								<span className="font-semibold text-foreground truncate">
									{capabilities?.platform || "Linux"}
									{capabilities?.version ? ` (${capabilities.version})` : ""}
								</span>
							</div>

							<div className="p-3 rounded-lg border border-border/70 bg-muted/20 flex flex-col gap-1">
								<span className="text-[11px] text-muted-foreground flex items-center gap-1.5">
									<Cpu className="w-3.5 h-3.5 text-primary" /> CPU Cores
								</span>
								<span className="font-semibold text-foreground font-mono">
									{capabilities?.cpus ?? compute.cpu_count ?? "N/A"} Cores
								</span>
							</div>

							<div className="p-3 rounded-lg border border-border/70 bg-muted/20 flex flex-col gap-1">
								<span className="text-[11px] text-muted-foreground flex items-center gap-1.5">
									<Activity className="w-3.5 h-3.5 text-blue-500" /> Total RAM
								</span>
								<span className="font-semibold text-foreground font-mono">
									{formatBytes(capabilities?.memory ?? compute.memory_total)}
								</span>
							</div>

							<div className="p-3 rounded-lg border border-border/70 bg-muted/20 flex flex-col gap-1">
								<span className="text-[11px] text-muted-foreground flex items-center gap-1.5">
									<HardDrive className="w-3.5 h-3.5 text-amber-500" /> Total
									Storage
								</span>
								<span className="font-semibold text-foreground font-mono">
									{formatBytes(capabilities?.disk_size ?? compute.disk_total)}
								</span>
							</div>

							<div className="p-3 rounded-lg border border-border/70 bg-muted/20 flex flex-col gap-1">
								<span className="text-[11px] text-muted-foreground flex items-center gap-1.5">
									<Zap className="w-3.5 h-3.5 text-emerald-500" /> KVM
									Acceleration
								</span>
								<span className="font-semibold text-foreground flex items-center gap-1.5">
									{capabilities?.kvm ? (
										<span className="text-emerald-500 flex items-center gap-1">
											<CheckCircle2 className="w-3.5 h-3.5" /> Hardware Assisted
										</span>
									) : (
										<span className="text-muted-foreground flex items-center gap-1">
											<XCircle className="w-3.5 h-3.5" /> Not Available
										</span>
									)}
								</span>
							</div>
						</div>
					</TabsContent>

					{/* Capabilities Tab */}
					<TabsContent
						value="capabilities"
						className="p-5 space-y-4 max-h-[340px] overflow-y-auto m-0"
					>
						<div>
							<h4 className="text-xs font-semibold text-foreground mb-2">
								Supported Node Types
							</h4>
							{nodeTypes.length > 0 ? (
								<div className="flex flex-wrap gap-1.5">
									{nodeTypes.map((type) => (
										<Badge
											key={type}
											variant="secondary"
											className="font-mono text-xs px-2 py-0.5 uppercase"
										>
											{type}
										</Badge>
									))}
								</div>
							) : (
								<p className="text-xs text-muted-foreground italic">
									No node types reported by this compute daemon.
								</p>
							)}
						</div>

						<div className="space-y-2 pt-2">
							<h4 className="text-xs font-semibold text-foreground">
								Hypervisors & Runtime Engines
							</h4>
							<div className="grid grid-cols-2 gap-2.5 text-xs">
								<div className="p-2.5 rounded border border-border/60 bg-muted/20 flex flex-col gap-0.5">
									<span className="font-semibold text-foreground">QEMU</span>
									<span className="text-[11px] text-muted-foreground">
										Version: {capabilities?.qemu?.version || "Standard"}
									</span>
									<span className="text-[10px] text-muted-foreground">
										KVM: {capabilities?.qemu?.kvm ? "Enabled" : "Disabled"}
									</span>
								</div>

								<div className="p-2.5 rounded border border-border/60 bg-muted/20 flex flex-col gap-0.5">
									<span className="font-semibold text-foreground">Docker</span>
									<span className="text-[11px] text-muted-foreground">
										Version: {capabilities?.docker?.version || "Installed"}
									</span>
									<span className="text-[10px] text-muted-foreground">
										Daemon:{" "}
										{capabilities?.docker?.running !== false
											? "Running"
											: "Stopped"}
									</span>
								</div>

								<div className="p-2.5 rounded border border-border/60 bg-muted/20 flex flex-col gap-0.5">
									<span className="font-semibold text-foreground">
										Cisco IOU
									</span>
									<span className="text-[11px] text-muted-foreground">
										Installed:{" "}
										{capabilities?.iou?.installed ? "Yes" : "Optional"}
									</span>
									<span className="text-[10px] text-muted-foreground">
										License:{" "}
										{capabilities?.iou?.license_valid
											? "Valid"
											: "Not Verified"}
									</span>
								</div>

								<div className="p-2.5 rounded border border-border/60 bg-muted/20 flex flex-col gap-0.5">
									<span className="font-semibold text-foreground">
										Dynamips
									</span>
									<span className="text-[11px] text-muted-foreground">
										Version: {capabilities?.dynamips?.version || "Supported"}
									</span>
									<span className="text-[10px] text-muted-foreground">
										Cisco 7200/3700/2600 Emulation
									</span>
								</div>
							</div>
						</div>
					</TabsContent>

					{/* Resource Usage Tab */}
					<TabsContent
						value="resources"
						className="p-5 space-y-4 max-h-[340px] overflow-y-auto m-0"
					>
						{!compute.connected ? (
							<div className="text-center py-8 text-xs text-muted-foreground">
								<Info className="w-6 h-6 mx-auto mb-2 text-muted-foreground/60" />
								Compute node is currently disconnected. Live metrics are
								unavailable.
							</div>
						) : (
							<div className="space-y-4 text-xs">
								{/* CPU Bar */}
								<div className="space-y-1.5">
									<div className="flex justify-between font-medium">
										<span className="flex items-center gap-1.5 text-muted-foreground">
											<Cpu className="w-3.5 h-3.5 text-primary" /> CPU Usage
										</span>
										<span className="font-mono text-foreground font-semibold">
											{compute.cpu_usage_percent ?? 0}%
										</span>
									</div>
									<div className="h-2 w-full bg-muted rounded-full overflow-hidden">
										<div
											className="h-full bg-primary transition-all duration-300"
											style={{
												width: `${Math.min(100, Math.max(0, compute.cpu_usage_percent ?? 0))}%`,
											}}
										/>
									</div>
								</div>

								{/* RAM Bar */}
								<div className="space-y-1.5">
									<div className="flex justify-between font-medium">
										<span className="flex items-center gap-1.5 text-muted-foreground">
											<Activity className="w-3.5 h-3.5 text-blue-500" /> Memory
											Usage
										</span>
										<span className="font-mono text-foreground font-semibold">
											{compute.memory_usage_percent ?? 0}%
										</span>
									</div>
									<div className="h-2 w-full bg-muted rounded-full overflow-hidden">
										<div
											className="h-full bg-blue-500 transition-all duration-300"
											style={{
												width: `${Math.min(100, Math.max(0, compute.memory_usage_percent ?? 0))}%`,
											}}
										/>
									</div>
								</div>

								{/* Disk Bar */}
								<div className="space-y-1.5">
									<div className="flex justify-between font-medium">
										<span className="flex items-center gap-1.5 text-muted-foreground">
											<HardDrive className="w-3.5 h-3.5 text-amber-500" /> Disk
											Usage
										</span>
										<span className="font-mono text-foreground font-semibold">
											{compute.disk_usage_percent ?? 0}%
										</span>
									</div>
									<div className="h-2 w-full bg-muted rounded-full overflow-hidden">
										<div
											className="h-full bg-amber-500 transition-all duration-300"
											style={{
												width: `${Math.min(100, Math.max(0, compute.disk_usage_percent ?? 0))}%`,
											}}
										/>
									</div>
								</div>
							</div>
						)}
					</TabsContent>
				</Tabs>

				{/* Dialog Footer Actions */}
				<div className="border-t border-border p-4 bg-muted/20 flex items-center justify-between">
					<div>
						{!isController &&
							(compute.connected ? (
								<Button
									variant="outline"
									size="sm"
									onClick={() => onDisconnect?.(compute.compute_id)}
									disabled={isDisconnecting}
									className="text-amber-500 hover:text-amber-600 gap-1.5 text-xs h-8"
								>
									<Unlink className="w-3.5 h-3.5" />
									{isDisconnecting ? "Disconnecting..." : "Disconnect Compute"}
								</Button>
							) : (
								<Button
									variant="default"
									size="sm"
									onClick={() => onConnect?.(compute.compute_id)}
									disabled={isConnecting}
									className="gap-1.5 text-xs h-8"
								>
									<Link2 className="w-3.5 h-3.5" />
									{isConnecting ? "Connecting..." : "Connect Compute"}
								</Button>
							))}
					</div>
					<Button
						variant="outline"
						size="sm"
						onClick={() => onOpenChange(false)}
						className="text-xs h-8"
					>
						Close
					</Button>
				</div>
			</DialogContent>
		</Dialog>
	);
}
