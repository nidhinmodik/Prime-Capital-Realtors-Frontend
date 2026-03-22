'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { ChevronUp, ChevronDown } from 'lucide-react';

interface Column<T> {
  key: string;
  label: string;
  sortable?: boolean;
  className?: string;
  hiddenOn?: 'mobile' | 'tablet' | 'desktop' | 'mobile-tablet';
  render?: (item: T, index: number) => React.ReactNode;
}

interface TableProps<T> {
  columns: Column<T>[];
  data: T[];
  keyExtractor: (item: T) => string;
  sortColumn?: string;
  sortDirection?: 'asc' | 'desc';
  onSort?: (column: string) => void;
  isLoading?: boolean;
  emptyMessage?: string;
  className?: string;
}

function Table<T>({
  columns,
  data,
  keyExtractor,
  sortColumn,
  sortDirection,
  onSort,
  isLoading = false,
  emptyMessage = 'No data available',
  className,
}: TableProps<T>) {
  const renderSortIcon = (column: Column<T>) => {
    if (!column.sortable) return null;

    if (sortColumn === column.key) {
      return sortDirection === 'asc' ? (
        <ChevronUp className="w-6 h-6" />
      ) : (
        <ChevronDown className="w-4 h-4" />
      );
    }

    return (
      <div className="w-6 h-6 opacity-0 group-hover:opacity-50">
        <ChevronUp className="w-4 h-4" />
      </div>
    );
  };

  const getValue = (item: T, key: string): any => {
    const keys = key.split('.');
    let value: any = item;
    for (const k of keys) {
      value = value?.[k];
    }
    return value;
  };

  const getResponsiveClass = (hiddenOn?: string) => {
    switch (hiddenOn) {
      case 'mobile':
        return 'hidden md:table-cell';
      case 'tablet':
        return 'hidden lg:table-cell';
      case 'mobile-tablet':
        return 'hidden lg:table-cell';
      case 'desktop':
        return 'md:hidden';
      default:
        return '';
    }
  };

  return (
    <div className={cn('table-wrapper', className)}>
      <div className="overflow-x-auto">
        <table className="responsive-table">
          <thead className='text-gray-700'>
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  className={cn(
                    'text-left px-4 py-3 md:px-6 md:py-4 text-xs font-semibold uppercase tracking-wider bg-gray-50',
                    column.sortable && 'cursor-pointer select-none group hover:bg-gray-100',
                    column.className,
                    getResponsiveClass(column.hiddenOn)
                  )}
                  onClick={() => column.sortable && onSort?.(column.key)}
                >
                  <div className="flex items-center gap-1">
                    {column.label}
                    {renderSortIcon(column)}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200 bg-white text-gray-700">
            {isLoading ? (
              <tr>
                <td colSpan={columns.length} className="text-center py-12 px-4 md:px-6">
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-5 h-5 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
                    <span className="text-gray-500">Loading...</span>
                  </div>
                </td>
              </tr>
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="text-center py-12 px-4 md:px-6">
                  <p className="text-gray-600">{emptyMessage}</p>
                </td>
              </tr>
            ) : (
              data.map((item, index) => (
                <tr key={keyExtractor(item)} className="hover:bg-gray-50 transition-colors duration-150">
                  {columns.map((column) => (
                    <td 
                      key={column.key} 
                      className={cn(
                        'px-4 py-3 md:px-6 md:py-4 text-sm',
                        column.className,
                        getResponsiveClass(column.hiddenOn)
                      )}
                      data-label={column.label}
                    >
                      {column.render
                        ? column.render(item, index)
                        : getValue(item, column.key)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Table;