import { useState } from 'react';
import {
  MapPin,
  Plus,
  Trash2,
  CheckCircle2,
  User,
  Mail,
  Phone,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardHeader,
  Input,
  Modal,
  PageHeader,
  Select,
} from '@/components/common';
import { SERVICE_LOCATIONS } from '@/data/customerMockData';
import { useCustomer } from '@/context/CustomerContext';
import { useDisclosure } from '@/hooks/useDisclosure';

/**
 * Customer Profile page: personal info, saved service addresses, and preferences.
 */
export default function CustomerProfilePage() {
  const { profile, updateProfile, addAddress, removeAddress } = useCustomer();

  const [formState, setFormState] = useState({
    fullName: profile.fullName,
    email: profile.email,
    phone: profile.phone,
    defaultLocation: profile.defaultLocation,
  });
  const [savedMessage, setSavedMessage] = useState('');
  const [profileErrors, setProfileErrors] = useState({});

  const addressModal = useDisclosure(false);
  const [newAddress, setNewAddress] = useState({
    label: '',
    street: '',
    area: SERVICE_LOCATIONS[0].value,
    isDefault: false,
  });
  const [addressErrors, setAddressErrors] = useState({});

  const handleProfileSave = (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!formState.fullName.trim()) {
      nextErrors.fullName = 'Full name is required.';
    }
    if (
      !formState.email.trim() ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formState.email)
    ) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (!formState.phone.trim() || formState.phone.trim().length < 7) {
      nextErrors.phone = 'Enter a valid phone number.';
    }
    setProfileErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    updateProfile({
      ...formState,
      fullName: formState.fullName.trim(),
      email: formState.email.trim(),
      phone: formState.phone.trim(),
    });
    setSavedMessage('Profile details updated in local session.');
  };

  const handleTogglePreference = (key) => {
    updateProfile({
      preferences: {
        ...profile.preferences,
        [key]: !profile.preferences[key],
      },
    });
  };

  const handleAddAddress = (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (!newAddress.label.trim()) {
      nextErrors.label = 'Address label is required.';
    }
    if (!newAddress.street.trim() || newAddress.street.trim().length < 5) {
      nextErrors.street = 'Enter a valid street address.';
    }
    setAddressErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    addAddress({
      ...newAddress,
      label: newAddress.label.trim(),
      street: newAddress.street.trim(),
    });
    setNewAddress({
      label: '',
      street: '',
      area: SERVICE_LOCATIONS[0].value,
      isDefault: false,
    });
    setAddressErrors({});
    addressModal.close();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Profile"
        description="Manage your contact details, default service area, saved addresses, and alerts."
        badge={<Badge variant="primary">Customer Account</Badge>}
      />

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Personal Details */}
        <Card className="lg:col-span-2">
          <CardHeader
            title="Personal Information"
            subtitle="Used when you submit a direct booking request to a professional."
          />

          <form onSubmit={handleProfileSave} noValidate className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Full Name"
                leftIcon={User}
                value={formState.fullName}
                error={profileErrors.fullName}
                onChange={(event) => {
                  setSavedMessage('');
                  if (profileErrors.fullName) {
                    setProfileErrors((p) => ({ ...p, fullName: undefined }));
                  }
                  setFormState((prev) => ({
                    ...prev,
                    fullName: event.target.value,
                  }));
                }}
                required
              />
              <Input
                label="Email Address"
                type="email"
                leftIcon={Mail}
                value={formState.email}
                error={profileErrors.email}
                onChange={(event) => {
                  setSavedMessage('');
                  if (profileErrors.email) {
                    setProfileErrors((p) => ({ ...p, email: undefined }));
                  }
                  setFormState((prev) => ({
                    ...prev,
                    email: event.target.value,
                  }));
                }}
                required
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label="Phone Number"
                type="tel"
                leftIcon={Phone}
                value={formState.phone}
                error={profileErrors.phone}
                onChange={(event) => {
                  setSavedMessage('');
                  if (profileErrors.phone) {
                    setProfileErrors((p) => ({ ...p, phone: undefined }));
                  }
                  setFormState((prev) => ({
                    ...prev,
                    phone: event.target.value,
                  }));
                }}
                required
              />
              <Select
                label="Default Service Area"
                options={SERVICE_LOCATIONS}
                value={formState.defaultLocation}
                onChange={(event) => {
                  setSavedMessage('');
                  setFormState((prev) => ({
                    ...prev,
                    defaultLocation: event.target.value,
                  }));
                }}
              />
            </div>

            {savedMessage && (
              <div
                role="status"
                className="flex items-center gap-2 rounded-lg border border-success/20 bg-success-light px-3.5 py-2.5 text-xs font-medium text-success"
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{savedMessage}</span>
              </div>
            )}

            <div className="flex justify-end pt-2">
              <Button type="submit" variant="primary">
                Save Changes
              </Button>
            </div>
          </form>
        </Card>

        {/* Notification Preferences */}
        <Card>
          <CardHeader
            title="Notification Preferences"
            subtitle="Control booking status alerts."
          />

          <div className="space-y-4">
            {[
              {
                key: 'bookingUpdates',
                title: 'Booking Confirmations',
                detail: 'Notify when a professional accepts or updates a slot.',
              },
              {
                key: 'arrivalAlerts',
                title: 'Arrival Window Alerts',
                detail: 'Reminders 1 hour before your scheduled service visit.',
              },
              {
                key: 'promotionalTips',
                title: 'Seasonal Maintenance Tips',
                detail: 'Occasional reminders for AC and home safety checks.',
              },
            ].map((pref) => {
              const enabled = Boolean(profile.preferences[pref.key]);
              return (
                <div
                  key={pref.key}
                  className="flex items-start justify-between gap-3 border-b border-border pb-3.5 last:border-b-0 last:pb-0"
                >
                  <div>
                    <p className="text-sm font-medium text-ink">{pref.title}</p>
                    <p className="mt-0.5 text-xs text-ink-secondary">
                      {pref.detail}
                    </p>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={enabled}
                    aria-label={pref.title}
                    onClick={() => handleTogglePreference(pref.key)}
                    className={`relative mt-0.5 inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                      enabled ? 'bg-secondary' : 'bg-border'
                    }`}
                  >
                    <span
                      className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                        enabled ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Saved Addresses */}
      <Card>
        <CardHeader
          title="Saved Service Addresses"
          subtitle="Select from saved addresses during quick booking."
          action={
            <Button
              variant="outline"
              size="sm"
              leftIcon={Plus}
              onClick={addressModal.open}
            >
              Add Address
            </Button>
          }
        />

        <div className="grid gap-4 sm:grid-cols-2">
          {profile.addresses.map((address) => (
            <div
              key={address.id}
              className="flex items-start justify-between gap-3 rounded-xl border border-border bg-background/60 p-4"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <MapPin
                    className="h-4 w-4 shrink-0 text-secondary"
                    aria-hidden="true"
                  />
                  <span className="text-sm font-semibold text-ink">
                    {address.label}
                  </span>
                  {address.isDefault && (
                    <Badge variant="primary">Default</Badge>
                  )}
                </div>
                <p className="mt-1.5 text-sm text-ink">{address.street}</p>
                <p className="mt-0.5 text-xs text-ink-secondary">
                  {address.area}
                </p>
              </div>

              {profile.addresses.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeAddress(address.id)}
                  aria-label={`Remove ${address.label} address`}
                  className="flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-ink-secondary transition-colors hover:bg-error-light hover:text-error"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </div>
          ))}
        </div>
      </Card>

      {/* Add Address Modal */}
      <Modal
        isOpen={addressModal.isOpen}
        onClose={addressModal.close}
        title="Add Service Address"
        description="Save a home, apartment, or office location for faster booking."
        size="sm"
      >
        <form onSubmit={handleAddAddress} noValidate className="space-y-4">
          <Input
            label="Address Label"
            placeholder="e.g. Home, Parents' House, Office"
            value={newAddress.label}
            error={addressErrors.label}
            onChange={(event) => {
              if (addressErrors.label) {
                setAddressErrors((p) => ({ ...p, label: undefined }));
              }
              setNewAddress((prev) => ({ ...prev, label: event.target.value }));
            }}
            required
          />
          <Input
            label="Street Address"
            placeholder="e.g. 210 Oak Street, Apt 3A"
            value={newAddress.street}
            error={addressErrors.street}
            onChange={(event) => {
              if (addressErrors.street) {
                setAddressErrors((p) => ({ ...p, street: undefined }));
              }
              setNewAddress((prev) => ({ ...prev, street: event.target.value }));
            }}
            required
          />
          <Select
            label="Service Area"
            options={SERVICE_LOCATIONS}
            value={newAddress.area}
            onChange={(event) =>
              setNewAddress((prev) => ({ ...prev, area: event.target.value }))
            }
          />
          <label className="flex items-center gap-2 text-sm text-ink">
            <input
              type="checkbox"
              checked={newAddress.isDefault}
              onChange={(event) =>
                setNewAddress((prev) => ({
                  ...prev,
                  isDefault: event.target.checked,
                }))
              }
              className="h-4 w-4 rounded border-border text-primary focus:ring-primary"
            />
            <span>Set as default booking address</span>
          </label>
          <div className="flex justify-end gap-2.5 pt-2">
            <Button variant="outline" onClick={addressModal.close}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Save Address
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
