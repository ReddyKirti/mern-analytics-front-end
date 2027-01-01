import React, { useState } from "react";
import toast from "react-hot-toast";

function UpdateTransactionForm({ transaction, onUpdateTransaction, onCancel }) {

    const [formData, setFormData] = useState({
        details: transaction.details || "",
        amount: transaction.amount || "",
        type: transaction.type || "income",
        category: transaction.category || "Salary"
    });

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (!formData.details.trim()) {
            toast.error("Please Enter Details!");
            return;
        }

        if (!formData.amount || Number(formData.amount) <= 0) {
            toast.error("Please Enter Valid Amount!");
            return;
        }

        onUpdateTransaction({
            ...transaction,
            details: formData.details.trim(),
            amount: Number(formData.amount),
            type: formData.type,
            category: formData.category
        });
    };

    return (
        <div className="trans-form">
            <h3>Update Transaction</h3>

            <form onSubmit={handleSubmit}>

                <div className="grid-container">

                    <input
                        type="text"
                        name="details"
                        value={formData.details}
                        onChange={handleChange}
                        placeholder="Enter Details"
                    />

                    <input
                        type="number"
                        name="amount"
                        value={formData.amount}
                        onChange={handleChange}
                        placeholder="Enter Amount"
                        min="0.01"
                        step="0.01"
                    />

                    <select
                        name="type"
                        value={formData.type}
                        onChange={handleChange}
                    >
                        <option value="income">Income</option>
                        <option value="expense">Expense</option>
                    </select>

                    <select
                        name="category"
                        value={formData.category}
                        onChange={handleChange}
                    >
                        <option value="Salary">Salary</option>
                        <option value="Freelance">Freelance</option>
                        <option value="Business">Business</option>
                        <option value="Investment">Investment</option>
                        <option value="Rent">Rent</option>
                        <option value="Utilities">Utilities</option>
                        <option value="Food">Food</option>
                        <option value="Shopping">Shopping</option>
                        <option value="Travel">Travel</option>
                        <option value="Education">Education</option>
                        <option value="Health">Health</option>
                        <option value="Tech">Tech</option>
                        <option value="Others">Others</option>
                    </select>

                </div>

                <button type="submit">
                    Update Transaction
                </button>

                <button
                    type="button"
                    onClick={onCancel}
                >
                    Cancel
                </button>

            </form>
        </div>
    );
}

export default UpdateTransactionForm;