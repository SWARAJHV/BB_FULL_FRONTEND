import React, { useState } from 'react';

import { Users, UserPlus, Award, Gift } from 'lucide-react';
import { referralsApi } from '../services/api';
import { DEFAULT_USER_ID } from '../config/api';

// Referrals
// NOTE: Expects props: referralCode (string), referrals (array of objects), onPointsUpdate (function)
export default function ReferralsSection({ referralCode, referrals, onPointsUpdate }) {
  const [claimCode, setClaimCode] = useState('');
  const [isClaimingReferral, setIsClaimingReferral] = useState(false);

  const handleClaimReferral = async () => {
    if (!claimCode.trim()) {
      alert('Please enter a referral code');
      return;
    }

    setIsClaimingReferral(true);
    try {
      const claimData = {
        referralCode: claimCode.trim(),
        claimantUserId: DEFAULT_USER_ID, // In a real app, this would come from auth context
      };

      const response = await referralsApi.claimReferral(claimData);
      console.log('Referral claimed successfully:', response);

      // Show success message based on response
      if (response.success) {
        alert(response.message || 'Referral claimed successfully!');
        setClaimCode('');

        // Update points in the navbar immediately
        if (onPointsUpdate) {
          await onPointsUpdate();
        }

        // If this was the universal code, show additional info
        if (claimCode.trim().toUpperCase() === 'BUDGET2025') {
          console.log('Universal referral code claimed!');
        }
      } else {
        alert('Failed to claim referral. Please try again.');
      }
    } catch (error) {
      console.error('Error claiming referral:', error);
      if (error.message.includes('400')) {
        // Try to extract the actual error message from the response
        const errorMsg = error.message.includes('Referral code not found')
          ? 'Referral code not found.'
          : error.message.includes('already been used')
            ? 'Referral code has already been used.'
            : error.message.includes('own referral code')
              ? 'You cannot claim your own referral code.'
              : 'Invalid referral code.';
        alert(errorMsg);
      } else if (error.message.includes('404')) {
        alert('Referral code not found.');
      } else {
        alert('Failed to claim referral. Please try again.');
      }
    } finally {
      setIsClaimingReferral(false);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      {/* // <div className="relative w-full h-full min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 overflow-x-hidden"> */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Referral Program</h2>
        <p className="text-gray-600">Invite friends and earn rewards together!</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">

        <div className="bg-gradient-to-br from-purple-600 to-blue-600 rounded-xl p-8 text-white min-h-[320px] flex flex-col">
          <div className="flex items-center mb-6">
            <UserPlus className="w-8 h-8 mr-3" />
            <div>
              <h3 className="text-xl font-bold">Your Referral Code</h3>
              <p className="opacity-90">Share with friends to earn 25 points each</p>
            </div>
          </div>
          <div className="bg-white/20 rounded-lg p-4 mb-10 flex-1 flex items-center justify-center">
            <div className="text-2xl font-mono font-bold tracking-wider">{referralCode}</div>
          </div>
          <button
            className="bg-white text-purple-600 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors w-full"
            onClick={() => navigator.clipboard?.writeText(referralCode)}
          >
            Copy Code
          </button>
        </div>

        <div className="bg-gradient-to-br from-green-600 to-emerald-600 rounded-xl p-8 text-white min-h-[320px] flex flex-col">
          <div className="flex items-center mb-6">
            <Gift className="w-8 h-8 mr-3" />
            <div>
              <h3 className="text-xl font-bold">Claim Referral</h3>
              <p className="opacity-90">Enter a friend's code to earn points</p>
            </div>
          </div>
          <div className="flex-1 flex flex-col justify-center">
            <div className="mb-4">
              <input
                type="text"
                value={claimCode}
                onChange={(e) => setClaimCode(e.target.value.toUpperCase())}
                placeholder="Enter referral code"
                className="w-full px-4 py-3 rounded-lg bg-white/20 text-white placeholder-white/70 border border-white/30 focus:outline-none focus:ring-2 focus:ring-white/50 font-mono tracking-wider"
                disabled={isClaimingReferral}
              />
            </div>
            <div className="mb-6 text-sm opacity-75">
              💡 Try the universal code: <span className="font-mono font-bold">BUDGET2025</span>
            </div>
          </div>
          <button
            className="bg-white text-green-600 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed w-full"
            onClick={handleClaimReferral}
            disabled={isClaimingReferral || !claimCode.trim()}
          >
            {isClaimingReferral ? 'Claiming...' : 'Claim Referral'}
          </button>
        </div>
      </div>


    </div>
  );
}
