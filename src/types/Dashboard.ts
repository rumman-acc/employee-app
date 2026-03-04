export interface DashboardResponse {
  kpis: {
    totalEmployees: number;
    active: number;
    inactive: number;
    onLeave: number;
    terminated: number;
  };
  departmentStats: {
    department: string;
    count: number;
  }[];
  statusStats: {
    name: string;
    value: number;
  }[];
  employmentTypeStats: {
    name: string;
    value: number;
  }[];
  salaryStats: {
    department: string;
    avgSalary: number;
  }[];
  hiringTrend: {
    month: string;
    count: number;
  }[];
}