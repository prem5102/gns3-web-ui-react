import { useState } from "react";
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
import { useCreateCompute } from "@/features/computes/use-computes";
import { ComputeCreateSchema } from "@/types/gns3";

interface AddComputeDialogProps {
	open: boolean;
	onOpenChange: (open: boolean) => void;
}

export function AddComputeDialog({
	open,
	onOpenChange,
}: AddComputeDialogProps) {
	const createComputeMutation = useCreateCompute();
	const [name, setName] = useState("");
	const [host, setHost] = useState("");
	const [port, setPort] = useState("");
	const [protocol, setProtocol] = useState<"http" | "https">("http");
	const [user, setUser] = useState("");
	const [password, setPassword] = useState("");
	const [errors, setErrors] = useState<Record<string, string>>({});
	const [submitError, setSubmitError] = useState<string | null>(null);

	const reset = () => {
		setName("");
		setHost("");
		setPort("");
		setProtocol("http");
		setUser("");
		setPassword("");
		setErrors({});
		setSubmitError(null);
	};

	const onSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setSubmitError(null);

		const result = ComputeCreateSchema.safeParse({
			name: name.trim() || undefined,
			host: host.trim(),
			port: port.trim() ? Number(port.trim()) : 3080,
			protocol,
			user: user.trim() || undefined,
			password: password || undefined,
		});

		if (!result.success) {
			const formatted: Record<string, string> = {};
			for (const issue of result.error.issues) {
				const field = issue.path[0] as string;
				formatted[field] = issue.message;
			}
			setErrors(formatted);
			return;
		}

		try {
			await createComputeMutation.mutateAsync({
				name: result.data.name,
				host: result.data.host,
				port: result.data.port,
				protocol: result.data.protocol,
				user: result.data.user,
				password: result.data.password,
			});
			reset();
			onOpenChange(false);
		} catch (err: unknown) {
			setSubmitError(
				(err as Error).message ||
					"Failed to register compute node. Verify host address and port.",
			);
		}
	};

	return (
		<Dialog
			open={open}
			onOpenChange={(v) => {
				if (!v) reset();
				onOpenChange(v);
			}}
		>
			<DialogContent className="sm:max-w-md">
				<form onSubmit={onSubmit} className="space-y-4">
					<DialogHeader>
						<DialogTitle>Add Compute Node</DialogTitle>
						<DialogDescription>
							Connect an external hypervisor daemon or remote compute instance
							to the GNS3 controller.
						</DialogDescription>
					</DialogHeader>

					{submitError && (
						<div className="p-3 text-xs bg-destructive/10 text-destructive rounded-md border border-destructive/20">
							{submitError}
						</div>
					)}

					<div className="space-y-1.5">
						<Label htmlFor="compute-name">Node Name (Optional)</Label>
						<Input
							id="compute-name"
							placeholder="e.g. Hypervisor East 1"
							value={name}
							onChange={(e) => setName(e.target.value)}
						/>
					</div>

					<div className="grid grid-cols-3 gap-3">
						<div className="space-y-1.5">
							<Label htmlFor="compute-protocol">Protocol</Label>
							<Select
								value={protocol}
								onValueChange={(val: "http" | "https") => setProtocol(val)}
							>
								<SelectTrigger id="compute-protocol">
									<SelectValue placeholder="Protocol" />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="http">HTTP</SelectItem>
									<SelectItem value="https">HTTPS</SelectItem>
								</SelectContent>
							</Select>
						</div>

						<div className="col-span-2 space-y-1.5">
							<Label htmlFor="compute-host">Host Address</Label>
							<Input
								id="compute-host"
								placeholder="e.g. 192.168.1.100 or compute1.lan"
								value={host}
								onChange={(e) => {
									setHost(e.target.value);
									if (errors.host) setErrors((prev) => ({ ...prev, host: "" }));
								}}
							/>
							{errors.host && (
								<p className="text-xs text-destructive">{errors.host}</p>
							)}
						</div>
					</div>

					<div className="space-y-1.5">
						<Label htmlFor="compute-port">Port</Label>
						<Input
							id="compute-port"
							type="number"
							placeholder="3080"
							value={port}
							onChange={(e) => {
								setPort(e.target.value);
								if (errors.port) setErrors((prev) => ({ ...prev, port: "" }));
							}}
						/>
						{errors.port && (
							<p className="text-xs text-destructive">{errors.port}</p>
						)}
					</div>

					<div className="grid grid-cols-2 gap-3">
						<div className="space-y-1.5">
							<Label htmlFor="compute-user">Username (Optional)</Label>
							<Input
								id="compute-user"
								placeholder="Compute Username"
								value={user}
								onChange={(e) => setUser(e.target.value)}
							/>
						</div>
						<div className="space-y-1.5">
							<Label htmlFor="compute-pass">Password (Optional)</Label>
							<Input
								id="compute-pass"
								type="password"
								placeholder="••••••••"
								value={password}
								onChange={(e) => setPassword(e.target.value)}
							/>
						</div>
					</div>

					<DialogFooter className="pt-2">
						<Button
							type="button"
							variant="outline"
							onClick={() => onOpenChange(false)}
						>
							Cancel
						</Button>
						<Button type="submit" disabled={createComputeMutation.isPending}>
							{createComputeMutation.isPending
								? "Connecting..."
								: "Add Compute"}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	);
}
