import { createFileRoute, redirect } from "@tanstack/react-router";
import { ProjectsView } from "@/components/projects/projects-view";
import { projectsQueryOptions } from "@/features/query-keys";

export const Route = createFileRoute("/")({
	beforeLoad: () => {
		throw redirect({ to: "/projects" });
	},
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
