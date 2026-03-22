'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/authStore';
import { projectAPI } from '@/lib/api';
import { Project } from '@/types';
import { Button, Card } from '@/components/ui';
import { Loader2, Building2, MapPin } from 'lucide-react';
import Footer from '@/components/layouts/Footer';

export default function HomePage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchRecentProjects = async () => {
      try {
        setIsLoading(true);
        const response = await projectAPI.getProjects({ limit: 4, sort: '-createdAt' });
        setProjects(response.data.data.projects);
      } catch (error) {
        console.error('Error fetching recent projects:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchRecentProjects();
  }, []);

  const router = useRouter();
  const { isAuthenticated, logout } = useAuthStore();

  const handleLoginClick = async (e: React.MouseEvent) => {
    if (isAuthenticated) {
      e.preventDefault();
      await logout();
      router.push('/login');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2 h-auto w-auto">
            {/* <Building2 className="w-8 h-8 text-blue-600" /> */}
            {/* <h1 className="text-2xl font-bold text-gray-900">RealEstate</h1> */}
            <Link href="/">
            <img src="/images/logo.png" alt="RealEstate Logo" className="px-4 py-4 mx-auto h-auto w-40" />
            </Link>
          </div>
          <Link href="/login" onClick={handleLoginClick}>
            <Button>Login</Button>
          </Link>
        </div>
      </header>

      <main className="mx-auto px-2 py-8 bg-linear-to-br from-gray-50 to-gray-200">
        <section className="max-w-7xl mx-auto px-4 py-8">
          {/* 1. Large Hero Banner */}
          <div className="relative w-full aspect-video[16/9] md:aspect-video[21/9] overflow-hidden rounded-3xl mb-6 shadow-lg">
            <img
              src="/images/stacks-coins-arranged-bar-graph.jpg"
              alt="Find Your Properties"
              className="w-full h-full object-cover"
            />
            {/* Text Overlay */}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center bg-black/30 px-4">
              <h2 className="text-3xl md:text-6xl font-bold text-white drop-shadow-md">
                Real estate investment made easy
              </h2>
              <p className="mt-2 text-sm">
                The easy to use, hassle-free way to build a global real estate portfolio and start earning monthly returns today.
              </p>
            </div>
          </div>

          {/* 2. Bottom Grid (4 Images) */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { title: "House", img: "/images/house.jpg" },
              { title: "Villa", img: "/images/villas.jpg" },
              { title: "Buildings", img: "/images/flats.jpg" },
              { title: "Resort", img: "/images/resorts.jpg" },
            ].map((item, index) => (
              <div key={index} className="flex flex-col group">
                <div className="aspect-square sm:aspect-video lg:aspect-square overflow-hidden rounded-2xl mb-2 shadow-sm border border-gray-100">
                  <Link href={'/login'}>
                    <img
                      src={item.img}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                  </Link>
                </div>
                <h3 className="text-center font-medium text-gray-700 text-sm md:text-base">
                  {item.title}
                </h3>
              </div>
            ))}
          </div>
        </section>

        <section className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Discover Our Latest Projects
          </h2>
          <p className="text-lg text-gray-600">
            High-quality residential and commercial properties.
          </p>
        </section>

        <section className="container mx-auto mb-16">
          {isLoading ? (
            <div className="flex justify-center">
              <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
              {projects.map((project) => (
                <Card className='hover:shadow-lg transition-shadow cursor-pointer overflow-hidden p-4' key={project._id}>
                  <img
                    src={project.primaryImage || 'https://via.placeholder.com/400x300'}
                    alt={project.title}
                    className="w-full h-48 object-cover rounded-t-lg"
                  />
                  <Card.Body>
                    <h3 className="text-xl text-black font-semibold mb-2">{project.title}</h3>
                    <p className="text-gray-600 text-sm mb-4 line-clamp-2 flex">
                      {project.shortDescription || project.description.substring(0, 100) + '...'}
                    </p>
                    <div className="flex items-center text-sm text-gray-500">
                      <MapPin className="w-4 h-4 mr-2" />
                      <span>{project.location.address}</span>
                    </div>
                  </Card.Body>
                </Card>
              ))}
            </div>
          )}
        </section>

      </main>
      <Footer />
    </div>
  );
}