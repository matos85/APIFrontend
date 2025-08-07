import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { metersApi, servicesApi, providersApi } from "@/lib/api";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Meter } from "@/types";
import { Save } from "lucide-react";

const meterSchema = z.object({
  serialNumber: z.string().min(1, "Serial number is required"),
  serviceId: z.string().optional(),
  providerId: z.string().optional(),
  location: z.string().optional(),
  installationDate: z.string().optional(),
  status: z.enum(["active", "inactive", "maintenance"]),
});

type MeterFormData = z.infer<typeof meterSchema>;

interface MeterModalProps {
  isOpen: boolean;
  onClose: () => void;
  meter?: Meter | null;
}

export function MeterModal({ isOpen, onClose, meter }: MeterModalProps) {
  const { toast } = useToast();
  const isEditing = !!meter;

  const { data: services = [] } = useQuery({
    queryKey: ['/api/services'],
    queryFn: () => servicesApi.getAll(),
    enabled: isOpen,
  });

  const { data: providers = [] } = useQuery({
    queryKey: ['/api/providers'],
    queryFn: () => providersApi.getAll(),
    enabled: isOpen,
  });

  const form = useForm<MeterFormData>({
    resolver: zodResolver(meterSchema),
    defaultValues: {
      serialNumber: "",
      serviceId: "",
      providerId: "",
      location: "",
      installationDate: "",
      status: "active",
    },
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => metersApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/meters'] });
      toast({
        title: "Success",
        description: "Meter created successfully",
      });
      onClose();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create meter",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      metersApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/meters'] });
      toast({
        title: "Success",
        description: "Meter updated successfully",
      });
      onClose();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update meter",
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    if (meter) {
      form.reset({
        serialNumber: meter.serialNumber,
        serviceId: meter.serviceId || "",
        providerId: meter.providerId || "",
        location: meter.location || "",
        installationDate: meter.installationDate || "",
        status: meter.status as any,
      });
    } else {
      form.reset({
        serialNumber: "",
        serviceId: "",
        providerId: "",
        location: "",
        installationDate: "",
        status: "active",
      });
    }
  }, [meter, form]);

  const onSubmit = (data: MeterFormData) => {
    const submitData = {
      ...data,
      serviceId: data.serviceId || null,
      providerId: data.providerId || null,
      location: data.location || null,
      installationDate: data.installationDate || null,
    };

    if (isEditing && meter) {
      updateMutation.mutate({ id: meter.id, data: submitData });
    } else {
      createMutation.mutate(submitData);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Edit Meter" : "Create New Meter"}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="serialNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Serial Number *</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter meter serial number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="serviceId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Service</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select service" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="">None</SelectItem>
                        {services.map((service) => (
                          <SelectItem key={service.id} value={service.id}>
                            {service.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="providerId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Provider</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select provider" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="">None</SelectItem>
                        {providers.map((provider) => (
                          <SelectItem key={provider.id} value={provider.id}>
                            {provider.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="location"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Location</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Enter meter location"
                      rows={2}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="installationDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Installation Date</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="inactive">Inactive</SelectItem>
                        <SelectItem value="maintenance">Maintenance</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="flex items-center justify-end space-x-3 pt-4 border-t border-secondary-200">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={createMutation.isPending || updateMutation.isPending}
                className="bg-primary-500 hover:bg-primary-600"
              >
                <Save className="w-4 h-4 mr-2" />
                {isEditing ? "Update Meter" : "Create Meter"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
