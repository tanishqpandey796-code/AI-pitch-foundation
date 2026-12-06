import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useAuth } from '@/context/AuthContext';
import { getApiErrorMessage } from '@/services/api';
import * as customerApi from '@/services/customerService';
import * as addressApi from '@/services/addressService';
import * as categoryApi from '@/services/categoryService';
import * as workerApi from '@/services/workerService';
import * as bookingApi from '@/services/bookingService';
import * as reviewApi from '@/services/reviewService';

const CustomerContext = createContext(null);

export const DEFAULT_SERVICE_AREAS = [
  'All Areas',
  'Downtown & Midtown',
  'Westside District',
  'Northgate Area',
  'Oakwood & Eastside',
  'Harborview',
];

/**
 * Customer Portal state backed exclusively by real backend APIs.
 */
export function CustomerProvider({ children }) {
  const { user, setUser } = useAuth();

  const [selectedLocation, setSelectedLocation] = useState('All Areas');
  const [profile, setProfile] = useState(user);
  const [addresses, setAddresses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [workers, setWorkers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [bookingModal, setBookingModal] = useState({
    isOpen: false,
    categoryId: '',
    serviceTitle: '',
    workerId: '',
  });

  const loadCustomerData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [
        profileData,
        addressList,
        categoryList,
        workerResult,
        bookingResult,
      ] = await Promise.all([
        customerApi.getCustomerProfile(),
        addressApi.listAddresses(),
        categoryApi.listCategories(),
        workerApi.searchWorkers({ limit: 50 }),
        bookingApi.listBookings({ limit: 50 }),
      ]);

      setProfile(profileData);
      setAddresses(addressList);
      setCategories(categoryList);
      setWorkers(workerResult.items);
      setBookings(bookingResult.items);
    } catch (err) {
      setError(
        getApiErrorMessage(err, 'Unable to load customer dashboard data.')
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCustomerData();
  }, [loadCustomerData]);

  const openBookingModal = useCallback(
    ({ categoryId = '', serviceTitle = '', workerId = '' } = {}) => {
      setBookingModal({
        isOpen: true,
        categoryId,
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
    async (payload) => {
      const created = await bookingApi.createBooking(payload);
      const bookingResult = await bookingApi.listBookings({ limit: 50 });
      setBookings(bookingResult.items);
      return created;
    },
    []
  );

  const confirmBooking = useCallback(async (bookingId) => {
    await bookingApi.confirmBooking(bookingId);
    const bookingResult = await bookingApi.listBookings({ limit: 50 });
    setBookings(bookingResult.items);
  }, []);

  const cancelBooking = useCallback(async (bookingId, reason) => {
    await bookingApi.cancelBooking(bookingId, reason);
    const bookingResult = await bookingApi.listBookings({ limit: 50 });
    setBookings(bookingResult.items);
  }, []);

  const submitReview = useCallback(async (bookingId, { rating, comment }) => {
    const review = await reviewApi.createReview({
      bookingId,
      rating: Number(rating),
      comment,
    });
    const [bookingResult, workerResult] = await Promise.all([
      bookingApi.listBookings({ limit: 50 }),
      workerApi.searchWorkers({ limit: 50 }),
    ]);
    setBookings(bookingResult.items);
    setWorkers(workerResult.items);
    return review;
  }, []);

  const updateProfile = useCallback(
    async (updates) => {
      const updated = await customerApi.updateCustomerProfile(updates);
      setProfile(updated);
      setUser(updated);
      return updated;
    },
    [setUser]
  );

  const addAddress = useCallback(async (newAddress) => {
    await addressApi.createAddress(newAddress);
    const addressList = await addressApi.listAddresses();
    setAddresses(addressList);
  }, []);

  const editAddress = useCallback(async (id, payload) => {
    await addressApi.updateAddress(id, payload);
    const addressList = await addressApi.listAddresses();
    setAddresses(addressList);
  }, []);

  const removeAddress = useCallback(async (addressId) => {
    await addressApi.deleteAddress(addressId);
    setAddresses((prev) => prev.filter((a) => a._id !== addressId));
  }, []);

  const value = useMemo(
    () => ({
      selectedLocation,
      setSelectedLocation,
      profile,
      addresses,
      categories,
      workers,
      bookings,
      loading,
      error,
      reloadCustomerData: loadCustomerData,
      createBooking,
      confirmBooking,
      cancelBooking,
      submitReview,
      updateProfile,
      addAddress,
      editAddress,
      removeAddress,
      bookingModal,
      openBookingModal,
      closeBookingModal,
    }),
    [
      selectedLocation,
      profile,
      addresses,
      categories,
      workers,
      bookings,
      loading,
      error,
      loadCustomerData,
      createBooking,
      confirmBooking,
      cancelBooking,
      submitReview,
      updateProfile,
      addAddress,
      editAddress,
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
