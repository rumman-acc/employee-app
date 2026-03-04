import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { HiOutlineViewGrid, HiOutlineUsers } from 'react-icons/hi';
import '../css/AppLayout.css';

const AppLayout = ({ children }: { children: React.ReactNode }) => {
  const [hovered, setHovered] = useState(false);
  const location = useLocation();

  const menuItems = [
    { name: 'Dashboard', icon: <HiOutlineViewGrid size={24} />, path: '/' },
    { name: 'Employees', icon: <HiOutlineUsers size={24} />, path: '/employees' },
  ];

  return (
    <div className="app-layout">
      {/* Sidebar */}
      <div
        className="sidebar-base"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <div className="sidebar-logo">HR</div>
        <nav className="sidebar-menu">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <div key={item.name} className="menu-item-wrapper">
                <Link
                  to={item.path}
                  className={`menu-icon ${isActive ? 'active' : ''}`}
                >
                  {item.icon}
                </Link>
              </div>
            );
          })}
        </nav>
      </div>

      {/* Hover overlay */}
      <div
        className={`sidebar-hover ${hovered ? 'expanded' : ''}`}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        <div className="hover-logo">
          <span className={hovered ? 'visible' : ''}>HR System</span>
        </div>
        <nav className="hover-menu">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`hover-menu-item ${isActive ? 'active' : ''}`}
              >
                <div className="icon-wrapper">{item.icon}</div>
                <span className={`menu-text ${hovered ? 'visible' : ''}`}>
                  {item.name}
                </span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Main content */}
      <div className="main-content">{children}</div>
    </div>
  );
};

export default AppLayout;