// Assumes: React, lucide-react icons, Tailwind available
import { ToggleLeft, ToggleRight, Loader } from "lucide-react";
import { useMemo, useCallback, useState, useEffect } from "react";
import { usersApi, rewardCatalogApi, categoriesApi } from "../../services/api";

const FEATURE_COPY = {
  budgetTracking: {
    label: "Budget Tracking",
    description: "Enable budget tracking and monitoring",
  },
  rewardsSystem: {
    label: "Rewards System",
    description: "Allow users to earn and redeem rewards",
  },
  reports: {
    label: "Reports",
    description: "Generate spending reports and insights",
  },
  referrals: {
    label: "Referrals",
    description: "Enable referral program for users",
  },
};

// Fallback for unknown keys (keeps your current behavior)
const humanizeKey = (key) =>
  key
    .split(/(?=[A-Z])/)
    .join(" ")
    .replace(/^./, (c) => c.toUpperCase());



function FeatureToggle({ featureKey, enabled, onToggle }) {
  const copy = FEATURE_COPY[featureKey];
  const label = copy?.label ?? humanizeKey(featureKey);
  const description = copy?.description ?? "";

  return (
    <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
      <div>
        <div className="font-medium text-gray-900">{label}</div>
        {description && <div className="text-sm text-gray-500">{description}</div>}
      </div>
      <button
        type="button"
        aria-pressed={enabled}
        aria-label={`${label} ${enabled ? "enabled" : "disabled"}. Toggle`}
        onClick={onToggle}
        className={enabled ? "text-green-600" : "text-gray-400"}
      >
        {enabled ? <ToggleRight className="w-8 h-8" /> : <ToggleLeft className="w-8 h-8" />}
      </button>
    </div>
  );
}

function StatCard({ value, label, wrapperClass, valueClass }) {
  return (
    <div className={`text-center p-4 rounded-lg ${wrapperClass}`}>
      <div className={`text-2xl font-bold ${valueClass}`}>{value}</div>
      <div className="text-sm text-gray-600">{label}</div>
    </div>
  );
}

function PartnerCard({ partner }) {
  const active = partner.active;
  return (
    <div className="flex items-center justify-between p-4 border rounded-lg">
      <div>
        <div className="font-medium text-gray-900">{partner.name}</div>
        <div className="text-sm text-gray-500">{partner.rewards}</div>
      </div>
      <span
        className={`px-4 py-2 rounded-lg font-medium ${
          active ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"
        }`}
        role="status"
        aria-label={active ? "Active partner program" : "Inactive partner program"}
      >
        {active ? "Active" : "Inactive"}
      </span>
    </div>
  );
}

export default function FeaturesTab({
  activeTab,
  budgetFeatures,
  setBudgetFeatures,
  allUsers,
  availableRewards,
  categories,
  partnerPrograms,
}) {
  // State for real database data
  const [realStats, setRealStats] = useState({
    totalUsers: 0,
    activeRewards: 0,
    categories: 0,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch real data from backend
  useEffect(() => {
    const fetchRealData = async () => {
      if (activeTab !== "features") return;
      
      setLoading(true);
      setError(null);
      
      try {
        const [users, rewards, categoriesData] = await Promise.all([
          usersApi.getAll(),
          rewardCatalogApi.getAll(true), // Only active rewards
          categoriesApi.getAll()
        ]);

        setRealStats({
          totalUsers: users.length,
          activeRewards: rewards.length,
          categories: categoriesData.length,
        });
      } catch (err) {
        console.error('Error fetching features data:', err);
        setError(err.message);
        
        // Fallback to prop data if available
        setRealStats({
          totalUsers: allUsers?.length ?? 0,
          activeRewards: (availableRewards ?? []).filter((r) => r?.enabled).length,
          categories: categories?.length ?? 0,
        });
      } finally {
        setLoading(false);
      }
    };

    fetchRealData();
  }, [activeTab, allUsers, availableRewards, categories]);

  const handleToggle = useCallback(
    (feature, enabled) => {
      setBudgetFeatures((prev) => ({ ...prev, [feature]: !enabled }));
    },
    [setBudgetFeatures]
  );

  if (activeTab !== "features") return null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* System Features */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold mb-4">System Features</h3>
        <div className="space-y-4">
          {Object.entries(budgetFeatures).map(([feature, enabled]) => (
            <FeatureToggle
              key={feature}
              featureKey={feature}
              enabled={enabled}
              onToggle={() => handleToggle(feature, enabled)}
            />
          ))}
        </div>
      </div>

      {/* System Overview */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">System Overview</h3>
          {loading && <Loader className="w-4 h-4 animate-spin text-gray-500" />}
        </div>
        
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-600 text-sm">Error loading data: {error}</p>
            <p className="text-red-500 text-xs mt-1">Showing fallback data if available</p>
          </div>
        )}
        
        <div className="space-y-4">
        
          <StatCard 
            value={realStats.totalUsers} 
            label="Total Users" 
            wrapperClass="bg-blue-50" 
            valueClass="text-blue-600" 
          />
          <StatCard
            value={realStats.activeRewards}
            label="Active Rewards"
            wrapperClass="bg-purple-50"
            valueClass="text-purple-600"
          />
          <StatCard
            value={realStats.categories}
            label="Categories"
            wrapperClass="bg-yellow-50"
            valueClass="text-yellow-600"
          />
        </div>
      </div>

      
    </div>
  );
}
