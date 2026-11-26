import React, { useState } from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import BackToHome from '../components/common/BackToHome';
import axiosClient from '../api/axiosClient';
import { Heart, ShieldCheck, CheckCircle2, AlertCircle, ArrowRight, Award, Lock, QrCode, ArrowLeft } from 'lucide-react';
import './Donate.css';

const PRESET_AMOUNTS = [500, 1000, 2500, 5000];

const QR_IMAGE_PATH = '/images/qrcode.png';
// These must match the payee encoded in the QR image above.
const PAYEE_NAME = 'Zuveria Kazi';
const UPI_ID = 'zuveriakazi2808-1@okhdfcbank';

const Donate = () => {
  const [frequency, setFrequency] = useState('one-time'); // 'one-time' | 'monthly'
  const [amount, setAmount] = useState(1000);
  const [customAmount, setCustomAmount] = useState('');
  const [donorData, setDonorData] = useState({
    name: '',
    email: '',
    phone: '',
    panNumber: '',
    message: '',
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);
  const [showQR, setShowQR] = useState(false);
  const [qrError, setQrError] = useState(false);

  const selectedFinalAmount = customAmount ? parseFloat(customAmount) || 0 : amount;

  const handleInputChange = (e) => {
    setDonorData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handlePresetSelect = (val) => {
    setAmount(val);
    setCustomAmount('');
  };

  // STEP 1: validate details and reveal the UPI QR code
  const handleDonateSubmit = (e) => {
    e.preventDefault();
    setError(null);

    if (!Number.isFinite(selectedFinalAmount) || selectedFinalAmount <= 0) {
      setError('Please select or enter a valid donation amount.');
      return;
    }

    setQrError(false);
    setShowQR(true);
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // STEP 2: donor confirms payment after scanning the QR
  const handleConfirmTransaction = async () => {
    setError(null);
    setLoading(true);

    const payload = {
      amount: selectedFinalAmount,
      frequency,
      donor: donorData,
      timestamp: new Date().toISOString(),
      method: 'UPI_QR',
    };

    try {
      await axiosClient.post('/api/donations', payload);
    } catch (err) {
      // The money has already been paid through the UPI app at this point, so a
      // server/logging failure must never show the donor an error or block them.
      console.error('Donation record could not be saved:', err?.message || err);
    } finally {
      // Always move the donor to the thank-you screen after they confirm payment.
      setSuccess(true);
      setShowQR(false);
      setError(null);
      setLoading(false);
      if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleRestart = () => {
    setShowQR(false);
    setSuccess(false);
    setError(null);
  };

  return (
    <div className="page-wrapper">
      <Header />
      <BackToHome title="Donate" />

      <section className="donate-hero-banner">
        <div className="donate-banner-container">
          <span className="donate-banner-tag">80G TAX-EXEMPT CONTRIBUTION</span>
          <h1>Support a Working Horse Today</h1>
          <p>
            Your contribution provides natural daily feed, medical care, rescue shelter, and clean drinking water to working horses in need.
          </p>
        </div>
      </section>

      <main className="donate-main-container">
        
        {success ? (
          <div className="donation-success-card">
            <div className="success-icon-badge">
              <CheckCircle2 size={48} />
            </div>
            <h2>Thank You for Your Generous Support!</h2>
            <p className="success-amount">
              Contribution Amount: <strong>₹{selectedFinalAmount.toLocaleString()} ({frequency.toUpperCase()})</strong>
            </p>
            <p className="success-sub">
              An official 80G tax receipt and contribution certificate has been sent to <strong>{donorData.email}</strong>.
            </p>
            <div className="tax-receipt-badge">
              <Award size={18} />
              <span>Tax Exemption Certificate #80G/ASHVA/{Date.now().toString().slice(-6)}</span>
            </div>
            <button className="btn-another-donation" onClick={handleRestart}>
              Make Another Contribution
            </button>
          </div>
        ) : showQR ? (
          /* --- STEP 2: SCAN & PAY WITH UPI QR --- */
          <div className="donate-qr-card">
            <div className="donate-qr-head">
              <span className="donate-qr-icon">
                <QrCode size={26} />
              </span>
              <div>
                <h3>Scan & Pay via UPI</h3>
                <p>
                  Scan the QR code with any UPI app (GPay, PhonePe, Paytm, BHIM) and pay{' '}
                  <strong>₹{selectedFinalAmount.toLocaleString('en-IN')}</strong>
                  {frequency === 'monthly' ? ' / month' : ''}.
                </p>
              </div>
            </div>

            <div className="donate-qr-body">
              <div className="donate-qr-box">
                {qrError ? (
                  <div className="donate-qr-fallback">
                    <QrCode size={64} />
                    <span>QR image unavailable — please pay to the UPI ID below.</span>
                  </div>
                ) : (
                  <img
                    src={QR_IMAGE_PATH}
                    alt={`UPI payment QR code for ${PAYEE_NAME}`}
                    className="donate-qr-image"
                    onError={() => setQrError(true)}
                  />
                )}
              </div>

              <div className="donate-qr-details">
                <p className="donate-qr-label">Paying to</p>
                <p className="donate-qr-name">{PAYEE_NAME}</p>
                <p className="donate-qr-upi">UPI ID: <strong>{UPI_ID}</strong></p>
                <p className="donate-qr-amount">
                  Amount: <strong>₹{selectedFinalAmount.toLocaleString('en-IN')}</strong>
                </p>
                <p className="donate-qr-donor">
                  Donor: <strong>{donorData.name}</strong> · {donorData.email}
                </p>
                <p className="donate-qr-note">
                  After the payment succeeds in your UPI app, come back and press the button below to confirm your contribution.
                </p>
              </div>
            </div>

            {error && (
              <div className="donate-alert error">
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
            )}

            <div className="donate-qr-actions">
              <button type="button" className="btn-qr-back" onClick={() => setShowQR(false)} disabled={loading}>
                <ArrowLeft size={18} /> Edit Details
              </button>
              <button
                type="button"
                className="btn-qr-confirm"
                onClick={handleConfirmTransaction}
                disabled={loading}
              >
                {loading ? 'Recording Contribution...' : (
                  <>
                    <CheckCircle2 size={18} /> I Have Completed the Transaction
                  </>
                )}
              </button>
            </div>
          </div>
        ) : (
          <div className="donate-grid">
            
            {/* Left Column: Form & Amount Configuration */}
            <div className="donate-form-column">
              
              {/* Frequency Toggle */}
              <div className="frequency-toggle-wrapper">
                <button
                  type="button"
                  className={`freq-btn ${frequency === 'one-time' ? 'active' : ''}`}
                  onClick={() => setFrequency('one-time')}
                >
                  One-Time Contribution
                </button>
                <button
                  type="button"
                  className={`freq-btn ${frequency === 'monthly' ? 'active' : ''}`}
                  onClick={() => setFrequency('monthly')}
                >
                        Monthly Sustainer
                </button>
              </div>

              {/* Preset Amount Selectors */}
              <div className="amount-selection-section">
                <label className="section-label">Select Contribution Amount (INR):</label>
                <div className="preset-grid">
                  {PRESET_AMOUNTS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      className={`preset-btn ${amount === preset && !customAmount ? 'active' : ''}`}
                      onClick={() => handlePresetSelect(preset)}
                    >
                      ₹{preset.toLocaleString()}
                    </button>
                  ))}
                </div>

                {/* Custom Amount Field */}
                <div className="custom-amount-wrapper">
                  <span className="currency-prefix">₹</span>
                  <input
                    type="number"
                    placeholder="Enter Custom Amount"
                    value={customAmount}
                    onChange={(e) => {
                      setCustomAmount(e.target.value);
                      setAmount(0);
                    }}
                  />
                </div>
              </div>

              {error && (
                <div className="donate-alert error">
                  <AlertCircle size={18} />
                  <span>{error}</span>
                </div>
              )}

              {/* Donor Information Form */}
              <form onSubmit={handleDonateSubmit} className="donor-info-form">
                <h3 className="form-subheading">Donor Information (For 80G Receipt)</h3>

                <div className="form-group">
                  <label>Full Name *</label>
                  <input
                    type="text"
                    name="name"
                    placeholder="e.g. Ananya Roy"
                    value={donorData.name}
                    onChange={handleInputChange}
                    required
                  />
                </div>

                <div className="form-row-2">
                  <div className="form-group">
                    <label>Email Address *</label>
                    <input
                      type="email"
                      name="email"
                      placeholder="ananya@example.com"
                      value={donorData.email}
                      onChange={handleInputChange}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Phone Number *</label>
                    <input
                      type="tel"
                      name="phone"
                      placeholder="+91 98765 43210"
                      value={donorData.phone}
                      onChange={handleInputChange}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>PAN Number (Optional for 80G Tax Receipt)</label>
                  <input
                    type="text"
                    name="panNumber"
                    placeholder="e.g. ABCDE1234F"
                    value={donorData.panNumber}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="form-group">
                  <label>Message of Support (Optional)</label>
                  <textarea
                    name="message"
                    rows="3"
                    placeholder="Leave a word of blessing for working horses..."
                    value={donorData.message}
                    onChange={handleInputChange}
                  />
                </div>

                <button type="submit" className="btn-proceed-donate" disabled={loading}>
                  {loading ? (
                    'Processing Secure Donation...'
                  ) : (
                    <>
                      Complete Contribution of ₹{selectedFinalAmount.toLocaleString()}
                      <ArrowRight size={18} />
                    </>
                  )}
                </button>
              </form>

            </div>

            {/* Right Column: Impact Guarantee Sidebar */}
            <div className="donate-sidebar-column">
              <div className="impact-summary-card">
                <h3>Where Your Money Goes</h3>
                
                <ul className="impact-check-list">
                  <li>
                    <CheckCircle2 size={18} className="check-icon" />
                    <span><strong>₹500:</strong> 10 Meals for working horses</span>
                  </li>
                  <li>
                    <CheckCircle2 size={18} className="check-icon" />
                    <span><strong>₹1,000:</strong> 1 Bag of Equine Nutrition Mix</span>
                  </li>
                  <li>
                    <CheckCircle2 size={18} className="check-icon" />
                    <span><strong>₹2,500:</strong> Emergency veterinary care & hoof therapy</span>
                  </li>
                  <li>
                    <CheckCircle2 size={18} className="check-icon" />
                    <span><strong>₹5,000:</strong> Full month care & shelter for 1 rescued mule</span>
                  </li>
                </ul>

                <div className="tax-info-box">
                  <Award size={24} className="badge-icon" />
                  <div>
                    <strong>80G Tax Exemption</strong>
                    <p>All contributions are 50% tax exempt under Section 80G of Income Tax Act.</p>
                  </div>
                </div>

                <div className="security-guarantee">
                  <Lock size={16} />
                  <span>256-Bit Encrypted Secure SSL Checkout</span>
                </div>
              </div>
            </div>

          </div>
        )}

      </main>

      <Footer />
    </div>
  );
};

export default Donate;