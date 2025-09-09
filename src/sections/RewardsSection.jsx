import React, { useState } from 'react';
import { Gift, Loader2, UserPlus } from 'lucide-react';

import { showToast } from '../utils/notifications';
import { useRewardsData } from '../hooks/useRewardsData';
import { referralsApi } from '../services/api';
import { DEFAULT_USER_ID } from '../config/api';

// Rewards Center → Displays available rewards & referral program
// PROPS:
// - userId (optional: user ID, defaults to DEFAULT_USER_ID)
// - setToast (state updater for toast notifications)
// - onPointsUpdate (callback to refresh user points in parent component)
// - referralCode (string: user's referral code)
// - referrals (array: user's referrals data)

export default function RewardsSection({ userId = DEFAULT_USER_ID, setToast, onPointsUpdate, referralCode, referrals }) {
  const {
    availableRewards,
    userPoints,
    loading,
    error,
    redeemReward
  } = useRewardsData(userId);

  // Referrals state
  const [claimCode, setClaimCode] = useState('');
  const [isClaimingReferral, setIsClaimingReferral] = useState(false);

  const handleRedeemReward = async (reward) => {
    const result = await redeemReward(reward);
    
    if (result.success) {
      showToast(setToast, result.message, "success");
      
      // Update points in the navigation bar
      if (onPointsUpdate) {
        onPointsUpdate();
      }
    } else {
      showToast(setToast, result.message, "error");
    }
  };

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

  if (loading) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-purple-600" />
          <span className="ml-2 text-gray-600">Loading rewards...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-600">Error loading rewards: {error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Rewards Center</h2>
        <p className="text-gray-600">Redeem your points for amazing rewards and invite friends to earn more!</p>
      </div> */}

      {/* Rewards Store Section */}
      <div className="mb-12">
        <div className="mb-6">
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Rewards Store</h3>
          <p className="text-gray-600">Redeem your points for amazing rewards!</p>
        </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {availableRewards
          .filter(reward => reward.enabled) // Only show active rewards to users
          .map(reward => (
          <div key={reward.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <div
                className={`p-3 rounded-full ${reward.type === 'gift_card'
                  ? 'bg-blue-100 text-blue-600'
                  : reward.type === 'discount'
                    ? 'bg-green-100 text-green-600'
                    : 'bg-yellow-100 text-yellow-600'
                  }`}
              >
                <Gift className="w-6 h-6" />
              </div>
              <span className="text-lg font-bold text-purple-600">{reward.points} pts</span>
            </div>
            <h3 className="font-semibold text-gray-900 mb-2">{reward.title}</h3>
            <p className="text-gray-600 text-sm mb-4">{reward.description}</p>
            <button
              onClick={() => handleRedeemReward(reward)}
              disabled={userPoints < reward.points || loading}
              className={`w-full py-3 rounded-lg font-medium transition-colors ${userPoints >= reward.points && !loading
                ? 'bg-purple-600 text-white hover:bg-purple-700'
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                }`}
            >
              {loading ? (
                <div className="flex items-center justify-center">
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  Processing...
                </div>
              ) : userPoints >= reward.points ? 'Redeem Now' : 'Not Enough Points'}
            </button>
          </div>
        ))}
      </div>
      </div>

      {/* Referral Program Section */}
      <div className="mb-8">
        <div className="mb-6">
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Referral Program</h3>
          <p className="text-gray-600">Invite friends and earn rewards together!</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-gradient-to-br from-purple-600 to-blue-600 rounded-xl p-8 text-white min-h-[320px] flex flex-col">
            <div className="flex items-center mb-6">
              <UserPlus className="w-8 h-8 mr-3" />
              <div>
                <h4 className="text-xl font-bold">Your Referral Code</h4>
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
                <h4 className="text-xl font-bold">Claim Referral</h4>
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
    </div>
  );
}
