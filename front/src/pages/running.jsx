// src/pages/Running.jsx
import React, { useEffect, useState } from "react";
import { BrowserProvider, Contract, parseEther, formatEther } from "ethers";
import { nftBiddingABI } from "../abi/nft";
import voteImage from "../assets/vote-svgrepo-com.svg";

const CONTRACT_ADDRESS = "0x591D8D722Fa7b8c368823A8113Be0EFD7798cDb8";
const IPFS_GATEWAY = "https://ipfs.io/ipfs/";
const TRANSFER_TOPIC =
  "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef";
const ZERO_ADDR = "0x0000000000000000000000000000000000000000";

export default function Running() {
  const [nfts, setNfts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState("Idle");
  const [account, setAccount] = useState(null);

  useEffect(() => {
    // no auto-fetch — user triggers fetch to ensure wallet is connected
  }, []);

  async function connectProvider() {
    if (!window.ethereum) throw new Error("MetaMask not installed");
    const provider = new BrowserProvider(window.ethereum);
    await provider.send("eth_requestAccounts", []);
    try {
      const signer = await provider.getSigner();
      const addr = await signer.getAddress();
      setAccount(addr);
    } catch {
      setAccount(null);
    }
    return provider;
  }

  async function fetchNFTs() {
    setLoading(true);
    setNfts([]);
    setStatus("Connecting to wallet...");
    let provider;
    try {
      provider = await connectProvider();
    } catch (err) {
      setStatus("Please connect wallet.");
      setLoading(false);
      return;
    }

    // quick check if contract exists on current network
    try {
      const code = await provider.getCode(CONTRACT_ADDRESS);
      if (!code || code === "0x") {
        setStatus("No contract code at address on current network.");
        setLoading(false);
        return;
      }
    } catch (err) {
      // ignore getCode errors (some providers)
    }

    const contract = new Contract(CONTRACT_ADDRESS, nftBiddingABI, provider);

    // 1) Try to use tokenCounter() if present
    try {
      setStatus("Trying tokenCounter()...");
      let count = 0;
      try {
        const raw = await contract.callStatic.tokenCounter();
        count = Number(raw ?? 0);
      } catch {
        count = 0;
      }

      if (count > 0) {
        setStatus(`tokenCounter = ${count}. Fetching details...`);
        const arr = [];
        for (let i = 0; i < count; i++) {
          try {
            const details = await contract.callStatic.getNFTDetails(i);
            if (!details?.uri) continue;

            const metadata = await fetchMetadata(details.uri);
            const image = resolveImage(metadata, voteImage);
            const minBid = safeFormat(details.minBid);

            arr.push({
              tokenId: i,
              owner: String(details.owner),
              creator: String(details.creator),
              minBid,
              isListed: Boolean(details.isListed),
              uri: String(details.uri),
              name: metadata.name || `NFT #${i}`,
              description: metadata.description || "",
              image,
            });
          } catch (err) {
            // skip tokens we can't read
            console.warn(`read token ${i} failed`, err);
          }
        }
        setNfts(arr);
        setStatus(`Loaded ${arr.length} NFT(s).`);
        setLoading(false);
        return;
      }
    } catch (err) {
      console.warn("tokenCounter attempt failed:", err);
    }

    // 2) Fallback: parse Transfer logs and filter mints
    try {
      setStatus("Querying Transfer logs (fallback)...");
      const logs = await provider.getLogs({
        address: CONTRACT_ADDRESS,
        topics: [TRANSFER_TOPIC],
        // optional: add fromBlock/toBlock to narrow range
      });

      if (!logs || logs.length === 0) {
        setStatus("No Transfer logs found (no tokens minted).");
        setLoading(false);
        return;
      }

      // parse using contract iface
      const tokenSet = new Set();
      for (const log of logs) {
        try {
          const parsed = contract.interface.parseLog(log);
          const from = parsed.args?.from ?? parsed.args?.[0];
          const tokenIdRaw = parsed.args?.tokenId ?? parsed.args?.[2];
          if (String(from).toLowerCase() === ZERO_ADDR.toLowerCase()) {
            tokenSet.add(String(tokenIdRaw));
          }
        } catch {
          // skip parse errors
        }
      }

      const tokenIds = Array.from(tokenSet).sort((a, b) => Number(a) - Number(b));
      setStatus(`Found ${tokenIds.length} minted tokens. Fetching details...`);

      const fetched = [];
      for (const idStr of tokenIds) {
        const tokenId = Number(idStr);
        try {
          const details = await contract.callStatic.getNFTDetails(tokenId);
          if (!details?.uri) continue;
          const metadata = await fetchMetadata(details.uri);
          const image = resolveImage(metadata, voteImage);
          const minBid = safeFormat(details.minBid);

          fetched.push({
            tokenId,
            owner: String(details.owner),
            creator: String(details.creator),
            minBid,
            isListed: Boolean(details.isListed),
            uri: String(details.uri),
            name: metadata.name || `NFT #${tokenId}`,
            description: metadata.description || "",
            image,
          });
        } catch (err) {
          console.warn(`Failed to fetch details for token ${tokenId}:`, err);
        }
      }

      setNfts(fetched);
      setStatus(`Loaded ${fetched.length} NFTs from logs.`);
    } catch (err) {
      console.error("Logs fallback failed:", err);
      setStatus("Failed to fetch NFTs — see console.");
    } finally {
      setLoading(false);
    }
  }

  async function mintTestNFT(tokenURI = "ipfs://QmYwAPJzv5CZsnAzt8auVTLx4mYkY1rA1e4RjqgF8u3CkM", minBidEth = "0.01") {
    setLoading(true);
    setStatus("Connecting to wallet for mint...");
    try {
      const provider = await connectProvider();
      const signer = await provider.getSigner();
      const contract = new Contract(CONTRACT_ADDRESS, nftBiddingABI, signer);

      setStatus("Sending mint transaction (confirm MetaMask)...");
      const tx = await contract.createNFT(tokenURI, parseEther(String(minBidEth)));
      setStatus(`Mint tx sent: ${tx.hash}. Waiting for confirmation...`);
      await tx.wait();
      setStatus("Mint confirmed — refreshing list...");
      await fetchNFTs();
    } catch (err) {
      console.error("Mint failed:", err);
      setStatus("Mint failed (see console).");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative w-full h-screen bg-black text-white overflow-hidden">
      {/* Tiny keyframes for twinkle/shimmer — allowed inline so no external CSS file */}
      <style>
        {`
          @keyframes twinkle {
            0% { transform: scale(0.7); opacity: 0.3; }
            100% { transform: scale(1.2); opacity: 1; }
          }
          @keyframes drift {
            0% { transform: translateY(-10vh) translateX(0) rotate(0deg); opacity: 0.6; }
            100% { transform: translateY(110vh) translateX(-20vw) rotate(45deg); opacity: 0; }
          }
        `}
      </style>

      {/* background dots made with Tailwind + inline styles */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        {/* random small stars */}
        {Array.from({ length: 40 }).map((_, i) => (
          <div
            key={`dot-${i}`}
            className="absolute bg-white rounded-full opacity-80"
            style={{
              width: `${Math.random() * 3 + 1}px`,
              height: `${Math.random() * 3 + 1}px`,
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
              animation: `twinkle ${2 + Math.random() * 3}s ease-in-out ${Math.random() * 2}s infinite alternate`,
            }}
          />
        ))}

        {/* a few drifting shooting-like streaks */}
        {Array.from({ length: 6 }).map((_, i) => (
          <div
            key={`st-${i}`}
            className="absolute bg-white/80 rounded-md"
            style={{
              width: `${Math.random() * 2 + 1}px`,
              height: `${80 + Math.random() * 140}px`,
              top: `${-20 + Math.random() * 20}%`,
              left: `${Math.random() * 100}%`,
              transform: `rotate(${20 + Math.random() * 60}deg)`,
              opacity: 0.6,
              animation: `drift ${6 + Math.random() * 6}s linear ${Math.random() * 6}s infinite`,
            }}
          />
        ))}
      </div>

      {/* content */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 py-8 h-full overflow-auto">
        <div className="flex items-center gap-4 mb-6">
          <img src={voteImage} alt="logo" className="w-12 h-12" />
          <div>
            <h1 className="text-2xl font-bold">dNFT — Running</h1>
            <p className="text-sm text-gray-300">{status}</p>
          </div>
          <div className="ml-auto flex gap-2">
            <button
              onClick={fetchNFTs}
              disabled={loading}
              className="px-4 py-2 rounded bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50"
            >
              {loading ? "Working..." : "Connect & Refresh"}
            </button>
          </div>
        </div>

        {/* Mint Form */}
        <div className="mb-6 p-4 bg-white/5 rounded-lg">
          <h2 className="font-semibold mb-2">Quick mint test</h2>
          <p className="text-sm text-gray-300 mb-3">
            Click Mint Test NFT to mint sample token on current network (MetaMask will ask to confirm).
          </p>
          <MintForm onMint={mintTestNFT} disabled={loading} />
        </div>

        {/* NFTs grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {nfts.map((n) => (
            <div key={n.tokenId} className="bg-white/5 p-4 rounded-lg shadow-sm">
              <div className="h-44 w-full mb-3 bg-gray-800 rounded overflow-hidden">
                <img src={n.image} alt={n.name} className="w-full h-full object-cover" />
              </div>
              <h3 className="font-semibold">{n.name}</h3>
              <p className="text-xs text-gray-300">Token ID: {n.tokenId}</p>
              <p className="text-xs text-gray-300">Owner: {n.owner}</p>
              <p className="text-xs text-gray-300">Creator: {n.creator}</p>
              <p className="text-xs text-gray-300">Min Bid: {n.minBid || "-" } ETH</p>
              <p className="text-xs text-gray-300">Listed: {n.isListed ? "Yes" : "No"}</p>
              <a href={n.uri} target="_blank" rel="noreferrer" className="text-indigo-400 text-sm inline-block mt-2">
                View token URI
              </a>
            </div>
          ))}
        </div>

        {!loading && nfts.length === 0 && (
          <div className="mt-8 text-center text-gray-300">No NFTs found yet.</div>
        )}
      </div>
    </div>
  );
}

/* small helpers + inline MintForm */
function MintForm({ onMint, disabled }) {
  const [uri, setUri] = useState("ipfs://QmYwAPJzv5CZsnAzt8auVTLx4mYkY1rA1e4RjqgF8u3CkM");
  const [minBid, setMinBid] = useState("0.01");

  return (
    <div className="flex flex-col sm:flex-row gap-2 items-center">
      <input
        value={uri}
        onChange={(e) => setUri(e.target.value)}
        className="flex-1 px-3 py-2 rounded bg-black/50 border border-gray-700 text-sm"
        placeholder="ipfs://..."
      />
      <input
        value={minBid}
        onChange={(e) => setMinBid(e.target.value)}
        className="w-28 px-3 py-2 rounded bg-black/50 border border-gray-700 text-sm"
        placeholder="0.01"
        type="number"
        step="0.0001"
      />
      <button
        onClick={() => onMint(uri, minBid)}
        disabled={disabled}
        className="px-4 py-2 rounded bg-green-600 hover:bg-green-700 disabled:opacity-50"
      >
        Mint Test NFT
      </button>
    </div>
  );
}

/* small utility functions */
async function fetchMetadata(uri) {
  try {
    const url = String(uri).startsWith("ipfs://") ? String(uri).replace("ipfs://", IPFS_GATEWAY) : uri;
    const res = await fetch(url);
    if (!res.ok) return {};
    return await res.json();
  } catch {
    return {};
  }
}
function resolveImage(metadata, fallback) {
  let image = metadata.image || metadata.image_url || fallback;
  if (typeof image === "string" && image.startsWith("ipfs://")) {
    image = image.replace("ipfs://", IPFS_GATEWAY);
  }
  return image;
}
function safeFormat(big) {
  try {
    return formatEther(big);
  } catch {
    return String(big ?? "");
  }
}
