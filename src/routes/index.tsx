import { createFileRoute } from "@tanstack/react-router";
import { ControllerSelectionView } from "@/components/controllers/controller-selection-view";

export const Route = createFileRoute("/")({
	component: ControllerSelectionView,
});
