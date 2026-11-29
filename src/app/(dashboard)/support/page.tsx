'use client';

import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { getSupportResources } from '@/lib/firestore';
import type { SupportResource } from '@/lib/types';
import { MapPin, Phone, Globe, AlertCircle, CheckCircle } from 'lucide-react';

export default function SupportPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [resources, setResources] = useState<SupportResource[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<string>('all');

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/login');
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user) {
      loadResources();
    }
  }, [user]);

  const loadResources = async () => {
    setLoading(true);
    try {
      const data = await getSupportResources();
      setResources(data);
    } catch (err: any) {
      setError(err.message || 'Failed to load resources');
    } finally {
      setLoading(false);
    }
  };

  const categories = [...new Set(resources.map(r => r.category))].sort();

  if (authLoading) return <div className="flex justify-center py-12">Loading...</div>;
  if (!user) return null;

  const filteredResources = filter === 'all'
    ? resources
    : resources.filter(r => r.category === filter);

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <header className="border-b pb-4">
        <h1 className="text-2xl font-light">Get Support</h1>
        <p className="text-gray-600 mt-1">Verified mental health resources and crisis helplines</p>
      </header>

      {error && <div className="p-4 bg-red-50 border border-red-200 rounded text-red-700 flex items-center gap-2"><AlertCircle size={18} /> {error}</div>}

      {/* Crisis banner */}
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <AlertCircle size={24} className="text-red-600 mt-0.5 flex-shrink-0" />
          <div>
            <h3 className="font-medium text-red-800">In Crisis Right Now?</h3>
            <p className="text-red-700 mt-1 text-sm">
              If you or someone else is in immediate danger, call <strong>911</strong> (US) or your local emergency number.
              <br />
              <strong>988 Suicide & Crisis Lifeline:</strong> Call or text <strong>988</strong> (US/Canada) — available 24/7.
              <br />
              <strong>Crisis Text Line:</strong> Text <strong>HOME</strong> to <strong>741741</strong> (US/Canada/UK).
            </p>
          </div>
        </div>
      </div>

      {/* Category filter */}
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Filter by category">
        <button
          type="button"
          onClick={() => setFilter('all')}
          className={`px-3 py-1.5 rounded-full text-sm border transition ${
            filter === 'all'
              ? 'bg-blue-500 border-blue-500 text-white'
              : 'bg-white border-gray-300 text-gray-700 hover:border-blue-300'
          }`}
          aria-pressed={filter === 'all'}
        >
          All
        </button>
        {categories.map(cat => (
          <button
            key={cat}
            type="button"
            onClick={() => setFilter(cat)}
            className={`px-3 py-1.5 rounded-full text-sm border transition capitalize ${
              filter === cat
                ? 'bg-blue-500 border-blue-500 text-white'
                : 'bg-white border-gray-300 text-gray-700 hover:border-blue-300'
            }`}
            aria-pressed={filter === cat}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Resources list */}
      {loading ? (
        <div className="flex justify-center py-8">Loading resources...</div>
      ) : filteredResources.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <CheckCircle size={48} className="mx-auto mb-3 text-gray-300" />
          <p>No resources found for this category.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredResources.map(resource => (
            <div key={resource.resource_id} className="bg-white border rounded-lg p-4">
              <div className="flex items-start gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-medium text-gray-800">{resource.name}</h3>
                    {resource.is_verified && (
                      <span className="flex items-center gap-1 text-xs text-green-600 bg-green-50 px-2 py-0.5 rounded">
                        <CheckCircle size={12} /> Verified
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600 mb-2">{resource.notes || 'Mental health support resource'}</p>
                  <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                    <span className="flex items-center gap-1">
                      <MapPin size={14} /> {resource.region}
                    </span>
                    {resource.phone && (
                      <a href={`tel:${resource.phone}`} className="flex items-center gap-1 hover:text-blue-500">
                        <Phone size={14} /> {resource.phone}
                      </a>
                    )}
                    {resource.website_or_link && (
                      <a href={resource.website_or_link} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:text-blue-500">
                        <Globe size={14} /> Website
                      </a>
                    )}
                    {resource.availability && (
                      <span className="flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-green-500" /> {resource.availability}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}