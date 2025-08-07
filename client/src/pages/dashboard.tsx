import { useQuery } from "@tanstack/react-query";
import { Header } from "@/components/layout/header";
import { StatsCard } from "@/components/ui/stats-card";
import { 
  Settings, 
  Building, 
  Calendar, 
  Gauge, 
  TrendingUp, 
  Tags, 
  CreditCard, 
  FileText,
  CheckCircle,
  Clock,
  DollarSign
} from "lucide-react";
import { servicesApi, providersApi, billingPeriodsApi, metersApi, meterReadingsApi, tariffsApi, paymentsApi, invoicesApi } from "@/lib/api";

export default function Dashboard() {
  const { data: services = [] } = useQuery({
    queryKey: ['/api/services'],
    queryFn: () => servicesApi.getAll(),
  });

  const { data: providers = [] } = useQuery({
    queryKey: ['/api/providers'],
    queryFn: () => providersApi.getAll(),
  });

  const { data: billingPeriods = [] } = useQuery({
    queryKey: ['/api/billing-periods'],
    queryFn: () => billingPeriodsApi.getAll(),
  });

  const { data: meters = [] } = useQuery({
    queryKey: ['/api/meters'],
    queryFn: () => metersApi.getAll(),
  });

  const { data: meterReadings = [] } = useQuery({
    queryKey: ['/api/meter-readings'],
    queryFn: () => meterReadingsApi.getAll(),
  });

  const { data: tariffs = [] } = useQuery({
    queryKey: ['/api/tariffs'],
    queryFn: () => tariffsApi.getAll(),
  });

  const { data: payments = [] } = useQuery({
    queryKey: ['/api/payments'],
    queryFn: () => paymentsApi.getAll(),
  });

  const { data: invoices = [] } = useQuery({
    queryKey: ['/api/invoices'],
    queryFn: () => invoicesApi.getAll(),
  });

  // Calculate statistics
  const activeServices = services.filter(s => s.status === 'active').length;
  const pendingServices = services.filter(s => s.status === 'pending').length;
  const activeProviders = providers.filter(p => p.isActive).length;
  const activeMeters = meters.filter(m => m.status === 'active').length;
  const activeTariffs = tariffs.filter(t => t.isActive).length;
  const completedPayments = payments.filter(p => p.status === 'completed').length;
  const pendingInvoices = invoices.filter(i => i.status === 'pending').length;

  // Calculate total revenue from completed payments
  const totalRevenue = payments
    .filter(p => p.status === 'completed')
    .reduce((sum, p) => sum + parseFloat(p.amount), 0);

  const statsCards = [
    {
      label: "Всего услуг",
      value: services.length,
      change: `${activeServices} активных`,
      icon: Settings,
      color: 'blue' as const,
    },
    {
      label: "Активные поставщики",
      value: activeProviders,
      change: `${providers.length} всего`,
      icon: Building,
      color: 'green' as const,
    },
    {
      label: "Активные счетчики",
      value: activeMeters,
      change: `${meters.length} всего`,
      icon: Gauge,
      color: 'orange' as const,
    },
    {
      label: "Общий доход",
      value: `₽${(totalRevenue / 1000).toFixed(1)}К`,
      change: `${completedPayments} платежей`,
      icon: DollarSign,
      color: 'blue' as const,
    },
  ];

  const managementStats = [
    { label: "Расчетные периоды", value: billingPeriods.length, icon: Calendar },
    { label: "Показания счетчиков", value: meterReadings.length, icon: TrendingUp },
    { label: "Активные тарифы", value: activeTariffs, icon: Tags },
    { label: "Ожидающие счета", value: pendingInvoices, icon: FileText },
  ];

  return (
    <>
      <Header
        title="Обзор панели управления"
        description="Мониторинг производительности системы коммунальных услуг и ключевых показателей"
      />
      
      <div className="flex-1 overflow-auto p-6">
        {/* Main Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          {statsCards.map((card, index) => (
            <StatsCard
              key={index}
              label={card.label}
              value={card.value}
              change={card.change}
              icon={card.icon}
              color={card.color}
            />
          ))}
        </div>

        {/* Secondary Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          {managementStats.map((stat, index) => (
            <StatsCard
              key={index}
              label={stat.label}
              value={stat.value}
              icon={stat.icon}
              color="green"
            />
          ))}
        </div>

        {/* System Status Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Services Status */}
          <div className="bg-white rounded-lg shadow-sm border border-secondary-200 p-6">
            <h3 className="text-lg font-medium text-secondary-800 mb-4">Статус услуг</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span className="text-sm text-secondary-700">Активные</span>
                </div>
                <span className="text-sm font-medium">{activeServices}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Clock className="w-4 h-4 text-orange-500" />
                  <span className="text-sm text-secondary-700">В ожидании</span>
                </div>
                <span className="text-sm font-medium">{pendingServices}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Settings className="w-4 h-4 text-secondary-500" />
                  <span className="text-sm text-secondary-700">Неактивные</span>
                </div>
                <span className="text-sm font-medium">{services.length - activeServices - pendingServices}</span>
              </div>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-white rounded-lg shadow-sm border border-secondary-200 p-6">
            <h3 className="text-lg font-medium text-secondary-800 mb-4">Recent Activity</h3>
            <div className="space-y-3">
              <div className="text-sm text-secondary-600">
                {meterReadings.length > 0 && (
                  <p>{meterReadings.slice(-1)[0]?.readingValue} kWh reading recorded</p>
                )}
              </div>
              <div className="text-sm text-secondary-600">
                {payments.length > 0 && (
                  <p>Payment of ${payments.slice(-1)[0]?.amount} processed</p>
                )}
              </div>
              <div className="text-sm text-secondary-600">
                {invoices.length > 0 && (
                  <p>Invoice #{invoices.slice(-1)[0]?.invoiceNumber} generated</p>
                )}
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-lg shadow-sm border border-secondary-200 p-6">
            <h3 className="text-lg font-medium text-secondary-800 mb-4">Quick Actions</h3>
            <div className="space-y-2">
              <button className="w-full text-left p-2 rounded hover:bg-secondary-50 text-sm text-secondary-700">
                Generate Monthly Reports
              </button>
              <button className="w-full text-left p-2 rounded hover:bg-secondary-50 text-sm text-secondary-700">
                Process Pending Payments
              </button>
              <button className="w-full text-left p-2 rounded hover:bg-secondary-50 text-sm text-secondary-700">
                Export Billing Data
              </button>
              <button className="w-full text-left p-2 rounded hover:bg-secondary-50 text-sm text-secondary-700">
                System Maintenance
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
