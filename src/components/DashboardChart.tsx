import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    Legend,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    LineChart,
    Line,
    CartesianGrid,
} from 'recharts';
import { Key } from 'react';
import { useDashboardQuery } from '../api/employeeApi';

const COLORS = ['#0088FE', '#00C49F', '#FF8042', '#FFBB28'];

const Dashboard = () => {
    const { data, isLoading, isError } = useDashboardQuery();

    if (isLoading) return <p className="p-6">Loading dashboard...</p>;
    if (isError) return <p className="p-6 text-red-500">Error loading dashboard</p>;
    if (!data) return <p className="p-6">No Data...</p>;

    const {
        kpis,
        departmentStats,
        statusStats,
        employmentTypeStats,
        salaryStats,
        hiringTrend,
    } = data;

    return (
        <div className="p-6 space-y-8">

            {/* ================= KPI CARDS ================= */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                <KpiCard title="Total" value={kpis.totalEmployees} />
                <KpiCard title="Active" value={kpis.active} color="text-green-600" />
                <KpiCard title="Inactive" value={kpis.inactive} color="text-gray-500" />
                <KpiCard title="On Leave" value={kpis.onLeave} color="text-yellow-500" />
                <KpiCard title="Terminated" value={kpis.terminated} color="text-red-500" />
            </div>

            {/* ================= ROW 1 ================= */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                {/* Employees by Department */}
                <ChartCard title="Employees by Department">
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={departmentStats}>
                            <XAxis dataKey="department" />
                            <YAxis />
                            <Tooltip />
                            <Legend />
                            <Bar dataKey="count" fill="#0088FE" />
                        </BarChart>
                    </ResponsiveContainer>
                </ChartCard>

                {/* Status Distribution */}
                <ChartCard title="Employee Status">
                    <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                            <Pie data={statusStats} dataKey="value" nameKey="name" outerRadius={100} label>
                                {statusStats.map((_, index) => (
                                    <Cell
                                        key={index}
                                        fill={COLORS[index % COLORS.length]}
                                    />
                                ))}
                            </Pie>
                            <Tooltip />
                            <Legend />
                        </PieChart>
                    </ResponsiveContainer>
                </ChartCard>
            </div>

            {/* ================= ROW 2 ================= */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                {/* Employment Type */}
                <ChartCard title="Employment Type Distribution">
                    <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                            <Pie data={employmentTypeStats} dataKey="value" nameKey="name" outerRadius={100} label>
                                {employmentTypeStats.map((_, index) => (
                                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip />
                            <Legend />
                        </PieChart>
                    </ResponsiveContainer>
                </ChartCard>

                {/* Avg Salary */}
                <ChartCard title="Average Salary by Department">
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={salaryStats}>
                            <XAxis dataKey="department" />
                            <YAxis />
                            <Tooltip />
                            <Legend />
                            <Bar dataKey="avgSalary" fill="#FF8042" />
                        </BarChart>
                    </ResponsiveContainer>
                </ChartCard>
            </div>

            {/* ================= ROW 3 ================= */}

            <ChartCard title="Hiring Trend (Monthly)">
                <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={hiringTrend}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Line type="monotone" dataKey="count" stroke="#00C49F" />
                    </LineChart>
                </ResponsiveContainer>
            </ChartCard>

        </div>
    );
};


const KpiCard = ({
    title,
    value,
    color = 'text-blue-600',
}: {
    title: string;
    value: number;
    color?: string;
}) => (
    <div className="bg-white p-4 rounded shadow text-center">
        <h3 className="text-sm text-gray-500">{title}</h3>
        <p className={`text-2xl font-bold ${color}`}>{value}</p>
    </div>
);

const ChartCard = ({
    title,
    children,
}: {
    title: string;
    children: React.ReactNode;
}) => (
    <div className="bg-white p-4 shadow rounded">
        <h2 className="text-lg font-bold mb-4">{title}</h2>
        {children}
    </div>
);

export default Dashboard;