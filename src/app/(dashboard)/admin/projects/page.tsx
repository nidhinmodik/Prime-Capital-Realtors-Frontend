'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { projectAPI } from '@/lib/api';
import { formatCurrency, formatDate, getPropertyTypeLabel } from '@/lib/utils';
import DashboardLayout from '@/components/layouts/DashboardLayout';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import {
  Card,
  Table,
  Button,
  Input,
  Badge,
  Pagination,
  Modal,
} from '@/components/ui';
import {
  Search,
  Plus,
  Eye,
  Edit,
  Trash2,
  Globe,
  GlobeLock,
  AlertTriangle,
  MapPin,
} from 'lucide-react';
import { Project, Pagination as PaginationType } from '@/types';

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [pagination, setPagination] = useState<PaginationType>({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchProjects = useCallback(async (page = 1) => {
    try {
      setIsLoading(true);
      const response = await projectAPI.getProjects({
        page,
        limit: 10,
        search: searchQuery,
        status: statusFilter,
      });
      setProjects(response.data.data.projects);
      setPagination(response.data.data.pagination);
    } catch (error) {
      console.error('Error fetching projects:', error);
    } finally {
      setIsLoading(false);
    }
  }, [searchQuery, statusFilter]);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const handleTogglePublish = async (project: Project) => {
    try {
      await projectAPI.togglePublish(project._id);
      fetchProjects(pagination.page);
    } catch (error: any) {
      console.error('Error toggling publish:', error);
      alert(error.response?.data?.message || 'Failed to update project');
    }
  };

  const handleDeleteProject = async () => {
    if (!selectedProject) return;
    try {
      setIsSubmitting(true);
      await projectAPI.deleteProject(selectedProject._id);
      setIsDeleteModalOpen(false);
      setSelectedProject(null);
      fetchProjects(pagination.page);
    } catch (error: any) {
      console.error('Error deleting project:', error);
      alert(error.response?.data?.message || 'Failed to delete project');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, 'success' | 'warning' | 'danger' | 'secondary' | 'primary'> = {
      planning: 'secondary',
      ongoing: 'success',
      completed: 'primary',
      'on-hold': 'warning',
      cancelled: 'danger',
    };
    return <Badge variant={variants[status] || 'secondary'}>{status}</Badge>;
  };

  // Shared Project Info Component (Mobile view)
  const ProjectMobileCard = ({ project }: { project: Project }) => (
    <div className="p-4 border-b last:border-0 hover:bg-gray-50 transition-colors">
      <div className="flex gap-4">
        <div className="w-16 h-16 bg-gray-100 rounded-lg overflow-hidden shrink-0">
          {project.primaryImage ? (
            <img src={project.primaryImage} alt={project.title} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-[10px] text-gray-400">No Image</div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex justify-between items-start">
            <h3 className="font-bold text-gray-900 truncate">{project.title}</h3>
            {getStatusBadge(project.status)}
          </div>
          <p className="text-xs text-gray-500 flex items-center gap-1 mt-1">
            <MapPin className="w-3 h-3" /> {project.location.city}
          </p>
          <div className="mt-2 flex justify-between items-end">
            <button 
              onClick={() => handleTogglePublish(project)}
              className={`text-xs flex items-center gap-1 px-2 py-1 rounded-full border ${project.isPublished ? 'bg-success-50 border-success-200 text-success-700' : 'bg-gray-50 border-gray-200 text-gray-600'}`}
            >
              {project.isPublished ? <Globe className="w-3 h-3" /> : <GlobeLock className="w-3 h-3" />}
              {project.isPublished ? 'Live' : 'Draft'}
            </button>
          </div>
        </div>
      </div>
      <div className="flex justify-end gap-2 mt-4 pt-3 border-t border-dashed border-gray-100">
        <Link href={`/admin/projects/${project._id}`} className="flex-1">
          <Button variant="ghost" size="sm" className="w-full"><Eye className="w-4 h-4 mr-2" /> View</Button>
        </Link>
        <Link href={`/admin/projects/${project._id}/edit`} className="flex-1">
          <Button variant="ghost" size="sm" className="w-full"><Edit className="w-4 h-4 mr-2" /> Edit</Button>
        </Link>
        <Button
          variant="ghost"
          size="sm"
          className="text-danger-600 hover:bg-danger-50"
          onClick={() => { setSelectedProject(project); setIsDeleteModalOpen(true); }}
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );

  const columns = [
    {
      key: 'title',
      label: 'Project',
      render: (project: Project) => (
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gray-100 rounded-lg overflow-hidden">
            {project.primaryImage ? (
              <img src={project.primaryImage} alt={project.title} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-400">No Image</div>
            )}
          </div>
          <div>
            <p className="font-medium text-gray-900">{project.title}</p>
            <p className="text-sm text-gray-500">{project.location.city}, {project.location.state}</p>
          </div>
        </div>
      ),
    },
    { key: 'propertyType', label: 'Type', render: (project: Project) => getPropertyTypeLabel(project.propertyType) },
    { key: 'status', label: 'Status', render: (project: Project) => getStatusBadge(project.status) },
    {
      key: 'isPublished',
      label: 'Published',
      render: (project: Project) => (
        <button onClick={() => handleTogglePublish(project)} className="flex items-center gap-1 text-sm">
          {project.isPublished ? (
            <><Globe className="w-4 h-4 text-success-600" /><span className="text-success-600">Published</span></>
          ) : (
            <><GlobeLock className="w-4 h-4 text-gray-400" /><span className="text-gray-500">Draft</span></>
          )}
        </button>
      ),
    },
    { key: 'createdAt', label: 'Created', render: (project: Project) => formatDate(project.createdAt) },
    {
      key: 'actions',
      label: 'Actions',
      render: (project: Project) => (
        <div className="flex items-center gap-2">
          <Link href={`/admin/projects/${project._id}`}><Button variant="ghost" size="sm"><Eye className="w-4 h-4" /></Button></Link>
          <Link href={`/admin/projects/${project._id}/edit`}><Button variant="ghost" size="sm"><Edit className="w-4 h-4" /></Button></Link>
          <Button
            variant="ghost"
            size="sm"
            className="text-red-600 hover:bg-red-50"
            onClick={() => { setSelectedProject(project); setIsDeleteModalOpen(true); }}
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <ProtectedRoute allowedRoles={['admin']}>
      <DashboardLayout>
        <div className="space-y-6 max-w-full overflow-x-hidden px-4 sm:px-0">
          {/* Page Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Projects</h1>
              <p className="text-gray-500 mt-1">Manage your real estate investment projects</p>
            </div>
            <Link href="/admin/projects/new">
              <Button className="w-full sm:w-auto" leftIcon={<Plus className="w-4 h-4" />}>
                Add Project
              </Button>
            </Link>
          </div>

          {/* Filters */}
          <Card padding="md">
            <div className="flex flex-col md:flex-row gap-3">
              <div className="flex-1">
                <Input
                  placeholder="Search projects..."
                  leftIcon={<Search className="w-5 h-5" />}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <div className="flex gap-2">
                <select
                  className="input flex-1 md:w-48 bg-white border border-gray-300 rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500 outline-none"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="">All Status</option>
                  <option value="planning">Planning</option>
                  <option value="ongoing">Ongoing</option>
                  <option value="completed">Completed</option>
                  <option value="on-hold">On Hold</option>
                  <option value="cancelled">Cancelled</option>
                </select>
                <Button onClick={() => fetchProjects(1)} className="px-6">Search</Button>
              </div>
            </div>
          </Card>

          {/* Table Container */}
          <Card>
            <Card.Body className="p-0">
              {/* Desktop View: Table (Hidden on Mobile) */}
              <div className="hidden md:block">
                <Table
                  columns={columns}
                  data={projects}
                  keyExtractor={(project) => project._id}
                  isLoading={isLoading}
                  emptyMessage="No projects found"
                />
              </div>

              {/* Mobile View: List (Hidden on Desktop) */}
              <div className="md:hidden divide-y divide-gray-100">
                {isLoading ? (
                  <div className="p-8 text-center text-gray-500">Loading projects...</div>
                ) : projects.length === 0 ? (
                  <div className="p-8 text-center text-gray-500">No projects found</div>
                ) : (
                  projects.map((project) => (
                    <ProjectMobileCard key={project._id} project={project} />
                  ))
                )}
              </div>
            </Card.Body>
            
            {pagination.pages > 1 && (
              <Card.Footer className="flex justify-center py-4">
                <Pagination
                  currentPage={pagination.page}
                  totalPages={pagination.pages}
                  onPageChange={fetchProjects}
                />
              </Card.Footer>
            )}
          </Card>
        </div>

        {/* Delete Confirmation Modal */}
        <Modal
          isOpen={isDeleteModalOpen}
          onClose={() => { setIsDeleteModalOpen(false); setSelectedProject(null); }}
          title="Delete Project"
          size="sm"
        >
          <div className="text-center p-4">
            <div className="mx-auto w-12 h-12 bg-danger-100 rounded-full flex items-center justify-center mb-4">
              <AlertTriangle className="w-6 h-6 text-danger-600" />
            </div>
            <p className="text-gray-600 mb-6 text-sm">
              Are you sure you want to delete <span className="font-semibold">{selectedProject?.title}</span>?
              This action cannot be undone.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-3">
              <Button variant="secondary" className="w-full sm:w-auto" onClick={() => { setIsDeleteModalOpen(false); setSelectedProject(null); }}>
                Cancel
              </Button>
              <Button variant="danger" className="w-full sm:w-auto" onClick={handleDeleteProject} isLoading={isSubmitting}>
                Delete
              </Button>
            </div>
          </div>
        </Modal>
      </DashboardLayout>
    </ProtectedRoute>
  );
}