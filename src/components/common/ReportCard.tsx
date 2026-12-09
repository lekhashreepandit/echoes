
import type { ReactNode } from 'react';

interface ReportCardProps {
  icon: ReactNode;
  value: number;
  label: string;
}

export default function ReportCard({
  icon,
  value,
  label
}: ReportCardProps) {
  return (
    <div className="report-card">
      <div className="report-card-icon">{icon}</div>
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  );
}
