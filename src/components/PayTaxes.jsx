import React, { useState } from "react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { ArrowLeft, CheckCircle, CreditCard, Shield } from "lucide-react";

const PayTaxes = ({ userData, navigate }) => {
  const [selectedPayments, setSelectedPayments] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState("netbanking");
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  const handlePaymentSelection = (taxId) => {
    setSelectedPayments((prev) =>
      prev.includes(taxId)
        ? prev.filter((id) => id !== taxId)
        : [...prev, taxId]
    );
  };

  const getTotalAmount = () => {
    return userData.dueTaxes
      .filter((tax) => selectedPayments.includes(tax.id))
      .reduce((total, tax) => total + tax.amount, 0);
  };

  const handlePayment = (e) => {
    e.preventDefault();
    setPaymentSuccess(true);
    setShowPaymentForm(false);
  };

  if (paymentSuccess) {
    return (
      <div className="max-w-4xl mx-auto p-8 text-center">
        <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
        <h2 className="text-2xl font-semibold text-gray-900 mb-4">
          Payment Successful!
        </h2>
        <p className="text-gray-600 mb-6">
          Your tax payment of ₹{getTotalAmount().toLocaleString()} has been
          processed.
        </p>
        <Button onClick={() => navigate("dashboard")}>Back to Dashboard</Button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 lg:p-8">
      <div className="mb-8">
        <a
          href="#"
          onClick={(e) => {
            e.preventDefault();
            navigate("dashboard");
          }}
          className="flex items-center text-gray-600 hover:text-purple-600 mb-4 text-sm font-medium"
        >
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Dashboard
        </a>
        <h1 className="text-3xl font-bold text-gray-900 mb-1">
          Pay Your Taxes
        </h1>
        <p className="text-gray-600">
          Review and pay your upcoming tax liabilities.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <div className="p-6 border-b">
              <h2 className="text-xl font-semibold">Upcoming Payments</h2>
            </div>
            <div className="p-6 space-y-4">
              {userData.dueTaxes.map((tax) => (
                <div
                  key={tax.id}
                  onClick={() => handlePaymentSelection(tax.id)}
                  className={`border rounded-lg p-4 cursor-pointer transition-all ${
                    selectedPayments.includes(tax.id)
                      ? "border-purple-500 bg-purple-50 ring-2 ring-purple-200"
                      : "border-gray-200 hover:border-gray-300"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        checked={selectedPayments.includes(tax.id)}
                        readOnly
                        className="h-4 w-4 text-purple-600 border-gray-300 rounded mr-4 focus:ring-purple-500"
                      />
                      <div>
                        <h3 className="font-semibold">{tax.quarter}</h3>
                        <p className="text-sm text-gray-500">
                          Due: {tax.dueDate}
                        </p>
                      </div>
                    </div>
                    <p className="text-xl font-semibold">
                      ₹{tax.amount.toLocaleString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {showPaymentForm && (
            <Card>
              <div className="p-6 border-b">
                <h2 className="text-xl font-semibold">Payment Details</h2>
              </div>
              <form onSubmit={handlePayment} className="p-6 space-y-4">
                {/* Simplified form for brevity */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Payment Method
                  </label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="netbanking">Net Banking</option>
                    <option value="upi">UPI</option>
                    <option value="card">Credit/Debit Card</option>
                  </select>
                </div>
                <div className="flex gap-4 mt-4">
                  <Button
                    variant="outline"
                    onClick={() => setShowPaymentForm(false)}
                  >
                    Back
                  </Button>
                  <Button type="submit" variant="primary" className="flex-1">
                    <Shield className="w-4 h-4" /> Pay ₹
                    {getTotalAmount().toLocaleString()}
                  </Button>
                </div>
              </form>
            </Card>
          )}
        </div>

        <div className="sticky top-24">
          <Card>
            <div className="p-6 border-b">
              <h2 className="text-xl font-semibold">Summary</h2>
            </div>
            <div className="p-6 space-y-4">
              {selectedPayments.length > 0 ? (
                <>
                  {userData.dueTaxes
                    .filter((tax) => selectedPayments.includes(tax.id))
                    .map((tax) => (
                      <div
                        key={tax.id}
                        className="flex justify-between text-sm"
                      >
                        <span>{tax.quarter}</span>
                        <span>₹{tax.amount.toLocaleString()}</span>
                      </div>
                    ))}
                  <div className="border-t pt-4 mt-4 flex justify-between font-semibold">
                    <span>Total</span>
                    <span>₹{getTotalAmount().toLocaleString()}</span>
                  </div>
                  <Button
                    onClick={() => setShowPaymentForm(true)}
                    className="w-full mt-4"
                  >
                    <CreditCard className="w-4 h-4" /> Proceed to Pay
                  </Button>
                </>
              ) : (
                <p className="text-gray-500 text-center py-4">
                  Select a payment to continue.
                </p>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
export default PayTaxes;


