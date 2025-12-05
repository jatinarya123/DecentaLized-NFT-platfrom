import React, { useState } from 'react';
import { ethers } from 'ethers';
import { nftBiddingABI } from '../ABI/nft.js'; // import your ABI
import './dashboard.css';

const CONTRACT_ADDRESS = '0x591D8D722Fa7b8c368823A8113Be0EFD7798cDb8';

const CreateNFT = () => {
  const [tokenURI, setTokenURI] = useState('');
  const [minBid, setMinBid] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const createNFT = async () => {
    if (!window.ethereum) {
      alert('Please install MetaMask');
      return;
    }

    if (!tokenURI || !minBid) {
      alert('Please fill all fields');
      return;
    }

    setIsLoading(true);
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();

      // Ensure Sepolia Network
      const network = await provider.getNetwork();
      if (network.chainId !== 11155111) {
        await window.ethereum.request({
          method: "wallet_switchEthereumChain",
          params: [{ chainId: "0xaa36a7" }], // Sepolia hex chain ID
        });
      }

      const contract = new ethers.Contract(CONTRACT_ADDRESS, nftBiddingABI, signer);

      const tx = await contract.createNFT(tokenURI, ethers.parseEther(minBid.toString()));
      alert(`Transaction sent: ${tx.hash}`);
      await tx.wait();

      alert('✅ NFT created successfully!');
      setTokenURI('');
      setMinBid('');
    } catch (err) {
      console.error('Error creating NFT:', err);
      alert('❌ Failed to create NFT');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-screen fixed top-0 left-0 w-full overflow-hidden">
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

      <div className="relative flex flex-col items-center h-screen py-10">
        <h1 className="font-bold px-4 py-4 text-6xl text-white">
          Mint Your NFT 💎
        </h1>

        <div className="flex flex-col justify-center items-center gap-5 py-4">
          <input
            type="text"
            placeholder="Enter IPFS Token URI"
            className="px-4 py-2 border border-gray-300 rounded-lg shadow focus:ring-2 focus:ring-purple-500 text-white w-[300px]"
            value={tokenURI}
            onChange={(e) => setTokenURI(e.target.value)}
          />

          <input
            type="number"
            placeholder="Minimum Bid (in ETH)"
            className="px-4 py-2 border border-gray-300 rounded-lg shadow text-white w-[300px]"
            value={minBid}
            onChange={(e) => setMinBid(e.target.value)}
          />

          <button
            className="bg-green-500 text-white px-6 py-2 rounded-lg shadow hover:bg-green-800 mt-4 disabled:opacity-50"
            onClick={createNFT}
            disabled={isLoading}
          >
            {isLoading ? 'Creating NFT...' : 'Create NFT'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CreateNFT;
