import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Header } from "@/components/layout/header";
import { DataTable, type Column } from "@/components/ui/data-table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Eye, Edit, Trash2, Zap, Droplets, Flame } from "lucide-react";
import { servicesApi } from "@/lib/api";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { ServiceModal } from "@/components/modals/service-modal";
import type { Service } from "@/types";

const getServiceIcon = (type: string) => {
  switch (type.toLowerCase()) {
    case 'electricity':
      return <Zap className="w-4 h-4 text-blue-600" />;
    case 'water':
      return <Droplets className="w-4 h-4 text-blue-600" />;
    case 'gas':
      return <Flame className="w-4 h-4 text-orange-600" />;
    default:
      return <Zap className="w-4 h-4 text-blue-600" />;
  }
};

const getServiceTypeColor = (type: string) => {
  switch (type.toLowerCase()) {
    case 'electricity':
      return 'bg-blue-100 text-blue-800';
    case 'water':
      return 'bg-cyan-100 text-cyan-800';
    case 'gas':
      return 'bg-orange-100 text-orange-800';
    case 'heating':
      return 'bg-red-100 text-red-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

const getStatusColor = (status: string) => {
  switch (status.toLowerCase()) {
    case 'active':
      return 'bg-green-100 text-green-800';
    case 'inactive':
      return 'bg-gray-100 text-gray-800';
    case 'pending':
      return 'bg-orange-100 text-orange-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

export default function Services() {
  const [searchValue, setSearchValue] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const { toast } = useToast();

  const { data: services = [], isLoading } = useQuery({
    queryKey: ['/api/services'],
    queryFn: () => servicesApi.getAll(),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => servicesApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/services'] });
      toast({
        title: "Успешно",
        description: "Услуга успешно удалена",
      });
    },
    onError: () => {
      toast({
        title: "Ошибка",
        description: "Не удалось удалить услугу",
        variant: "destructive",
      });
    },
  });

  const columns: Column<Service>[] = [
    {
      key: 'name',
      label: 'Услуга',
      sortable: true,
      render: (_, service) => (
        <div className="flex items-center">
          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
            {getServiceIcon(service.type)}
          </div>
          <div>
            <div className="text-sm font-medium text-secondary-800">{service.name}</div>
            <div className="text-sm text-secondary-500">{service.description}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'type',
      label: 'Тип',
      sortable: true,
      render: (type) => (
        <Badge className={`${getServiceTypeColor(type)} px-2.5 py-0.5 rounded-full text-xs font-medium`}>
          {type === 'electricity' ? 'Электричество' : type === 'water' ? 'Вода' : type === 'gas' ? 'Газ' : type === 'heating' ? 'Отопление' : type}
        </Badge>
      ),
    },
    {
      key: 'status',
      label: 'Статус',
      sortable: true,
      render: (status) => (
        <Badge className={`${getStatusColor(status)} px-2.5 py-0.5 rounded-full text-xs font-medium`}>
          {status === 'active' ? 'Активная' : status === 'inactive' ? 'Неактивная' : status === 'pending' ? 'В ожидании' : status}
        </Badge>
      ),
    },
    {
      key: 'baseRate',
      label: 'Базовый тариф',
      sortable: true,
      render: (baseRate, service) => (
        <span className="text-sm text-secondary-800">
          ₽{baseRate}/{service.unit}
        </span>
      ),
    },
    {
      key: 'createdAt',
      label: 'Создана',
      sortable: true,
      render: (createdAt) => (
        <span className="text-sm text-secondary-500">
          {new Date(createdAt).toLocaleDateString('ru-RU')}
        </span>
      ),
    },
  ];

  const filteredServices = services.filter((service) =>
    service.name.toLowerCase().includes(searchValue.toLowerCase()) ||
    service.type.toLowerCase().includes(searchValue.toLowerCase()) ||
    service.description?.toLowerCase().includes(searchValue.toLowerCase())
  );

  const handleEdit = (service: Service) => {
    setEditingService(service);
    setIsModalOpen(true);
  };

  const handleDelete = (service: Service) => {
    if (window.confirm(`Вы уверены, что хотите удалить услугу "${service.name}"?`)) {
      deleteMutation.mutate(service.id);
    }
  };

  const actions = (service: Service) => (
    <div className="flex items-center justify-end space-x-2">
      <Button variant="ghost" size="sm" title="Просмотр">
        <Eye className="w-4 h-4 text-primary-600" />
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => handleEdit(service)}
        title="Редактировать"
      >
        <Edit className="w-4 h-4 text-secondary-600" />
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => handleDelete(service)}
        title="Удалить"
      >
        <Trash2 className="w-4 h-4 text-red-600" />
      </Button>
    </div>
  );

  return (
    <>
      <Header
        title="Управление услугами"
        description="Управление коммунальными услугами и их конфигурациями"
        searchPlaceholder="Поиск услуг..."
        searchValue={searchValue}
        onSearchChange={setSearchValue}
        onAddClick={() => {
          setEditingService(null);
          setIsModalOpen(true);
        }}
        addButtonText="Добавить услугу"
      />
      
      <div className="flex-1 overflow-auto p-6">
        <DataTable
          title="Список услуг"
          columns={columns}
          data={filteredServices}
          loading={isLoading}
          actions={actions}
        />
      </div>

      <ServiceModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingService(null);
        }}
        service={editingService}
      />
    </>
  );
}
