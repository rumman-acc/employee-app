import { Suspense, lazy } from 'react';

const Dashboard = lazy(() => import('../components/DashboardChart'));

const DashboardSkeleton = () => (
  <>
    <div className="kpi-grid">
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="kpi-card" style={{ minHeight: 86 }}>
          <div
            className="skeleton-shimmer"
            style={{ height: 11, width: 55, marginBottom: 14, borderRadius: 3 }}
          />
          <div
            className="skeleton-shimmer"
            style={{ height: 28, width: 48, borderRadius: 6 }}
          />
        </div>
      ))}
    </div>
    <div className="charts-section">
      <div className="charts-row">
        {[0, 1].map((i) => (
          <div key={i} className="chart-card">
            <div className="chart-card-header">
              <div className="skeleton-shimmer" style={{ height: 12, width: 140, borderRadius: 3 }} />
            </div>
            <div className="chart-card-body">
              <div className="skeleton-shimmer" style={{ height: 280, borderRadius: 8 }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  </>
);

const DashboardPage = () => (
  <Suspense fallback={<DashboardSkeleton />}>
    <Dashboard />
  </Suspense>
);

export default DashboardPage;