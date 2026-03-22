'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { projectAPI } from '@/lib/api';
import { formatCurrency, getPropertyTypeLabel, debounce } from '@/lib/utils';
import DashboardLayout from '@/components/layouts/DashboardLayout';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import { Card, Button, Input, Badge, Pagination } from '@/components/ui';
import {
  Search,
  Filter,
  Building,
  MapPin,
  TrendingUp,
  Calendar,
} from 'lucide-react';
import { Project, Pagination as PaginationType } from '@/types';

export default function CustomerProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [pagination, setPagination] = useState<PaginationType>({
    page: 1,
    limit: 12,
    total: 0,
    pages: 0,
  });
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    propertyType: '',
  });
  const [isLoading, setIsLoading] = useState(true);

  const fetchProjects = useCallback(async (page = 1) => {
    try {
      setIsLoading(true);
      const response = await projectAPI.getProjects({
        page,
        limit: 12,
        ...filters,
      });
      setProjects(response.data.data.projects);
      setPagination(response.data.data.pagination);
    } catch (error) {
      console.error('Error fetching projects:', error);
    } finally {
      setIsLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const debouncedSearch = useCallback(
    debounce(() => {
      fetchProjects(1);
    }, 500),
    [fetchProjects]
  );

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFilters({ ...filters, search: e.target.value });
    debouncedSearch();
  };

  return (
    <ProtectedRoute allowedRoles={['customer']}>
      <DashboardLayout>
        <div className="space-y-6">
          {/* Page Header */}
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Investment Projects
            </h1>
            <p className="text-gray-500 mt-1">
              Explore available real estate investment opportunities
            </p>
          </div>

          {/* Filters */}
          <Card padding="md">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <Input
                  placeholder="Search projects..."
                  leftIcon={<Search className="w-5 h-5" />}
                  value={filters.search}
                  onChange={handleSearchChange}
                />
              </div>
              <select
                className="input w-full md:w-40 text-black"
                value={filters.status}
                onChange={(e) =>
                  setFilters({ ...filters, status: e.target.value })
                }
              >
                <option value="">All Status</option>
                <option value="planning">Planning</option>
                <option value="ongoing">Ongoing</option>
                <option value="completed">Completed</option>
              </select>
              <select
                className="input w-full md:w-48 text-black"
                value={filters.propertyType}
                onChange={(e) =>
                  setFilters({ ...filters, propertyType: e.target.value })
                }
              >
                <option value="">All Types</option>
                <option value="residential">Residential</option>
                <option value="commercial">Commercial</option>
                <option value="industrial">Industrial</option>
                <option value="land">Land</option>
                <option value="mixed-use">Mixed Use</option>
              </select>
              <Button
                leftIcon={<Filter className="w-4 h-4" />}
                onClick={() => fetchProjects(1)}
              >
                Apply
              </Button>
            </div>
          </Card>

          {/* Projects Grid */}
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="card animate-pulse">
                  <div className="h-48 bg-gray-200 rounded-t-xl" />
                  <div className="p-5 space-y-3">
                    <div className="h-5 bg-gray-200 rounded w-3/4" />
                    <div className="h-4 bg-gray-200 rounded w-1/2" />
                    <div className="h-4 bg-gray-200 rounded w-full" />
                  </div>
                </div>
              ))}
            </div>
          ) : projects.length > 0 ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {projects.map((project) => (
                  <Link
                    key={project._id}
                    href={`/customer/projects/${project._id}`}
                  >
                    <Card className="border-2 hover:border-blue-500 hover:shadow-lg transition-all duration-300 cursor-pointer overflow-hidden group h-full p-4">
                      {/* Image */}
                      <div className="h-48 bg-gray-100 relative overflow-hidden">
                        {project.primaryImage ? (
                          <img
                            src={project.primaryImage}
                            alt={project.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <Building className="w-16 h-16 text-gray-300" />
                          </div>
                        )}
                        {/* Badges */}
                        <div className="absolute top-3 left-3 flex gap-2">
                          <Badge
                            variant={
                              project.status === 'ongoing'
                                ? 'success'
                                : project.status === 'completed'
                                ? 'primary'
                                : 'secondary'
                            }
                          >
                            {project.status}
                          </Badge>
                          {project.isFeatured && (
                            <Badge variant="warning">Featured</Badge>
                          )}
                        </div>
                      </div>

                      {/* Content */}
                      <Card.Body className="flex flex-col">
                        <div className="flex items-start justify-between mb-2">
                          <Badge variant="secondary" size="sm">
                            {getPropertyTypeLabel(project.propertyType)}
                          </Badge>
                        </div>

                        <h3 className="font-semibold text-gray-900 text-lg mb-2 group-hover:text-primary-600 transition-colors">
                          {project.title}
                        </h3>

                        <div className="flex items-center text-gray-500 text-sm mb-3">
                          <MapPin className="w-4 h-4 mr-1" />
                          {project.location.city}, {project.location.state}
                        </div>

                        <p className="text-gray-600 text-sm mb-4 line-clamp-2 flex">
                          {project.shortDescription || project.description}
                        </p>
                      </Card.Body>
                    </Card>
                  </Link>
                ))}
              </div>

              {/* Pagination */}
              {pagination.pages > 1 && (
                <div className="flex justify-center">
                  <Pagination
                    currentPage={pagination.page}
                    totalPages={pagination.pages}
                    onPageChange={fetchProjects}
                  />
                </div>
              )}
            </>
          ) : (
            <Card padding="lg" className="text-center">
              <Building className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No Projects Found
              </h3>
              <p className="text-gray-500">
                Try adjusting your filters or check back later for new
                opportunities.
              </p>
            </Card>
          )}
        </div>
      </DashboardLayout>
    </ProtectedRoute>
  );
}