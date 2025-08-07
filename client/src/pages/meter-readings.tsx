import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Header } from "@/components/layout/header";
import { DataTable, type Column } from "@/components/ui/data-table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Eye, Edit, Trash2, TrendingUp } from "lucide-react";
import { meterReadingsApi, metersApi } from "@/lib/api";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { MeterReadingModal } from "@/components/modals/meter-reading-modal";
import type { MeterReading } from "@/types";

const getReadingTypeColor = (type: string) => {
  switch (type.toLowerCase()) {
    case 'regular':
      return 'bg-green-100 text-green-800';
    case 'estimated':
      return 'bg-orange-100 text-orange-800';
    case 'final':
      return 'bg-blue-100 text-blue-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

export default function MeterReadings() {
  const [searchValue, setSearchValue] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMeterReading, setEditingMeterReading] = useState<MeterReading | null>(null);
  const { toast } = useToast();

  const { data: meterReadings = [], isLoading } = useQuery({
    queryKey: ['/api/meter-readings'],
    queryFn: () => meterReadingsApi.getAll(),
  });

  const { data: meters = [] } = useQuery({
    queryKey: ['/api/meters'],
    queryFn: () => metersApi.getAll(),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => meterReadingsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/meter-readings'] });
      toast({
        title: "Success",
        description: "Meter reading deleted successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete meter reading",
        variant: "destructive",
      });
    },
  });

  const getMeterInfo = (meterId: string | null) => {
    if (!meterId) return { serialNumber: 'N/A', location: '' };
    const meter = meters.find(m => m.id === meterId);
    return {
      serialNumber: meter?.serialNumber || 'Unknown',
      location: meter?.location || '',
    };
  };

  const columns: Column<MeterReading>[] = [
    {
      key: 'meterId',
      label: 'Meter',
      sortable: true,
      render: (meterId, reading) => {
        const meterInfo = getMeterInfo(meterId);
        return (
          <div className="flex items-center">
            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
              <TrendingUp className="w-4 h-4 text-blue-600" />
            </div>
            <div>
              <div className="text-sm font-medium text-secondary-800">{meterInfo.serialNumber}</div>
              <div className="text-sm text-secondary-500">{meterInfo.location || 'No location'}</div>
            </div>
          </div>
        );
      },
    },
    {
      key: 'readingValue',
      label: 'Reading Value',
      sortable: true,
      render: (readingValue) => (
        <span className="text-sm font-medium text-secondary-800">{readingValue}</span>
      ),
    },
    {
      key: 'readingDate',
      label: 'Reading Date',
      sortable: true,
      render: (readingDate) => (
        <span className="text-sm text-secondary-800">
          {new Date(readingDate).toLocaleDateString()}
        </span>
      ),
    },
    {
      key: 'readingType',
      label: 'Type',
      sortable: true,
      render: (readingType) => (
        <Badge className={`${getReadingTypeColor(readingType)} px-2.5 py-0.5 rounded-full text-xs font-medium`}>
          {readingType}
        </Badge>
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

  const filteredMeterReadings = meterReadings.filter((reading) => {
    const meterInfo = getMeterInfo(reading.meterId);
    return (
      meterInfo.serialNumber.toLowerCase().includes(searchValue.toLowerCase()) ||
      reading.readingType.toLowerCase().includes(searchValue.toLowerCase()) ||
      reading.notes?.toLowerCase().includes(searchValue.toLowerCase()) ||
      reading.readingValue.toString().includes(searchValue.toLowerCase())
    );
  });

  const handleEdit = (reading: MeterReading) => {
    setEditingMeterReading(reading);
    setIsModalOpen(true);
  };

  const handleDelete = (reading: MeterReading) => {
    const meterInfo = getMeterInfo(reading.meterId);
    if (window.confirm(`Are you sure you want to delete this reading for meter "${meterInfo.serialNumber}"?`)) {
      deleteMutation.mutate(reading.id);
    }
  };

  const actions = (reading: MeterReading) => (
    <div className="flex items-center justify-end space-x-2">
      <Button variant="ghost" size="sm" title="View">
        <Eye className="w-4 h-4 text-primary-600" />
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => handleEdit(reading)}
        title="Edit"
      >
        <Edit className="w-4 h-4 text-secondary-600" />
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => handleDelete(reading)}
        title="Delete"
      >
        <Trash2 className="w-4 h-4 text-red-600" />
      </Button>
    </div>
  );

  return (
    <>
      <Header
        title="Meter Readings Management"
        description="Manage meter readings and consumption data"
        searchPlaceholder="Search meter readings..."
        searchValue={searchValue}
        onSearchChange={setSearchValue}
        onAddClick={() => {
          setEditingMeterReading(null);
          setIsModalOpen(true);
        }}
        addButtonText="Add Reading"
      />
      
      <div className="flex-1 overflow-auto p-6">
        <DataTable
          title="Meter Readings List"
          columns={columns}
          data={filteredMeterReadings}
          loading={isLoading}
          actions={actions}
        />
      </div>

      <MeterReadingModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingMeterReading(null);
        }}
        meterReading={editingMeterReading}
      />
    </>
  );
}
