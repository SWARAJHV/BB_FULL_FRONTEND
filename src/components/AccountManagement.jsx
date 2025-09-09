// === AccountManagement.jsx ===
import React, { useState } from 'react';
import BankAccountsList from './BankAccountsList';
import BankForm from './BankForm';
import SalaryForm from './SalaryForm';
import { Card } from './ui/Card';

const AccountManagement = ({ userData = {}, setUserData, navigate }) => {
  const [step, setStep] = useState(1); // 1: BankAccountsList, 2: BankForm, 3: SalaryForm
  const [accountToEdit, setAccountToEdit] = useState(null);

  const bankAccountsSafe = userData?.bankAccounts || [];

  const goToStep = (s) => {
    if ([1, 2, 3].includes(s)) setStep(s);
    else console.warn("Invalid step:", s);
  };

  const handleBankAccountsNext = () => goToStep(3);

  const handleEditBankAccount = (account) => {
    setAccountToEdit(account || null);
    goToStep(2);
  };

  const handleSaveBankForm = (updatedUserData) => {
    setUserData?.(updatedUserData);
    setAccountToEdit(null);
    goToStep(1);
  };

  const handleCancelBankForm = () => {
    setAccountToEdit(null);
    goToStep(1);
  };

  const handleSalarySubmit = (newSalaryInfo) => {
    setUserData?.(prev => ({
      ...prev,
      salaryInfo: newSalaryInfo,
      bankAccounts: bankAccountsSafe,
      hasSalaryInfo: true
    }));
    navigate?.('dashboard');
  };

  const renderContent = () => {
    try {
      switch (step) {
        case 1:
          return (
            <BankAccountsList
              userData={userData}
              setUserData={setUserData}
              onEdit={handleEditBankAccount}
              onNext={handleBankAccountsNext}
              navigate={navigate}
            />
          );
        case 2:
          return (
            <BankForm
              userData={userData}
              setUserData={setUserData}
              navigate={navigate}
              accountToEdit={accountToEdit || null}
              onSave={handleSaveBankForm}
              onCancel={handleCancelBankForm}
              setStep={goToStep}
            />
          );
        case 3:
          return (
            <SalaryForm
              userData={userData}
              setUserData={setUserData}
              navigate={navigate}
              mode={
                userData?.incomeDetails && userData?.deductionsDetails
                  ? 'update'
                  : 'add'
              }
            />
          );
        default:
          return (
            <BankAccountsList
              userData={{ ...userData, bankAccounts: bankAccountsSafe }}
              setUserData={setUserData}
              onEdit={handleEditBankAccount}
              onNext={handleBankAccountsNext}
              navigate={navigate}
            />
          );
      }
    } catch (e) {
      console.error("Error rendering step content:", e);
      return (
        <Card className="p-6 text-center text-red-600">
          <p>Something went wrong while rendering this section.</p>
        </Card>
      );
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
      {renderContent()}
    </div>
  );
};

export default AccountManagement;
