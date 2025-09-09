const ViewAllRewards = ({ userData, navigate }) => {
    const totalPoints = userData.rewards.reduce((total, reward) => total + reward.points, 0);
  
    const getRewardIcon = (type) => {
      const icons = {
        payment: <Trophy className="w-5 h-5 text-yellow-600" />,
        filing: <Star className="w-5 h-5 text-blue-600" />,
        achievement: <Award className="w-5 h-5 text-purple-600" />,
        savings: <TrendingUp className="w-5 h-5 text-green-600" />,
        consistency: <Zap className="w-5 h-5 text-orange-600" />,
      };
      return icons[type] || <Gift className="w-5 h-5 text-gray-600" />;
    };
  
    return (
      <div className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8">
        <div className="mb-8">
          <a href="#" onClick={(e) => { e.preventDefault(); navigate('dashboard'); }} className="flex items-center text-gray-600 hover:text-purple-600 mb-4 text-sm font-medium">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to Dashboard
          </a>
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-1">Tax Rewards</h1>
              <p className="text-gray-600">Your achievements and earned points.</p>
            </div>
            <div className="text-right">
              <p className="text-3xl font-bold text-purple-600">{totalPoints.toLocaleString()}</p>
              <p className="text-gray-500">Total Points</p>
            </div>
          </div>
        </div>
        <Card>
          <div className="p-6 space-y-4">
            {userData.rewards.map(reward => (
              <div key={reward.id} className="p-4 border rounded-lg flex items-center gap-4">
                <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                  {getRewardIcon(reward.type)}
                </div>
                <div className="flex-1">
                  <p className="font-semibold">{reward.title}</p>
                  <p className="text-sm text-gray-500">{reward.description}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-lg text-purple-600">+{reward.points}</p>
                  <p className="text-xs text-gray-400">{reward.date}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    );
  };

export default ViewAllRewards;