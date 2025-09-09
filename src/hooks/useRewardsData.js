import { useState, useEffect, useCallback } from 'react';
import { rewardCatalogApi, redemptionsApi, usersApi, transformers } from '../services/api';
import { DEFAULT_USER_ID } from '../config/api';

export const useRewardsData = (userId = DEFAULT_USER_ID) => {
  const [availableRewards, setAvailableRewards] = useState([]);
  const [userRedemptions, setUserRedemptions] = useState([]);
  const [userPoints, setUserPoints] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch available rewards from catalog
  const fetchAvailableRewards = useCallback(async (includeInactive = false) => {
    try {
      // For admin: get all rewards (active and inactive)
      // For users: get only active rewards
      const catalogItems = await rewardCatalogApi.getAll(includeInactive ? null : true);
      const transformedRewards = catalogItems.map(transformers.rewardCatalogToFrontend);
      setAvailableRewards(transformedRewards);
    } catch (err) {
      console.error('Error fetching available rewards:', err);
      setError(err.message);
    }
  }, []);

  // Fetch user redemptions
  const fetchUserRedemptions = useCallback(async () => {
    try {
      const redemptions = await redemptionsApi.getByUser(userId);
      setUserRedemptions(redemptions);
    } catch (err) {
      console.error('Error fetching user redemptions:', err);
      setError(err.message);
    }
  }, [userId]);

  // Fetch user points
  const fetchUserPoints = useCallback(async () => {
    try {
      const user = await usersApi.getById(userId);
      setUserPoints(user.points || 0);
    } catch (err) {
      console.error('Error fetching user points:', err);
      setError(err.message);
    }
  }, [userId]);

  // Redeem a reward
  const redeemReward = useCallback(async (reward) => {
    try {
      setLoading(true);
      
      // Check if user has enough points
      if (userPoints < reward.points) {
        throw new Error('Insufficient points');
      }

      // Use the new simplified redemption endpoint
      const redemptionData = {
        userId: userId,
        catalogItemId: reward.id
      };

      // Submit redemption - this will handle points deduction automatically
      const redemption = await redemptionsApi.redeemReward(redemptionData);

      // Refresh user points from backend (since backend updated them)
      await fetchUserPoints();

      // Refresh redemptions
      await fetchUserRedemptions();

      return {
        success: true,
        redemption,
        message: `Successfully redeemed ${reward.title}!`
      };
    } catch (err) {
      console.error('Error redeeming reward:', err);
      setError(err.message);
      return {
        success: false,
        error: err.message,
        message: err.message === 'Insufficient points' ? 'Insufficient points' : 'Failed to redeem reward'
      };
    } finally {
      setLoading(false);
    }
  }, [userId, userPoints, fetchUserRedemptions, fetchUserPoints]);

  // Add new reward to catalog (admin function)
  const addRewardToCatalog = useCallback(async (rewardData) => {
    try {
      setLoading(true);
      const backendData = transformers.rewardCatalogToBackend(rewardData);
      const newReward = await rewardCatalogApi.create(backendData);
      const transformedReward = transformers.rewardCatalogToFrontend(newReward);
      
      setAvailableRewards(prev => [...prev, transformedReward]);
      
      return {
        success: true,
        reward: transformedReward,
        message: 'Reward added successfully!'
      };
    } catch (err) {
      console.error('Error adding reward to catalog:', err);
      setError(err.message);
      return {
        success: false,
        error: err.message,
        message: 'Failed to add reward'
      };
    } finally {
      setLoading(false);
    }
  }, []);

  // Update reward in catalog (admin function)
  const updateRewardInCatalog = useCallback(async (rewardId, rewardData) => {
    try {
      setLoading(true);
      const backendData = transformers.rewardCatalogToBackend(rewardData);
      const updatedReward = await rewardCatalogApi.update(rewardId, backendData);
      const transformedReward = transformers.rewardCatalogToFrontend(updatedReward);
      
      setAvailableRewards(prev => 
        prev.map(reward => reward.id === rewardId ? transformedReward : reward)
      );
      
      return {
        success: true,
        reward: transformedReward,
        message: 'Reward updated successfully!'
      };
    } catch (err) {
      console.error('Error updating reward in catalog:', err);
      setError(err.message);
      return {
        success: false,
        error: err.message,
        message: 'Failed to update reward'
      };
    } finally {
      setLoading(false);
    }
  }, []);

  // Delete reward from catalog (admin function)
  const deleteRewardFromCatalog = useCallback(async (rewardId) => {
    try {
      setLoading(true);
      await rewardCatalogApi.delete(rewardId);
      
      setAvailableRewards(prev => prev.filter(reward => reward.id !== rewardId));
      
      return {
        success: true,
        message: 'Reward deleted successfully!'
      };
    } catch (err) {
      console.error('Error deleting reward from catalog:', err);
      setError(err.message);
      return {
        success: false,
        error: err.message,
        message: 'Failed to delete reward'
      };
    } finally {
      setLoading(false);
    }
  }, []);

  // Toggle reward active status (admin function)
  const toggleRewardStatus = useCallback(async (rewardId) => {
    try {
      const reward = availableRewards.find(r => r.id === rewardId);
      if (!reward) return { success: false, message: 'Reward not found' };

      const updatedRewardData = { ...reward, enabled: !reward.enabled };
      return await updateRewardInCatalog(rewardId, updatedRewardData);
    } catch (err) {
      console.error('Error toggling reward status:', err);
      return {
        success: false,
        error: err.message,
        message: 'Failed to toggle reward status'
      };
    }
  }, [availableRewards, updateRewardInCatalog]);

  // Initial data fetch
  useEffect(() => {
    const fetchAllData = async () => {
      setLoading(true);
      setError(null);
      
      try {
        await Promise.all([
          fetchAvailableRewards(false), // Default to active only for users
          fetchUserRedemptions(),
          fetchUserPoints()
        ]);
      } catch (err) {
        console.error('Error fetching rewards data:', err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchAllData();
  }, [fetchAvailableRewards, fetchUserRedemptions, fetchUserPoints]);

  return {
    // Data
    availableRewards,
    userRedemptions,
    userPoints,
    loading,
    error,
    
    // Actions
    redeemReward,
    addRewardToCatalog,
    updateRewardInCatalog,
    deleteRewardFromCatalog,
    toggleRewardStatus,
    
    // Refresh functions
    refreshRewards: fetchAvailableRewards,
    refreshRedemptions: fetchUserRedemptions,
    refreshUserPoints: fetchUserPoints,
    
    // Admin-specific functions
    fetchAllRewards: () => fetchAvailableRewards(true), // Include inactive rewards
  };
};
