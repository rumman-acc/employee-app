import {
  BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, CartesianGrid,
} from 'recharts';
import { useDashboardQuery } from '../api/employeeApi';

// ── Design tokens (match CSS vars) ───────────────────────────────────────────
const CHART_COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#8B5CF6', '#EC4899'];

const AXIS_STYLE  = { fill: '#4E566A', fontSize: 11, fontFamily: 'Outfit, sans-serif' };
const GRID_COLOR  = 'rgba(255,255,255,0.05)';
const TOOLTIP_STYLE = {
  backgroundColor: '#151929',
  border: '1px solid rgba(255,255,255,0.08)',
  borderRadius: 8,
  fontFamily: 'Outfit, sans-serif',
  fontSize: 12,
  color: '#F0F4FF',
};

// ── Custom Tooltip ────────────────────────────────────────────────────────────
const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={TOOLTIP_STYLE}>
      <p style={{ color: '#8B95B0', fontSize: 11, marginBottom: 6, padding: '8px 12px 0' }}>{label}</p>
      {payload.map((p: any, i: number) => (
        <div key={i} style={{ padding: '2px 12px 8px', display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ width: 8, height: 8, borderRadius: 2, background: p.color, display: 'inline-block' }} />
          <span style={{ color: '#F0F4FF', fontWeight: 500 }}>
            {typeof p.value === 'number' && p.value > 1000
              ? `₹${p.value.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`
              : p.value}
          </span>
        </div>
      ))}
    </div>
  );
};

// ── KPI Card ─────────────────────────────────────────────────────────────────
const KpiCard = ({
  title, value, variant = 'total',
}: {
  title: string; value: number; variant?: string;
}) => (
  <div className={`kpi-card ${variant}`}>
    <p className="kpi-label">{title}</p>
    <p className="kpi-value">{value.toLocaleString()}</p>
  </div>
);

// ── Chart Card ────────────────────────────────────────────────────────────────
const ChartCard = ({
  title, tag, children, full,
}: {
  title: string; tag?: string; children: React.ReactNode; full?: boolean;
}) => (
  <div className={`chart-card${full ? ' chart-card-full' : ''}`}>
    <div className="chart-card-header">
      <h2 className="chart-card-title">{title}</h2>
      {tag && <span className="chart-card-tag">{tag}</span>}
    </div>
    <div className="chart-card-body">{children}</div>
  </div>
);

// ── Dashboard ─────────────────────────────────────────────────────────────────
const Dashboard = () => {
  const { data, isLoading, isError } = useDashboardQuery();

  if (isLoading) return (
    <div className="charts-section">
      <div className="kpi-grid">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="kpi-card" style={{ height: 90 }}>
            <div className="skeleton-shimmer" style={{ height: 12, width: 60, marginBottom: 14, borderRadius: 4 }} />
            <div className="skeleton-shimmer" style={{ height: 30, width: 50, borderRadius: 6 }} />
          </div>
        ))}
      </div>
    </div>
  );

  if (isError) return (
    <div style={{ padding: 28, color: '#EF4444', fontFamily: 'var(--font-mono)', fontSize: 13 }}>
      ✕ Failed to load dashboard data
    </div>
  );

  if (!data) return null;

  const { kpis, departmentStats, statusStats, employmentTypeStats, salaryStats, hiringTrend } = data;

  return (
    <>
      {/* KPIs */}
      <div className="kpi-grid">
        <KpiCard title="Total Employees" value={kpis.totalEmployees} variant="total" />
        <KpiCard title="Active"          value={kpis.active}         variant="active" />
        <KpiCard title="Inactive"        value={kpis.inactive}       variant="inactive" />
        <KpiCard title="On Leave"        value={kpis.onLeave}        variant="leave" />
        <KpiCard title="Terminated"      value={kpis.terminated}     variant="term" />
      </div>

      {/* Charts */}
      <div className="charts-section">

        {/* Row 1 */}
        <div className="charts-row">
          <ChartCard title="Employees by Department" tag="HEADCOUNT">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={departmentStats} barSize={22}>
                <CartesianGrid vertical={false} stroke={GRID_COLOR} />
                <XAxis dataKey="department" tick={AXIS_STYLE} axisLine={false} tickLine={false} />
                <YAxis tick={AXIS_STYLE} axisLine={false} tickLine={false} width={28} />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
                <Bar dataKey="count" fill="#3B82F6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Status Distribution" tag="WORKFORCE">
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={statusStats}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={95}
                  paddingAngle={3}
                >
                  {statusStats.map((_: any, i: number) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} stroke="none" />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend
                  iconType="circle"
                  iconSize={8}
                  wrapperStyle={{ fontFamily: 'Outfit', fontSize: 11, color: '#8B95B0' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>

        {/* Row 2 */}
        <div className="charts-row">
          <ChartCard title="Employment Type" tag="CONTRACT MIX">
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={employmentTypeStats}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={95}
                  paddingAngle={3}
                >
                  {employmentTypeStats.map((_: any, i: number) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} stroke="none" />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
                <Legend
                  iconType="circle"
                  iconSize={8}
                  wrapperStyle={{ fontFamily: 'Outfit', fontSize: 11, color: '#8B95B0' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard title="Avg. Salary by Department" tag="COMPENSATION">
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={salaryStats} barSize={22}>
                <CartesianGrid vertical={false} stroke={GRID_COLOR} />
                <XAxis dataKey="department" tick={AXIS_STYLE} axisLine={false} tickLine={false} />
                <YAxis
                  tick={AXIS_STYLE}
                  axisLine={false}
                  tickLine={false}
                  width={48}
                  tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`}
                />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
                <Bar dataKey="avgSalary" fill="#F59E0B" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>

        {/* Row 3 — full width */}
        <div className="charts-row">
          <ChartCard title="Monthly Hiring Trend" tag="GROWTH" full>
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={hiringTrend}>
                <CartesianGrid stroke={GRID_COLOR} strokeDasharray="4 4" />
                <XAxis dataKey="month" tick={AXIS_STYLE} axisLine={false} tickLine={false} />
                <YAxis tick={AXIS_STYLE} axisLine={false} tickLine={false} width={28} />
                <Tooltip content={<CustomTooltip />} />
                <Line
                  type="monotone"
                  dataKey="count"
                  stroke="#10B981"
                  strokeWidth={2}
                  dot={{ fill: '#10B981', r: 3, strokeWidth: 0 }}
                  activeDot={{ r: 5, fill: '#10B981', stroke: '#0C0F17', strokeWidth: 2 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>

      </div>
    </>
  );
};

export default Dashboard;