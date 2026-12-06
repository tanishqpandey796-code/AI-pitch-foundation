import { useMemo, useState } from 'react';
import {
  ShieldCheck,
  FileText,
  Plus,
  X,
  Eye,
  Trash2,
  CheckCircle2,
  Clock,
  Info,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  Input,
  Modal,
  PageHeader,
} from '@/components/common';
import { AvailabilityToggle, ProfileSection } from '@/components/worker';
import { ALL_SERVICE_AREAS, PHOTO_PRESETS } from '@/data/workerProfile';
import { useWorker } from '@/context/WorkerContext';
import { useDisclosure } from '@/hooks/useDisclosure';
import { cn } from '@/utils/cn';

function buildNewPortfolioSvg(title) {
  const safe = (title || 'Completed Project').slice(0, 24);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="300" viewBox="0 0 480 300">
    <rect width="480" height="300" rx="14" fill="#F7F9FC"/>
    <rect x="20" y="20" width="440" height="260" rx="12" fill="#FFFFFF" stroke="#E5EAF1" stroke-width="2"/>
    <rect x="44" y="48" width="160" height="160" rx="12" fill="#E6F8F6"/>
    <text x="124" y="136" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="14" font-weight="700" fill="#0D9488">DEMO</text>
    <text x="228" y="122" font-family="Inter, Arial, sans-serif" font-size="18" font-weight="700" fill="#172033">${safe}</text>
    <text x="228" y="148" font-family="Inter, Arial, sans-serif" font-size="13" fill="#64748B">Added portfolio sample (demo)</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

/**
 * Worker My Profile page (/worker/profile):
 * Covers all 10 required sections, form validation, local saving,
 * document preview UI, portfolio preview, and profile completeness indicator.
 */
export default function WorkerProfilePage() {
  const { profile, isAvailable, toggleAvailability, updateProfile } =
    useWorker();

  const [form, setForm] = useState({
    fullName: profile.fullName,
    profession: profile.profession,
    bio: profile.bio,
    photo: profile.photo,
    email: profile.email,
    phone: profile.phone,
    skills: profile.skills,
    experienceYears: String(profile.experienceYears),
    serviceAreas: profile.serviceAreas,
    baseRate: String(profile.baseRate),
    emergencyRate: String(profile.emergencyRate),
    pricingNotes: profile.pricingNotes,
    portfolio: profile.portfolio,
    workingDays: profile.availability.workingDays,
    workingHours: profile.availability.workingHours,
  });

  const [newSkill, setNewSkill] = useState('');
  const [errors, setErrors] = useState({});
  const [docPreviewOpen, setDocPreviewOpen] = useState(false);
  const [portfolioPreview, setPortfolioPreview] = useState(null);

  const addPortfolioModal = useDisclosure(false);
  const [newPortfolio, setNewPortfolio] = useState({ title: '', caption: '' });

  // Profile Completeness Indicator (computed dynamically across key fields)
  const completeness = useMemo(() => {
    const checks = [
      Boolean(form.fullName.trim() && form.profession.trim()),
      Boolean(form.photo),
      Boolean(form.email.trim() && form.phone.trim()),
      form.skills.length >= 2,
      Number(form.experienceYears) > 0 && Boolean(form.bio.trim()),
      form.serviceAreas.length >= 1,
      Number(form.baseRate) > 0,
      form.portfolio.length >= 1,
    ];
    const completed = checks.filter(Boolean).length;
    return Math.round((completed / checks.length) * 100);
  }, [form]);

  const validate = () => {
    const nextErrors = {};
    if (!form.fullName.trim()) nextErrors.fullName = 'Full name is required.';
    if (!form.profession.trim()) {
      nextErrors.profession = 'Profession title is required.';
    }
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (!form.phone.trim() || form.phone.trim().length < 7) {
      nextErrors.phone = 'Enter a valid contact phone number.';
    }
    if (Number.isNaN(Number(form.experienceYears)) || Number(form.experienceYears) < 0) {
      nextErrors.experienceYears = 'Enter valid years of experience.';
    }
    if (Number.isNaN(Number(form.baseRate)) || Number(form.baseRate) <= 0) {
      nextErrors.baseRate = 'Base rate must be greater than 0.';
    }
    if (
      Number.isNaN(Number(form.emergencyRate)) ||
      Number(form.emergencyRate) <= 0
    ) {
      nextErrors.emergencyRate = 'Callout rate must be greater than 0.';
    }
    if (form.serviceAreas.length === 0) {
      nextErrors.serviceAreas = 'Select at least one service area.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSave = (event) => {
    event.preventDefault();
    if (!validate()) return;

    updateProfile({
      fullName: form.fullName.trim(),
      profession: form.profession.trim(),
      bio: form.bio.trim(),
      photo: form.photo,
      email: form.email.trim(),
      phone: form.phone.trim(),
      skills: form.skills,
      experienceYears: Number(form.experienceYears),
      serviceAreas: form.serviceAreas,
      baseRate: Number(form.baseRate),
      emergencyRate: Number(form.emergencyRate),
      pricingNotes: form.pricingNotes.trim(),
      portfolio: form.portfolio,
      availability: {
        isAvailable,
        workingDays: form.workingDays.trim(),
        workingHours: form.workingHours.trim(),
      },
    });
  };

  const handleAddSkill = () => {
    const trimmed = newSkill.trim();
    if (!trimmed || form.skills.includes(trimmed)) return;
    setForm((prev) => ({ ...prev, skills: [...prev.skills, trimmed] }));
    setNewSkill('');
  };

  const handleRemoveSkill = (skill) => {
    setForm((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s !== skill),
    }));
  };

  const toggleArea = (area) => {
    setForm((prev) => {
      const exists = prev.serviceAreas.includes(area);
      return {
        ...prev,
        serviceAreas: exists
          ? prev.serviceAreas.filter((a) => a !== area)
          : [...prev.serviceAreas, area],
      };
    });
    if (errors.serviceAreas) {
      setErrors((prev) => ({ ...prev, serviceAreas: undefined }));
    }
  };

  const handleAddPortfolioItem = (event) => {
    event.preventDefault();
    if (!newPortfolio.title.trim()) return;
    const item = {
      id: `pf-${Date.now()}`,
      title: newPortfolio.title.trim(),
      caption: newPortfolio.caption.trim() || 'Added work sample (demo).',
      imageUrl: buildNewPortfolioSvg(newPortfolio.title.trim()),
    };
    setForm((prev) => ({ ...prev, portfolio: [item, ...prev.portfolio] }));
    setNewPortfolio({ title: '', caption: '' });
    addPortfolioModal.close();
  };

  const handleRemovePortfolioItem = (id) => {
    setForm((prev) => ({
      ...prev,
      portfolio: prev.portfolio.filter((item) => item.id !== id),
    }));
  };

  return (
    <>
      <form onSubmit={handleSave} noValidate className="space-y-6">
      <PageHeader
        title="My Profile"
        description="Manage your professional details, pricing, portfolio, verification preview, and availability."
        badge={
          <Badge variant="success" className="gap-1">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            {profile.verification.identityStatus}
          </Badge>
        }
        actions={
          <Button type="submit" variant="primary">
            Save Profile Changes
          </Button>
        }
      />

      {/* Profile Completeness Indicator */}
      <Card>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-semibold text-ink">
              Profile Completeness: {completeness}%
            </p>
            <p className="text-xs text-ink-secondary">
              Complete profiles build stronger trust with local customers
              searching directly.
            </p>
          </div>
          <Badge variant={completeness === 100 ? 'success' : 'primary'}>
            {completeness === 100 ? 'Complete' : 'In Progress'}
          </Badge>
        </div>
        <div
          className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-background"
          role="progressbar"
          aria-valuenow={completeness}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full rounded-full bg-secondary transition-all duration-300"
            style={{ width: `${completeness}%` }}
          />
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left 2 Columns */}
        <div className="space-y-6 lg:col-span-2">
          {/* 1. Personal Information */}
          <ProfileSection
            title="1. Personal Information"
            subtitle="Public name and primary trade shown on customer search cards."
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Full Name"
                value={form.fullName}
                error={errors.fullName}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, fullName: event.target.value }))
                }
                required
              />
              <Input
                label="Primary Profession"
                value={form.profession}
                error={errors.profession}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    profession: event.target.value,
                  }))
                }
                required
              />
            </div>
          </ProfileSection>

          {/* 3. Contact Details */}
          <ProfileSection
            title="3. Contact Details"
            subtitle="Used for booking alerts (demo data only)."
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Email Address"
                type="email"
                value={form.email}
                error={errors.email}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, email: event.target.value }))
                }
                required
              />
              <Input
                label="Phone Number"
                type="tel"
                value={form.phone}
                error={errors.phone}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, phone: event.target.value }))
                }
                required
              />
            </div>
          </ProfileSection>

          {/* 4. Professional Skills */}
          <ProfileSection
            title="4. Professional Skills"
            subtitle="Highlight your specialized trade skills."
          >
            <div className="flex flex-wrap gap-2">
              {form.skills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary-light px-3 py-1 text-xs font-medium text-primary"
                >
                  {skill}
                  <button
                    type="button"
                    onClick={() => handleRemoveSkill(skill)}
                    aria-label={`Remove skill ${skill}`}
                    className="rounded-full p-0.5 hover:bg-primary/10"
                  >
                    <X className="h-3 w-3" aria-hidden="true" />
                  </button>
                </span>
              ))}
            </div>

            <div className="mt-4 flex flex-col gap-2 sm:flex-row">
              <Input
                placeholder="Add a skill (e.g. Solar Inverter Setup)"
                value={newSkill}
                onChange={(event) => setNewSkill(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    event.preventDefault();
                    handleAddSkill();
                  }
                }}
                className="flex-1"
              />
              <Button
                variant="outline"
                leftIcon={Plus}
                onClick={handleAddSkill}
              >
                Add Skill
              </Button>
            </div>
          </ProfileSection>

          {/* 5. Experience */}
          <ProfileSection
            title="5. Experience & Bio"
            subtitle="Share your years of hands-on field experience."
          >
            <div className="space-y-4">
              <Input
                label="Years of Experience"
                type="number"
                min="0"
                max="60"
                value={form.experienceYears}
                error={errors.experienceYears}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    experienceYears: event.target.value,
                  }))
                }
                className="max-w-xs"
                required
              />

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="worker-bio"
                  className="text-sm font-medium text-ink"
                >
                  Professional Bio
                </label>
                <textarea
                  id="worker-bio"
                  rows={3}
                  value={form.bio}
                  onChange={(event) =>
                    setForm((prev) => ({ ...prev, bio: event.target.value }))
                  }
                  className="w-full rounded-lg border border-border bg-surface px-3.5 py-2 text-sm text-ink focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
                />
              </div>
            </div>
          </ProfileSection>

          {/* 6. Service Areas */}
          <ProfileSection
            title="6. Service Areas"
            subtitle="Select neighborhoods where you accept direct bookings."
          >
            <div className="flex flex-wrap gap-2">
              {ALL_SERVICE_AREAS.map((area) => {
                const selected = form.serviceAreas.includes(area);
                return (
                  <button
                    key={area}
                    type="button"
                    onClick={() => toggleArea(area)}
                    aria-pressed={selected}
                    className={cn(
                      'min-h-[38px] rounded-lg border px-3.5 py-1.5 text-xs font-medium transition-colors',
                      selected
                        ? 'border-secondary bg-secondary-light text-secondary-hover'
                        : 'border-border bg-background text-ink-secondary hover:text-ink'
                    )}
                  >
                    {selected ? `✓ ${area}` : area}
                  </button>
                );
              })}
            </div>
            {errors.serviceAreas && (
              <p className="mt-2 text-xs text-error">{errors.serviceAreas}</p>
            )}
          </ProfileSection>

          {/* 7. Pricing Information */}
          <ProfileSection
            title="7. Pricing Information"
            subtitle="Display transparent baseline pricing to customers."
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Standard Starting Rate ($/visit)"
                type="number"
                min="1"
                value={form.baseRate}
                error={errors.baseRate}
                onChange={(event) =>
                  setForm((prev) => ({ ...prev, baseRate: event.target.value }))
                }
                required
              />
              <Input
                label="Urgent / Same-Day Callout ($)"
                type="number"
                min="1"
                value={form.emergencyRate}
                error={errors.emergencyRate}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    emergencyRate: event.target.value,
                  }))
                }
                required
              />
            </div>
            <div className="mt-4">
              <Input
                label="Pricing Policy Note"
                value={form.pricingNotes}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    pricingNotes: event.target.value,
                  }))
                }
              />
            </div>
          </ProfileSection>

          {/* 8. Portfolio (work photos) */}
          <ProfileSection
            title="8. Portfolio (Work Photos)"
            subtitle="Sample completed work previews shown on your public profile (demo)."
            action={
              <Button
                variant="outline"
                size="sm"
                leftIcon={Plus}
                onClick={addPortfolioModal.open}
              >
                Add Work Sample
              </Button>
            }
          >
            <div className="grid gap-4 sm:grid-cols-3">
              {form.portfolio.map((item) => (
                <div
                  key={item.id}
                  className="overflow-hidden rounded-xl border border-border bg-background"
                >
                  <button
                    type="button"
                    onClick={() => setPortfolioPreview(item)}
                    className="block w-full text-left transition-opacity hover:opacity-90"
                  >
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="h-32 w-full object-cover"
                    />
                  </button>
                  <div className="p-3">
                    <p className="truncate text-xs font-semibold text-ink">
                      {item.title}
                    </p>
                    <p className="mt-0.5 line-clamp-2 text-[11px] text-ink-secondary">
                      {item.caption}
                    </p>
                    <div className="mt-2.5 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => setPortfolioPreview(item)}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-primary hover:underline"
                      >
                        <Eye className="h-3 w-3" aria-hidden="true" />
                        Preview
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemovePortfolioItem(item.id)}
                        aria-label={`Remove ${item.title}`}
                        className="text-ink-secondary hover:text-error"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </ProfileSection>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* 2. Profile Photo */}
          <ProfileSection
            title="2. Profile Photo"
            subtitle="Preview or switch demo avatar theme."
          >
            <div className="flex flex-col items-center text-center">
              <img
                src={form.photo}
                alt={form.fullName}
                className="h-24 w-24 rounded-2xl border border-border object-cover shadow-card"
              />
              <p className="mt-3 text-sm font-semibold text-ink">
                {form.fullName || 'Worker Name'}
              </p>
              <p className="text-xs text-ink-secondary">
                {form.profession || 'Trade Specialist'}
              </p>

              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {PHOTO_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({ ...prev, photo: preset.url }))
                    }
                    className={cn(
                      'rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors',
                      form.photo === preset.url
                        ? 'border-primary bg-primary-light text-primary'
                        : 'border-border bg-background text-ink-secondary hover:text-ink'
                    )}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          </ProfileSection>

          {/* 9. Identity Verification Status */}
          <ProfileSection
            title="9. Identity Verification Status"
            subtitle="Demo credential preview."
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between rounded-lg border border-border bg-background p-3 text-xs">
                <span className="font-medium text-ink">Identity Check</span>
                <Badge variant="success" className="gap-1">
                  <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                  {profile.verification.identityStatus}
                </Badge>
              </div>

              <div className="flex items-center justify-between rounded-lg border border-border bg-background p-3 text-xs">
                <span className="font-medium text-ink">Trade License</span>
                <Badge variant="primary" className="gap-1">
                  <Clock className="h-3 w-3" aria-hidden="true" />
                  {profile.verification.licenseStatus}
                </Badge>
              </div>

              <div className="rounded-lg border border-border bg-surface p-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <FileText
                      className="h-4 w-4 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                    <span className="truncate text-xs font-medium text-ink">
                      {profile.verification.documentName}
                    </span>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setDocPreviewOpen(true)}
                  >
                    Preview
                  </Button>
                </div>
                <p className="mt-1 text-[11px] text-ink-secondary">
                  Submitted {profile.verification.submittedDate}
                </p>
              </div>

              <div className="flex items-start gap-2 rounded-lg border border-primary/20 bg-primary-light p-3 text-xs text-primary">
                <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{profile.verification.disclaimer}</span>
              </div>
            </div>
          </ProfileSection>

          {/* 10. Availability Settings */}
          <ProfileSection
            title="10. Availability Settings"
            subtitle="Control online status and working hours."
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3 rounded-lg border border-border bg-background p-3">
                <div>
                  <p className="text-xs font-semibold text-ink">
                    Live Request Status
                  </p>
                  <p className="text-[11px] text-ink-secondary">
                    {isAvailable
                      ? 'Receiving new requests'
                      : 'Paused — no new requests'}
                  </p>
                </div>
                <AvailabilityToggle
                  isAvailable={isAvailable}
                  onToggle={toggleAvailability}
                  compact
                />
              </div>

              <Input
                label="Working Days"
                value={form.workingDays}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    workingDays: event.target.value,
                  }))
                }
              />
              <Input
                label="Working Hours"
                value={form.workingHours}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    workingHours: event.target.value,
                  }))
                }
              />
            </div>
          </ProfileSection>

          <Button type="submit" variant="primary" fullWidth size="lg">
            Save Profile Changes
          </Button>
        </div>
      </div>
      </form>

      {/* Document Preview Modal (Demo) */}
      <Modal
        isOpen={docPreviewOpen}
        onClose={() => setDocPreviewOpen(false)}
        title="Credential Document Preview (Demo)"
        description={profile.verification.documentName}
        size="sm"
        footer={
          <Button variant="outline" onClick={() => setDocPreviewOpen(false)}>
            Close
          </Button>
        }
      >
        <div className="space-y-3 rounded-xl border border-dashed border-border bg-background p-6 text-center">
          <FileText
            className="mx-auto h-10 w-10 text-primary"
            aria-hidden="true"
          />
          <p className="text-sm font-semibold text-ink">
            {profile.verification.documentName}
          </p>
          <Badge variant="primary">{profile.verification.licenseStatus}</Badge>
          <p className="text-xs text-ink-secondary">
            {profile.verification.disclaimer}
          </p>
        </div>
      </Modal>

      {/* Portfolio Lightbox Modal */}
      <Modal
        isOpen={Boolean(portfolioPreview)}
        onClose={() => setPortfolioPreview(null)}
        title={portfolioPreview?.title || 'Work Sample'}
        description={portfolioPreview?.caption}
        size="md"
        footer={
          <Button variant="outline" onClick={() => setPortfolioPreview(null)}>
            Close
          </Button>
        }
      >
        {portfolioPreview && (
          <img
            src={portfolioPreview.imageUrl}
            alt={portfolioPreview.title}
            className="w-full rounded-xl border border-border object-contain"
          />
        )}
      </Modal>

      {/* Add Demo Portfolio Item Modal */}
      <Modal
        isOpen={addPortfolioModal.isOpen}
        onClose={addPortfolioModal.close}
        title="Add Portfolio Sample (Demo)"
        description="Creates a local demo work preview card in your portfolio."
        size="sm"
      >
        <form onSubmit={handleAddPortfolioItem} className="space-y-4">
          <Input
            label="Project Title"
            placeholder="e.g. Basement Sub-Panel Upgrade"
            value={newPortfolio.title}
            onChange={(event) =>
              setNewPortfolio((prev) => ({
                ...prev,
                title: event.target.value,
              }))
            }
            required
          />
          <Input
            label="Short Caption"
            placeholder="e.g. Installed 100A sub-panel with labeled circuits"
            value={newPortfolio.caption}
            onChange={(event) =>
              setNewPortfolio((prev) => ({
                ...prev,
                caption: event.target.value,
              }))
            }
          />
          <div className="flex justify-end gap-2.5 pt-2">
            <Button variant="outline" onClick={addPortfolioModal.close}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Add Sample
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
