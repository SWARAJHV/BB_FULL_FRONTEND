// === BankAccountsList.jsx ===
// This component should not perform any data fetching.
// It receives the bank accounts and callbacks as props from its parent.
import React from 'react';
import { Card } from './ui/Card';
import { Button } from './ui/Button';
import { Edit, Trash2, Plus, ArrowRight } from 'lucide-react';

// === BankAccountsList.jsx ===
const BankAccountsList = ({ userData, setUserData, onEdit, onNext, navigate }) => {
  const bankAccounts = userData.bankAccounts || [];

  const handleDelete = (accountNumber) => {
    const updatedAccounts = bankAccounts.filter(
      (acc) => acc.accountNumber !== accountNumber
    );
    setUserData({ ...userData, bankAccounts: updatedAccounts });
    console.log(`Locally deleted account with number: ${accountNumber}`);
  };

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8">
      <Card className="p-6 mb-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Your Bank Accounts</h2>
        <p className="text-gray-600 mb-4">
          Review and manage your linked bank accounts. You can add new accounts or edit existing ones.
        </p>
        <ul className="divide-y divide-gray-200">
          {bankAccounts.length > 0 ? (
            bankAccounts.map((account, index) => (
              <li key={index} className="flex justify-between items-center py-4">
                <div>
                  <p className="font-semibold text-gray-900">
                    {account.bankName} - {account.accountType}
                  </p>
                  <p className="text-sm text-gray-500">
                    Account: {account.accountNumber} | IFSC: {account.ifsc}
                  </p>
                </div>
                <div className="flex space-x-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onEdit(account)}
                    className="flex items-center text-indigo-600 hover:text-indigo-800"
                  >
                    <Edit className="w-4 h-4 mr-1" />
                    Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(account.accountNumber)}
                    className="flex items-center text-red-600 hover:text-red-800"
                  >
                    <Trash2 className="w-4 h-4 mr-1" />
                    Delete
                  </Button>
                </div>
              </li>
            ))
          ) : (
            <p className="text-gray-500 text-sm">No bank accounts linked yet.</p>
          )}
        </ul>
        <div className="mt-4">
          <Button
            onClick={() => onEdit(null)}
            className="bg-purple-600 hover:bg-purple-700 text-white"
          >
            <Plus className="w-4 h-4 mr-2" /> Add New Account
          </Button>
        </div>
      </Card>

      <div className="mt-6 flex justify-end">
        <Button onClick={onNext} className="bg-purple-600 hover:bg-purple-700 text-white">
          Continue to Salary Details <ArrowRight className="w-4 h-4 ml-2" />
        </Button>
      </div>
    </div>
  );
};


export default BankAccountsList;
