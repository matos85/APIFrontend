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
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { tariffsApi, servicesApi } from "@/lib/api";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Tariff } from "@/types";
import { Save } from "lucide-react";

const tariffSchema = z.object({
  serviceId: z.string().min(1, "Service is required"),
  name: z.string().min(1, "Tariff name is required"),
  rate: z.string().min(1, "Rate is required"),
  effectiveDate: z.string().min(1, "Effective date is required"),
  expiryDate: z.string().optional(),
  tierMin: z.string().optional(),
  tierMax: z.string().optional(),
  isActive: z.boolean().default(true),
}).refine((data) => {
  if (data.expiryDate) {
    const effectiveDate = new Date(data.effectiveDate);
    const expiryDate = new Date(data.expiryDate);
    return expiryDate > effectiveDate;
  }
  return true;
}, {
  message: "Expiry date must be after effective date",
  path: ["expiryDate"],
});

type TariffFormData = z.infer<typeof tariffSchema>;

interface TariffModalProps {
  isOpen: boolean;
  onClose: () => void;
  tariff?: Tariff | null;
}

export function TariffModal({ isOpen, onClose, tariff }: TariffModalProps) {
  const { toast } = useToast();
  const isEditing = !!tariff;

  const { data: services = [] } = useQuery({
    queryKey: ['/api/services'],
    queryFn: () => servicesApi.getAll(),
    enabled: isOpen,
  });

  const form = useForm<TariffFormData>({
    resolver: zodResolver(tariffSchema),
    defaultValues: {
      serviceId: "",
      name: "",
      rate: "",
      effectiveDate: "",
      expiryDate: "",
      tierMin: "",
      tierMax: "",
      isActive: true,
    },
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => tariffsApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tariffs'] });
      toast({
        title: "Success",
        description: "Tariff created successfully",
      });
      onClose();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create tariff",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      tariffsApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tariffs'] });
      toast({
        title: "Success",
        description: "Tariff updated successfully",
      });
      onClose();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update tariff",
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    if (tariff) {
      form.reset({
        serviceId: tariff.serviceId || "",
        name: tariff.name,
        rate: tariff.rate,
        effectiveDate: tariff.effectiveDate,
        expiryDate: tariff.expiryDate || "",
        tierMin: tariff.tierMin || "",
        tierMax: tariff.tierMax || "",
        isActive: tariff.isActive ?? true,
      });
    } else {
      form.reset({
        serviceId: "",
        name: "",
        rate: "",
        effectiveDate: "",
        expiryDate: "",
        tierMin: "",
        tierMax: "",
        isActive: true,
      });
    }
  }, [tariff, form]);

  const onSubmit = (data: TariffFormData) => {
    const submitData = {
      ...data,
      expiryDate: data.expiryDate || null,
      tierMin: data.tierMin || null,
      tierMax: data.tierMax || null,
    };

    if (isEditing && tariff) {
      updateMutation.mutate({ id: tariff.id, data: submitData });
    } else {
      createMutation.mutate(submitData);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Edit Tariff" : "Create New Tariff"}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="serviceId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Service *</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select service" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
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
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tariff Name *</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter tariff name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="rate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Rate *</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="0.0001"
                      placeholder="0.0000"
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
                name="effectiveDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Effective Date *</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="expiryDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Expiry Date</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="tierMin"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tier Min</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.0001"
                        placeholder="Optional"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="tierMax"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tier Max</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.0001"
                        placeholder="Optional"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="isActive"
              render={({ field }) => (
                <FormItem>
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="isActive"
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                    <label
                      htmlFor="isActive"
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                    >
                      Active Tariff
                    </label>
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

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
                {isEditing ? "Update Tariff" : "Create Tariff"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
