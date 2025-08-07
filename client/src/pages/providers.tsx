import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Header } from "@/components/layout/header";
import { DataTable, type Column } from "@/components/ui/data-table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Eye, Edit, Trash2, Building } from "lucide-react";
import { providersApi } from "@/lib/api";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { ProviderModal } from "@/components/modals/provider-modal";
import type { Provider } from "@/types";

export default function Providers() {
  const [searchValue, setSearchValue] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProvider, setEditingProvider] = useState<Provider | null>(null);
  const { toast } = useToast();

  const { data: providers = [], isLoading } = useQuery({
    queryKey: ['/api/providers'],
    queryFn: () => providersApi.getAll(),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => providersApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/providers'] });
      toast({
        title: "Success",
        description: "Provider deleted successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete provider",
        variant: "destructive",
      });
    },
  });

  const columns: Column<Provider>[] = [
    {
      key: 'name',
      label: 'Provider',
      sortable: true,
      render: (_, provider) => (
        <div className="flex items-center">
          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
            <Building className="w-4 h-4 text-blue-600" />
          </div>
          <div>
            <div className="text-sm font-medium text-secondary-800">{provider.name}</div>
            <div className="text-sm text-secondary-500">{provider.contactInfo}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'serviceTypes',
      label: 'Service Types',
      render: (serviceTypes) => (
        <div className="flex flex-wrap gap-1">
          {serviceTypes?.map((type: string, index: number) => (
            <Badge key={index} className="bg-blue-100 text-blue-800 px-2 py-0.5 rounded text-xs">
              {type}
            </Badge>
          ))}
        </div>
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

  const filteredProviders = providers.filter((provider) =>
    provider.name.toLowerCase().includes(searchValue.toLowerCase()) ||
    provider.contactInfo?.toLowerCase().includes(searchValue.toLowerCase()) ||
    provider.serviceTypes?.some(type => 
      type.toLowerCase().includes(searchValue.toLowerCase())
    )
  );

  const handleEdit = (provider: Provider) => {
    setEditingProvider(provider);
    setIsModalOpen(true);
  };

  const handleDelete = (provider: Provider) => {
    if (window.confirm(`Are you sure you want to delete "${provider.name}"?`)) {
      deleteMutation.mutate(provider.id);
    }
  };

  const actions = (provider: Provider) => (
    <div className="flex items-center justify-end space-x-2">
      <Button variant="ghost" size="sm" title="View">
        <Eye className="w-4 h-4 text-primary-600" />
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => handleEdit(provider)}
        title="Edit"
      >
        <Edit className="w-4 h-4 text-secondary-600" />
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => handleDelete(provider)}
        title="Delete"
      >
        <Trash2 className="w-4 h-4 text-red-600" />
      </Button>
    </div>
  );

  return (
    <>
      <Header
        title="Providers Management"
        description="Manage utility service providers and their information"
        searchPlaceholder="Search providers..."
        searchValue={searchValue}
        onSearchChange={setSearchValue}
        onAddClick={() => {
          setEditingProvider(null);
          setIsModalOpen(true);
        }}
        addButtonText="Add Provider"
      />
      
      <div className="flex-1 overflow-auto p-6">
        <DataTable
          title="Providers List"
          columns={columns}
          data={filteredProviders}
          loading={isLoading}
          actions={actions}
        />
      </div>

      <ProviderModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingProvider(null);
        }}
        provider={editingProvider}
      />
    </>
  );
}
