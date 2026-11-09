import {
	AlertCircle,
	Check,
	Moon,
	Plus,
	RefreshCw,
	Server,
	Sun,
	Trash2,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import {
	useControllerMe,
	useControllerVersion,
} from "@/features/controller/use-controller";
import { gns3Api } from "@/lib/gns3-api";
import { useUIStore } from "@/stores/ui-store";

export function SettingsModal() {
	const {
		settingsModalOpen,
		setSettingsModalOpen,
		controllerUrl,
		controllerUsername,
		controllerPassword,
		controllers,
		activeControllerId,
		setActiveController,
		addController,
		removeController,
		setControllerConfig,
		addEvent,
		theme,
		setTheme,
	} = useUIStore();

	const [url, setUrl] = useState(controllerUrl);
	const [username, setUsername] = useState(controllerUsername);
	const [password, setPassword] = useState(controllerPassword || "");
	const [controllerName, setControllerName] = useState("");
	const [isAddingNew, setIsAddingNew] = useState(false);
	const [testing, setTesting] = useState(false);
	const [testResult, setTestResult] = useState<{
		success: boolean;
		message: string;
		version?: string;
	} | null>(null);

	const { refetch: refetchVersion } = useControllerVersion();
	const { refetch: refetchMe } = useControllerMe();

	// Sync local form state whenever the active controller or modal opens
	useEffect(() => {
		if (settingsModalOpen) {
			const active = controllers.find((c) => c.id === activeControllerId);
			setUrl(active?.url || controllerUrl);
			setUsername(active?.username || controllerUsername);
			setPassword(active?.password || controllerPassword || "");
			setTestResult(null);
			setIsAddingNew(false);
		}
	}, [
		settingsModalOpen,
		activeControllerId,
		controllers,
		controllerUrl,
		controllerUsername,
		controllerPassword,
	]);

	const handleSelectController = (id: string) => {
		setActiveController(id);
		const selected = controllers.find((c) => c.id === id);
		if (selected) {
			setUrl(selected.url);
			setUsername(selected.username || "");
			setPassword(selected.password || "");
			setTestResult(null);
		}
	};

	const handleTestAndSave = async () => {
		setTesting(true);
		setTestResult(null);

		try {
			// Configure API client with URL
			gns3Api.setConfig({ baseUrl: url });

			// Authenticate if credentials are provided
			if (username.trim() && password) {
				await gns3Api.login(username.trim(), password);
			}

			// Fetch version to confirm connection
			const ver = await gns3Api.getVersion();

			setTestResult({
				success: true,
				message: "Successfully connected to GNS3 Controller!",
				version: ver.version,
			});

			if (isAddingNew && controllerName.trim()) {
				const newId = `ctrl-${Date.now()}`;
				addController({
					id: newId,
					name: controllerName.trim(),
					url,
					username: username.trim(),
					password,
					is_active: true,
					status: "connected",
					version: ver.version,
				});
				setActiveController(newId);
				setIsAddingNew(false);
				setControllerName("");
			} else {
				setControllerConfig(url, username.trim(), password);
			}

			addEvent({
				level: "success",
				message: `Controller updated: ${url} (GNS3 ${ver.version})`,
				source: "Settings",
			});

			refetchVersion();
			refetchMe();
		} catch (err: unknown) {
			const msg = (err as Error).message || "Connection failed";
			setTestResult({
				success: false,
				message: msg,
			});
			addEvent({
				level: "error",
				message: `Controller connection failed: ${msg}`,
				source: "Settings",
			});
		} finally {
			setTesting(false);
		}
	};

	return (
		<Dialog open={settingsModalOpen} onOpenChange={setSettingsModalOpen}>
			<DialogContent className="sm:max-w-lg">
				<DialogHeader>
					<DialogTitle>Settings & Controller Profiles</DialogTitle>
					<DialogDescription>
						Configure application appearance and manage remote or local GNS3
						controllers.
					</DialogDescription>
				</DialogHeader>

				<div className="flex flex-col space-y-4 py-2 text-xs">
					{/* Theme Appearance */}
					<div className="flex flex-col space-y-1.5 pb-2 border-b border-border/70">
						<Label className="text-xs font-semibold text-foreground">
							Theme Appearance
						</Label>
						<div className="grid grid-cols-2 gap-2">
							<Button
								type="button"
								variant={theme === "dark" ? "default" : "outline"}
								size="sm"
								onClick={() => setTheme("dark")}
								className="flex items-center justify-center gap-2 h-8 text-xs font-medium"
							>
								<Moon className="w-3.5 h-3.5" />
								<span>Dark Mode</span>
							</Button>
							<Button
								type="button"
								variant={theme === "light" ? "default" : "outline"}
								size="sm"
								onClick={() => setTheme("light")}
								className="flex items-center justify-center gap-2 h-8 text-xs font-medium"
							>
								<Sun className="w-3.5 h-3.5" />
								<span>Light Mode</span>
							</Button>
						</div>
					</div>

					{/* Controller Selection & Management */}
					<div className="flex flex-col space-y-2">
						<div className="flex items-center justify-between">
							<Label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
								<Server className="w-3.5 h-3.5 text-primary" />
								<span>GNS3 Controller Profile</span>
							</Label>
							<Button
								type="button"
								variant="ghost"
								size="xs"
								onClick={() => {
									setIsAddingNew(!isAddingNew);
									if (!isAddingNew) {
										setControllerName("");
										setUrl("");
										setUsername("");
										setPassword("");
									}
								}}
								className="h-6 text-[11px] gap-1"
							>
								<Plus className="w-3 h-3" />
								<span>{isAddingNew ? "Cancel" : "Add Profile"}</span>
							</Button>
						</div>

						{!isAddingNew ? (
							<div className="flex items-center gap-2">
								<Select
									value={activeControllerId}
									onValueChange={handleSelectController}
								>
									<SelectTrigger className="h-8 text-xs flex-1">
										<SelectValue placeholder="Select Controller Profile" />
									</SelectTrigger>
									<SelectContent>
										{controllers.map((ctrl) => (
											<SelectItem key={ctrl.id} value={ctrl.id}>
												{ctrl.name} ({ctrl.url})
											</SelectItem>
										))}
									</SelectContent>
								</Select>
								{controllers.length > 1 && (
									<Button
										type="button"
										variant="ghost"
										size="icon-xs"
										title="Delete this profile"
										onClick={() => removeController(activeControllerId)}
										className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
									>
										<Trash2 className="w-3.5 h-3.5" />
									</Button>
								)}
							</div>
						) : (
							<div className="flex flex-col space-y-1">
								<Label htmlFor="ctrl-name" className="text-[11px]">
									Profile Name
								</Label>
								<Input
									id="ctrl-name"
									value={controllerName}
									onChange={(e) => setControllerName(e.target.value)}
									placeholder="e.g. Remote Lab Server"
									className="h-8 text-xs"
								/>
							</div>
						)}
					</div>

					{/* Connection Details */}
					<div className="flex flex-col space-y-1.5">
						<Label htmlFor="ctrl-url" className="text-xs">
							Endpoint URL or Proxy Path
						</Label>
						<Input
							id="ctrl-url"
							value={url}
							onChange={(e) => setUrl(e.target.value)}
							placeholder="e.g. /api/gns3 or http://192.168.1.100:3080"
							className="h-8 font-mono text-xs"
						/>
						<span className="text-[10px] text-muted-foreground">
							Enter full host/port URL or use{" "}
							<code className="bg-muted px-1 py-0.5 rounded">/api/gns3</code>{" "}
							for local reverse proxy.
						</span>
					</div>

					<div className="grid grid-cols-2 gap-3">
						<div className="flex flex-col space-y-1.5">
							<Label htmlFor="ctrl-user" className="text-xs">
								Username (Optional)
							</Label>
							<Input
								id="ctrl-user"
								value={username}
								onChange={(e) => setUsername(e.target.value)}
								placeholder="Username"
								className="h-8 text-xs"
							/>
						</div>

						<div className="flex flex-col space-y-1.5">
							<Label htmlFor="ctrl-pass" className="text-xs">
								Password (Optional)
							</Label>
							<Input
								id="ctrl-pass"
								type="password"
								value={password}
								onChange={(e) => setPassword(e.target.value)}
								placeholder="Password"
								className="h-8 text-xs"
							/>
						</div>
					</div>

					{testResult && (
						<div
							className={`flex items-start gap-2 p-2.5 rounded-md border text-xs ${
								testResult.success
									? "bg-emerald-500/10 border-emerald-500/30 text-emerald-500"
									: "bg-destructive/10 border-destructive/30 text-destructive"
							}`}
						>
							{testResult.success ? (
								<Check className="w-4 h-4 mt-0.5 shrink-0" />
							) : (
								<AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
							)}
							<div className="flex flex-col">
								<span className="font-semibold">{testResult.message}</span>
								{testResult.version && (
									<span className="text-[11px] font-mono mt-0.5">
										Controller Version: GNS3 {testResult.version}
									</span>
								)}
							</div>
						</div>
					)}
				</div>

				<DialogFooter className="gap-2 sm:gap-0">
					<Button
						type="button"
						variant="outline"
						size="sm"
						onClick={() => setSettingsModalOpen(false)}
						disabled={testing}
						className="h-8 text-xs"
					>
						Cancel
					</Button>
					<Button
						type="button"
						size="sm"
						onClick={handleTestAndSave}
						disabled={testing || !url.trim()}
						className="h-8 text-xs gap-1.5"
					>
						{testing ? (
							<>
								<RefreshCw className="w-3.5 h-3.5 animate-spin" />
								<span>Testing Connection...</span>
							</>
						) : (
							<span>Test & Save</span>
						)}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
