import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Header } from "@/components/layout/header";
import { DataTable, type Column } from "@/components/ui/data-table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Eye, Edit, Trash2, FileText } from "lucide-react";
import { invoicesApi, billingPeriodsApi, metersApi } from "@/lib/api";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { InvoiceModal } from "@/components/modals/invoice-modal";
import type { Invoice } from "@/types";

const getStatusColor = (status: string) => {
  switch (status.toLowerCase()) {
    case 'paid':
      return 'bg-green-100 text-green-800';
    case 'pending':
      return 'bg-orange-100 text-orange-800';
    case 'overdue':
      return 'bg-red-100 text-red-800';
    case 'cancelled':
      return 'bg-gray-100 text-gray-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

export default function Invoices() {
  const [searchValue, setSearchValue] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null);
  const { toast } = useToast();

  const { data: invoices = [], isLoading } = useQuery({
    queryKey: ['/api/invoices'],
    queryFn: () => invoicesApi.getAll(),
  });

  const { data: billingPeriods = [] } = useQuery({
    queryKey: ['/api/billing-periods'],
    queryFn: () => billingPeriodsApi.getAll(),
  });

  const { data: meters = [] } = useQuery({
    queryKey: ['/api/meters'],
    queryFn: () => metersApi.getAll(),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => invoicesApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/invoices'] });
      toast({
        title: "Success",
        description: "Invoice deleted successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete invoice",
        variant: "destructive",
      });
    },
  });

  const getBillingPeriodName = (billingPeriodId: string | null) => {
    if (!billingPeriodId) return 'N/A';
    const period = billingPeriods.find(p => p.id === billingPeriodId);
    return period?.name || 'Unknown';
  };

  const getMeterSerial = (meterId: string | null) => {
    if (!meterId) return 'N/A';
    const meter = meters.find(m => m.id === meterId);
    return meter?.serialNumber || 'Unknown';
  };

  const columns: Column<Invoice>[] = [
    {
      key: 'invoiceNumber',
      label: 'Invoice',
      sortable: true,
      render: (_, invoice) => (
        <div className="flex items-center">
          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
            <FileText className="w-4 h-4 text-blue-600" />
          </div>
          <div>
            <div className="text-sm font-medium text-secondary-800">{invoice.invoiceNumber}</div>
            <div className="text-sm text-secondary-500">${invoice.amount}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'billingPeriodId',
      label: 'Billing Period',
      render: (billingPeriodId) => (
        <span className="text-sm text-secondary-800">{getBillingPeriodName(billingPeriodId)}</span>
      ),
    },
    {
      key: 'meterId',
      label: 'Meter',
      render: (meterId) => (
        <span className="text-sm text-secondary-800">{getMeterSerial(meterId)}</span>
      ),
    },
    {
      key: 'consumption',
      label: 'Consumption',
      render: (consumption) => (
        <span className="text-sm text-secondary-800">
          {consumption ? `${consumption} units` : 'N/A'}
        </span>
      ),
    },
    {
      key: 'issueDate',
      label: 'Issue Date',
      sortable: true,
      render: (issueDate) => (
        <span className="text-sm text-secondary-800">
          {new Date(issueDate).toLocaleDateString()}
        </span>
      ),
    },
    {
      key: 'dueDate',
      label: 'Due Date',
      sortable: true,
      render: (dueDate, invoice) => {
        const isOverdue = new Date(dueDate) < new Date() && invoice.status !== 'paid';
        return (
          <span className={`text-sm ${isOverdue ? 'text-red-600 font-medium' : 'text-secondary-800'}`}>
            {new Date(dueDate).toLocaleDateString()}
          </span>
        );
      },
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

  const filteredInvoices = invoices.filter((invoice) =>
    invoice.invoiceNumber.toLowerCase().includes(searchValue.toLowerCase()) ||
    invoice.amount.toString().includes(searchValue.toLowerCase()) ||
    invoice.status.toLowerCase().includes(searchValue.toLowerCase()) ||
    getBillingPeriodName(invoice.billingPeriodId).toLowerCase().includes(searchValue.toLowerCase()) ||
    getMeterSerial(invoice.meterId).toLowerCase().includes(searchValue.toLowerCase())
  );

  const handleEdit = (invoice: Invoice) => {
    setEditingInvoice(invoice);
    setIsModalOpen(true);
  };

  const handleDelete = (invoice: Invoice) => {
    if (window.confirm(`Are you sure you want to delete invoice "${invoice.invoiceNumber}"?`)) {
      deleteMutation.mutate(invoice.id);
    }
  };

  const actions = (invoice: Invoice) => (
    <div className="flex items-center justify-end space-x-2">
      <Button variant="ghost" size="sm" title="View">
        <Eye className="w-4 h-4 text-primary-600" />
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => handleEdit(invoice)}
        title="Edit"
      >
        <Edit className="w-4 h-4 text-secondary-600" />
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => handleDelete(invoice)}
        title="Delete"
      >
        <Trash2 className="w-4 h-4 text-red-600" />
      </Button>
    </div>
  );

  return (
    <>
      <Header
        title="Invoices Management"
        description="Manage customer invoices and billing statements"
        searchPlaceholder="Search invoices..."
        searchValue={searchValue}
        onSearchChange={setSearchValue}
        onAddClick={() => {
          setEditingInvoice(null);
          setIsModalOpen(true);
        }}
        addButtonText="Add Invoice"
      />
      
      <div className="flex-1 overflow-auto p-6">
        <DataTable
          title="Invoices List"
          columns={columns}
          data={filteredInvoices}
          loading={isLoading}
          actions={actions}
        />
      </div>

      <InvoiceModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingInvoice(null);
        }}
        invoice={editingInvoice}
      />
    </>
  );
}
