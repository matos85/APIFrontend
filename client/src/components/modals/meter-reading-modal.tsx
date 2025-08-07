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
import { meterReadingsApi, metersApi } from "@/lib/api";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { MeterReading } from "@/types";
import { Save } from "lucide-react";

const meterReadingSchema = z.object({
  meterId: z.string().min(1, "Meter is required"),
  readingValue: z.string().min(1, "Reading value is required"),
  readingDate: z.string().min(1, "Reading date is required"),
  readingType: z.enum(["regular", "estimated", "final"]),
  notes: z.string().optional(),
});

type MeterReadingFormData = z.infer<typeof meterReadingSchema>;

interface MeterReadingModalProps {
  isOpen: boolean;
  onClose: () => void;
  meterReading?: MeterReading | null;
}

export function MeterReadingModal({ isOpen, onClose, meterReading }: MeterReadingModalProps) {
  const { toast } = useToast();
  const isEditing = !!meterReading;

  const { data: meters = [] } = useQuery({
    queryKey: ['/api/meters'],
    queryFn: () => metersApi.getAll(),
    enabled: isOpen,
  });

  const form = useForm<MeterReadingFormData>({
    resolver: zodResolver(meterReadingSchema),
    defaultValues: {
      meterId: "",
      readingValue: "",
      readingDate: "",
      readingType: "regular",
      notes: "",
    },
  });

  const createMutation = useMutation({
    mutationFn: (data: any) => meterReadingsApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/meter-readings'] });
      toast({
        title: "Success",
        description: "Meter reading created successfully",
      });
      onClose();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create meter reading",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      meterReadingsApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/meter-readings'] });
      toast({
        title: "Success",
        description: "Meter reading updated successfully",
      });
      onClose();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update meter reading",
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    if (meterReading) {
      form.reset({
        meterId: meterReading.meterId || "",
        readingValue: meterReading.readingValue,
        readingDate: new Date(meterReading.readingDate).toISOString().split('T')[0],
        readingType: meterReading.readingType as any,
        notes: meterReading.notes || "",
      });
    } else {
      // Set default reading date to today
      const today = new Date().toISOString().split('T')[0];
      form.reset({
        meterId: "",
        readingValue: "",
        readingDate: today,
        readingType: "regular",
        notes: "",
      });
    }
  }, [meterReading, form]);

  const onSubmit = (data: MeterReadingFormData) => {
    const submitData = {
      ...data,
      readingDate: new Date(data.readingDate).toISOString(),
      notes: data.notes || null,
    };

    if (isEditing && meterReading) {
      updateMutation.mutate({ id: meterReading.id, data: submitData });
    } else {
      createMutation.mutate(submitData);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>
            {isEditing ? "Edit Meter Reading" : "Create New Meter Reading"}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="meterId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Meter *</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select meter" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {meters.map((meter) => (
                        <SelectItem key={meter.id} value={meter.id}>
                          {meter.serialNumber} - {meter.location || 'No location'}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="readingValue"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Reading Value *</FormLabel>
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

              <FormField
                control={form.control}
                name="readingDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Reading Date *</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="readingType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Reading Type</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select reading type" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="regular">Regular</SelectItem>
                      <SelectItem value="estimated">Estimated</SelectItem>
                      <SelectItem value="final">Final</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Enter any additional notes"
                      rows={3}
                      {...field}
                    />
                  </FormControl>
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
                {isEditing ? "Update Reading" : "Create Reading"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
