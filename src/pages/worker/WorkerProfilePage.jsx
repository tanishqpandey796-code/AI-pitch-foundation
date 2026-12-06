import { useEffect, useState } from 'react';
import {
  ShieldCheck,
  Plus,
  X,
  Trash2,
  CheckCircle2,
  Info,
  MapPin,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  LoadingSpinner,
  PageHeader,
} from '@/components/common';
import { AvailabilityToggle, ProfileSection } from '@/components/worker';
import { useWorker } from '@/context/WorkerContext';
import { getApiErrorMessage } from '@/services/api';
import { buildInitialsAvatar } from '@/utils/avatars';
import { formatVerificationStatus } from '@/utils/statusFormat';

export default function WorkerProfilePage() {
  const { profile, loading, isAvailable, toggleAvailability, updateProfile } =
    useWorker();

  const [form, setForm] = useState({
    name: '',
    phone: '',
    profession: '',
    bio: '',
    experienceYears: '0',
    locationLabel: '',
    serviceAreas: [],
    skills: [],
    startingPrice: '500',
    pricingType: 'starting',
    portfolio: [],
  });
  const [newArea, setNewArea] = useState('');
  const [newSkill, setNewSkill] = useState('');
  const [portfolioTitle, setPortfolioTitle] = useState('');
  const [portfolioCaption, setPortfolioCaption] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!profile) return;
    setForm({
      name: profile.user?.name || '',
      phone: profile.user?.phone || '',
      profession: profile.profession || '',
      bio: profile.bio || '',
      experienceYears: String(profile.experienceYears ?? 0),
      locationLabel: profile.locationLabel || '',
      serviceAreas: Array.isArray(profile.serviceAreas) ? profile.serviceAreas : [],
      skills: Array.isArray(profile.skills) ? profile.skills : [],
      startingPrice: String(profile.startingPrice ?? 500),
      pricingType: profile.pricingType || 'starting',
      portfolio: Array.isArray(profile.portfolio) ? profile.portfolio : [],
    });
  }, [profile]);

  if (loading && !profile) {
    return (
      <div className="py-20">
        <LoadingSpinner size="lg" text="Loading worker profile..." />
      </div>
    );
  }

  const verificationStatus = profile?.verificationStatus || 'pending';
  const avatarUrl =
    profile?.user?.avatarUrl ||
    buildInitialsAvatar(form.name || 'Worker', '#E6F8F6', '#0D9488');

  const handleAddArea = () => {
    const trimmed = newArea.trim();
    if (!trimmed) return;
    if (!form.serviceAreas.includes(trimmed)) {
      setForm((f) => ({ ...f, serviceAreas: [...f.serviceAreas, trimmed] }));
    }
    setNewArea('');
  };

  const handleAddSkill = () => {
    const trimmed = newSkill.trim();
    if (!trimmed) return;
    if (!form.skills.includes(trimmed)) {
      setForm((f) => ({ ...f, skills: [...f.skills, trimmed] }));
    }
    setNewSkill('');
  };

  const handleAddPortfolioItem = () => {
    const title = portfolioTitle.trim();
    if (!title) return;
    setForm((f) => ({
      ...f,
      portfolio: [
        ...f.portfolio,
        {
          title,
          caption: portfolioCaption.trim(),
          imageUrl: '',
        },
      ],
    }));
    setPortfolioTitle('');
    setPortfolioCaption('');
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setError('');
    setSaved(false);
    setSaving(true);
    try {
      await updateProfile({
        name: form.name.trim(),
        phone: form.phone.trim(),
        profession: form.profession.trim(),
        bio: form.bio.trim(),
        experienceYears: Number(form.experienceYears) || 0,
        locationLabel: form.locationLabel.trim(),
        serviceAreas: form.serviceAreas,
        skills: form.skills,
        startingPrice: Number(form.startingPrice) || 0,
        pricingType: form.pricingType,
        portfolio: form.portfolio.map((item) => ({
          title: item.title,
          caption: item.caption || '',
          imageUrl: item.imageUrl || '',
        })),
      });
      setSaved(true);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to save worker profile.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Profile"
        description="Manage your public specialist profile, service areas, pricing, and portfolio showcase."
        badge={
          <Badge variant={verificationStatus === 'verified' ? 'success' : 'secondary'}>
            <ShieldCheck className="mr-1 h-3.5 w-3.5" />
            {formatVerificationStatus(verificationStatus)}
          </Badge>
        }
        actions={
          <AvailabilityToggle
            isAvailable={isAvailable}
            disabled={!profile}
            onToggle={toggleAvailability}
          />
        }
      />

      {error && (
        <div className="rounded-xl border border-error/25 bg-error-light px-4 py-3 text-sm text-error">
          {error}
        </div>
      )}

      {saved && (
        <div className="flex items-center gap-2 rounded-xl border border-success/25 bg-success-light px-4 py-3 text-sm text-success">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>Profile changes saved to database.</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        <ProfileSection
          title="Basic Identity & Contact"
          description="Your display name, primary trade title, and phone number."
        >
          <div className="flex items-center gap-4 pb-4">
            <img
              src={avatarUrl}
              alt={form.name || 'Worker'}
              className="h-16 w-16 rounded-2xl border border-border object-cover"
            />
            <div>
              <p className="text-base font-semibold text-ink">{form.name || 'Worker'}</p>
              <p className="text-xs text-ink-secondary">{profile?.user?.email}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink">Full Name</label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                className="w-full rounded-lg border border-border px-3.5 py-2 text-sm text-ink focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink">Phone</label>
              <input
                type="tel"
                required
                value={form.phone}
                onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                className="w-full rounded-lg border border-border px-3.5 py-2 text-sm text-ink focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink">Profession</label>
              <input
                type="text"
                required
                value={form.profession}
                onChange={(e) => setForm((f) => ({ ...f, profession: e.target.value }))}
                className="w-full rounded-lg border border-border px-3.5 py-2 text-sm text-ink focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink">
                Experience (Years)
              </label>
              <input
                type="number"
                min="0"
                max="70"
                value={form.experienceYears}
                onChange={(e) =>
                  setForm((f) => ({ ...f, experienceYears: e.target.value }))
                }
                className="w-full rounded-lg border border-border px-3.5 py-2 text-sm text-ink focus:border-primary focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-4">
            <label className="mb-1.5 block text-sm font-medium text-ink">Professional Bio</label>
            <textarea
              rows={3}
              value={form.bio}
              onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))}
              className="w-full rounded-lg border border-border px-3.5 py-2 text-sm text-ink focus:border-primary focus:outline-none"
            />
          </div>
        </ProfileSection>

        <ProfileSection
          title="Service Areas & Skills"
          description="Set your primary neighborhood label, covered zones, and technical skills."
        >
          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink">
                Primary Location Label
              </label>
              <input
                type="text"
                value={form.locationLabel}
                onChange={(e) =>
                  setForm((f) => ({ ...f, locationLabel: e.target.value }))
                }
                placeholder="e.g., Indiranagar, Bengaluru"
                className="w-full rounded-lg border border-border px-3.5 py-2 text-sm text-ink focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink">
                Covered Service Areas
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newArea}
                  onChange={(e) => setNewArea(e.target.value)}
                  placeholder="Add a neighborhood or locality..."
                  className="flex-1 rounded-lg border border-border px-3.5 py-2 text-sm text-ink focus:border-primary focus:outline-none"
                />
                <Button type="button" variant="outline" leftIcon={Plus} onClick={handleAddArea}>
                  Add Area
                </Button>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {form.serviceAreas.map((area) => (
                  <span
                    key={area}
                    className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-ink"
                  >
                    <MapPin className="h-3 w-3 text-secondary" />
                    {area}
                    <button
                      type="button"
                      onClick={() =>
                        setForm((f) => ({
                          ...f,
                          serviceAreas: f.serviceAreas.filter((a) => a !== area),
                        }))
                      }
                      aria-label={`Remove ${area}`}
                    >
                      <X className="h-3 w-3 text-ink-secondary hover:text-error" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-ink">Skills</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  placeholder="Add a skill..."
                  className="flex-1 rounded-lg border border-border px-3.5 py-2 text-sm text-ink focus:border-primary focus:outline-none"
                />
                <Button type="button" variant="outline" leftIcon={Plus} onClick={handleAddSkill}>
                  Add Skill
                </Button>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {form.skills.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-ink"
                  >
                    {skill}
                    <button
                      type="button"
                      onClick={() =>
                        setForm((f) => ({
                          ...f,
                          skills: f.skills.filter((s) => s !== skill),
                        }))
                      }
                      aria-label={`Remove ${skill}`}
                    >
                      <X className="h-3 w-3 text-ink-secondary hover:text-error" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </ProfileSection>

        <ProfileSection
          title="Portfolio Highlights & Verification Status"
          description="Highlight completed projects and inspect your administrator verification status."
        >
          <div className="space-y-4">
            <div className="flex flex-col gap-3 rounded-xl border border-border bg-background/60 p-4">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <input
                  type="text"
                  value={portfolioTitle}
                  onChange={(e) => setPortfolioTitle(e.target.value)}
                  placeholder="Project title"
                  className="rounded-lg border border-border bg-surface px-3 py-2 text-sm text-ink"
                />
                <input
                  type="text"
                  value={portfolioCaption}
                  onChange={(e) => setPortfolioCaption(e.target.value)}
                  placeholder="Short project summary"
                  className="rounded-lg border border-border bg-surface px-3 py-2 text-sm text-ink sm:col-span-2"
                />
              </div>
              <div>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  leftIcon={Plus}
                  onClick={handleAddPortfolioItem}
                >
                  Add Portfolio Entry
                </Button>
              </div>
            </div>

            {form.portfolio.length > 0 && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {form.portfolio.map((item, idx) => (
                  <div
                    key={`${item.title}-${idx}`}
                    className="flex items-start justify-between gap-2 rounded-xl border border-border p-3"
                  >
                    <div>
                      <p className="text-sm font-semibold text-ink">{item.title}</p>
                      {item.caption && (
                        <p className="mt-0.5 text-xs text-ink-secondary">{item.caption}</p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setForm((f) => ({
                          ...f,
                          portfolio: f.portfolio.filter((_, i) => i !== idx),
                        }))
                      }
                      className="text-ink-secondary hover:text-error"
                      aria-label="Remove portfolio entry"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <Card className="bg-background/60">
              <div className="flex items-start gap-2.5 text-xs text-ink-secondary">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <div>
                  <p className="font-semibold text-ink">
                    Verification Status: {formatVerificationStatus(verificationStatus)}
                  </p>
                  {profile?.verificationReason && (
                    <p className="mt-0.5">Admin note: {profile.verificationReason}</p>
                  )}
                  <p className="mt-1">
                    Verification approval is reviewed by administrators. Binary document file
                    upload endpoints are not enabled in this release.
                  </p>
                </div>
              </div>
            </Card>
          </div>
        </ProfileSection>

        <div className="flex justify-end">
          <Button type="submit" disabled={saving}>
            {saving ? 'Saving Profile...' : 'Save All Changes'}
          </Button>
        </div>
      </form>
    </div>
  );
}
