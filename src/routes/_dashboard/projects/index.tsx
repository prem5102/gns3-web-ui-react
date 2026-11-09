import { createFileRoute } from "@tanstack/react-router";
import { ProjectsView } from "@/components/projects/projects-view";
import { projectsQueryOptions } from "@/features/query-keys";

export const Route = createFileRoute("/_dashboard/projects/")({
	loader: async ({ context }) => {
		try {
			if (typeof window !== "undefined") {
				await context.queryClient.ensureQueryData(projectsQueryOptions());
			}
		} catch {
			// Handled gracefully by component on mount
		}
	},
	component: ProjectsView,
});
