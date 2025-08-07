import { Link, useLocation } from "wouter";
import { 
  Settings, 
  Building, 
  Calendar, 
  Gauge, 
  TrendingUp,
  Tags,
  CreditCard,
  FileText,
  Zap,
  User,
  MoreHorizontal
} from "lucide-react";
import { cn } from "@/lib/utils";

const navigationItems = [
  {
    section: "Управление",
    items: [
      { path: "/services", name: "Услуги", icon: Settings, count: 12 },
      { path: "/providers", name: "Поставщики", icon: Building, count: 8 },
      { path: "/billing-periods", name: "Расчетные периоды", icon: Calendar, count: 24 },
      { path: "/meters", name: "Счетчики", icon: Gauge, count: 156 },
      { path: "/meter-readings", name: "Показания счетчиков", icon: TrendingUp, count: 1200 },
    ]
  },
  {
    section: "Финансы",
    items: [
      { path: "/tariffs", name: "Тарифы", icon: Tags, count: 32 },
      { path: "/payments", name: "Платежи", icon: CreditCard, count: 892 },
      { path: "/invoices", name: "Счета", icon: FileText, count: 543 },
    ]
  }
];

export function Sidebar() {
  const [location] = useLocation();

  return (
    <aside className="w-64 bg-white shadow-lg border-r border-secondary-200 flex flex-col">
      {/* Logo and Header */}
      <div className="p-6 border-b border-secondary-200">
        <Link href="/">
          <div className="flex items-center space-x-3 cursor-pointer">
            <div className="w-10 h-10 bg-primary-500 rounded-lg flex items-center justify-center">
              <Zap className="text-white text-lg" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-secondary-800">КоммунальныеУслуги Pro</h1>
              <p className="text-sm text-secondary-500">Панель администратора</p>
            </div>
          </div>
        </Link>
      </div>

      {/* Navigation Menu */}
      <nav className="flex-1 p-4 space-y-2">
        {navigationItems.map((section) => (
          <div key={section.section} className="space-y-1">
            <h3 className="text-xs uppercase text-secondary-500 font-medium tracking-wider px-3 py-2">
              {section.section}
            </h3>
            
            {section.items.map((item) => {
              const Icon = item.icon;
              const isActive = location === item.path;
              
              return (
                <Link key={item.path} href={item.path}>
                  <div className={cn(
                    "flex items-center px-3 py-2 rounded-lg font-medium transition-colors cursor-pointer",
                    isActive 
                      ? "text-primary-600 bg-primary-50" 
                      : "text-secondary-700 hover:bg-secondary-100"
                  )}>
                    <Icon className="w-5 h-5 mr-3" />
                    <span>{item.name}</span>
                    <span className={cn(
                      "ml-auto text-xs px-2 py-1 rounded-full",
                      isActive 
                        ? "bg-primary-500 text-white" 
                        : "bg-secondary-400 text-white"
                    )}>
                      {item.count}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {/* User Profile */}
      <div className="p-4 border-t border-secondary-200">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-primary-500 rounded-full flex items-center justify-center">
            <User className="text-white text-sm" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-secondary-800">Admin User</p>
            <p className="text-xs text-secondary-500">System Administrator</p>
          </div>
          <button className="text-secondary-500 hover:text-secondary-700">
            <MoreHorizontal className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
