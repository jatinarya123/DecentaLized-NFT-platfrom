import express from 'express';
import { ethers } from 'ethers';
import jwt from 'jsonwebtoken'; // <--- ADD THIS
const router = express.Router();

const nonces = {};
const verifiedUsers = [];

// Replace this with a secure env secret
const JWT_SECRET = 'your_super_secret_jwt_key';

router.post('/nonce', (req, res) => {
  const { address } = req.body;

  if (!address) {
    return res.status(400).json({ error: 'Address is required.' });
  }

  const nonce = `Login request for ${address} at ${Date.now()}`;
  nonces[address] = nonce;

  return res.json({ nonce });
});

router.post('/verify', async (req, res) => {
  const { address, nonce, signature } = req.body;

  if (!address || !nonce || !signature) {
    return res.status(400).json({ error: 'Missing fields' });
  }

  const originalNonce = nonces[address];
  if (!originalNonce || originalNonce !== nonce) {
    return res.status(400).json({ error: 'Invalid nonce' });
  }

  try {
    const recoveredAddress = ethers.verifyMessage(originalNonce, signature);
    if (recoveredAddress.toLowerCase() !== address.toLowerCase()) {
      return res.status(401).json({ success: false, message: 'Signature does not match' });
    }

    // User verified — generate JWT
    const token = jwt.sign({ address }, JWT_SECRET, { expiresIn: '1h' });
    verifiedUsers.push({ address, nonce });

    return res.json({ success: true, token });
  } catch (err) {
    console.error('Verification error:', err);
    return res.status(500).json({ success: false, error: 'Internal server error' });
  }
});

router.get('/verify-users', (req, res) => {
  return res.json(verifiedUsers);
});

export default router;
