import express from 'express';
import "dotenv/config";
import authRoutes from './routes/authRoutes.js';
import postesRoutes from './routes/postsRoutes.js';
import { connectDB } from './lib/db.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/posts", postesRoutes);


app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  connectDB();
});