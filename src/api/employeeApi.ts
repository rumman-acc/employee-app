/**
 *
 * Uses baseQueryWithReauth instead of raw fetchBaseQuery so that:
 *   • Every request gets the current accessToken from memory.
 *   • 401 responses silently refresh and retry (same behaviour as Axios instance).
 *   • Token is never read at module init time — always read at request time.
 */

import { createApi } from '@reduxjs/toolkit/query/react';
import { Employee } from '../types/Employee';
import { DashboardResponse } from '../types/Dashboard';
import { baseQueryWithReauth } from './axiosBaseQuery';

export const employeeApi = createApi({
  reducerPath: 'employeeApi',
  baseQuery: baseQueryWithReauth,         // ← replaces fetchBaseQuery
  tagTypes: ['Employee'],
  endpoints: (builder) => ({

    getEmployees: builder.query<{ meta: any; data: Employee[]; total: number }, any>({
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
      query: ({ id, ...patch }) => ({ url: `/employees/${id}`, method: 'PATCH', body: patch }),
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
  useDashboardQuery,
} = employeeApi;