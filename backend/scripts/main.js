import express from 'express';
import cors from 'cors';
import verifyUsers from '../scripts/verification/login.js'; 

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api', verifyUsers);

app.listen(3000, () => {
    console.log('Server is listening on port 3000');
});
