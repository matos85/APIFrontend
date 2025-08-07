import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Header } from "@/components/layout/header";
import { DataTable, type Column } from "@/components/ui/data-table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Eye, Edit, Trash2, Tags } from "lucide-react";
import { tariffsApi, servicesApi } from "@/lib/api";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { TariffModal } from "@/components/modals/tariff-modal";
import type { Tariff } from "@/types";

export default function Tariffs() {
  const [searchValue, setSearchValue] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTariff, setEditingTariff] = useState<Tariff | null>(null);
  const { toast } = useToast();

  const { data: tariffs = [], isLoading } = useQuery({
    queryKey: ['/api/tariffs'],
    queryFn: () => tariffsApi.getAll(),
  });

  const { data: services = [] } = useQuery({
    queryKey: ['/api/services'],
    queryFn: () => servicesApi.getAll(),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => tariffsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tariffs'] });
      toast({
        title: "Успешно",
        description: "Тариф успешно удален",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete tariff",
        variant: "destructive",
      });
    },
  });

  const getServiceName = (serviceId: string | null) => {
    if (!serviceId) return 'N/A';
    const service = services.find(s => s.id === serviceId);
    return service?.name || 'Unknown';
  };

  const columns: Column<Tariff>[] = [
    {
      key: 'name',
      label: 'Tariff',
      sortable: true,
      render: (_, tariff) => (
        <div className="flex items-center">
          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
            <Tags className="w-4 h-4 text-blue-600" />
          </div>
          <div>
            <div className="text-sm font-medium text-secondary-800">{tariff.name}</div>
            <div className="text-sm text-secondary-500">{getServiceName(tariff.serviceId)}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'rate',
      label: 'Rate',
      sortable: true,
      render: (rate) => (
        <span className="text-sm font-medium text-secondary-800">${rate}</span>
      ),
    },
    {
      key: 'effectiveDate',
      label: 'Effective Date',
      sortable: true,
      render: (effectiveDate) => (
        <span className="text-sm text-secondary-800">
          {new Date(effectiveDate).toLocaleDateString()}
        </span>
      ),
    },
    {
      key: 'expiryDate',
      label: 'Expiry Date',
      sortable: true,
      render: (expiryDate) => (
        <span className="text-sm text-secondary-800">
          {expiryDate ? new Date(expiryDate).toLocaleDateString() : 'No expiry'}
        </span>
      ),
    },
    {
      key: 'tierRange',
      label: 'Tier Range',
      render: (_, tariff) => (
        <span className="text-sm text-secondary-800">
          {tariff.tierMin && tariff.tierMax 
            ? `${tariff.tierMin} - ${tariff.tierMax}`
            : tariff.tierMin 
              ? `From ${tariff.tierMin}`
              : tariff.tierMax 
                ? `Up to ${tariff.tierMax}`
                : 'No tiers'
          }
        </span>
      ),
    },
    {
      key: 'isActive',
      label: 'Status',
      sortable: true,
      render: (isActive) => (
        <Badge className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
          isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
        }`}>
          {isActive ? 'Active' : 'Inactive'}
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

  const filteredTariffs = tariffs.filter((tariff) =>
    tariff.name.toLowerCase().includes(searchValue.toLowerCase()) ||
    getServiceName(tariff.serviceId).toLowerCase().includes(searchValue.toLowerCase()) ||
    tariff.rate.toString().includes(searchValue.toLowerCase())
  );

  const handleEdit = (tariff: Tariff) => {
    setEditingTariff(tariff);
    setIsModalOpen(true);
  };

  const handleDelete = (tariff: Tariff) => {
    if (window.confirm(`Are you sure you want to delete tariff "${tariff.name}"?`)) {
      deleteMutation.mutate(tariff.id);
    }
  };

  const actions = (tariff: Tariff) => (
    <div className="flex items-center justify-end space-x-2">
      <Button variant="ghost" size="sm" title="View">
        <Eye className="w-4 h-4 text-primary-600" />
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => handleEdit(tariff)}
        title="Edit"
      >
        <Edit className="w-4 h-4 text-secondary-600" />
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => handleDelete(tariff)}
        title="Delete"
      >
        <Trash2 className="w-4 h-4 text-red-600" />
      </Button>
    </div>
  );

  return (
    <>
      <Header
        title="Управление тарифами"
        description="Управление тарифами на коммунальные услуги и ценовыми структурами"
        searchPlaceholder="Поиск тарифов..."
        searchValue={searchValue}
        onSearchChange={setSearchValue}
        onAddClick={() => {
          setEditingTariff(null);
          setIsModalOpen(true);
        }}
        addButtonText="Добавить тариф"
      />
      
      <div className="flex-1 overflow-auto p-6">
        <DataTable
          title="Tariffs List"
          columns={columns}
          data={filteredTariffs}
          loading={isLoading}
          actions={actions}
        />
      </div>

      <TariffModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingTariff(null);
        }}
        tariff={editingTariff}
      />
    </>
  );
}
