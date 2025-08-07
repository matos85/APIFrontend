import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Header } from "@/components/layout/header";
import { DataTable, type Column } from "@/components/ui/data-table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Eye, Edit, Trash2, Gauge } from "lucide-react";
import { metersApi, servicesApi, providersApi } from "@/lib/api";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { MeterModal } from "@/components/modals/meter-modal";
import type { Meter } from "@/types";

const getStatusColor = (status: string) => {
  switch (status.toLowerCase()) {
    case 'active':
      return 'bg-green-100 text-green-800';
    case 'inactive':
      return 'bg-gray-100 text-gray-800';
    case 'maintenance':
      return 'bg-orange-100 text-orange-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

export default function Meters() {
  const [searchValue, setSearchValue] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMeter, setEditingMeter] = useState<Meter | null>(null);
  const { toast } = useToast();

  const { data: meters = [], isLoading } = useQuery({
    queryKey: ['/api/meters'],
    queryFn: () => metersApi.getAll(),
  });

  const { data: services = [] } = useQuery({
    queryKey: ['/api/services'],
    queryFn: () => servicesApi.getAll(),
  });

  const { data: providers = [] } = useQuery({
    queryKey: ['/api/providers'],
    queryFn: () => providersApi.getAll(),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => metersApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/meters'] });
      toast({
        title: "Success",
        description: "Meter deleted successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete meter",
        variant: "destructive",
      });
    },
  });

  const getServiceName = (serviceId: string | null) => {
    if (!serviceId) return 'N/A';
    const service = services.find(s => s.id === serviceId);
    return service?.name || 'Unknown';
  };

  const getProviderName = (providerId: string | null) => {
    if (!providerId) return 'N/A';
    const provider = providers.find(p => p.id === providerId);
    return provider?.name || 'Unknown';
  };

  const columns: Column<Meter>[] = [
    {
      key: 'serialNumber',
      label: 'Meter',
      sortable: true,
      render: (_, meter) => (
        <div className="flex items-center">
          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
            <Gauge className="w-4 h-4 text-blue-600" />
          </div>
          <div>
            <div className="text-sm font-medium text-secondary-800">{meter.serialNumber}</div>
            <div className="text-sm text-secondary-500">{meter.location || 'No location'}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'serviceId',
      label: 'Service',
      render: (serviceId) => (
        <span className="text-sm text-secondary-800">{getServiceName(serviceId)}</span>
      ),
    },
    {
      key: 'providerId',
      label: 'Provider',
      render: (providerId) => (
        <span className="text-sm text-secondary-800">{getProviderName(providerId)}</span>
      ),
    },
    {
      key: 'installationDate',
      label: 'Installation Date',
      sortable: true,
      render: (installationDate) => (
        <span className="text-sm text-secondary-500">
          {installationDate ? new Date(installationDate).toLocaleDateString() : 'N/A'}
        </span>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (status) => (
        <Badge className={`${getStatusColor(status)} px-2.5 py-0.5 rounded-full text-xs font-medium`}>
          {status}
        </Badge>
      ),
    },
    {
      key: 'createdAt',
      label: 'Created',
      sortable: true,
      render: (createdAt) => (
        <span className="text-sm text-secondary-500">
          {new Date(createdAt).toLocaleDateString()}
        </span>
      ),
    },
  ];

  const filteredMeters = meters.filter((meter) =>
    meter.serialNumber.toLowerCase().includes(searchValue.toLowerCase()) ||
    meter.location?.toLowerCase().includes(searchValue.toLowerCase()) ||
    meter.status.toLowerCase().includes(searchValue.toLowerCase()) ||
    getServiceName(meter.serviceId).toLowerCase().includes(searchValue.toLowerCase()) ||
    getProviderName(meter.providerId).toLowerCase().includes(searchValue.toLowerCase())
  );

  const handleEdit = (meter: Meter) => {
    setEditingMeter(meter);
    setIsModalOpen(true);
  };

  const handleDelete = (meter: Meter) => {
    if (window.confirm(`Are you sure you want to delete meter "${meter.serialNumber}"?`)) {
      deleteMutation.mutate(meter.id);
    }
  };

  const actions = (meter: Meter) => (
    <div className="flex items-center justify-end space-x-2">
      <Button variant="ghost" size="sm" title="View">
        <Eye className="w-4 h-4 text-primary-600" />
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => handleEdit(meter)}
        title="Edit"
      >
        <Edit className="w-4 h-4 text-secondary-600" />
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => handleDelete(meter)}
        title="Delete"
      >
        <Trash2 className="w-4 h-4 text-red-600" />
      </Button>
    </div>
  );

  return (
    <>
      <Header
        title="Meters Management"
        description="Manage utility meters and their configurations"
        searchPlaceholder="Search meters..."
        searchValue={searchValue}
        onSearchChange={setSearchValue}
        onAddClick={() => {
          setEditingMeter(null);
          setIsModalOpen(true);
        }}
        addButtonText="Add Meter"
      />
      
      <div className="flex-1 overflow-auto p-6">
        <DataTable
          title="Meters List"
          columns={columns}
          data={filteredMeters}
          loading={isLoading}
          actions={actions}
        />
      </div>

      <MeterModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingMeter(null);
        }}
        meter={editingMeter}
      />
    </>
  );
}
