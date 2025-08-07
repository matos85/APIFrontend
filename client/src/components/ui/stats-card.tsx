import { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StatsCardProps {
  label: string;
  value: string | number;
  change?: string;
  changeType?: 'increase' | 'decrease' | 'neutral';
  icon: LucideIcon;
  color?: 'blue' | 'green' | 'orange' | 'red';
}

const colorClasses = {
  blue: {
    bg: "bg-blue-50",
    text: "text-blue-500",
    change: "text-blue-600"
  },
  green: {
    bg: "bg-green-50",
    text: "text-green-500",
    change: "text-green-600"
  },
  orange: {
    bg: "bg-orange-50",
    text: "text-orange-500",
    change: "text-orange-600"
  },
  red: {
    bg: "bg-red-50",
    text: "text-red-500",
    change: "text-red-600"
  },
};

export function StatsCard({
  label,
  value,
  change,
  changeType = 'increase',
  icon: Icon,
  color = 'blue'
}: StatsCardProps) {
  const colors = colorClasses[color];
  
  return (
    <Card className="bg-white shadow-sm border border-secondary-200">
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-secondary-500">{label}</p>
            <p className="text-2xl font-semibold text-secondary-800">{value}</p>
            {change && (
              <p className={cn(
                "text-sm flex items-center mt-1",
                changeType === 'increase' ? colors.change : 
                changeType === 'decrease' ? "text-red-600" : "text-secondary-500"
              )}>
                <span>{change}</span>
              </p>
            )}
          </div>
          <div className={cn("w-12 h-12 rounded-lg flex items-center justify-center", colors.bg)}>
            <Icon className={cn("text-xl", colors.text)} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
