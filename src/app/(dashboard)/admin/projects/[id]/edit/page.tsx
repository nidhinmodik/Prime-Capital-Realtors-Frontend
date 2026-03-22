'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { projectAPI } from '@/lib/api';
import DashboardLayout from '@/components/layouts/DashboardLayout';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import { Card, Button, Input, Toast } from '@/components/ui';
import { ImageUploader } from '@/components/ui/ImageUploader';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

const projectSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters').max(100, 'Title must be less than 100 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters').max(2000, 'Description must be less than 2000 characters'),
  location: z.string().min(2, 'Location is required'),
  category: z.enum(['residential', 'commercial', 'industrial', 'land', 'mixed-use']),
  status: z.enum(['planning', 'ongoing', 'completed']).optional(),
});

type ProjectFormData = z.infer<typeof projectSchema>;

export default function EditProjectPage() {
  const router = useRouter();
  const params = useParams();
  const { id } = params;

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showError, setShowError] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [images, setImages] = useState<File[]>([]);
  const [project, setProject] = useState(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ProjectFormData>({
    resolver: zodResolver(projectSchema),
  });

  useEffect(() => {
    const fetchProject = async () => {
      try {
        const response = await projectAPI.getProject(id as string);
        const projectData = response.data.data.project;
        setProject(projectData);
        reset({
          ...projectData,
          location: projectData.location.city,
        });
      } catch (error) {
        console.error('Error fetching project:', error);
        setErrorMessage('Failed to fetch project data.');
        setShowError(true);
      }
    };

    if (id) {
      fetchProject();
    }
  }, [id, reset]);

  const onSubmit = async (data: ProjectFormData) => {
    try {
      setIsSubmitting(true);
      
      const formData = new FormData();
      
      Object.entries(data).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          formData.append(key, String(value));
        }
      });
      
      images.forEach((image) => {
        formData.append('images', image);
      });

      await projectAPI.updateProject(id as string, formData);
      
      setShowSuccess(true);
      
      setTimeout(() => {
        router.push('/admin/projects');
      }, 2000);
    } catch (error: any) {
      console.error('[Project] Error updating project:', error);
      const message = error.response?.data?.message || error.message || 'Failed to update project';
      setErrorMessage(message);
      setShowError(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!project) {
    return (
      <ProtectedRoute>
        <DashboardLayout>
          <div>Loading...</div>
        </DashboardLayout>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <DashboardLayout>
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link href="/admin/projects">
                <button className="p-2 hover:bg-blue-50 rounded-lg transition-colors">
                  <ArrowLeft className="w-5 h-5 text-blue-600" />
                </button>
              </Link>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Edit Project</h1>
                <p className="text-gray-900 mt-1">Update the details of your real estate project</p>
              </div>
            </div>
          </div>

          <Card className="p-8">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Basic Information</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Input
                    label="Project Title"
                    placeholder="Enter project title"
                    error={errors.title?.message}
                    {...register('title')}
                  />
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Category
                    </label>
                    <select
                      {...register('category')}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    >
                      <option value="residential">Residential</option>
                      <option value="commercial">Commercial</option>
                      <option value="industrial">Industrial</option>
                      <option value="land">Land</option>
                      <option value="mixed-use">Mixed Use</option>
                    </select>
                  </div>
                </div>

                <div className="mt-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    {...register('description')}
                    placeholder="Detailed description of the project (10-2000 characters)"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 min-h-24"
                  />
                  {errors.description && (
                    <p className="text-danger-600 text-sm mt-1">{errors.description.message}</p>
                  )}
                </div>
              </div>
              
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Project Images</h2>
                <ImageUploader onFilesChange={setImages} />
              </div>

              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Location</h2>
                <Input
                  label="Location"
                  placeholder="City, State, Country"
                  error={errors.location?.message}
                  {...register('location')}
                />
              </div>


              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Status</h2>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Project Status
                  </label>
                  <select
                    {...register('status')}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="">Select Status</option>
                    <option value="planning">Planning</option>
                    <option value="ongoing">Ongoing</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                <Link href="/admin/projects">
                  <Button variant="ghost" type="button">
                    Cancel
                  </Button>
                </Link>
                <Button type="submit" isLoading={isSubmitting}>
                  Update Project
                </Button>
              </div>
            </form>
          </Card>
        </div>

        <Toast
          isOpen={showSuccess}
          onClose={() => setShowSuccess(false)}
          message="Project updated successfully! Redirecting..."
          type="success"
          autoClose={2000}
        />

        <Toast
          isOpen={showError}
          onClose={() => setShowError(false)}
          message={errorMessage}
          type="error"
          autoClose={5000}
        />
      </DashboardLayout>
    </ProtectedRoute>
  );
}
