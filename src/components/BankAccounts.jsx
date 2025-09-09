import React, { useEffect, useState } from "react";
import { getBankAccounts } from "../api/api"; // adjust to your API
import "./BankAccounts.css";

export default function BankAccounts() {
  const [accounts, setAccounts] = useState([]);

  useEffect(() => {
    getBankAccounts().then(setAccounts).catch(console.error);
  }, []);

  return (
    <div className="accounts-grid">
      {accounts.map((acc) => (
        <div className="account-card" key={acc.accountId}>
          <div className="account-header">
            <h3>{acc.accountName}</h3>
            <span className="account-type">{acc.accountType}</span>
          </div>
          <div className="account-body">
            <p><strong>Bank:</strong> {acc.bankName}</p>
            <p><strong>Number:</strong> {acc.accountNumber}</p>
            <p><strong>IFSC:</strong> {acc.ifsc}</p>
            <p><strong>Balance:</strong> ₹{acc.balance}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
