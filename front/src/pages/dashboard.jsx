import { useNavigate } from "react-router-dom";
import "./dashboard.css";

const Dashboard = () => {
  const navigate = useNavigate();

  return (
    <div className="fixed top-0 left-0 w-full h-full overflow-hidden">
      {/* Animated background */}
      <div className="background-container">
        {[...Array(12)].map((_, i) => (
          <span
            key={i}
            className="floating-dot"
            style={{
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
              animationDelay: `${i * 0.5}s`,
            }}
          ></span>
        ))}
      </div>

      {/* Main content */}
      <div className="relative z-10 flex flex-col items-center justify-center h-full w-full px-4">
        <h1 className="text-5xl font-bold text-white mb-10 drop-shadow-lg">
          NFT Dashboard 💠
        </h1>

        <div className="flex flex-col gap-6 w-full max-w-5xl">
          {/* Create NFT */}
          <div
            className="bg-white p-6 rounded-xl shadow-xl hover:scale-105 transition cursor-pointer"
            onClick={() => navigate("/create")}
          >
            <h2 className="text-2xl font-semibold mb-2">📝 Create NFT</h2>
            <p className="text-gray-700">
              Start minting a new NFT on Sepolia network.
            </p>
          </div>

          {/* View NFT Details */}
          <div
            className="bg-white p-6 rounded-xl shadow-xl hover:scale-105 transition cursor-pointer"
            onClick={() => navigate("/details")}
          >
            <h2 className="text-2xl font-semibold mb-2">🔍 View NFT Details</h2>
            <p className="text-gray-700">
              Check NFT owner, creator, minBid, and URI.
            </p>
          </div>

         
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
