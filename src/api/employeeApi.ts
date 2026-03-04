import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { Employee } from '../types/Employee';
import { DashboardResponse } from '../types/Dashboard';

export const employeeApi = createApi({
    reducerPath: 'employeeApi',
    baseQuery: fetchBaseQuery({ baseUrl: `${import.meta.env.VITE_BACKEND_DOMAIN}/api/v1` }),
    tagTypes: ['Employee'],
    endpoints: (builder) => ({
        getEmployees: builder.query<{
            meta: any; data: Employee[]; total: number 
}, any>({
            query: (params) => ({ url: '/employees', params }),
            providesTags: ['Employee'],
        }),
        getEmployee: builder.query<Employee, string>({
            query: (id) => `/employees/${id}`,
            providesTags: (result, error, id) => [{ type: 'Employee', id }],
        }),
        createEmployee: builder.mutation<Employee, Partial<Employee>>({
            query: (body) => ({ url: '/employees', method: 'POST', body }),
            invalidatesTags: ['Employee'],
        }),
        updateEmployee: builder.mutation<Employee, Partial<Employee> & { id: string }>({
            query: ({ id, ...patch }) => ({ url: `/employees/${id}`, method: 'PUT', body: patch }),
            invalidatesTags: (result, error, { id }) => [{ type: 'Employee', id }],
        }),
        deleteEmployee: builder.mutation<{ success: boolean; id: string }, string>({
            query: (id) => ({ url: `/employees/${id}`, method: 'DELETE' }),
            invalidatesTags: (result, error, id) => [{ type: 'Employee', id }],
        }),
        dashboard: builder.query<DashboardResponse, void>({
            query: () => '/employees/dashboard',
            providesTags: ['Employee'],
        }),
    }),
});

export const {
    useGetEmployeesQuery,
    useGetEmployeeQuery,
    useCreateEmployeeMutation,
    useUpdateEmployeeMutation,
    useDeleteEmployeeMutation,
    useDashboardQuery
} = employeeApi;