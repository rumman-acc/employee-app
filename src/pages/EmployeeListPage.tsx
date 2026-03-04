import { useState, useEffect, useRef } from 'react';
import InfiniteScroll from 'react-infinite-scroll-component';
import EmployeeCard from '../components/EmployeeCard';
import SkeletonLoader from '../components/SkeletonLoader';
import EmployeeListToolbar from '../components/EmployeeListToolbar';
import { useGetEmployeesQuery } from '../api/employeeApi';

const PAGE_LIMIT = 20;

const EmployeeListPage = () => {
    const [employees, setEmployees] = useState<any[]>([]);
    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);

    const [search, setSearch] = useState('');
    const [status, setStatus] = useState('');
    const [sortBy, setSortBy] = useState('');
    const [resetKey, setResetKey] = useState(0);

    const scrollableRef = useRef<HTMLDivElement>(null);

    const queryParams = {
        page,
        limit: PAGE_LIMIT,
        ...(search && { search }),
        ...(status && { status }),
        ...(sortBy && { sortBy }),
    };

    const { data, isLoading, isFetching } = useGetEmployeesQuery(queryParams);

    useEffect(() => {
        if (!data) return;

        if (page === 1) {
            setEmployees(data.data);
        } else {
            setEmployees((prev) => [...prev, ...data.data]);
        }

        setTotal(data.total || data.meta?.total || 0);
    }, [data]);

    useEffect(() => {
        setPage(1);
        setResetKey((k) => k + 1);

        if (scrollableRef.current) {
            scrollableRef.current.scrollTop = 0;
        }
    }, [search, status, sortBy]);

    const handleLoadMoreData = () => {
        if (employees.length >= total || isFetching) return;
        setPage((prev) => prev + 1);
    };

    return (
        <div style={{ padding: '1.5rem' }}>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1rem' }}>
                Employees
            </h1>

            <EmployeeListToolbar
                onSearch={setSearch}
                onFilter={setStatus}
                onSort={setSortBy}
            />

            {isLoading && page === 1 && <SkeletonLoader count={PAGE_LIMIT} />}

            <div
                id="scrollableDiv"
                ref={scrollableRef}
                style={{ height: '70vh', overflow: 'auto', marginTop: '1rem' }}
            >
                <InfiniteScroll
                    key={resetKey}
                    dataLength={employees.length}
                    next={handleLoadMoreData}
                    hasMore={employees.length < total}
                    loader={<SkeletonLoader count={5} />}
                    endMessage={<p style={{ textAlign: 'center' }}>No more data to load.</p>}
                    scrollableTarget="scrollableDiv"
                    scrollThreshold={0.9}
                >
                    <div
                        style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
                            gap: '1rem',
                        }}
                    >
                        {employees.map((emp) => (
                            <EmployeeCard key={emp.id} employee={emp} />
                        ))}
                    </div>
                </InfiniteScroll>
            </div>
        </div>
    );
};

export default EmployeeListPage;