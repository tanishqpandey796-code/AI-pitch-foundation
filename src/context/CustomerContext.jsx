import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import {
  INITIAL_BOOKINGS,
  INITIAL_CUSTOMER_PROFILE,
  INITIAL_NOTIFICATIONS,
  MOCK_WORKERS,
} from '@/data/customerMockData';

const CustomerContext = createContext(null);

/**
 * Local UI state provider for the Customer portal (mock data only; no backend APIs).
 */
export function CustomerProvider({ children }) {
  const [selectedLocation, setSelectedLocation] = useState(
    INITIAL_CUSTOMER_PROFILE.defaultLocation
  );
  const [bookings, setBookings] = useState(INITIAL_BOOKINGS);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [profile, setProfile] = useState(INITIAL_CUSTOMER_PROFILE);

  const [bookingModal, setBookingModal] = useState({
    isOpen: false,
    category: '',
    serviceTitle: '',
    workerId: '',
  });

  const openBookingModal = useCallback(
    ({ category = '', serviceTitle = '', workerId = '' } = {}) => {
      setBookingModal({
        isOpen: true,
        category,
        serviceTitle,
        workerId,
      });
    },
    []
  );

  const closeBookingModal = useCallback(() => {
    setBookingModal((prev) => ({ ...prev, isOpen: false }));
  }, []);

  const createBooking = useCallback(
    ({ serviceTitle, category, workerId, date, timeSlot, address, notes }) => {
      const matchedWorker =
        MOCK_WORKERS.find((w) => w.id === workerId) ||
        MOCK_WORKERS.find((w) => w.category === category) ||
        MOCK_WORKERS[0];

      const newId = `BK-${2042 + bookings.length}`;
      const newBooking = {
        id: newId,
        serviceTitle: serviceTitle || `${category} Visit`,
        category: category || matchedWorker.category,
        workerId: matchedWorker.id,
        workerName: matchedWorker.name,
        workerProfession: matchedWorker.profession,
        date,
        timeSlot,
        address,
        location: selectedLocation,
        status: 'Pending',
        priceEstimate: matchedWorker.startingPrice,
        notes,
      };

      setBookings((prev) => [newBooking, ...prev]);
      setNotifications((prev) => [
        {
          id: `notif-${Date.now()}`,
          title: `Booking ${newId} Requested`,
          message: `Sent directly to ${matchedWorker.name} for ${date} (${timeSlot}).`,
          time: 'Just now',
          unread: true,
        },
        ...prev,
      ]);

      return newBooking;
    },
    [bookings.length, selectedLocation]
  );

  const cancelBooking = useCallback((bookingId) => {
    setBookings((prev) =>
      prev.map((item) =>
        item.id === bookingId ? { ...item, status: 'Cancelled' } : item
      )
    );
  }, []);

  const rescheduleBooking = useCallback((bookingId, date, timeSlot) => {
    setBookings((prev) =>
      prev.map((item) =>
        item.id === bookingId
          ? { ...item, date, timeSlot, status: 'Pending' }
          : item
      )
    );
  }, []);

  const submitReview = useCallback((bookingId, { rating, comment }) => {
    setBookings((prev) =>
      prev.map((item) =>
        item.id === bookingId && item.status === 'Completed'
          ? {
              ...item,
              review: {
                rating: Number(rating),
                comment: (comment || '').trim(),
                date: '2026-12-06',
              },
            }
          : item
      )
    );
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  }, []);

  const markNotificationRead = useCallback((id) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, unread: false } : n))
    );
  }, []);

  const updateProfile = useCallback((updates) => {
    setProfile((prev) => ({ ...prev, ...updates }));
    if (updates.defaultLocation) {
      setSelectedLocation(updates.defaultLocation);
    }
  }, []);

  const addAddress = useCallback((newAddress) => {
    setProfile((prev) => {
      const nextAddresses = newAddress.isDefault
        ? prev.addresses.map((a) => ({ ...a, isDefault: false }))
        : prev.addresses;
      return {
        ...prev,
        addresses: [
          ...nextAddresses,
          { ...newAddress, id: `addr-${Date.now()}` },
        ],
      };
    });
  }, []);

  const removeAddress = useCallback((addressId) => {
    setProfile((prev) => ({
      ...prev,
      addresses: prev.addresses.filter((a) => a.id !== addressId),
    }));
  }, []);

  const value = useMemo(
    () => ({
      selectedLocation,
      setSelectedLocation,
      bookings,
      createBooking,
      cancelBooking,
      rescheduleBooking,
      submitReview,
      notifications,
      markAllNotificationsRead,
      markNotificationRead,
      profile,
      updateProfile,
      addAddress,
      removeAddress,
      bookingModal,
      openBookingModal,
      closeBookingModal,
    }),
    [
      selectedLocation,
      bookings,
      createBooking,
      cancelBooking,
      rescheduleBooking,
      submitReview,
      notifications,
      markAllNotificationsRead,
      markNotificationRead,
      profile,
      updateProfile,
      addAddress,
      removeAddress,
      bookingModal,
      openBookingModal,
      closeBookingModal,
    ]
  );

  return (
    <CustomerContext.Provider value={value}>{children}</CustomerContext.Provider>
  );
}

export function useCustomer() {
  const context = useContext(CustomerContext);
  if (!context) {
    throw new Error('useCustomer must be used within a CustomerProvider');
  }
  return context;
}
