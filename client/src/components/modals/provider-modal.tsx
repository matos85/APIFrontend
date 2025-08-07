import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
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
import { Checkbox } from "@/components/ui/checkbox";
import { providersApi } from "@/lib/api";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Provider } from "@/types";
import { Save } from "lucide-react";

const providerSchema = z.object({
  name: z.string().min(1, "Provider name is required"),
  contactInfo: z.string().optional(),
  serviceTypes: z.array(z.string()).min(1, "At least one service type is required"),
  isActive: z.boolean().default(true),
});

type ProviderFormData = z.infer<typeof providerSchema>;

interface ProviderModalProps {
  isOpen: boolean;
  onClose: () => void;
  provider?: Provider | null;
}

const serviceTypeOptions = [
  { id: "electricity", label: "Electricity" },
  { id: "water", label: "Water" },
  { id: "gas", label: "Gas" },
  { id: "heating", label: "Heating" },
  { id: "waste", label: "Waste Management" },
];

export function ProviderModal({ isOpen, onClose, provider }: ProviderModalProps) {
  const { toast } = useToast();
  const isEditing = !!provider;

  const form = useForm<ProviderFormData>({
    resolver: zodResolver(providerSchema),
    defaultValues: {
      name: "",
      contactInfo: "",
      serviceTypes: [],
      isActive: true,
    },
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => providersApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/providers'] });
      toast({
        title: "Success",
        description: "Provider created successfully",
      });
      onClose();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create provider",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      providersApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/providers'] });
      toast({
        title: "Success",
        description: "Provider updated successfully",
      });
      onClose();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update provider",
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    if (provider) {
      form.reset({
        name: provider.name,
        contactInfo: provider.contactInfo || "",
        serviceTypes: provider.serviceTypes || [],
        isActive: provider.isActive ?? true,
      });
    } else {
      form.reset({
        name: "",
        contactInfo: "",
        serviceTypes: [],
        isActive: true,
      });
    }
  }, [provider, form]);

  const onSubmit = (data: ProviderFormData) => {
    if (isEditing && provider) {
      updateMutation.mutate({ id: provider.id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Edit Provider" : "Create New Provider"}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Provider Name *</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter provider name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="contactInfo"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Contact Information</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Enter contact details (phone, email, address)"
                      rows={3}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="serviceTypes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Service Types *</FormLabel>
                  <div className="grid grid-cols-2 gap-2">
                    {serviceTypeOptions.map((option) => (
                      <div key={option.id} className="flex items-center space-x-2">
                        <Checkbox
                          id={option.id}
                          checked={field.value.includes(option.id)}
                          onCheckedChange={(checked) => {
                            if (checked) {
                              field.onChange([...field.value, option.id]);
                            } else {
                              field.onChange(
                                field.value.filter((value) => value !== option.id)
                              );
                            }
                          }}
                        />
                        <label
                          htmlFor={option.id}
                          className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                        >
                          {option.label}
                        </label>
                      </div>
                    ))}
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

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
                      Active Provider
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
                {isEditing ? "Update Provider" : "Create Provider"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
