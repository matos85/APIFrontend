import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Header } from "@/components/layout/header";
import { DataTable, type Column } from "@/components/ui/data-table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Eye, Edit, Trash2, Calendar } from "lucide-react";
import { billingPeriodsApi } from "@/lib/api";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { BillingPeriodModal } from "@/components/modals/billing-period-modal";
import type { BillingPeriod } from "@/types";

const getStatusColor = (status: string) => {
  switch (status.toLowerCase()) {
    case 'active':
      return 'bg-green-100 text-green-800';
    case 'closed':
      return 'bg-gray-100 text-gray-800';
    case 'draft':
      return 'bg-orange-100 text-orange-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

export default function BillingPeriods() {
  const [searchValue, setSearchValue] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBillingPeriod, setEditingBillingPeriod] = useState<BillingPeriod | null>(null);
  const { toast } = useToast();

  const { data: billingPeriods = [], isLoading } = useQuery({
    queryKey: ['/api/billing-periods'],
    queryFn: () => billingPeriodsApi.getAll(),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => billingPeriodsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/billing-periods'] });
      toast({
        title: "Success",
        description: "Billing period deleted successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete billing period",
        variant: "destructive",
      });
    },
  });

  const columns: Column<BillingPeriod>[] = [
    {
      key: 'name',
      label: 'Period',
      sortable: true,
      render: (_, period) => (
        <div className="flex items-center">
          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
            <Calendar className="w-4 h-4 text-blue-600" />
          </div>
          <div>
            <div className="text-sm font-medium text-secondary-800">{period.name}</div>
            <div className="text-sm text-secondary-500">
              {new Date(period.startDate).toLocaleDateString()} - {new Date(period.endDate).toLocaleDateString()}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: 'startDate',
      label: 'Start Date',
      sortable: true,
      render: (startDate) => (
        <span className="text-sm text-secondary-800">
          {new Date(startDate).toLocaleDateString()}
        </span>
      ),
    },
    {
      key: 'endDate',
      label: 'End Date',
      sortable: true,
      render: (endDate) => (
        <span className="text-sm text-secondary-800">
          {new Date(endDate).toLocaleDateString()}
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

  const filteredBillingPeriods = billingPeriods.filter((period) =>
    period.name.toLowerCase().includes(searchValue.toLowerCase()) ||
    period.status.toLowerCase().includes(searchValue.toLowerCase())
  );

  const handleEdit = (period: BillingPeriod) => {
    setEditingBillingPeriod(period);
    setIsModalOpen(true);
  };

  const handleDelete = (period: BillingPeriod) => {
    if (window.confirm(`Are you sure you want to delete "${period.name}"?`)) {
      deleteMutation.mutate(period.id);
    }
  };

  const actions = (period: BillingPeriod) => (
    <div className="flex items-center justify-end space-x-2">
      <Button variant="ghost" size="sm" title="View">
        <Eye className="w-4 h-4 text-primary-600" />
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => handleEdit(period)}
        title="Edit"
      >
        <Edit className="w-4 h-4 text-secondary-600" />
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => handleDelete(period)}
        title="Delete"
      >
        <Trash2 className="w-4 h-4 text-red-600" />
      </Button>
    </div>
  );

  return (
    <>
      <Header
        title="Billing Periods Management"
        description="Manage billing periods and their date ranges"
        searchPlaceholder="Search billing periods..."
        searchValue={searchValue}
        onSearchChange={setSearchValue}
        onAddClick={() => {
          setEditingBillingPeriod(null);
          setIsModalOpen(true);
        }}
        addButtonText="Add Period"
      />
      
      <div className="flex-1 overflow-auto p-6">
        <DataTable
          title="Billing Periods List"
          columns={columns}
          data={filteredBillingPeriods}
          loading={isLoading}
          actions={actions}
        />
      </div>

      <BillingPeriodModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingBillingPeriod(null);
        }}
        billingPeriod={editingBillingPeriod}
      />
    </>
  );
}
