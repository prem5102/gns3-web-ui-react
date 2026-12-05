import { AlertCircle, Lock, LogIn, RefreshCw, Server } from "lucide-react";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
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
import { gns3Api } from "@/lib/gns3-api";
import { useUIStore } from "@/stores/ui-store";
import type { GNS3Controller } from "@/types/gns3";

interface ControllerLoginDialogProps {
	controller: GNS3Controller | null;
	open: boolean;
	onOpenChange: (open: boolean) => void;
	onSuccess: () => void;
}

export function ControllerLoginDialog({
	controller,
	open,
	onOpenChange,
	onSuccess,
}: ControllerLoginDialogProps) {
	const selectController = useUIStore((s) => s.selectController);
	const setControllerAuthenticated = useUIStore(
		(s) => s.setControllerAuthenticated,
	);
	const updateController = useUIStore((s) => s.updateController);
	const addEvent = useUIStore((s) => s.addEvent);

	const [username, setUsername] = useState("");
	const [password, setPassword] = useState("");
	const [isLoading, setIsLoading] = useState(false);
	const [errorMessage, setErrorMessage] = useState<string | null>(null);

	useEffect(() => {
		if (open && controller) {
			setUsername(controller.username || "");
			setPassword(controller.password || "");
			setErrorMessage(null);
			setIsLoading(false);
		}
	}, [open, controller]);

	if (!controller) return null;

	const handleLogin = async (e: React.FormEvent) => {
		e.preventDefault();
		setIsLoading(true);
		setErrorMessage(null);

		const cleanUrl = controller.url.trim().replace(/\/+$/, "");
		const cleanUser = username.trim();
		const cleanPass = password;

		try {
			// Point API client directly to controller URL
			gns3Api.setConfig({
				baseUrl: cleanUrl,
				authToken: null,
			});

			let authToken: string | null = null;
			let refreshToken: string | null = null;

			// If credentials provided, attempt login
			if (cleanUser && cleanPass) {
				const loginRes = await gns3Api.login(cleanUser, cleanPass);
				authToken = loginRes.access_token;
				refreshToken = loginRes.refresh_token || null;
			}

			// Verify connection by querying server version
			const ver = await gns3Api.getVersion();

			// Update controller state
			updateController(controller.id, {
				url: cleanUrl,
				version: ver.version,
				username: cleanUser || undefined,
				password: cleanPass || undefined,
				authToken,
				refreshToken,
				status: "connected",
				last_connected_at: new Date().toISOString(),
			});

			// Mark active and authenticated
			selectController(controller.id);
			setControllerAuthenticated(true);

			addEvent({
				level: "success",
				message: `Connected to ${controller.name} (GNS3 v${ver.version})`,
				source: "Controller",
			});

			onOpenChange(false);
			onSuccess();
		} catch (err: unknown) {
			const errObj = err as Error & { status?: number };
			if (errObj.status === 401) {
				setErrorMessage(
					"This GNS3 server requires authentication. Please enter valid username and password.",
				);
			} else {
				setErrorMessage(
					errObj.message ||
						`Could not connect to GNS3 Controller at ${cleanUrl}. Ensure the GNS3 server is running.`,
				);
			}
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-md">
				<form onSubmit={handleLogin}>
					<DialogHeader>
						<DialogTitle className="flex items-center gap-2">
							<Server className="w-4 h-4 text-primary" />
							<span>Sign In to Controller</span>
						</DialogTitle>
						<DialogDescription>
							Enter credentials to authenticate with this GNS3 controller.
						</DialogDescription>
					</DialogHeader>

					<div className="space-y-4 py-3 text-xs">
						{/* Controller Details Summary */}
						<div className="p-3 rounded-lg border border-border/70 bg-muted/30 flex items-center justify-between">
							<div className="flex flex-col">
								<span className="font-semibold text-foreground text-xs">
									{controller.name}
								</span>
								<span className="font-mono text-[11px] text-muted-foreground mt-0.5">
									{controller.url}
								</span>
							</div>
							<Badge variant="outline" className="text-[10px] font-mono">
								Port 3080
							</Badge>
						</div>

						{/* Credentials */}
						<div className="space-y-3">
							<div className="space-y-1.5">
								<Label htmlFor="login-user" className="text-xs font-semibold">
									Username (Optional)
								</Label>
								<Input
									id="login-user"
									placeholder="Leave empty if server has no auth"
									value={username}
									onChange={(e) => setUsername(e.target.value)}
									className="h-8 text-xs"
									autoFocus
								/>
							</div>

							<div className="space-y-1.5">
								<Label htmlFor="login-pass" className="text-xs font-semibold">
									Password (Optional)
								</Label>
								<div className="relative">
									<Input
										id="login-pass"
										type="password"
										placeholder="Leave empty if server has no auth"
										value={password}
										onChange={(e) => setPassword(e.target.value)}
										className="h-8 text-xs"
									/>
									<Lock className="w-3.5 h-3.5 text-muted-foreground absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
								</div>
							</div>
						</div>

						<p className="text-[11px] text-muted-foreground">
							Most local GNS3 server installations have authentication disabled
							by default. Simply click &quot;Connect&quot; to begin.
						</p>

						{errorMessage && (
							<div className="p-2.5 rounded-md bg-destructive/10 border border-destructive/30 text-destructive text-xs flex items-start gap-2">
								<AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
								<div className="flex-1">
									<span className="font-semibold">Connection Error: </span>
									<span>{errorMessage}</span>
								</div>
							</div>
						)}
					</div>

					<DialogFooter className="gap-2 sm:gap-0">
						<Button
							type="button"
							variant="outline"
							size="sm"
							onClick={() => onOpenChange(false)}
							disabled={isLoading}
							className="h-8 text-xs"
						>
							Cancel
						</Button>
						<Button
							type="submit"
							size="sm"
							disabled={isLoading}
							className="h-8 text-xs gap-1.5"
						>
							{isLoading ? (
								<>
									<RefreshCw className="w-3.5 h-3.5 animate-spin" />
									<span>Connecting...</span>
								</>
							) : (
								<>
									<LogIn className="w-3.5 h-3.5" />
									<span>Connect & Enter</span>
								</>
							)}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
