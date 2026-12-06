import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Bell,
  CheckCircle2,
  MapPin,
  Plus,
  RefreshCw,
  Trash2,
  User,
} from 'lucide-react';
import { useCustomer } from '../../context/CustomerContext';
import { useAuth } from '../../context/AuthContext';
import { getApiErrorMessage } from '../../services/api';
import { buildInitialsAvatar } from '../../utils/avatars';
import { Badge, Button, Card, EmptyState, LoadingSpinner, Modal } from '../../components/common';

const EMPTY_ADDRESS = {
  label: 'Home',
  street: '',
  area: '',
  city: '',
  postalCode: '',
  isDefault: false,
};

export default function CustomerProfilePage() {
  const { user } = useAuth();
  const {
    profile,
    addresses,
    loading,
    error,
    reloadCustomerData,
    updateProfile,
    addAddress,
    editAddress,
    removeAddress,
  } = useCustomer();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const [addressModalOpen, setAddressModalOpen] = useState(false);
  const [addressForm, setAddressForm] = useState(EMPTY_ADDRESS);
  const [savingAddress, setSavingAddress] = useState(false);
  const [busyAddressId, setBusyAddressId] = useState('');

  const [alertPreviews, setAlertPreviews] = useState({
    bookingUpdates: true,
    promotions: false,
  });

  const [successMsg, setSuccessMsg] = useState('');
  const [actionError, setActionError] = useState('');

  const effectiveProfile = profile || user;

  useEffect(() => {
    if (effectiveProfile) {
      setName(effectiveProfile.name || '');
      setPhone(effectiveProfile.phone || '');
    }
  }, [effectiveProfile]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setActionError('');
    setSuccessMsg('');
    setSavingProfile(true);
    try {
      await updateProfile({
        name: name.trim(),
        phone: phone.trim(),
      });
      setSuccessMsg('Profile details updated.');
    } catch (err) {
      setActionError(getApiErrorMessage(err, 'Failed to update profile.'));
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAddAddressSubmit = async (e) => {
    e.preventDefault();
    setActionError('');
    setSuccessMsg('');
    setSavingAddress(true);
    try {
      await addAddress({
        label: addressForm.label.trim() || 'Home',
        street: addressForm.street.trim(),
        area: addressForm.area.trim(),
        city: addressForm.city.trim(),
        postalCode: addressForm.postalCode.trim(),
        isDefault: Boolean(addressForm.isDefault),
      });
      setAddressForm(EMPTY_ADDRESS);
      setAddressModalOpen(false);
      setSuccessMsg('Address saved to your account.');
    } catch (err) {
      setActionError(getApiErrorMessage(err, 'Failed to save address.'));
    } finally {
      setSavingAddress(false);
    }
  };

  const handleSetDefaultAddress = async (addr) => {
    setActionError('');
    setSuccessMsg('');
    setBusyAddressId(addr._id);
    try {
      await editAddress(addr._id, {
        label: addr.label,
        street: addr.street,
        area: addr.area,
        city: addr.city || '',
        postalCode: addr.postalCode || '',
        isDefault: true,
      });
      setSuccessMsg('Default service address updated.');
    } catch (err) {
      setActionError(getApiErrorMessage(err, 'Failed to update default address.'));
    } finally {
      setBusyAddressId('');
    }
  };

  const handleDeleteAddress = async (addressId) => {
    setActionError('');
    setSuccessMsg('');
    setBusyAddressId(addressId);
    try {
      await removeAddress(addressId);
      setSuccessMsg('Address removed.');
    } catch (err) {
      setActionError(getApiErrorMessage(err, 'Failed to remove address.'));
    } finally {
      setBusyAddressId('');
    }
  };

  if (loading && !effectiveProfile) {
    return (
      <div className="py-20">
        <LoadingSpinner size="lg" text="Loading your profile..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#172033]">My Profile</h1>
        <p className="mt-1 text-sm text-[#64748B]">
          Manage your account details and saved service addresses.
        </p>
      </div>

      {(error || actionError) && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{actionError || error}</span>
          </div>
          <Button variant="outline" size="sm" onClick={reloadCustomerData}>
            <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
            Retry
          </Button>
        </div>
      )}

      {successMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Personal Info */}
        <Card className="p-6 lg:col-span-2 space-y-5">
          <div className="flex items-center gap-4 border-b border-[#E5EAF1] pb-4">
            <img
              src={
                effectiveProfile?.avatarUrl ||
                buildInitialsAvatar(effectiveProfile?.name || 'Customer')
              }
              alt={effectiveProfile?.name || 'Customer'}
              className="h-14 w-14 rounded-2xl object-cover border border-[#E5EAF1]"
            />
            <div>
              <h2 className="text-lg font-semibold text-[#172033]">
                {effectiveProfile?.name || 'Customer'}
              </h2>
              <p className="text-sm text-[#64748B]">{effectiveProfile?.email}</p>
            </div>
          </div>

          <form onSubmit={handleProfileSave} className="space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-[#172033]">Full Name</label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-xl border border-[#E5EAF1] py-2.5 pl-9 pr-3 text-sm text-[#172033] focus:border-[#173B68] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-[#172033]">
                  Phone Number
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-xl border border-[#E5EAF1] px-3 py-2.5 text-sm text-[#172033] focus:border-[#173B68] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#172033]">
                Email Address
              </label>
              <input
                type="email"
                disabled
                value={effectiveProfile?.email || ''}
                className="w-full rounded-xl border border-[#E5EAF1] bg-[#F7F9FC] px-3 py-2.5 text-sm text-[#64748B]"
              />
            </div>

            <div className="flex justify-end">
              <Button type="submit" disabled={savingProfile}>
                {savingProfile ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </form>
        </Card>

        {/* Notification Preview */}
        <Card className="p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-[#173B68]" />
            <h2 className="text-base font-semibold text-[#172033]">Notification Preferences</h2>
          </div>

          <div className="space-y-3 text-sm">
            <label className="flex items-center justify-between gap-2 rounded-xl border border-[#E5EAF1] p-3">
              <span className="text-[#172033]">Booking status updates</span>
              <input
                type="checkbox"
                checked={alertPreviews.bookingUpdates}
                onChange={(e) =>
                  setAlertPreviews((p) => ({ ...p, bookingUpdates: e.target.checked }))
                }
                className="h-4 w-4 rounded text-[#173B68]"
              />
            </label>
            <label className="flex items-center justify-between gap-2 rounded-xl border border-[#E5EAF1] p-3">
              <span className="text-[#172033]">Service tips & offers</span>
              <input
                type="checkbox"
                checked={alertPreviews.promotions}
                onChange={(e) =>
                  setAlertPreviews((p) => ({ ...p, promotions: e.target.checked }))
                }
                className="h-4 w-4 rounded text-[#173B68]"
              />
            </label>
          </div>

          <p className="rounded-xl bg-[#F7F9FC] p-3 text-xs text-[#64748B]">
            Notification delivery settings are previewed locally in this session. Server-side
            notification preference persistence is coming soon.
          </p>
        </Card>
      </div>

      {/* Saved Addresses */}
      <Card className="p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-[#172033]">Saved Service Addresses</h2>
            <p className="text-sm text-[#64748B]">
              Select or add locations for faster booking checkout.
            </p>
          </div>
          <Button size="sm" onClick={() => setAddressModalOpen(true)}>
            <Plus className="mr-1.5 h-4 w-4" />
            Add Address
          </Button>
        </div>

        {addresses.length === 0 ? (
          <EmptyState
            icon={MapPin}
            title="No saved addresses"
            description="Add your home or office address to prefill future bookings."
            action={
              <Button variant="outline" onClick={() => setAddressModalOpen(true)}>
                Add First Address
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {addresses.map((addr) => {
              const isBusy = busyAddressId === addr._id;
              return (
                <div
                  key={addr._id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-[#E5EAF1] p-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-[#172033]">{addr.label}</span>
                      {addr.isDefault && <Badge variant="success">Default</Badge>}
                    </div>
                    <p className="text-sm text-[#64748B]">
                      {[addr.street, addr.area, addr.city, addr.postalCode]
                        .filter(Boolean)
                        .join(', ')}
                    </p>
                  </div>

                  <div className="flex items-center justify-end gap-2 border-t border-[#E5EAF1] pt-3">
                    {!addr.isDefault && (
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={isBusy}
                        onClick={() => handleSetDefaultAddress(addr)}
                      >
                        Set Default
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={isBusy}
                      className="border-red-200 text-red-600 hover:bg-red-50"
                      onClick={() => handleDeleteAddress(addr._id)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {addressModalOpen && (
        <Modal
          isOpen={addressModalOpen}
          onClose={() => setAddressModalOpen(false)}
          title="Add Service Address"
          size="md"
        >
          <form onSubmit={handleAddAddressSubmit} className="space-y-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium text-[#172033]">Label</label>
                <input
                  type="text"
                  required
                  value={addressForm.label}
                  onChange={(e) => setAddressForm((f) => ({ ...f, label: e.target.value }))}
                  placeholder="Home / Office"
                  className="w-full rounded-xl border border-[#E5EAF1] px-3 py-2 text-sm text-[#172033] focus:border-[#173B68] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-[#172033]">Area</label>
                <input
                  type="text"
                  required
                  value={addressForm.area}
                  onChange={(e) => setAddressForm((f) => ({ ...f, area: e.target.value }))}
                  placeholder="Indiranagar"
                  className="w-full rounded-xl border border-[#E5EAF1] px-3 py-2 text-sm text-[#172033] focus:border-[#173B68] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-[#172033]">
                Street Address
              </label>
              <input
                type="text"
                required
                value={addressForm.street}
                onChange={(e) => setAddressForm((f) => ({ ...f, street: e.target.value }))}
                placeholder="House / Flat / Street"
                className="w-full rounded-xl border border-[#E5EAF1] px-3 py-2 text-sm text-[#172033] focus:border-[#173B68] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium text-[#172033]">City</label>
                <input
                  type="text"
                  required
                  value={addressForm.city}
                  onChange={(e) => setAddressForm((f) => ({ ...f, city: e.target.value }))}
                  placeholder="Bengaluru"
                  className="w-full rounded-xl border border-[#E5EAF1] px-3 py-2 text-sm text-[#172033] focus:border-[#173B68] focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-[#172033]">Postal Code</label>
                <input
                  type="text"
                  value={addressForm.postalCode}
                  onChange={(e) => setAddressForm((f) => ({ ...f, postalCode: e.target.value }))}
                  placeholder="560038"
                  className="w-full rounded-xl border border-[#E5EAF1] px-3 py-2 text-sm text-[#172033] focus:border-[#173B68] focus:outline-none"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm text-[#172033]">
              <input
                type="checkbox"
                checked={addressForm.isDefault}
                onChange={(e) => setAddressForm((f) => ({ ...f, isDefault: e.target.checked }))}
                className="h-4 w-4 rounded text-[#173B68]"
              />
              <span>Set as default service address</span>
            </label>

            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setAddressModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={savingAddress}>
                {savingAddress ? 'Saving...' : 'Save Address'}
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
