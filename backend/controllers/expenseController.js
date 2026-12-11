
import expenseModel from "../models/expenseModel.js";
import getDateRange from "../utils/dateFilter.js";
import XLSX from "xlsx";

// Add Expense
export async function addExpense(req, res) {
    const userId = req.user._id;
    const { description, amount, category, date } = req.body;

    try {
        if (!description || amount === undefined || amount === null ||
            amount === "" || !category || !date) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        const newExpense = new expenseModel({
            userId,
            description,
            amount,
            category,
            date: new Date(date)
        });

        await newExpense.save();

        return res.status(201).json({
            success: true,
            message: "Expense added successfully!"
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Server Error"
        });
    }
}

// Get All Expense
export async function getAllExpense(req, res) {
    const userId = req.user._id;

    try {
        const expense = await expenseModel
            .find({ userId })
            .sort({ date: -1 });

        return res.json(expense);
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Server Error"
        });
    }
}

// Update Expense
export async function updatedExpene(req, res) {
    const { id } = req.params;
    const userId = req.user._id;
    const { description, amount, category, date } = req.body;

    try {
        const updates = {};

        if (description !== undefined) updates.description = description;
        if (amount !== undefined) updates.amount = amount;
        if (category !== undefined) updates.category = category;
        if (date !== undefined) updates.date = new Date(date);

        const updatedExpense = await expenseModel.findOneAndUpdate(
            { _id: id, userId },
            { $set: updates },
            { new: true, runValidators: true }
        );

        if (!updatedExpense) {
            return res.status(404).json({
                success: false,
                message: "Expense not found"
            });
        }

        return res.json({
            success: true,
            message: "Expense updated successfully",
            data: updatedExpense
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Server Error"
        });
    }
}

// Delete Expense
export async function deleteExpense(req, res) {
    const userId = req.user._id;

    try {
        const expense = await expenseModel.findOneAndDelete({
            _id: req.params.id,
            userId
        });

        if (!expense) {
            return res.status(404).json({
                success: false,
                message: "Expense not found"
            });
        }

        return res.json({
            success: true,
            message: "Expense deleted successfully!"
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Server Error"
        });
    }
}

// Download Expense Excel
export async function downloadExpenseExcel(req, res) {
    const userId = req.user._id;

    try {
        const expense = await expenseModel
            .find({ userId })
            .sort({ date: -1 });

        const plainData = expense.map((exp) => ({
            Description: exp.description,
            Amount: exp.amount,
            Category: exp.category,
            Date: exp.date
                ? new Date(exp.date).toLocaleDateString("en-IN")
                : ""
        }));

        const worksheet = XLSX.utils.json_to_sheet(plainData);
        const workbook = XLSX.utils.book_new();

        XLSX.utils.book_append_sheet(
            workbook,
            worksheet,
            "Expense"
        );

        const excelBuffer = XLSX.write(workbook, {
            bookType: "xlsx",
            type: "buffer"
        });

        res.setHeader(
            "Content-Disposition",
            'attachment; filename="expense_details.xlsx"'
        );
        res.setHeader(
            "Content-Type",
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        );

        return res.send(excelBuffer);
    } catch (error) {
        console.error("Expense Excel Download Error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to download Expense Excel file"
        });
    }
}

// Get Expense Overview
export async function getExpenseOverview(req, res) {
    const userId = req.user._id;

    try {
        const { range = "monthly" } = req.query;
        const { start, end } = getDateRange(range);

        const expense = await expenseModel.find({
            userId,
            date: {
                $gte: start,
                $lte: end
            }
        }).sort({ date: -1 });

        const totalExpense = expense.reduce(
            (acc, cur) => acc + cur.amount,
            0
        );

        const averageExpense = expense.length > 0
            ? totalExpense / expense.length
            : 0;

        const numberOfTransactions = expense.length;
        const recentTransactions = expense.slice(0, 5);

        return res.json({
            success: true,
            data: {
                totalExpense,
                averageExpense,
                numberOfTransactions,
                recentTransactions,
                range
            }
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: "Server Error"
        });
    }
}
