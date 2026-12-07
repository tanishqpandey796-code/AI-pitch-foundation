import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Banknote,
  CheckCircle2,
  CreditCard,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { Badge, Button, LoadingSpinner, Modal } from '@/components/common';
import { useAuth } from '@/context/AuthContext';
import { getApiErrorMessage } from '@/services/api';
import {
  createRazorpayOrder,
  selectCashPayment,
  verifyRazorpayPayment,
} from '@/services/paymentService';
import { openRazorpayCheckout } from '@/utils/razorpayCheckout';
import {
  formatPaymentMethod,
  formatPaymentStatus,
  PAYMENT_STATUS_BADGE_VARIANT,
} from '@/utils/statusFormat';

/**
 * Customer booking payment checkout & receipt modal.
 * Supports Cash selection and Razorpay Standard Checkout with server-side verification.
 */
export default function CustomerPaymentModal({
  booking,
  isOpen,
  onClose,
  onPaymentUpdated,
}) {
  const { user } = useAuth();

  const [step, setStep] = useState('select'); // 'select' | 'processing' | 'verifying' | 'success' | 'authorized' | 'failed' | 'cash_selected'
  const [errorMsg, setErrorMsg] = useState('');
  const [verifiedPayment, setVerifiedPayment] = useState(null);
  const [submittingCash, setSubmittingCash] = useState(false);

  const currentPayment = verifiedPayment || booking?.payment || null;
  const isAlreadyPaid = ['CAPTURED', 'RECORDED'].includes(
    currentPayment?.status
  );

  useEffect(() => {
    if (!isOpen || !booking) return;
    setErrorMsg('');
    setVerifiedPayment(booking.payment || null);
    if (['CAPTURED', 'RECORDED'].includes(booking.payment?.status)) {
      setStep('success');
    } else if (booking.payment?.status === 'AUTHORIZED') {
      setStep('authorized');
    } else if (booking.payment?.status === 'FAILED') {
      setStep('failed');
      setErrorMsg(
        booking.payment.failureReason ||
          'Previous online payment attempt failed. Please retry or choose Cash.'
      );
    } else {
      setStep('select');
    }
  }, [isOpen, booking]);

  if (!booking) return null;

  const payableAmount = Number(
    currentPayment?.amount ?? booking.finalPrice ?? booking.estimatedPrice ?? 0
  );

  const handlePayOnline = async () => {
    if (step === 'processing' || step === 'verifying') return;
    setErrorMsg('');
    setStep('processing');

    try {
      const order = await createRazorpayOrder(booking._id);

      await openRazorpayCheckout({
        order,
        prefill: {
          name: user?.name || '',
          email: user?.email || '',
          phone: user?.phone || '',
        },
        description: `${booking.bookingCode} — ${booking.serviceTitle}`,
        onSuccess: async (rzpResponse) => {
          setStep('verifying');
          try {
            const verification = await verifyRazorpayPayment({
              bookingId: booking._id,
              razorpay_order_id: rzpResponse.razorpay_order_id,
              razorpay_payment_id: rzpResponse.razorpay_payment_id,
              razorpay_signature: rzpResponse.razorpay_signature,
            });
            setVerifiedPayment(verification.payment);
            await onPaymentUpdated?.();
            if (verification.captured) {
              setStep('success');
            } else {
              setStep('authorized');
            }
          } catch (verifyErr) {
            setErrorMsg(
              getApiErrorMessage(
                verifyErr,
                'Payment verification failed. Contact support if debited.'
              )
            );
            setStep('failed');
            await onPaymentUpdated?.();
          }
        },
        onFailure: (reason) => {
          setErrorMsg(reason || 'Payment failed at Razorpay Checkout.');
          setStep('failed');
        },
        onDismiss: () => {
          setErrorMsg('Checkout window closed before completing payment.');
          setStep('select');
        },
      });
    } catch (err) {
      setErrorMsg(
        getApiErrorMessage(err, 'Unable to initialize Razorpay payment order.')
      );
      setStep('failed');
    }
  };

  const handleSelectCash = async () => {
    if (submittingCash) return;
    setSubmittingCash(true);
    setErrorMsg('');
    try {
      const updated = await selectCashPayment(booking._id);
      setVerifiedPayment(updated);
      await onPaymentUpdated?.();
      setStep('cash_selected');
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, 'Failed to select Cash payment.'));
    } finally {
      setSubmittingCash(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        isAlreadyPaid || step === 'success'
          ? `Payment Receipt — ${booking.bookingCode}`
          : `Complete Payment — ${booking.bookingCode}`
      }
      description={booking.serviceTitle}
      size="md"
    >
      <div className="space-y-5">
        {/* Final Amount Summary */}
        <div className="flex items-center justify-between rounded-xl border border-border bg-background px-4 py-3.5">
          <div>
            <p className="text-xs font-medium text-ink-secondary">
              Final Payable Amount
            </p>
            <p className="mt-0.5 text-2xl font-bold text-primary">
              Rs. {payableAmount.toLocaleString()}
            </p>
          </div>
          <Badge
            variant={
              PAYMENT_STATUS_BADGE_VARIANT[currentPayment?.status] || 'neutral'
            }
          >
            {formatPaymentStatus(currentPayment?.status || 'PENDING')}
          </Badge>
        </div>

        {(step === 'processing' || step === 'verifying') && (
          <div className="rounded-xl border border-border bg-surface p-6 text-center">
            <LoadingSpinner
              text={
                step === 'verifying'
                  ? 'Verifying payment signature & capture status with server...'
                  : 'Initializing secure Razorpay Checkout...'
              }
            />
          </div>
        )}

        {step === 'success' && (
          <div className="space-y-4">
            <div className="flex items-start gap-3 rounded-xl border border-success/25 bg-success-light p-4 text-sm text-success">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
              <div>
                <p className="font-semibold">Payment Verified & Completed</p>
                <p className="mt-0.5 text-xs">
                  Thank you! Your payment for {booking.bookingCode} is confirmed.
                </p>
              </div>
            </div>

            <div className="space-y-2 rounded-xl border border-border bg-background p-4 text-xs">
              <div className="flex justify-between">
                <span className="text-ink-secondary">Payment Method</span>
                <span className="font-semibold text-ink">
                  {formatPaymentMethod(currentPayment?.method || booking.paymentMethod)}
                </span>
              </div>
              {currentPayment?.razorpayOrderId && (
                <div className="flex justify-between">
                  <span className="text-ink-secondary">Razorpay Order ID</span>
                  <span className="font-mono text-ink">
                    {currentPayment.razorpayOrderId}
                  </span>
                </div>
              )}
              {(currentPayment?.razorpayPaymentId ||
                currentPayment?.transactionRef) && (
                <div className="flex justify-between">
                  <span className="text-ink-secondary">Transaction Reference</span>
                  <span className="font-mono font-semibold text-ink">
                    {currentPayment.razorpayPaymentId ||
                      currentPayment.transactionRef}
                  </span>
                </div>
              )}
              {(currentPayment?.paidAt || currentPayment?.paymentDate) && (
                <div className="flex justify-between">
                  <span className="text-ink-secondary">Paid On</span>
                  <span className="text-ink">
                    {new Date(
                      currentPayment.paidAt || currentPayment.paymentDate
                    ).toLocaleString()}
                  </span>
                </div>
              )}
            </div>

            <div className="flex justify-end">
              <Button onClick={onClose}>Done</Button>
            </div>
          </div>
        )}

        {step === 'authorized' && (
          <div className="space-y-4">
            <div className="flex items-start gap-3 rounded-xl border border-secondary/30 bg-teal-50 p-4 text-sm text-[#0F766E]">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0" />
              <div>
                <p className="font-semibold">Payment Authorized — Pending Capture</p>
                <p className="mt-1 text-xs">
                  Your payment is authorized at Razorpay but not yet captured.
                  Status will update to Paid automatically once captured.
                </p>
              </div>
            </div>
            <div className="flex justify-end">
              <Button variant="outline" onClick={onClose}>
                Close
              </Button>
            </div>
          </div>
        )}

        {step === 'cash_selected' && (
          <div className="space-y-4">
            <div className="flex items-start gap-3 rounded-xl border border-primary/25 bg-primary-light/40 p-4 text-sm text-primary">
              <Banknote className="mt-0.5 h-5 w-5 shrink-0" />
              <div>
                <p className="font-semibold">Cash Payment Selected</p>
                <p className="mt-1 text-xs text-ink-secondary">
                  Pay Rs. {payableAmount.toLocaleString()} directly in cash to{' '}
                  {booking.worker?.name || 'your service professional'}. Your worker or admin will acknowledge collection.
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setStep('select')}>
                Switch Payment Option
              </Button>
              <Button onClick={onClose}>Close</Button>
            </div>
          </div>
        )}

        {step === 'failed' && (
          <div className="space-y-4">
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-error/25 bg-error-light p-4 text-xs text-error"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                <p className="font-semibold">Payment Failed</p>
                <p className="mt-1">{errorMsg}</p>
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-2">
              <Button
                variant="outline"
                disabled={submittingCash}
                onClick={handleSelectCash}
              >
                {submittingCash ? 'Saving...' : 'Pay with Cash Instead'}
              </Button>
              <Button leftIcon={RefreshCw} onClick={handlePayOnline}>
                Retry Online Payment
              </Button>
            </div>
          </div>
        )}

        {step === 'select' && (
          <div className="space-y-4">
            {errorMsg && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl border border-error/25 bg-error-light px-3.5 py-2.5 text-xs text-error"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="space-y-2.5">
              <Button
                fullWidth
                size="lg"
                leftIcon={CreditCard}
                onClick={handlePayOnline}
              >
                Pay Online via Razorpay
              </Button>
              <Button
                fullWidth
                variant="outline"
                size="lg"
                leftIcon={Banknote}
                disabled={submittingCash}
                onClick={handleSelectCash}
              >
                {submittingCash ? 'Saving Cash Option...' : 'Pay with Cash'}
              </Button>
            </div>

            <p className="text-center text-[11px] text-ink-secondary">
              Online payments use Razorpay Standard Checkout. Server verifies every
              signature and capture status before marking paid.
            </p>
          </div>
        )}
      </div>
    </Modal>
  );
}
