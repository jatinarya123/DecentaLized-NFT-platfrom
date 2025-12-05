import './star.css';
import { Navigate, useNavigate } from 'react-router-dom';
import {useState}  from 'react'
import {ethers} from 'ethers'
import voteImage from '../assets/vote-svgrepo-com.svg'
import axios from 'axios'
const Login = () => {
    const navigate = useNavigate();
    const [address, setAddress] = useState('');
    const [status, setStatus] = useState('');
  const log = async () => {
  if (!window.ethereum) {
    alert("Please install MetaMask");
    return;
  }

  const provider = new ethers.BrowserProvider(window.ethereum);
  const signer = await provider.getSigner();
  const address = await signer.getAddress();
  setAddress(address);

  try {
    
    const nonceRes = await axios.post("http://localhost:3000/api/nonce", { address });
    const nonce = nonceRes.data.nonce;

   
    const signature = await signer.signMessage(nonce);

   
    const verifyRes = await axios.post("http://localhost:3000/api/verify", {
      address,
      nonce,
      signature,
    });

    if (verifyRes.data.success) {
      const token = verifyRes.data.token;
      localStorage.setItem("jwtToken", token);
      setStatus("Wallet verified successfully ✅");
      navigate("/dashboard");
    } else {
      setStatus("Verification failed ❌");
    }
  } catch (err) {
    console.error("Verification failed", err);
    alert("Login failed: " + (err.response?.data?.error || "Server error"));
  }
};

     

  return (
    <div className="relative w-full h-screen overflow-hidden text-white">
      
      {/* Shooting Stars */}
      <div className="shooting-stars">
        {Array.from({ length: 50 }).map((_, i) => (
          <div
            key={i}
            className="star"
            style={{
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 6}s`,
            }}
          />
        ))}
      </div>

      {/* Foreground */}
      <div className="relative z-10 flex flex-col items-center justify-center h-full text-center">
        <img src={voteImage}  className="w-32 h-32 mb-4 py-1" />
        <h1 className="text-6xl font-bold max-w-xl px-4">
         dNFT
        </h1>
         <h1 className='text-2xl py-4'>Decentralized NFT Platform</h1>
        <button className="mt-6 bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition"
        onClick={log}>
          Connect with MetaMask
        </button>
      </div>
    </div>
  );
};

export default Login;
