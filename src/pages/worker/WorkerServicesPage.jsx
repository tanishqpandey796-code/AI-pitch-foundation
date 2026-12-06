import { useEffect, useState } from 'react';
import { Briefcase, Plus, X, CheckCircle2, Info } from 'lucide-react';
import { Badge, Button, Card, LoadingSpinner, PageHeader } from '@/components/common';
import { useWorker } from '@/context/WorkerContext';
import { getApiErrorMessage } from '@/services/api';
import { cn } from '@/utils/cn';

/**
 * Worker My Services page (/worker/services):
 * Persists service categories, skills, starting price, pricing type, and service bio
 * directly onto WorkerProfile via PUT /api/v1/workers/profile.
 */
export default function WorkerServicesPage() {
  const { profile, categories, loading, updateProfile } = useWorker();

  const [selectedCategoryIds, setSelectedCategoryIds] = useState([]);
  const [skills, setSkills] = useState([]);
  const [newSkill, setNewSkill] = useState('');
  const [startingPrice, setStartingPrice] = useState('500');
  const [pricingType, setPricingType] = useState('starting');
  const [bio, setBio] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [savedBanner, setSavedBanner] = useState(false);

  useEffect(() => {
    if (!profile) return;
    const catIds = Array.isArray(profile.categories)
      ? profile.categories.map((c) => (typeof c === 'string' ? c : c._id))
      : [];
    setSelectedCategoryIds(catIds);
    setSkills(Array.isArray(profile.skills) ? profile.skills : []);
    setStartingPrice(String(profile.startingPrice ?? 500));
    setPricingType(profile.pricingType || 'starting');
    setBio(profile.bio || '');
  }, [profile]);

  const toggleCategory = (categoryId) => {
    setSelectedCategoryIds((prev) =>
      prev.includes(categoryId)
        ? prev.filter((id) => id !== categoryId)
        : [...prev, categoryId]
    );
  };

  const handleAddSkill = () => {
    const trimmed = newSkill.trim();
    if (!trimmed) return;
    if (!skills.includes(trimmed)) {
      setSkills((prev) => [...prev, trimmed]);
    }
    setNewSkill('');
  };

  const handleRemoveSkill = (skillToRemove) => {
    setSkills((prev) => prev.filter((s) => s !== skillToRemove));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setSavedBanner(false);

    const priceNum = Number(startingPrice);
    if (Number.isNaN(priceNum) || priceNum < 0) {
      setError('Please enter a valid non-negative rate.');
      return;
    }

    setSaving(true);
    try {
      await updateProfile({
        categories: selectedCategoryIds,
        skills,
        startingPrice: priceNum,
        pricingType,
        bio: bio.trim(),
      });
      setSavedBanner(true);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to save service configuration.'));
    } finally {
      setSaving(false);
    }
  };

  if (loading && !profile) {
    return (
      <div className="py-20">
        <LoadingSpinner size="lg" text="Loading your service offerings..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Services & Rates"
        description="Configure your assigned service categories, core specialties, and base pricing visible to customers."
        badge={
          <Badge variant="primary">
            {selectedCategoryIds.length} Categories Selected
          </Badge>
        }
      />

      <div className="flex items-start gap-2.5 rounded-xl border border-border bg-surface px-4 py-3 text-xs text-ink-secondary">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
        <span>
          Your service categories, skills, bio, and base pricing are saved directly to your
          verified Worker Profile and used immediately in customer search and booking quotes.
        </span>
      </div>

      {error && (
        <div className="rounded-xl border border-error/25 bg-error-light px-4 py-3 text-sm text-error">
          {error}
        </div>
      )}

      {savedBanner && (
        <div className="flex items-center gap-2 rounded-xl border border-success/25 bg-success-light px-4 py-3 text-sm text-success">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>Service offerings and base pricing updated successfully.</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* Categories */}
        <Card className="space-y-4">
          <div className="flex items-center gap-2">
            <Briefcase className="h-5 w-5 text-primary" />
            <h2 className="text-base font-semibold text-ink">Service Categories</h2>
          </div>
          <p className="text-xs text-ink-secondary">
            Select every platform service category you are qualified to fulfill.
          </p>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat) => {
              const checked = selectedCategoryIds.includes(cat._id);
              return (
                <button
                  key={cat._id}
                  type="button"
                  onClick={() => toggleCategory(cat._id)}
                  className={cn(
                    'flex flex-col items-start gap-1.5 rounded-xl border p-4 text-left transition-colors',
                    checked
                      ? 'border-primary bg-primary-light/40'
                      : 'border-border bg-surface hover:border-primary/40'
                  )}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-ink">{cat.name}</span>
                    <input
                      type="checkbox"
                      readOnly
                      checked={checked}
                      className="h-4 w-4 rounded text-primary"
                    />
                  </div>
                  <p className="line-clamp-2 text-xs text-ink-secondary">
                    {cat.description}
                  </p>
                </button>
              );
            })}
          </div>
        </Card>

        {/* Base Pricing + Bio */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card className="space-y-4">
            <h2 className="text-base font-semibold text-ink">Pricing Configuration</h2>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-ink">
                  Base Rate (Rs.)
                </label>
                <input
                  type="number"
                  min="0"
                  required
                  value={startingPrice}
                  onChange={(e) => setStartingPrice(e.target.value)}
                  className="w-full rounded-lg border border-border px-3.5 py-2 text-sm text-ink focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-ink">
                  Pricing Model
                </label>
                <select
                  value={pricingType}
                  onChange={(e) => setPricingType(e.target.value)}
                  className="w-full rounded-lg border border-border bg-surface px-3.5 py-2 text-sm text-ink focus:border-primary focus:outline-none"
                >
                  <option value="starting">Starting Price (Estimate)</option>
                  <option value="fixed">Fixed Visit Price</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink">
                Service Description / Bio
              </label>
              <textarea
                rows={4}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Describe your specialties, diagnostic process, tools, and warranty..."
                className="w-full rounded-lg border border-border px-3.5 py-2 text-sm text-ink focus:border-primary focus:outline-none"
              />
            </div>
          </Card>

          <Card className="space-y-4">
            <h2 className="text-base font-semibold text-ink">Core Skills & Tags</h2>
            <p className="text-xs text-ink-secondary">
              Add specific skills (e.g., Inverter AC Repair, Pipe Leak Detection) so customers find you.
            </p>

            <div className="flex gap-2">
              <input
                type="text"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddSkill();
                  }
                }}
                placeholder="Add a skill..."
                className="flex-1 rounded-lg border border-border px-3.5 py-2 text-sm text-ink focus:border-primary focus:outline-none"
              />
              <Button type="button" variant="outline" leftIcon={Plus} onClick={handleAddSkill}>
                Add
              </Button>
            </div>

            {skills.length === 0 ? (
              <p className="text-xs text-ink-secondary">No skills added yet.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {skills.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-ink"
                  >
                    <span>{skill}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveSkill(skill)}
                      className="rounded-full p-0.5 text-ink-secondary hover:bg-surface hover:text-error"
                      aria-label={`Remove ${skill}`}
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </Card>
        </div>

        <div className="flex justify-end">
          <Button type="submit" disabled={saving}>
            {saving ? 'Saving Services...' : 'Save Service Profile'}
          </Button>
        </div>
      </form>
    </div>
  );
}
