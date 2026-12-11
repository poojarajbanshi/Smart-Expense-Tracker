import express from 'express'
import authMiddleware from '../middleware/auth.js';
import { addExpense, deleteExpense, downloadExpenseExcel, getAllExpense, getExpenseOverview, updatedExpene } from '../controllers/expenseController.js';

const expenseRouter = express.Router();


// Add Income
expenseRouter.post('/add', authMiddleware, addExpense);

// Get All Income
expenseRouter.get('/get', authMiddleware, getAllExpense);

// Update Income
expenseRouter.put('/update/:id', authMiddleware, updatedExpene);

// Download Income Excel
expenseRouter.get('/download-excel', authMiddleware, downloadExpenseExcel);

// Delete Income
expenseRouter.delete('/delete/:id', authMiddleware, deleteExpense);

// Income Overview
expenseRouter.get('/overview', authMiddleware, getExpenseOverview);

export default expenseRouter;