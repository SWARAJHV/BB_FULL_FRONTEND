// === BankForm.jsx (with Live Validation) ===
import React, { useState } from 'react';
import { Card } from './ui/Card';
import { Button } from './ui/Button';
import { ArrowLeft, Save } from 'lucide-react';

const BankForm = ({ userData, setUserData, navigate, accountToEdit, setStep, onError }) => {
  const [formData, setFormData] = useState(
    accountToEdit || {
      accountHolderName: '',
      bankName: '',
      accountNumber: '',
      ifsc: '',
      branchName: '',
      accountType: 'savings',
      aadhaarNumber: '',
      panNumber: userData?.pan || '',
    }
  );

  const [errors, setErrors] = useState({});
  const isEditing = !!accountToEdit;


  const validateField = (name, value) => {
    switch (name) {
      case 'accountHolderName':
        if (!value.trim()) return 'Name is required.';
        if (!/^[a-zA-Z\s]+$/.test(value)) return 'Name should contain only letters and spaces.';
        break;
      case 'bankName':
        if (!value.trim()) return 'Bank name is required.';
        if (!/^[a-zA-Z\s]+$/.test(value) || value.length < 3) return 'Bank name must be at least 3 letters long.';
        break;
      case 'accountNumber':
        if (!value.trim()) return 'Account number is required.';
        if (!/^\d{9,18}$/.test(value)) return 'Account number must be 9–18 digits.';
        break;
      case 'ifsc':
        if (!value.trim()) return 'IFSC code is required.';
        if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(value)) return 'Invalid IFSC format (e.g., SBIN0001234).';
        break;
      default:
        return '';
    }
    return '';
  };


  const validateForm = () => {
    const newErrors = {};
    Object.keys(formData).forEach((key) => {
      const errorMsg = validateField(key, formData[key]);
      if (errorMsg) newErrors[key] = errorMsg;
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };


  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    // Live validation for that field
    const errorMsg = validateField(name, value);
    setErrors((prev) => ({ ...prev, [name]: errorMsg }));
  };


  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      if (onError) onError('Please correct the highlighted errors before submitting.');
      return;
    }

    try {
      let updatedAccounts = [];
      if (accountToEdit !== null) {
        // Edit existing
        updatedAccounts = userData?.bankAccounts ? [...userData.bankAccounts] : [];
        const bankAccount = {
          bankName: formData.bankName,
          accountNumber: formData.accountNumber,
          ifsc: formData.ifsc,
          accountType: formData.accountType,
        };
        updatedAccounts = updatedAccounts.map((account) =>
          account.accountNumber === accountToEdit.accountNumber ? { ...account, ...bankAccount } : account
        );

        const payload = { userId: userData.userId, ...bankAccount };
        console.log('Submitting update payload:', payload);

        const response = await fetch('http://localhost:8080/taxAccount/update/account', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);
        const result = await response.json();
        console.log('Success:', result);
        setUserData({ ...userData, bankAccounts: updatedAccounts });
      } else {
        // Add new
        const bankAccount = {
          bankName: formData.bankName,
          accountNumber: formData.accountNumber,
          ifsc: formData.ifsc,
          accountType: formData.accountType,
        };
        updatedAccounts = userData?.bankAccounts ? [...userData.bankAccounts, bankAccount] : [bankAccount];

        const payload = { userId: userData.userId, bankAccounts: [bankAccount] };
        console.log('Submitting add payload:', payload);

        const response = await fetch('http://localhost:8080/taxAccount/add', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);
        const result = await response.json();
        console.log('Success:', result);
        setUserData({ ...userData, bankAccounts: updatedAccounts });
      }

      setStep(1);
      navigate('account-management');
    } catch (err) {
      console.error('Error submitting form:', err);
      if (onError) onError('Failed to save bank account. Please try again.');
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8">
      <div className="mb-6">
        <button
          type="button"
          onClick={() => {
            setStep(1);
            navigate('account-management');
          }}
          className="flex items-center text-gray-600 hover:text-purple-600 mb-4 text-sm font-medium"
        >
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Accounts
        </button>
        <h1 className="text-3xl font-bold text-gray-900 mb-1">
          {isEditing ? 'Edit Bank Account' : 'Add Bank Details'}
        </h1>
        <p className="text-gray-600">
          Provide your bank account information for salary credit and
          verification purposes.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        <Card className="p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Bank Account Information
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Account Holder Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Account Holder Name *
              </label>
              <input
                type="text"
                name="accountHolderName"
                value={formData.accountHolderName}
                onChange={handleInputChange}
                className={`w-full p-2 border rounded-lg focus:ring-2 focus:ring-purple-500 ${
                  errors.accountHolderName ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Enter account holder name"
              />
              {errors.accountHolderName && (
                <p className="text-red-600 text-sm">{errors.accountHolderName}</p>
              )}
            </div>

            {/* Bank Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Bank Name *
              </label>
              <input
                type="text"
                name="bankName"
                value={formData.bankName}
                onChange={handleInputChange}
                className={`w-full p-2 border rounded-lg focus:ring-2 focus:ring-purple-500 ${
                  errors.bankName ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="e.g., State Bank of India"
              />
              {errors.bankName && <p className="text-red-600 text-sm">{errors.bankName}</p>}
            </div>

            {/* Account Number */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Account Number *
              </label>
              <input
                type="text"
                name="accountNumber"
                value={formData.accountNumber}
                onChange={handleInputChange}
                className={`w-full p-2 border rounded-lg focus:ring-2 focus:ring-purple-500 ${
                  errors.accountNumber ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Enter account number"
              />
              {errors.accountNumber && <p className="text-red-600 text-sm">{errors.accountNumber}</p>}
            </div>

            {/* IFSC Code */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                IFSC Code *
              </label>
              <input
                type="text"
                name="ifsc"
                value={formData.ifsc}
                onChange={handleInputChange}
                className={`w-full p-2 border rounded-lg focus:ring-2 focus:ring-purple-500 ${
                  errors.ifsc ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="e.g., SBIN0001234"
              />
              {errors.ifsc && <p className="text-red-600 text-sm">{errors.ifsc}</p>}
            </div>

            {/* Branch Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Branch Name
              </label>
              <input
                type="text"
                name="branchName"
                value={formData.branchName}
                onChange={handleInputChange}
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                placeholder="e.g., MG Road Branch"
              />
            </div>

            {/* Account Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Account Type
              </label>
              <select
                name="accountType"
                value={formData.accountType}
                onChange={handleInputChange}
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
              >
                <option value="savings">Savings</option>
                <option value="current">Current</option>
                <option value="salary">Salary</option>
              </select>
            </div>
          </div>
        </Card>

        <div className="mt-6 flex justify-end">
          <Button type="submit">
            <Save className="w-4 h-4 mr-2" /> Save & Continue
          </Button>
        </div>
      </form>
    </div>
  );
};

export default BankForm;
