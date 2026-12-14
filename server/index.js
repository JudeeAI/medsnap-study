import 'dotenv/config';
import express from 'express';
import authHandler from '../api/auth/[action].js';

const app = express();
const port = Number(process.env.API_PORT || 3001);

app.disable('x-powered-by');
app.use(express.json({ limit: '10kb' }));
app.all('/api/auth/:action', (req, res) => authHandler(req, res));

app.listen(port, '0.0.0.0', () => {
  console.log(`MedSnap auth API listening on port ${port}`);
});
