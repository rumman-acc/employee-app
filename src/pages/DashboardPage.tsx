import { Suspense, lazy } from 'react';
import SkeletonLoader from '../components/SkeletonLoader';

const DashboardChart = lazy(() => import('../components/DashboardChart'));

const DashboardPage = () => {
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Dashboard</h1>
      <Suspense fallback={<SkeletonLoader count={1} />}>
        <DashboardChart />
      </Suspense>
    </div>
  );
};

export default DashboardPage;