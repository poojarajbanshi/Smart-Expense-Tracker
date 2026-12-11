
import dns from 'node:dns';
import express from 'express';
import cors from 'cors';
import 'dotenv/config';
import { connectDB } from './config/db.js';

import userRouter from './routes/userRoute.js';
import incomeRouter from './routes/incomeRoute.js';
import expenseRouter from './routes/expenseRoute.js';
import dashboardRouter from './routes/dashboardRoute.js';

// Use Google DNS for Node.js lookups
dns.setServers(['8.8.8.8']);

const app = express();
const port = 4000;

// MIDDLEWARES
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// DATABASE
connectDB();

// ROUTERS
app.use("/api/user",userRouter);
app.use("/api/income", incomeRouter);
app.use("/api/expense",expenseRouter);
app.use("/api/dashboard", dashboardRouter);

app.get('/', (req, res) => {
    res.send('API WORKING');
});

// START SERVER
app.listen(port, () => {
    console.log(`Server started on http://localhost:${port}`);
});