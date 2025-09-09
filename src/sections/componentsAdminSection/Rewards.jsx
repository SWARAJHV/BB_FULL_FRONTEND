import React, { useMemo } from "react";
import { Plus, ToggleLeft, ToggleRight, Trash2, Loader2 } from "lucide-react";
import { useRewardsData } from "../../hooks/useRewardsData";
import { DEFAULT_USER_ID } from "../../config/api";

// --- Helpers & Config ---
const TYPE_OPTIONS = [
  { value: "gift_card", label: "Gift Card" },
  { value: "discount", label: "Discount" },
  { value: "cashback", label: "Cashback" },
];

const TYPE_BADGE = {
  gift_card: "bg-blue-100 text-blue-700",
  discount: "bg-green-100 text-green-700",
  cashback: "bg-yellow-100 text-yellow-700",
};

// --- Subcomponents ---
function RewardForm({ newReward, setNewReward, onAdd }) {
  const canAdd = useMemo(() => {
    const titleOk = (newReward?.title || "").trim().length > 0;
    const pointsOk =
      newReward?.points !== "" &&
      newReward?.points !== null &&
      !Number.isNaN(Number(newReward?.points)) &&
      Number(newReward?.points) > 0;
    const typeOk = TYPE_OPTIONS.some((t) => t.value === newReward?.type);
    return titleOk && pointsOk && typeOk;
  }, [newReward]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!canAdd) return;
    onAdd();
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-semibold mb-4">Add Redemption Option</h3>

      <form
        onSubmit={handleSubmit}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4"
      >
        <input
          type="text"
          placeholder="Reward Title"
          value={newReward.title}
          onChange={(e) =>
            setNewReward({ ...newReward, title: e.target.value })
          }
          aria-label="Reward title"
          className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-600"
          required
        />

        <input
          type="number"
          placeholder="Points Required"
          value={newReward.points}
          onChange={(e) =>
            setNewReward({
              ...newReward,
              points: e.target.value, // keep as string; convert in handler if needed
            })
          }
          min={1}
          aria-label="Points required"
          className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-600"
          required
        />

        <select
          value={newReward.type}
          onChange={(e) =>
            setNewReward({ ...newReward, type: e.target.value })
          }
          aria-label="Reward type"
          className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-600"
          required
        >
          {TYPE_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        <input
          type="text"
          placeholder="Description"
          value={newReward.description}
          onChange={(e) =>
            setNewReward({ ...newReward, description: e.target.value })
          }
          aria-label="Reward description"
          className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-red-600"
        />

        <button
          type="submit"
          disabled={!canAdd}
          className={`px-4 py-2 rounded-lg text-white flex items-center justify-center
            ${canAdd ? "bg-red-600 hover:bg-red-700" : "bg-red-300 cursor-not-allowed"}
          `}
          aria-disabled={!canAdd}
        >
          <Plus className="w-4 h-4 mr-2" />
          Add
        </button>
      </form>
    </div>
  );
}

function RewardCard({ reward, onDelete, onToggle }) {
  const badgeClass =
    TYPE_BADGE[reward.type] ?? "bg-gray-100 text-gray-700";

  return (
    <div className={`border rounded-lg p-4 relative ${
      !reward.enabled ? 'bg-gray-50 opacity-75' : 'bg-white'
    }`}>
      {/* Status indicator */}
      <div className="flex justify-between items-start mb-3">
        <div className="flex items-center gap-2">
          <div
            className={`px-2 py-1 rounded text-xs font-medium ${badgeClass}`}
          >
            {String(reward.type).replace("_", " ").toUpperCase()}
          </div>
          {/* Active/Inactive badge */}
          <div
            className={`px-2 py-1 rounded text-xs font-medium ${
              reward.enabled 
                ? 'bg-green-100 text-green-700' 
                : 'bg-red-100 text-red-700'
            }`}
          >
            {reward.enabled ? 'ACTIVE' : 'INACTIVE'}
          </div>
        </div>
        <button
          type="button"
          onClick={() => onDelete(reward.id)}
          className="text-red-600 hover:text-red-800"
          aria-label={`Delete ${reward.title}`}
          title="Delete"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>

      <h4 className={`font-semibold mb-1 ${!reward.enabled ? 'text-gray-500' : ''}`}>
        {reward.title}
      </h4>
      <p className={`text-sm mb-2 ${!reward.enabled ? 'text-gray-400' : 'text-gray-600'}`}>
        {reward.description}
      </p>
      
      {!reward.enabled && (
        <p className="text-xs text-red-600 mb-2 italic">
          This reward is hidden from users
        </p>
      )}

      <div className="flex justify-between items-center">
        <span className={`font-semibold ${
          reward.enabled ? 'text-purple-600' : 'text-gray-400'
        }`}>
          {reward.points} pts
        </span>
        <button
          type="button"
          onClick={() => onToggle(reward.id)}
          aria-pressed={!!reward.enabled}
          aria-label={`${reward.enabled ? 'Deactivate' : 'Activate'} ${reward.title}`}
          className={`flex items-center gap-1 px-3 py-1 rounded text-sm font-medium transition-colors ${
            reward.enabled 
              ? 'text-green-600 hover:bg-green-50' 
              : 'text-gray-600 hover:bg-gray-100'
          }`}
          title={reward.enabled ? "Click to deactivate" : "Click to activate"}
        >
          {reward.enabled ? (
            <>
              <ToggleRight className="w-5 h-5" />
              Active
            </>
          ) : (
            <>
              <ToggleLeft className="w-5 h-5" />
              Inactive
            </>
          )}
        </button>
      </div>
    </div>
  );
}

// --- Main Component ---
export default function Rewards({ userId = DEFAULT_USER_ID }) {
  const {
    availableRewards,
    loading,
    error,
    addRewardToCatalog,
    deleteRewardFromCatalog,
    toggleRewardStatus,
    fetchAllRewards,
  } = useRewardsData(userId);

  // Fetch all rewards (including inactive) for admin management
  React.useEffect(() => {
    fetchAllRewards();
  }, [fetchAllRewards]);

  // Local state for new reward form
  const [newReward, setNewReward] = React.useState({
    title: '',
    points: '',
    type: 'gift_card',
    description: '',
    enabled: true,
  });

  const handleAddReward = async () => {
    const result = await addRewardToCatalog(newReward);
    if (result.success) {
      // Reset form
      setNewReward({
        title: '',
        points: '',
        type: 'gift_card',
        description: '',
        enabled: true,
      });
    }
  };

  const handleDeleteReward = async (rewardId) => {
    await deleteRewardFromCatalog(rewardId);
  };

  const handleToggleReward = async (rewardId) => {
    await toggleRewardStatus(rewardId);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-red-600" />
          <span className="ml-2 text-gray-600">Loading rewards...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-600">Error loading rewards: {error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Add New Reward */}
      <RewardForm
        newReward={newReward}
        setNewReward={setNewReward}
        onAdd={handleAddReward}
      />

      {/* Manage Existing Rewards */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">
            Manage Redemption Options
          </h3>
          <div className="flex gap-4 text-sm">
            <span className="text-green-600 font-medium">
              Active: {availableRewards.filter(r => r.enabled).length}
            </span>
            <span className="text-red-600 font-medium">
              Inactive: {availableRewards.filter(r => !r.enabled).length}
            </span>
          </div>
        </div>
        {availableRewards.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No rewards available. Add some rewards to get started!</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {availableRewards.map((reward) => (
              <RewardCard
                key={reward.id}
                reward={reward}
                onDelete={handleDeleteReward}
                onToggle={handleToggleReward}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
