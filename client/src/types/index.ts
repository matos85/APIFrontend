export type {
  Service,
  InsertService,
  Provider,
  InsertProvider,
  BillingPeriod,
  InsertBillingPeriod,
  Meter,
  InsertMeter,
  MeterReading,
  InsertMeterReading,
  Tariff,
  InsertTariff,
  Payment,
  InsertPayment,
  Invoice,
  InsertInvoice,
} from "@shared/schema";

export interface StatsCard {
  id: string;
  label: string;
  value: string | number;
  change: string;
  changeType: 'increase' | 'decrease' | 'neutral';
  icon: string;
  color: 'blue' | 'green' | 'orange' | 'red';
}

export interface DataTableColumn {
  key: string;
  label: string;
  sortable?: boolean;
  render?: (value: any, row: any) => React.ReactNode;
}

export interface PaginationInfo {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface FilterState {
  search: string;
  [key: string]: any;
}
