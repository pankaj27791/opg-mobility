import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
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
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Car, Loader2, MapPin, Pencil, Plus, Trash2, Zap } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { VehicleType } from "../backend";
import type { VehicleModel } from "../backend";
import {
  useAddVehicleModel,
  useDeleteVehicleModel,
  useUpdateVehicleModel,
  useVehicleModels,
} from "../hooks/useBackend";

export default function AdminModels() {
  const { data: models = [], isLoading } = useVehicleModels();
  const addModel = useAddVehicleModel();
  const updateModel = useUpdateVehicleModel();
  const deleteModel = useDeleteVehicleModel();

  // Add dialog state
  const [dialogOpen, setDialogOpen] = useState(false);
  const [name, setName] = useState("");
  const [vehicleType, setVehicleType] = useState<VehicleType>(
    VehicleType.TwoWheeler,
  );
  const [specs, setSpecs] = useState("");
  const [gpsTracked, setGpsTracked] = useState(false);

  // Edit dialog state
  const [editTarget, setEditTarget] = useState<VehicleModel | null>(null);
  const [editName, setEditName] = useState("");
  const [editVehicleType, setEditVehicleType] = useState<VehicleType>(
    VehicleType.TwoWheeler,
  );
  const [editSpecs, setEditSpecs] = useState("");
  const [editGpsTracked, setEditGpsTracked] = useState(false);

  // Delete dialog state
  const [deleteTarget, setDeleteTarget] = useState<VehicleModel | null>(null);

  const openAddDialog = () => {
    setName("");
    setSpecs("");
    setVehicleType(VehicleType.TwoWheeler);
    setGpsTracked(false);
    setDialogOpen(true);
  };

  const openEditDialog = (model: VehicleModel) => {
    setEditTarget(model);
    setEditName(model.name);
    setEditVehicleType(model.vehicleType as VehicleType);
    setEditSpecs(model.specs ?? "");
    setEditGpsTracked(model.gpsTracked ?? false);
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      await addModel.mutateAsync({
        name: name.trim(),
        vehicleType,
        specs: specs.trim(),
        gpsTracked,
      });
      toast.success(`Model "${name}" added successfully`);
      setDialogOpen(false);
    } catch {
      toast.error("Failed to add model");
    }
  };

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTarget || !editName.trim()) return;
    try {
      await updateModel.mutateAsync({
        id: editTarget.id,
        name: editName.trim(),
        vehicleType: editVehicleType,
        specs: editSpecs.trim(),
        gpsTracked: editGpsTracked,
      });
      toast.success(`Model "${editName}" updated`);
      setEditTarget(null);
    } catch {
      toast.error("Failed to update model");
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteModel.mutateAsync(deleteTarget.id);
      toast.success(`Model "${deleteTarget.name}" deleted`);
      setDeleteTarget(null);
    } catch {
      toast.error("Failed to delete model");
    }
  };

  const twoWheelers = models.filter(
    (m) => m.vehicleType === VehicleType.TwoWheeler,
  );
  const threeWheelers = models.filter(
    (m) => m.vehicleType === VehicleType.ThreeWheeler,
  );
  const gpsEnabledCount = models.filter((m) => m.gpsTracked).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-foreground">
            Vehicle Models
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage 2-wheeler and 3-wheeler test fleet models
          </p>
        </div>
        <Button
          onClick={openAddDialog}
          data-ocid="add-model-btn"
          className="gap-2"
        >
          <Plus size={16} /> New Model
        </Button>
      </div>

      {/* Summary */}
      {!isLoading && models.length > 0 && (
        <div className="grid grid-cols-3 gap-4">
          <Card className="bg-card border-border">
            <CardContent className="pt-4">
              <p className="text-xs text-muted-foreground">2-Wheelers</p>
              <p className="text-2xl font-display font-bold text-foreground mt-1">
                {twoWheelers.length}
              </p>
            </CardContent>
          </Card>
          <Card className="bg-card border-border">
            <CardContent className="pt-4">
              <p className="text-xs text-muted-foreground">3-Wheelers</p>
              <p className="text-2xl font-display font-bold text-foreground mt-1">
                {threeWheelers.length}
              </p>
            </CardContent>
          </Card>
          <Card className="bg-card border-border">
            <CardContent className="pt-4">
              <p className="text-xs text-muted-foreground">GPS Tracked</p>
              <p className="text-2xl font-display font-bold text-foreground mt-1">
                {gpsEnabledCount}
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {["a", "b", "c"].map((k) => (
            <Skeleton key={k} className="h-40 rounded-lg" />
          ))}
        </div>
      ) : models.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/20 py-16 text-center"
          data-ocid="models-empty-state"
        >
          <Car size={40} className="text-muted-foreground mb-4" />
          <p className="font-medium text-foreground">No vehicle models yet</p>
          <p className="text-sm text-muted-foreground mt-1">
            Add your first EV model to begin testing
          </p>
          <Button onClick={openAddDialog} className="mt-4 gap-2">
            <Plus size={16} /> Add Model
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {models.map((model) => (
            <Card
              key={model.id.toString()}
              className="data-card group"
              data-ocid={`model-card-${model.id}`}
            >
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/15">
                      <Car size={18} className="text-primary" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-display font-semibold text-foreground truncate">
                        {model.name}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <Badge
                      variant="outline"
                      className={`text-xs ${
                        model.vehicleType === VehicleType.TwoWheeler
                          ? "border-primary/30 text-primary bg-primary/10"
                          : "border-accent/30 text-accent bg-accent/10"
                      }`}
                    >
                      {model.vehicleType === VehicleType.TwoWheeler
                        ? "2-Wheeler"
                        : "3-Wheeler"}
                    </Badge>
                    {model.gpsTracked && (
                      <Badge
                        variant="outline"
                        className="text-xs border-green-500/40 text-green-600 bg-green-500/10 gap-1"
                        data-ocid={`gps-badge-${model.id}`}
                      >
                        <MapPin size={10} />
                        GPS
                      </Badge>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {model.specs && (
                  <p className="text-xs text-muted-foreground line-clamp-3 leading-relaxed">
                    {model.specs}
                  </p>
                )}
                <div className="flex items-center justify-between pt-1">
                  <span className="text-xs text-muted-foreground">
                    Added{" "}
                    {new Date(
                      Number(model.createdAt) / 1_000_000,
                    ).toLocaleDateString()}
                  </span>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-muted-foreground hover:text-foreground transition-smooth"
                      onClick={() => openEditDialog(model)}
                      data-ocid={`edit-model-${model.id}`}
                      aria-label={`Edit ${model.name}`}
                    >
                      <Pencil size={14} />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7 text-muted-foreground hover:text-destructive transition-smooth"
                      onClick={() => setDeleteTarget(model)}
                      data-ocid={`delete-model-${model.id}`}
                      aria-label={`Delete ${model.name}`}
                    >
                      <Trash2 size={14} />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Add Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="bg-card border-border">
          <DialogHeader>
            <DialogTitle className="font-display flex items-center gap-2">
              <Zap size={18} className="text-primary" /> Add Vehicle Model
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAdd} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="model-name">Model Name *</Label>
              <Input
                id="model-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. EV-101 Alpha"
                className="bg-input border-border"
                data-ocid="model-name-input"
              />
            </div>
            <div className="space-y-2">
              <Label>Vehicle Type</Label>
              <Select
                value={vehicleType}
                onValueChange={(v) => setVehicleType(v as VehicleType)}
              >
                <SelectTrigger
                  className="bg-input border-border"
                  data-ocid="model-type-select"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={VehicleType.TwoWheeler}>
                    2-Wheeler (Electric Bike / Scooter)
                  </SelectItem>
                  <SelectItem value={VehicleType.ThreeWheeler}>
                    3-Wheeler (Auto / E-Rickshaw)
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="model-specs">Technical Specifications</Label>
              <Textarea
                id="model-specs"
                value={specs}
                onChange={(e) => setSpecs(e.target.value)}
                placeholder="e.g. 72V 40Ah, BLDC 3kW motor, top speed 65 km/h, range 120 km"
                className="bg-input border-border resize-none"
                rows={3}
                data-ocid="model-specs-input"
              />
            </div>

            {/* GPS Tracking Toggle */}
            <div className="flex items-start gap-3 rounded-lg border border-border bg-muted/30 p-3">
              <Switch
                id="gps-tracked"
                checked={gpsTracked}
                onCheckedChange={setGpsTracked}
                data-ocid="model-gps-toggle"
              />
              <div className="space-y-0.5">
                <Label
                  htmlFor="gps-tracked"
                  className="text-sm font-medium cursor-pointer flex items-center gap-1.5"
                >
                  <MapPin size={14} className="text-green-600" />
                  Enable GPS Tracking
                </Label>
                <p className="text-xs text-muted-foreground">
                  Vehicle will appear in the live GPS dashboard
                </p>
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={addModel.isPending || !name.trim()}
                data-ocid="model-submit-btn"
              >
                {addModel.isPending && (
                  <Loader2 size={14} className="mr-2 animate-spin" />
                )}
                Add Model
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog
        open={!!editTarget}
        onOpenChange={(open) => !open && setEditTarget(null)}
      >
        <DialogContent className="bg-card border-border">
          <DialogHeader>
            <DialogTitle className="font-display flex items-center gap-2">
              <Pencil size={18} className="text-primary" /> Edit Vehicle Model
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleEdit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="edit-model-name">Model Name *</Label>
              <Input
                id="edit-model-name"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                placeholder="e.g. EV-101 Alpha"
                className="bg-input border-border"
                data-ocid="edit-model-name-input"
              />
            </div>
            <div className="space-y-2">
              <Label>Vehicle Type</Label>
              <Select
                value={editVehicleType}
                onValueChange={(v) => setEditVehicleType(v as VehicleType)}
              >
                <SelectTrigger
                  className="bg-input border-border"
                  data-ocid="edit-model-type-select"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={VehicleType.TwoWheeler}>
                    2-Wheeler (Electric Bike / Scooter)
                  </SelectItem>
                  <SelectItem value={VehicleType.ThreeWheeler}>
                    3-Wheeler (Auto / E-Rickshaw)
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-model-specs">Technical Specifications</Label>
              <Textarea
                id="edit-model-specs"
                value={editSpecs}
                onChange={(e) => setEditSpecs(e.target.value)}
                placeholder="e.g. 72V 40Ah, BLDC 3kW motor, top speed 65 km/h, range 120 km"
                className="bg-input border-border resize-none"
                rows={3}
                data-ocid="edit-model-specs-input"
              />
            </div>

            {/* GPS Tracking Toggle */}
            <div className="flex items-start gap-3 rounded-lg border border-border bg-muted/30 p-3">
              <Switch
                id="edit-gps-tracked"
                checked={editGpsTracked}
                onCheckedChange={setEditGpsTracked}
                data-ocid="edit-model-gps-toggle"
              />
              <div className="space-y-0.5">
                <Label
                  htmlFor="edit-gps-tracked"
                  className="text-sm font-medium cursor-pointer flex items-center gap-1.5"
                >
                  <MapPin size={14} className="text-green-600" />
                  Enable GPS Tracking
                </Label>
                <p className="text-xs text-muted-foreground">
                  Vehicle will appear in the live GPS dashboard
                </p>
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditTarget(null)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={updateModel.isPending || !editName.trim()}
                data-ocid="edit-model-submit-btn"
              >
                {updateModel.isPending && (
                  <Loader2 size={14} className="mr-2 animate-spin" />
                )}
                Save Changes
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <DialogContent className="bg-card border-border">
          <DialogHeader>
            <DialogTitle className="font-display text-destructive flex items-center gap-2">
              <Trash2 size={18} /> Confirm Delete
            </DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Are you sure you want to delete{" "}
            <span className="font-semibold text-foreground">
              "{deleteTarget?.name}"
            </span>
            ? This action cannot be undone and will affect associated test
            records.
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={confirmDelete}
              disabled={deleteModel.isPending}
              data-ocid="confirm-delete-model-btn"
            >
              {deleteModel.isPending && (
                <Loader2 size={14} className="mr-2 animate-spin" />
              )}
              Delete Model
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
