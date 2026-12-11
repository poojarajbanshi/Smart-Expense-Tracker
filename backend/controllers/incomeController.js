
import IncomeModel from '../models/incomeModel.js';
import XLSX from 'xlsx';
import getDateRange from '../utils/dateFilter.js';

// ADD INCOME
export async function addIncome(req, res) {
    try {
        const userId = req.user.id || req.user._id;
        const { description, amount, category, date } = req.body;

        if (
            !description ||
            amount === undefined ||
            amount === null ||
            !category ||
            !date
        ) {
            return res.status(400).json({
                success: false,
                message: 'All fields are required'
            });
        }

        const newIncome = await IncomeModel.create({
            userId,
            description,
            amount: Number(amount),
            category,
            date: new Date(date)
        });

        return res.status(201).json({
            success: true,
            message: 'Income added successfully',
            income: newIncome
        });
    } catch (error) {
        console.error('ADD INCOME ERROR:', error);
        return res.status(500).json({
            success: false,
            message: 'Server Error'
        });
    }
}

// GET ALL INCOME
export async function getAllIncome(req, res) {
    try {
        const userId = req.user.id || req.user._id;

        const income = await IncomeModel.find({ userId })
            .sort({ date: -1 });

        return res.status(200).json({
            success: true,
            income
        });
    } catch (error) {
        console.error('GET INCOME ERROR:', error);
        return res.status(500).json({
            success: false,
            message: 'Server Error'
        });
    }
}

// UPDATE INCOME
export async function updateIncome(req, res) {
    try {
        const userId = req.user.id || req.user._id;
        const { id } = req.params;
        const { description, amount, category, date } = req.body;

        const updates = {};

        if (description !== undefined) updates.description = description;
        if (amount !== undefined) updates.amount = Number(amount);
        if (category !== undefined) updates.category = category;
        if (date !== undefined) updates.date = new Date(date);

        const updatedIncome = await IncomeModel.findOneAndUpdate(
            { _id: id, userId },
            { $set: updates },
            { new: true, runValidators: true }
        );

        if (!updatedIncome) {
            return res.status(404).json({
                success: false,
                message: 'Income not found'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Income updated successfully',
            income: updatedIncome
        });
    } catch (error) {
        console.error('UPDATE INCOME ERROR:', error);
        return res.status(500).json({
            success: false,
            message: 'Server Error'
        });
    }
}

// DELETE INCOME
export async function deleteIncome(req, res) {
    try {
        const userId = req.user.id || req.user._id;
        const { id } = req.params;

        const income = await IncomeModel.findOneAndDelete({
            _id: id,
            userId
        });

        if (!income) {
            return res.status(404).json({
                success: false,
                message: 'Income not found'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Income deleted successfully'
        });
    } catch (error) {
        console.error('DELETE INCOME ERROR:', error);
        return res.status(500).json({
            success: false,
            message: 'Server Error'
        });
    }
}

// DOWNLOAD INCOME AS EXCEL
export async function downloadIncomeExcel(req, res) {
    try {
        const userId = req.user.id || req.user._id;

        const income = await IncomeModel.find({ userId })
            .sort({ date: -1 })
            .lean();

        const plainData = income.map((inc) => ({
            Description: inc.description,
            Amount: inc.amount,
            Category: inc.category,
            Date: inc.date
                ? new Date(inc.date).toLocaleDateString()
                : ''
        }));

        const worksheet = XLSX.utils.json_to_sheet(plainData);
        const workbook = XLSX.utils.book_new();

        XLSX.utils.book_append_sheet(
            workbook,
            worksheet,
            'Income'
        );

        const buffer = XLSX.write(workbook, {
            type: 'buffer',
            bookType: 'xlsx'
        });

        res.setHeader(
            'Content-Disposition',
            'attachment; filename="income_details.xlsx"'
        );
        res.setHeader(
            'Content-Type',
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        );

        return res.send(buffer);
    } catch (error) {
        console.error('DOWNLOAD INCOME ERROR:', error);
        return res.status(500).json({
            success: false,
            message: 'Server Error'
        });
    }
}

// GET INCOME OVERVIEW
export async function getIncomeOverview(req, res) {
    try {
        const userId = req.user.id || req.user._id;
        const { range = 'monthly' } = req.query;

        const { start, end } = getDateRange(range);

        const incomes = await IncomeModel.find({
            userId,
            date: {
                $gte: start,
                $lte: end
            }
        }).sort({ date: -1 });

        const totalIncome = incomes.reduce(
            (total, item) => total + Number(item.amount || 0),
            0
        );

        const averageIncome = incomes.length
            ? totalIncome / incomes.length
            : 0;

        return res.status(200).json({
            success: true,
            data: {
                totalIncome,
                averageIncome,
                numberOfTransactions: incomes.length,
                recentTransaction: incomes.slice(0, 9),
                range
            }
        });
    } catch (error) {
        console.error('INCOME OVERVIEW ERROR:', error);
        return res.status(500).json({
            success: false,
            message: 'Server Error'
        });
    }
}
