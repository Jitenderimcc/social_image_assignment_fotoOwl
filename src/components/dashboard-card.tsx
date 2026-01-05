interface DashboardCardProps {
  title: string;
  description: string;
  gradient: string;
  border: string;
}

export function DashboardCard({ title, description, gradient, border }: DashboardCardProps) {
  return (
    <div className={`p-6 bg-gradient-to-br ${gradient} rounded-lg border ${border}`}>
      <h3 className="font-semibold text-gray-900 mb-2">{title}</h3>
      <p className="text-sm text-gray-600">{description}</p>
    </div>
  );
}