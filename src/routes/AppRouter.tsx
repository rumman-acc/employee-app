import { BrowserRouter, Routes, Route } from 'react-router-dom';
import DashboardPage from '../pages/DashboardPage';
import EmployeeListPage from '../pages/EmployeeListPage';
import EmployeeDetailPage from '../pages/EmployeeDetailPage';
import AppLayout from '../Layout/AppLayout';

const AppRouter = () => (
  <BrowserRouter>
    <AppLayout>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/employees" element={<EmployeeListPage />} />
        <Route path="/employees/:id" element={<EmployeeDetailPage />} />
      </Routes>
    </AppLayout>
  </BrowserRouter>
);

export default AppRouter;