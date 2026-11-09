import { createFileRoute } from "@tanstack/react-router";
import { ComputesView } from "@/components/computes/computes-view";
import { computesQueryOptions } from "@/features/query-keys";

export const Route = createFileRoute("/_dashboard/computes/")({
	loader: async ({ context }) => {
		try {
			if (typeof window !== "undefined") {
				await context.queryClient.ensureQueryData(computesQueryOptions());
			}
		} catch {
			// Handled gracefully by component on mount
		}
	},
	component: ComputesView,
});
