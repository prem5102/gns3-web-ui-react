import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import {
  Check,
  ChevronsUpDown,
  Network,
  Plus,
  Search,
  Server,
  SlidersHorizontal,
} from "lucide-react";
import { useState } from "react";
import { AddControllerDialog } from "@/components/controllers/add-controller-dialog";
import { ControllerLoginDialog } from "@/components/controllers/controller-login-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { useControllerVersion } from "@/features/controller/use-controller";
import { cn } from "@/lib/utils";
import { useUIStore } from "@/stores/ui-store";
import type { GNS3Controller } from "@/types/gns3";

export function ControllerSwitcher() {
  const { isMobile } = useSidebar();

  const navigate = useNavigate();

  const queryClient = useQueryClient();

  const { controllers, activeControllerId, getActiveController } = useUIStore();

  const { data: versionData, isError, isLoading } = useControllerVersion();

  const [searchQuery, setSearchQuery] = useState("");

  const [controllerToLogin, setControllerToLogin] = useState<GNS3Controller | null>(null);

  const [addDialogOpen, setAddDialogOpen] = useState(false);

  const activeController = getActiveController();

  const isConnected = !isError && Boolean(versionData?.version);

  const filteredControllers = controllers.filter((c) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) ||
      c.url.toLowerCase().includes(q) ||
      c.version?.toLowerCase().includes(q)
    );
  });

  const handleSelectController = (ctrl: GNS3Controller) => {
    if (ctrl.id === activeControllerId) {
      return;
    }
    setControllerToLogin(ctrl);
  };

  return (
    <>
      <SidebarMenu>
        <SidebarMenuItem>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <SidebarMenuButton
                size="lg"
                tooltip={
                  activeController
                    ? `${activeController.name} (${activeController.url})`
                    : "Switch Controller"
                }
                className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
              >
                <div className="relative flex aspect-square size-8 items-center justify-center rounded-lg bg-primary/10 border border-primary/20 text-primary shrink-0">
                  <Network className="size-4" />
                  <span
                    className={cn(
                      "absolute -bottom-0.5 -right-0.5 size-2 rounded-full border border-sidebar-background",
                      isConnected
                        ? "bg-emerald-500"
                        : isLoading
                          ? "bg-amber-500 animate-pulse"
                          : "bg-destructive",
                    )}
                  />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight group-data-[collapsible=icon]:hidden">
                  <span className="truncate font-semibold text-xs text-foreground">
                    {activeController?.name || "Select Controller"}
                  </span>
                  <span className="truncate text-[10px] text-muted-foreground font-mono">
                    {activeController?.url || "No server configured"}
                  </span>
                </div>
                <ChevronsUpDown className="ml-auto size-4 shrink-0 text-muted-foreground group-data-[collapsible=icon]:hidden" />
              </SidebarMenuButton>
            </DropdownMenuTrigger>

            <DropdownMenuContent
              className="w-(--radix-dropdown-menu-trigger-width) min-w-64 rounded-lg p-2"
              align="start"
              side={isMobile ? "bottom" : "right"}
              sideOffset={6}
            >
              <div className="p-1">
                <div className="relative flex items-center">
                  <Search className="absolute left-2.5 size-3.5 text-muted-foreground pointer-events-none" />
                  <Input
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyDown={(e) => e.stopPropagation()}
                    placeholder="Search controllers..."
                    className="h-8 pl-8 text-xs bg-muted/40"
                  />
                </div>
              </div>

              <DropdownMenuSeparator />

              {/* Controllers List */}
              <div>
                {filteredControllers.length === 0 ? (
                  <div className="py-4 text-center text-xs text-muted-foreground">
                    No controllers found
                  </div>
                ) : (
                  filteredControllers.map((ctrl) => {
                    const isActive = ctrl.id === activeControllerId;
                    return (
                      <DropdownMenuItem
                        key={ctrl.id}
                        onClick={() => handleSelectController(ctrl)}
                        className={cn(
                          "flex items-center justify-between gap-2 px-2 py-1.5 cursor-pointer rounded-md",
                          isActive && "bg-accent/70 font-medium",
                        )}
                      >
                        <div className="flex items-center gap-2 min-w-0 flex-1">
                          <div className="w-6 h-6 rounded bg-muted/80 flex items-center justify-center shrink-0">
                            <Server className="w-3.5 h-3.5 text-muted-foreground" />
                          </div>
                          <div className="flex flex-col text-left truncate">
                            <span className="text-xs truncate">{ctrl.name}</span>
                          </div>
                        </div>
                        {isActive && <Check className="w-4 h-4 text-primary shrink-0 ml-1" />}
                      </DropdownMenuItem>
                    );
                  })
                )}
              </div>

              <DropdownMenuSeparator />

              {/* Button to go to the Controllers Page */}
              <DropdownMenuItem onClick={() => navigate({ to: "/" })}>
                <div className="flex size-6 items-center justify-center rounded-md border bg-transparent">
                  <SlidersHorizontal className="size-4" />
                </div>
                <div className="font-medium text-muted-foreground">Edit Controllers</div>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </SidebarMenuItem>
      </SidebarMenu>

      {/* Controller Login Dialog */}
      <ControllerLoginDialog
        controller={controllerToLogin}
        open={Boolean(controllerToLogin)}
        onOpenChange={(open) => !open && setControllerToLogin(null)}
        onSuccess={() => {
          setControllerToLogin(null);
          queryClient.invalidateQueries();
          navigate({ to: "/projects" });
        }}
      />

      {/* Add Controller Dialog */}
      <AddControllerDialog
        open={addDialogOpen}
        onOpenChange={setAddDialogOpen}
        onSaved={(savedCtrl) => {
          setControllerToLogin(savedCtrl);
        }}
      />
    </>
  );
}
