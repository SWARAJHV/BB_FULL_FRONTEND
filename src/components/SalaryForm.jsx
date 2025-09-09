// === SalaryForm.jsx (With Live Validations) ===
import React, { useState } from 'react';
import { Card } from './ui/Card';
import { Button } from './ui/Button';
import { ArrowLeft, Save } from 'lucide-react';
import { apiFetch } from "../api/fetcher";
const SalaryForm = ({ userData, setUserData, navigate, mode = 'add' }) => {
  const [formData, setFormData] = useState({
    age: userData.incomeDetails?.age || '',
    grossSalaryIncome: userData.incomeDetails?.grossSalaryIncome || '',
    annualIncomeFromOtherSources: userData.incomeDetails?.annualIncomeFromOtherSources || '',
    annualIncomeFromInterest: userData.incomeDetails?.annualIncomeFromInterest || '',
    annualIncomeFromLetOutHouseProperty: userData.incomeDetails?.annualIncomeFromLetOutHouseProperty || '',
    annualInterestPaidOnHomeLoanSelfOccupied: userData.incomeDetails?.annualInterestPaidOnHomeLoanSelfOccupied || '',
    annualInterestPaidOnHomeLoanLetOut: userData.incomeDetails?.annualInterestPaidOnHomeLoanLetOut || '',

    basicSalaryReceivedPerAnnum: userData.incomeDetails?.basicSalaryReceivedPerAnnum || '',
    dearnessAllowanceReceivedPerAnnum: userData.incomeDetails?.dearnessAllowanceReceivedPerAnnum || '',
    hraReceivedPerAnnum: userData.incomeDetails?.hraReceivedPerAnnum || '',
    totalRentPaidPerAnnum: userData.incomeDetails?.totalRentPaidPerAnnum || '',
    metroCity: userData.incomeDetails?.metroCity || '',
    regime: userData.incomeDetails?.regime || '',

    basicSalaryReceivedPerAnnum:
      userData.incomeDetails?.basicSalaryReceivedPerAnnum || "",
    dearnessAllowanceReceivedPerAnnum:
      userData.incomeDetails?.dearnessAllowanceReceivedPerAnnum || "",
    hraReceivedPerAnnum: userData.incomeDetails?.hraReceivedPerAnnum || "",
    totalRentPaidPerAnnum: userData.incomeDetails?.totalRentPaidPerAnnum || "",
    metroCity: userData.incomeDetails?.metroCity || "",
    regime: userData.incomeDetails?.regime || "",

    basicDeductions80C: userData.deductionsDetails?.basicDeductions80C || "",
    npsContribution80CCD:
      userData.deductionsDetails?.npsContribution80CCD || "",
    medicalInsurance80D: userData.deductionsDetails?.medicalInsurance80D || "",
    donations80G: userData.deductionsDetails?.donations80G || "",
    interestOnEducationalLoan80E:
      userData.deductionsDetails?.interestOnEducationalLoan80E || "",
    interestFromSavings80TTA:
      userData.deductionsDetails?.interestFromSavings80TTA || "",
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // === Validation logic ===
  const validateField = (name, value) => {
    let msg = "";

    const numericFields = [
      "grossSalaryIncome", "annualIncomeFromOtherSources", "annualIncomeFromInterest",
      "annualIncomeFromLetOutHouseProperty", "annualInterestPaidOnHomeLoanSelfOccupied",
      "annualInterestPaidOnHomeLoanLetOut", "basicSalaryReceivedPerAnnum",
      "dearnessAllowanceReceivedPerAnnum", "hraReceivedPerAnnum", "totalRentPaidPerAnnum",
      "basicDeductions80C", "npsContribution80CCD", "medicalInsurance80D",
      "donations80G", "interestOnEducationalLoan80E", "interestFromSavings80TTA"
    ];

    if (name === "age") {
      if (!value) msg = "Age is required";
      else if (!/^\d+$/.test(value)) msg = "Age must be a number";
      else if (parseInt(value) < 18 || parseInt(value) > 100) msg = "Age must be between 18 and 100";
    } 
    else if (numericFields.includes(name)) {
      if (value && !/^\d*\.?\d*$/.test(value)) {
        msg = "Only numbers allowed";
      }
    } 
    else if (name === "metroCity" || name === "regime") {
      if (!value) msg = "This field is required";
    }

    return msg;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;

    const msg = validateField(name, value);
    setFormData(prev => ({ ...prev, [name]: value }));
    setErrors(prev => ({ ...prev, [name]: msg }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // Run final validation on all fields
    const newErrors = {};
    Object.keys(formData).forEach(field => {
      const msg = validateField(field, formData[field]);
      if (msg) newErrors[field] = msg;
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      setLoading(false);
      return;
    }

    const userId = userData.userId;
    if (!userId) {
      setError("User ID is missing. Please log in again.");
      setLoading(false);
      return;
    }

    const incomeDetails = { ...formData };
    const deductionsDetails = { ...formData };

    const payload = { userId, incomeDetails, deductionsDetails };

    try {
      const apiEndpoint = mode === "update"
        ? "/taxAccount/update/income"
        : "/taxAccount/add";

      const response = await apiFetch(apiEndpoint, {
        method: mode === "update" ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) throw new Error(`HTTP error! Status: ${response.status}`);

      const result = await response.json();
      console.log("Success:", result);

      setUserData(prev => ({
        ...prev,
        incomeDetails: { ...prev.incomeDetails, ...incomeDetails },
        deductionsDetails: { ...prev.deductionsDetails, ...deductionsDetails },
        bankAccounts: prev.bankAccounts,
      }));
      navigate("dashboard");
    } catch (e) {
      console.error("Error:", e);
      setError("Failed to save data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // === Render input with error ===
  const renderInput = (label, name, placeholder, type="text") => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <input
        type={type}
        name={name}
        value={formData[name]}
        onChange={handleInputChange}
        placeholder={placeholder}
        className={`w-full p-2 border rounded-lg focus:ring-2 ${
          errors[name] ? "border-red-500 focus:ring-red-500" : "border-gray-300 focus:ring-purple-500"
        }`}
      />
      {errors[name] && <p className="text-red-500 text-sm">{errors[name]}</p>}
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8">
      <div className="mb-6 flex space-x-4">
        <button
          onClick={(e) => { e.preventDefault(); navigate("dashboard"); }}
          className="flex items-center text-gray-600 hover:text-purple-600 text-sm font-medium"
        >
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Dashboard
        </button>
      </div>

      <h1 className="text-3xl font-bold text-gray-900 mb-1">
        Your Financial Details
      </h1>
      <p className="text-gray-600">
        Provide your salary and deduction details for accurate tax calculations.
      </p>

      <form onSubmit={handleSubmit}>
        {/* Assessment */}
        <Card className="p-6 mt-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">
            Assessment Details
          </h2>
          <p className="text-sm text-gray-600">
            Assessment Year: 2025-26 (Static)
          </p>
        </Card>

        {/* Income */}
        <Card className="p-6 mt-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Income and Allowances
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {renderInput("Age", "age", "Enter your age")}
            {renderInput("Gross Salary Income", "grossSalaryIncome", "Enter gross salary")}
            {renderInput("Annual Income from Other Sources", "annualIncomeFromOtherSources", "Enter other income")}
            {renderInput("Annual Income from Interest", "annualIncomeFromInterest", "Enter interest income")}
            {renderInput("Annual Income from Let-out House Property (Rental Income)", "annualIncomeFromLetOutHouseProperty", "Enter rental income")}
            {renderInput("Annual Interest Paid on Home Loan (Self-Occupied)", "annualInterestPaidOnHomeLoanSelfOccupied", "Enter home loan interest")}
            {renderInput("Annual Interest Paid on Home Loan (Let-Out)", "annualInterestPaidOnHomeLoanLetOut", "Enter let-out property loan interest")}
          </div>
        </Card>

        {/* HRA */}
        <Card className="p-6 mt-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            HRA Exemption Details
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {renderInput("Basic Salary Received per Annum", "basicSalaryReceivedPerAnnum", "Enter basic salary")}
            {renderInput("Dearness Allowance (DA) Received per Annum", "dearnessAllowanceReceivedPerAnnum", "Enter DA amount")}
            {renderInput("HRA Received per Annum", "hraReceivedPerAnnum", "Enter HRA amount")}
            {renderInput("Total Rent Paid per Annum", "totalRentPaidPerAnnum", "Enter rent paid")}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Do You Live in a Metro City?</label>
              <select
                name="metroCity"
                value={formData.metroCity}
                onChange={handleInputChange}
                className={`w-full p-2 border rounded-lg focus:ring-2 ${
                  errors.metroCity ? "border-red-500 focus:ring-red-500" : "border-gray-300 focus:ring-purple-500"
                }`}
              >
                <option value="">Select</option>
                <option value="yes">Yes</option>
                <option value="no">No</option>
              </select>
              {errors.metroCity && <p className="text-red-500 text-sm">{errors.metroCity}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Which tax regime do you want to opt?</label>
              <select
                name="regime"
                value={formData.regime}
                onChange={handleInputChange}
                className={`w-full p-2 border rounded-lg focus:ring-2 ${
                  errors.regime ? "border-red-500 focus:ring-red-500" : "border-gray-300 focus:ring-purple-500"
                }`}
              >
                <option value="">Select</option>
                <option value="old">Old Regime</option>
                <option value="new">New Regime</option>
              </select>
              {errors.regime && <p className="text-red-500 text-sm">{errors.regime}</p>}
            </div>
          </div>
        </Card>

        {/* Deductions */}
        <Card className="p-6 mt-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">
            Deductions and Exemptions
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {renderInput("Basic Deductions u/s 80C", "basicDeductions80C", "Enter 80C deductions")}
            {renderInput("Contribution to NPS u/s 80CCD", "npsContribution80CCD", "Enter NPS contribution")}
            {renderInput("Medical Insurance Premium u/s 80D", "medicalInsurance80D", "Enter insurance premium")}
            {renderInput("Donation to Charity u/s 80G", "donations80G", "Enter donation amount")}
            {renderInput("Interest on Educational Loan u/s 80E", "interestOnEducationalLoan80E", "Enter education loan interest")}
            {renderInput("Interest on Deposits in Saving Account u/s 80TTA", "interestFromSavings80TTA", "Enter savings account interest")}
          </div>
        </Card>

        <div className="mt-6 flex justify-end">
          <Button type="submit" disabled={loading}>
            {loading ? "Saving..." : <><Save className="w-4 h-4 mr-2" /> Save Information</>}
          </Button>
        </div>
      </form>

      {error && <div className="mt-4 text-red-500 text-sm text-right">{error}</div>}
    </div>
  );
};

export default SalaryForm;
