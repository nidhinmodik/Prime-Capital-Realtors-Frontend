'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { projectAPI, paymentAPI } from '@/lib/api';
import {
  formatCurrency,
  formatDate,
  getPropertyTypeLabel,
  formatPercentage,
} from '@/lib/utils';
import DashboardLayout from '@/components/layouts/DashboardLayout';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import { Card, Button, Badge, Modal, Input } from '@/components/ui';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  ArrowLeft,
  MapPin,
  Calendar,
  Building,
  IndianRupee,
  TrendingUp,
  Users,
  Check,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { Project } from '@/types';

const investmentSchema = z.object({
  amount: z.number().min(1, 'Amount is required'),
  paymentMethod: z.enum([
    'credit_card',
    'debit_card',
    'bank_transfer',
    'wire_transfer',
  ]),
});

type InvestmentFormData = z.infer<typeof investmentSchema>;

export default function ProjectDetailPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [project, setProject] = useState<Project | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isInvestModalOpen, setIsInvestModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<InvestmentFormData>({
    resolver: zodResolver(investmentSchema),
    defaultValues: {
      paymentMethod: 'bank_transfer',
    },
  });

  const amount = watch('amount');

  useEffect(() => {
    if (params.id) {
      fetchProject(params.id as string);
    }
  }, [params.id]);

  useEffect(() => {
    if (searchParams.get('invest') === 'true') {
      setIsInvestModalOpen(true);
    }
  }, [searchParams]);

  const fetchProject = async (id: string) => {
    try {
      setIsLoading(true);
      const response = await projectAPI.getProject(id);
      setProject(response.data.data.project);
      // console.log('Fetched project:', response.data.data.project);
    } catch (error) {
      console.error('Error fetching project:', error);
      router.push('/customer/projects');
    } finally {
      setIsLoading(false);
    }
  };

  const handleInvest = async (data: InvestmentFormData) => {
    if (!project) return;

    try {
      setIsSubmitting(true);
      await paymentAPI.createPayment({
        project: project._id,
        amount: data.amount,
        type: 'investment',
        paymentMethod: data.paymentMethod,
        description: `Investment in ${project.title}`,
      });
      setIsInvestModalOpen(false);
      router.push('/customer/payments');
    } catch (error: any) {
      console.error('Error creating investment:', error);
      alert(error.response?.data?.message || 'Failed to process investment');
    } finally {
      setIsSubmitting(false);
    }
  };

  const nextImage = () => {
    if (project && project.images.length > 0) {
      setCurrentImageIndex((prev) =>
        prev === project.images.length - 1 ? 0 : prev + 1
      );
    }
  };

  const prevImage = () => {
    if (project && project.images.length > 0) {
      setCurrentImageIndex((prev) =>
        prev === 0 ? project.images.length - 1 : prev - 1
      );
    }
  };

  if (isLoading) {
    return (
      <ProtectedRoute allowedRoles={['customer']}>
        <DashboardLayout>
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-gray-200 rounded w-48" />
            <div className="h-96 bg-gray-200 rounded-xl" />
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-4">
                <div className="h-6 bg-gray-200 rounded w-3/4" />
                <div className="h-4 bg-gray-200 rounded w-full" />
                <div className="h-4 bg-gray-200 rounded w-full" />
              </div>
              <div className="h-64 bg-gray-200 rounded-xl" />
            </div>
          </div>
        </DashboardLayout>
      </ProtectedRoute>
    );
  }

  if (!project) return null;

  return (
    <ProtectedRoute allowedRoles={['customer']}>
      <DashboardLayout>
        <div className="space-y-6">
          {/* Back Button */}
          <Button
            variant="ghost"
            leftIcon={<ArrowLeft className="w-4 h-4" />}
            onClick={() => router.back()}
          >
            Back to Projects
          </Button>

          {/* Image Gallery */}
          <div className="relative h-96 bg-gray-100 rounded-xl overflow-hidden">
            {project.images.length > 0 ? (
              <>
                <img
                  src={project.images[currentImageIndex].url}
                  alt={project.title}
                  className="w-full h-full object-cover"
                />
                {project.images.length > 1 && (
                  <>
                    <button
                      onClick={prevImage}
                      className="absolute left-4 top-1/2 -translate-y-1/2 p-2 bg-white/80 rounded-full hover:bg-white transition-colors"
                    >
                      <ChevronLeft className="w-6 h-6" />
                    </button>
                    <button
                      onClick={nextImage}
                      className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-white/80 rounded-full hover:bg-white transition-colors"
                    >
                      <ChevronRight className="w-6 h-6" />
                    </button>
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                      {project.images.map((_, index) => (
                        <button
                          key={index}
                          onClick={() => setCurrentImageIndex(index)}
                          className={`w-2 h-2 rounded-full transition-colors ${index === currentImageIndex
                              ? 'bg-white'
                              : 'bg-white/50'
                            }`}
                        />
                      ))}
                    </div>
                  </>
                )}
              </>
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Building className="w-24 h-24 text-gray-300" />
              </div>
            )}

            {/* Badges */}
            <div className="absolute top-4 left-4 flex gap-2">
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
              <Badge variant="secondary">
                {getPropertyTypeLabel(project.propertyType)}
              </Badge>
            </div>
          </div>

          {/* Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Title and Location */}
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">
                  {project.title}
                </h1>
                <div className="flex items-center text-gray-500">
                  <MapPin className="w-5 h-5 mr-2" />
                  {project.location.address}
                </div>
              </div>

              {/* Description */}
              <Card className="p-0 overflow-hidden border-none shadow-none">
                <Card.Header className="px-0 pb-2 bg-transparent">
                  <h2 className="text-sm font-semibold text-gray-800 tracking-tight">
                    About This Project
                  </h2>
                </Card.Header>

                <Card.Body className="p-0">
                  <p className="text-sm text-gray-600 leading-relaxed wrap-break-words whitespace-pre-line">
                    {project.description}
                  </p>
                </Card.Body>
              </Card>

              {/* Features & Amenities */}
              {(project.features.length > 0 || project.amenities.length > 0) && (
                <Card>
                  <Card.Header>
                    <h2 className="text-lg font-semibold">Features & Amenities</h2>
                  </Card.Header>
                  <Card.Body>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {project.features.length > 0 && (
                        <div>
                          <h3 className="font-medium text-gray-900 mb-3">
                            Features
                          </h3>
                          <ul className="space-y-2">
                            {project.features.map((feature, index) => (
                              <li
                                key={index}
                                className="flex items-center text-gray-600"
                              >
                                <Check className="w-4 h-4 text-success-600 mr-2" />
                                {feature}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {project.amenities.length > 0 && (
                        <div>
                          <h3 className="font-medium text-gray-900 mb-3">
                            Amenities
                          </h3>
                          <ul className="space-y-2">
                            {project.amenities.map((amenity, index) => (
                              <li
                                key={index}
                                className="flex items-center text-gray-600"
                              >
                                <Check className="w-4 h-4 text-success-600 mr-2" />
                                {amenity}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </Card.Body>
                </Card>
              )}

              {/* Specifications */}
              {project.specifications && (
                <Card>
                  <Card.Header>
                    <h2 className="text-lg font-semibold">Specifications</h2>
                  </Card.Header>
                  <Card.Body>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {project.specifications.totalArea && (
                        <div className="text-center p-4 bg-gray-50 rounded-lg">
                          <p className="text-2xl font-bold text-primary-600">
                            {project.specifications.totalArea.toLocaleString()}
                          </p>
                          <p className="text-sm text-gray-500">Total Area (sq ft)</p>
                        </div>
                      )}
                      {project.specifications.numberOfUnits && (
                        <div className="text-center p-4 bg-gray-50 rounded-lg">
                          <p className="text-2xl font-bold text-primary-600">
                            {project.specifications.numberOfUnits}
                          </p>
                          <p className="text-sm text-gray-500">Units</p>
                        </div>
                      )}
                      {project.specifications.floors && (
                        <div className="text-center p-4 bg-gray-50 rounded-lg">
                          <p className="text-2xl font-bold text-primary-600">
                            {project.specifications.floors}
                          </p>
                          <p className="text-sm text-gray-500">Floors</p>
                        </div>
                      )}
                      {project.specifications.parkingSpaces && (
                        <div className="text-center p-4 bg-gray-50 rounded-lg">
                          <p className="text-2xl font-bold text-primary-600">
                            {project.specifications.parkingSpaces}
                          </p>
                          <p className="text-sm text-gray-500">Parking Spaces</p>
                        </div>
                      )}
                    </div>
                  </Card.Body>
                </Card>
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Investment Card */}
              <Card className="sticky top-24">
                <Card.Body className="space-y-6">
                  {/* Timeline */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <Calendar className="w-5 h-5 text-gray-800" />
                      <div>
                        <p className="text-xs text-gray-900">Start Date</p>
                        <p className="font-medium text-gray-800">
                          {formatDate(project.timeline.startDate)}
                        </p>
                      </div>
                    </div>
                    {project.timeline.expectedCompletionDate && (
                      <div className="flex items-center gap-3">
                        <Calendar className="w-5 h-5 text-gray-800" />
                        <div>
                          <p className="text-xs text-gray-900">
                            Expected Completion
                          </p>
                          <p className="font-medium">
                            {formatDate(project.timeline.expectedCompletionDate)}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>


                </Card.Body>
              </Card>
            </div>
          </div>
        </div>

        {/* Investment Modal */}
        <Modal
          isOpen={isInvestModalOpen}
          onClose={() => setIsInvestModalOpen(false)}
          title="Make an Investment"
          size="md"
        >
          <form onSubmit={handleSubmit(handleInvest)} className="space-y-6">
            <div>
              <p className="text-gray-900 mb-4">
                You are investing in <strong>{project.title}</strong>
              </p>

              <Input
                label="Investment Amount"
                type="number"
                leftIcon={<IndianRupee className="w-5 h-5" />}
                error={errors.amount?.message}
                {...register('amount', { valueAsNumber: true })}
              />
            </div>

            <div>
              <label className="label text-black">Payment Method</label>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { value: 'bank_transfer', label: 'Bank Transfer' },
                  { value: 'wire_transfer', label: 'Wire Transfer' },
                  { value: 'credit_card', label: 'Credit Card' },
                  { value: 'debit_card', label: 'Debit Card' },
                ].map((method) => (
                  <label
                    key={method.value}
                    className="flex items-center p-3 border rounded-lg cursor-pointer hover:border-blue-500 transition-colors"
                  >
                    <input
                      type="radio"
                      value={method.value}
                      className="w-4 h-4 text-blue-600"
                      {...register('paymentMethod')}
                    />
                    <span className="ml-3 text-sm font-medium text-gray-800">
                      {method.label}
                    </span>
                  </label>
                ))}
              </div>
            </div>


            <div className="flex justify-end gap-3">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setIsInvestModalOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" isLoading={isSubmitting}>
                Confirm Investment
              </Button>
            </div>
          </form>
        </Modal>
      </DashboardLayout>
    </ProtectedRoute>
  );
}