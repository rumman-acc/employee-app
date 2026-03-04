import { useState, useEffect, useRef } from 'react';
import "../css/EmployeeList.css"

interface Props {
  onSearch: (value: string) => void;
  onFilter: (status: string) => void;
  onSort: (sortBy: string) => void;
}

const EmployeeListToolbar = ({ onSearch, onFilter, onSort }: Props) => {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [sort, setSort] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      onSearch(search);
    }, 500);

    return () => clearTimeout(timer);
  }, [search, onSearch]);

  const handleClear = () => {
    setSearch('');
    inputRef.current?.focus();
  };

  return (
    <div className="hr-toolbar">
      <div className="hr-search-wrap">
        <span className="hr-search-icon">
          🔍
        </span>

        <input
          ref={inputRef}
          type="text"
          placeholder="Search name or email…"
          value={search}
          className="hr-search-input"
          onChange={(e) => setSearch(e.target.value)}
        />

        <button
          className={`hr-clear-btn ${search ? 'visible' : ''}`}
          onClick={handleClear}
          tabIndex={-1}
          aria-label="Clear search"
        >
          ✕
        </button>
      </div>

      <div className="hr-divider" />

      <div className="hr-select-wrap">
        <select
          value={status}
          className={`hr-select ${status ? 'has-value' : ''}`}
          onChange={(e) => {
            setStatus(e.target.value);
            onFilter(e.target.value);
          }}
        >
          <option value="">All Status</option>
          <option value="ACTIVE">Active</option>
          <option value="ON_LEAVE">On Leave</option>
          <option value="TERMINATED">Terminated</option>
          <option value="INACTIVE">Inactive</option>
        </select>
      </div>

      <div className="hr-select-wrap">
        <select
          value={sort}
          className={`hr-select ${sort ? 'has-value' : ''}`}
          onChange={(e) => {
            setSort(e.target.value);
            onSort(e.target.value);
          }}
        >
          <option value="">Sort By</option>
          <option value="firstName">First Name</option>
          <option value="lastName">Last Name</option>
          <option value="dateOfJoining">Date of Joining</option>
        </select>
      </div>
    </div>
  );
};

export default EmployeeListToolbar;