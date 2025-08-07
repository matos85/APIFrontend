import { apiRequest } from './queryClient';
import { API_BASE_URL } from '@/config/api';
import type {
  Service, InsertService,
  Provider, InsertProvider,
  BillingPeriod, InsertBillingPeriod,
  Meter, InsertMeter,
  MeterReading, InsertMeterReading,
  Tariff, InsertTariff,
  Payment, InsertPayment,
  Invoice, InsertInvoice,
} from '@/types';

// Generic CRUD API functions
const createCrudApi = <T, InsertT>(endpoint: string) => ({
  getAll: async (): Promise<T[]> => {
    const response = await apiRequest('GET', `${API_BASE_URL}${endpoint}`);
    return response.json();
  },

  getById: async (id: string): Promise<T> => {
    const response = await apiRequest('GET', `${API_BASE_URL}${endpoint}/${id}`);
    return response.json();
  },

  create: async (data: InsertT): Promise<T> => {
    const response = await apiRequest('POST', `${API_BASE_URL}${endpoint}`, data);
    return response.json();
  },

  update: async (id: string, data: Partial<InsertT>): Promise<T> => {
    const response = await apiRequest('PUT', `${API_BASE_URL}${endpoint}/${id}`, data);
    return response.json();
  },

  delete: async (id: string): Promise<void> => {
    await apiRequest('DELETE', `${API_BASE_URL}${endpoint}/${id}`);
  },
});

// Export specific APIs
export const servicesApi = createCrudApi<Service, InsertService>('/services');
export const providersApi = createCrudApi<Provider, InsertProvider>('/providers');
export const billingPeriodsApi = createCrudApi<BillingPeriod, InsertBillingPeriod>('/billing-periods');
export const metersApi = createCrudApi<Meter, InsertMeter>('/meters');
export const meterReadingsApi = createCrudApi<MeterReading, InsertMeterReading>('/meter-readings');
export const tariffsApi = createCrudApi<Tariff, InsertTariff>('/tariffs');
export const paymentsApi = createCrudApi<Payment, InsertPayment>('/payments');
export const invoicesApi = createCrudApi<Invoice, InsertInvoice>('/invoices');
