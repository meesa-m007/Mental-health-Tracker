'use client';

import { useAuth } from '@/lib/auth-context';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { getSupportResources } from '@/lib/firestore';
import type { SupportResource } from '@/lib/types';
import { MapPin, Phone, Globe, AlertCircle, CheckCircle } from 'lucide-react';
import { useIsDark } from '@/lib/hooks';
import { LoadingState, ErrorState, EmptyState } from '@/components/UIStates';

export default function SupportPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const isDark = useIsDark();
  const [resources, setResources] = useState<SupportResource[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<string>('all');

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/');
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

  if (authLoading) return <LoadingState message="Loading support resources…" />;
  if (!user) return null;

  const filteredResources = filter === 'all'
    ? resources
    : resources.filter(r => r.category === filter);

  const textPrimary = isDark ? 'text-gray-100' : 'text-gray-900';
  const textSecondary = isDark ? 'text-gray-400' : 'text-gray-600';
  const borderColor = isDark ? 'border-gray-700' : 'border-gray-200';
  const cardBg = isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200';

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <header className={`border-b pb-4 ${borderColor}`}>
        <h1 className={`text-2xl font-light ${textPrimary}`}>Get Support</h1>
        <p className={`${textSecondary} mt-1`}>Verified mental health resources and crisis helplines</p>
      </header>

      {error && <ErrorState message={error} onRetry={loadResources} />}

      {/* Crisis banner */}
      <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <AlertCircle size={24} className="text-red-600 dark:text-red-400 mt-0.5 flex-shrink-0" />
          <div>
            <h3 className="font-medium text-red-800 dark:text-red-200">In Crisis Right Now?</h3>
            <p className="text-red-700 dark:text-red-300 mt-1 text-sm">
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
              : 'bg-white border-gray-300 text-gray-700 hover:border-blue-300 dark:bg-gray-800 dark:border-gray-600 dark:text-gray-300 dark:hover:border-blue-300'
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
                : 'bg-white border-gray-300 text-gray-700 hover:border-blue-300 dark:bg-gray-800 dark:border-gray-600 dark:text-gray-300 dark:hover:border-blue-300'
            }`}
            aria-pressed={filter === cat}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Resources list */}
      {loading ? (
        <LoadingState message="Loading resources…" />
      ) : filteredResources.length === 0 ? (
        <EmptyState
          icon={<CheckCircle size={48} />}
          title="No resources found"
          description="Try selecting a different category or check back later."
        />
      ) : (
        <div className="space-y-3">
          {filteredResources.map(resource => (
            <div key={resource.resource_id} className={`rounded-lg p-4 ${cardBg}`}>
              <div className="flex items-start gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-medium text-gray-800 dark:text-gray-100">{resource.name}</h3>
                    {resource.is_verified && (
                      <span className="flex items-center gap-1 text-xs text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 px-2 py-0.5 rounded">
                        <CheckCircle size={12} /> Verified
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">{resource.notes || 'Mental health support resource'}</p>
                  <div className="flex flex-wrap gap-4 text-sm text-gray-500 dark:text-gray-400">
                    <span className="flex items-center gap-1">
                      <MapPin size={14} /> {resource.region}
                    </span>
                    {resource.phone && (
                      <a href={`tel:${resource.phone}`} className="flex items-center gap-1 hover:text-blue-500 dark:hover:text-blue-400">
                        <Phone size={14} /> {resource.phone}
                      </a>
                    )}
                    {resource.website_or_link && (
                      <a href={resource.website_or_link} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:text-blue-500 dark:hover:text-blue-400">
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