import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Header } from "@/components/layout/header";
import { DataTable, type Column } from "@/components/ui/data-table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Eye, Edit, Trash2, CreditCard } from "lucide-react";
import { paymentsApi, invoicesApi } from "@/lib/api";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { PaymentModal } from "@/components/modals/payment-modal";
import type { Payment } from "@/types";

const getStatusColor = (status: string) => {
  switch (status.toLowerCase()) {
    case 'completed':
      return 'bg-green-100 text-green-800';
    case 'pending':
      return 'bg-orange-100 text-orange-800';
    case 'failed':
      return 'bg-red-100 text-red-800';
    case 'refunded':
      return 'bg-gray-100 text-gray-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

const getMethodColor = (method: string) => {
  switch (method.toLowerCase()) {
    case 'cash':
      return 'bg-green-100 text-green-800';
    case 'card':
      return 'bg-blue-100 text-blue-800';
    case 'bank_transfer':
      return 'bg-purple-100 text-purple-800';
    case 'online':
      return 'bg-cyan-100 text-cyan-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

export default function Payments() {
  const [searchValue, setSearchValue] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPayment, setEditingPayment] = useState<Payment | null>(null);
  const { toast } = useToast();

  const { data: payments = [], isLoading } = useQuery({
    queryKey: ['/api/payments'],
    queryFn: () => paymentsApi.getAll(),
  });

  const { data: invoices = [] } = useQuery({
    queryKey: ['/api/invoices'],
    queryFn: () => invoicesApi.getAll(),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => paymentsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/payments'] });
      toast({
        title: "Success",
        description: "Payment deleted successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete payment",
        variant: "destructive",
      });
    },
  });

  const getInvoiceNumber = (invoiceId: string | null) => {
    if (!invoiceId) return 'N/A';
    const invoice = invoices.find(i => i.id === invoiceId);
    return invoice?.invoiceNumber || 'Unknown';
  };

  const columns: Column<Payment>[] = [
    {
      key: 'invoiceId',
      label: 'Payment',
      sortable: true,
      render: (invoiceId, payment) => (
        <div className="flex items-center">
          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
            <CreditCard className="w-4 h-4 text-blue-600" />
          </div>
          <div>
            <div className="text-sm font-medium text-secondary-800">${payment.amount}</div>
            <div className="text-sm text-secondary-500">Invoice: {getInvoiceNumber(invoiceId)}</div>
          </div>
        </div>
      ),
    },
    {
      key: 'paymentMethod',
      label: 'Method',
      sortable: true,
      render: (paymentMethod) => (
        <Badge className={`${getMethodColor(paymentMethod)} px-2.5 py-0.5 rounded-full text-xs font-medium`}>
          {paymentMethod.replace('_', ' ')}
        </Badge>
      ),
    },
    {
      key: 'paymentDate',
      label: 'Payment Date',
      sortable: true,
      render: (paymentDate) => (
        <span className="text-sm text-secondary-800">
          {new Date(paymentDate).toLocaleDateString()}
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
      key: 'transactionId',
      label: 'Transaction ID',
      render: (transactionId) => (
        <span className="text-sm text-secondary-500 font-mono">
          {transactionId || 'N/A'}
        </span>
      ),
    },
    {
      key: 'notes',
      label: 'Notes',
      render: (notes) => (
        <span className="text-sm text-secondary-500">
          {notes ? (notes.length > 30 ? `${notes.substring(0, 30)}...` : notes) : 'No notes'}
        </span>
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

  const filteredPayments = payments.filter((payment) =>
    payment.amount.toString().includes(searchValue.toLowerCase()) ||
    payment.paymentMethod.toLowerCase().includes(searchValue.toLowerCase()) ||
    payment.status.toLowerCase().includes(searchValue.toLowerCase()) ||
    payment.transactionId?.toLowerCase().includes(searchValue.toLowerCase()) ||
    getInvoiceNumber(payment.invoiceId).toLowerCase().includes(searchValue.toLowerCase())
  );

  const handleEdit = (payment: Payment) => {
    setEditingPayment(payment);
    setIsModalOpen(true);
  };

  const handleDelete = (payment: Payment) => {
    if (window.confirm(`Are you sure you want to delete this payment of $${payment.amount}?`)) {
      deleteMutation.mutate(payment.id);
    }
  };

  const actions = (payment: Payment) => (
    <div className="flex items-center justify-end space-x-2">
      <Button variant="ghost" size="sm" title="View">
        <Eye className="w-4 h-4 text-primary-600" />
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => handleEdit(payment)}
        title="Edit"
      >
        <Edit className="w-4 h-4 text-secondary-600" />
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => handleDelete(payment)}
        title="Delete"
      >
        <Trash2 className="w-4 h-4 text-red-600" />
      </Button>
    </div>
  );

  return (
    <>
      <Header
        title="Payments Management"
        description="Manage customer payments and transaction records"
        searchPlaceholder="Search payments..."
        searchValue={searchValue}
        onSearchChange={setSearchValue}
        onAddClick={() => {
          setEditingPayment(null);
          setIsModalOpen(true);
        }}
        addButtonText="Add Payment"
      />
      
      <div className="flex-1 overflow-auto p-6">
        <DataTable
          title="Payments List"
          columns={columns}
          data={filteredPayments}
          loading={isLoading}
          actions={actions}
        />
      </div>

      <PaymentModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingPayment(null);
        }}
        payment={editingPayment}
      />
    </>
  );
}
