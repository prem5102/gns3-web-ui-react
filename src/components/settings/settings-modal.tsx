import { useNavigate } from "@tanstack/react-router";
import {
	AlertCircle,
	ArrowLeftRight,
	Check,
	Moon,
	RefreshCw,
	Server,
	Sun,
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
	useControllerMe,
	useControllerVersion,
} from "@/features/controller/use-controller";
import { gns3Api } from "@/lib/gns3-api";
import { useUIStore } from "@/stores/ui-store";

export function SettingsModal() {
	const navigate = useNavigate();
	const {
		settingsModalOpen,
		setSettingsModalOpen,
		getActiveController,
		updateController,
		disconnectController,
		addEvent,
		theme,
		setTheme,
	} = useUIStore();

	const activeController = getActiveController();

	const [name, setName] = useState(activeController?.name || "");
	const [url, setUrl] = useState(
		activeController?.url || "http://127.0.0.1:3080",
	);
	const [username, setUsername] = useState(activeController?.username || "");
	const [password, setPassword] = useState(activeController?.password || "");
	const [testing, setTesting] = useState(false);
	const [testResult, setTestResult] = useState<{
		success: boolean;
		message: string;
		version?: string;
	} | null>(null);

	const { refetch: refetchVersion } = useControllerVersion();
	const { refetch: refetchMe } = useControllerMe();

	useEffect(() => {
		if (settingsModalOpen && activeController) {
			setName(activeController.name);
			setUrl(activeController.url);
			setUsername(activeController.username || "");
			setPassword(activeController.password || "");
			setTestResult(null);
		}
	}, [settingsModalOpen, activeController]);

	const handleTestAndSave = async () => {
		if (!activeController) return;

		setTesting(true);
		setTestResult(null);

		const cleanUrl = url.trim().replace(/\/+$/, "");
		const cleanUser = username.trim();
		const cleanPass = password;

		try {
			// Update API client baseUrl
			gns3Api.setConfig({ baseUrl: cleanUrl });

			let authToken: string | null = null;
			let refreshToken: string | null = null;

			// Authenticate only if credentials are provided
			if (cleanUser && cleanPass) {
				const loginRes = await gns3Api.login(cleanUser, cleanPass);
				authToken = loginRes.access_token;
				refreshToken = loginRes.refresh_token || null;
			}

			// Validate connection by querying server version
			const ver = await gns3Api.getVersion();

			setTestResult({
				success: true,
				message: "Successfully connected to GNS3 Controller!",
				version: ver.version,
			});

			updateController(activeController.id, {
				name: name.trim() || activeController.name,
				url: cleanUrl,
				username: cleanUser || undefined,
				password: cleanPass || undefined,
				authToken,
				refreshToken,
				version: ver.version,
				status: "connected",
				last_connected_at: new Date().toISOString(),
			});

			addEvent({
				level: "success",
				message: `Controller updated: ${cleanUrl} (v${ver.version})`,
				source: "Settings",
			});

			refetchVersion();
			if (cleanUser) {
				refetchMe();
			}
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

	const handleSwitchController = () => {
		setSettingsModalOpen(false);
		disconnectController();
		navigate({ to: "/" });
	};

	return (
		<Dialog open={settingsModalOpen} onOpenChange={setSettingsModalOpen}>
			<DialogContent className="sm:max-w-md">
				<DialogHeader>
					<DialogTitle>Settings & Preferences</DialogTitle>
					<DialogDescription>
						Configure appearance and active GNS3 Controller server settings.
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

					{/* Active Controller Info & Switching */}
					{activeController ? (
						<div className="flex flex-col space-y-3">
							<div className="flex items-center justify-between">
								<Label className="text-xs font-semibold text-foreground flex items-center gap-1.5">
									<Server className="w-3.5 h-3.5 text-primary" />
									<span>Active Controller: {activeController.name}</span>
								</Label>
								<Button
									type="button"
									variant="outline"
									size="xs"
									onClick={handleSwitchController}
									className="h-6 text-[11px] gap-1 text-primary"
								>
									<ArrowLeftRight className="w-3 h-3" />
									<span>Switch</span>
								</Button>
							</div>

							<div className="flex flex-col space-y-1.5">
								<Label htmlFor="ctrl-name-input" className="text-xs">
									Display Name
								</Label>
								<Input
									id="ctrl-name-input"
									value={name}
									onChange={(e) => setName(e.target.value)}
									className="h-8 text-xs"
								/>
							</div>

							<div className="flex flex-col space-y-1.5">
								<Label htmlFor="ctrl-url-input" className="text-xs">
									Server URL
								</Label>
								<Input
									id="ctrl-url-input"
									value={url}
									onChange={(e) => setUrl(e.target.value)}
									placeholder="http://127.0.0.1:3080"
									className="h-8 font-mono text-xs"
								/>
							</div>

							<div className="grid grid-cols-2 gap-3">
								<div className="flex flex-col space-y-1.5">
									<Label htmlFor="ctrl-user-input" className="text-xs">
										Username (Optional)
									</Label>
									<Input
										id="ctrl-user-input"
										value={username}
										onChange={(e) => setUsername(e.target.value)}
										placeholder="Optional"
										className="h-8 text-xs"
									/>
								</div>

								<div className="flex flex-col space-y-1.5">
									<Label htmlFor="ctrl-pass-input" className="text-xs">
										Password (Optional)
									</Label>
									<Input
										id="ctrl-pass-input"
										type="password"
										value={password}
										onChange={(e) => setPassword(e.target.value)}
										placeholder="Optional"
										className="h-8 text-xs"
									/>
								</div>
							</div>
						</div>
					) : (
						<div className="text-center py-4 text-muted-foreground text-xs">
							No active controller selected.
						</div>
					)}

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
										Server Version: GNS3 v{testResult.version}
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
						Close
					</Button>
					{activeController && (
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
									<span>Connecting...</span>
								</>
							) : (
								<span>Save & Reconnect</span>
							)}
						</Button>
					)}
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
