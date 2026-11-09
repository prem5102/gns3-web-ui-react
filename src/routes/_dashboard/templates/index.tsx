import { createFileRoute } from "@tanstack/react-router";
import { TemplatesView } from "@/components/templates/templates-view";
import { templatesQueryOptions } from "@/features/query-keys";

export const Route = createFileRoute("/_dashboard/templates/")({
	loader: async ({ context }) => {
		try {
			if (typeof window !== "undefined") {
				await context.queryClient.ensureQueryData(templatesQueryOptions());
			}
		} catch {
			// Handled gracefully by component on mount
		}
	},
	component: TemplatesView,
});
