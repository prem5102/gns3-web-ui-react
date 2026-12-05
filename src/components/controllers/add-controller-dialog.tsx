import { Server } from "lucide-react";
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
import { useUIStore } from "@/stores/ui-store";
import type { GNS3Controller } from "@/types/gns3";

interface AddControllerDialogProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	controllerToEdit?: GNS3Controller | null;
	onSaved?: (controller: GNS3Controller) => void;
}

export function AddControllerDialog({
	open,
	onOpenChange,
	controllerToEdit,
	onSaved,
}: AddControllerDialogProps) {
	const addController = useUIStore((s) => s.addController);
	const updateController = useUIStore((s) => s.updateController);

	const [name, setName] = useState("");
	const [url, setUrl] = useState("http://127.0.0.1:3080");
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		if (open) {
			if (controllerToEdit) {
				setName(controllerToEdit.name);
				setUrl(controllerToEdit.url);
			} else {
				setName("");
				setUrl("http://127.0.0.1:3080");
			}
			setError(null);
		}
	}, [open, controllerToEdit]);

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault();
		setError(null);

		const trimmedName = name.trim();
		let trimmedUrl = url.trim().replace(/\/+$/, "");

		if (!trimmedName) {
			setError("Controller name is required");
			return;
		}

		if (!trimmedUrl) {
			setError("Controller URL is required");
			return;
		}

		if (!/^https?:\/\//i.test(trimmedUrl)) {
			trimmedUrl = `http://${trimmedUrl}`;
		}

		if (controllerToEdit) {
			updateController(controllerToEdit.id, {
				name: trimmedName,
				url: trimmedUrl,
			});
			onSaved?.({
				...controllerToEdit,
				name: trimmedName,
				url: trimmedUrl,
			});
		} else {
			const created = addController({
				name: trimmedName,
				url: trimmedUrl,
			});
			onSaved?.(created);
		}

		onOpenChange(false);
	};

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-md">
				<form onSubmit={handleSubmit}>
					<DialogHeader>
						<DialogTitle className="flex items-center gap-2">
							<Server className="w-4 h-4 text-primary" />
							<span>
								{controllerToEdit ? "Edit Controller" : "Add GNS3 Controller"}
							</span>
						</DialogTitle>
						<DialogDescription>
							Enter the connection details for your local or remote GNS3 server.
						</DialogDescription>
					</DialogHeader>

					<div className="space-y-4 py-4 text-xs">
						<div className="space-y-1.5">
							<Label htmlFor="ctrl-name" className="text-xs font-semibold">
								Controller Name
							</Label>
							<Input
								id="ctrl-name"
								placeholder="e.g. Local GNS3 Server, Lab Server"
								value={name}
								onChange={(e) => setName(e.target.value)}
								className="h-8 text-xs"
								autoFocus
							/>
						</div>

						<div className="space-y-1.5">
							<div className="flex items-center justify-between">
								<Label htmlFor="ctrl-url" className="text-xs font-semibold">
									Controller Endpoint URL
								</Label>
								<button
									type="button"
									onClick={() => setUrl("http://127.0.0.1:3080")}
									className="text-[11px] text-primary hover:underline font-mono"
								>
									Preset: 127.0.0.1:3080
								</button>
							</div>
							<Input
								id="ctrl-url"
								placeholder="http://127.0.0.1:3080 or http://192.168.1.100:3080"
								value={url}
								onChange={(e) => setUrl(e.target.value)}
								className="h-8 font-mono text-xs"
							/>
							<p className="text-[11px] text-muted-foreground">
								Direct URL to GNS3 server (default port is 3080).
							</p>
						</div>

						{error && (
							<div className="p-2.5 rounded-md bg-destructive/10 border border-destructive/20 text-destructive text-xs">
								{error}
							</div>
						)}
					</div>

					<DialogFooter className="gap-2 sm:gap-0">
						<Button
							type="button"
							variant="outline"
							size="sm"
							onClick={() => onOpenChange(false)}
							className="h-8 text-xs"
						>
							Cancel
						</Button>
						<Button type="submit" size="sm" className="h-8 text-xs">
							{controllerToEdit ? "Save Changes" : "Add Controller"}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
