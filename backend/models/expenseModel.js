
import mongoose from "mongoose";

const expenseSchema = new mongoose.Schema(
    {
        description: {
            type: String,
            required: true,
            trim: true
        },
        amount: {
            type: Number,
            required: true,
            min: 0
        },
        category: {
            type: String,
            required: true,
            trim: true
        },
        date: {
            type: Date,
            required: true
        },
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        type: {
            type: String,
            default: "expense"
        }
    },
    {
        timestamps: true
    }
);

const expenseModel =
    mongoose.models.Expense ||
    mongoose.model("Expense", expenseSchema);

export default expenseModel;
