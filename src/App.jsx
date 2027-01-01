
import React, { useState, useCallback, useEffect } from "react";
import toast, { Toaster } from "react-hot-toast";

import Header from "./components/Header";
import TransactionForm from "./components/TransactionForm";
import TransactionList from "./components/TransactionList";
import UpdateTransactionForm from "./components/UpdateTransactionForm";
const API_URL = "https://mern-analytics-back-end-five.vercel.app/transaction";


const formatTransaction = (item) => ({
    id: item._id,
    details: item.title || item.description || "",
    amount: Number(item.amount),
    type: item.type,
    category: item.category,
    date: item.date
});

function App() {

    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);

    // Selected transaction for update
    const [selectedTransaction, setSelectedTransaction] = useState(null);

    // GET ALL TRANSACTIONS FROM MONGODB
    const fetchTransactions = useCallback(async () => {
        try {
            const response = await fetch(`${API_URL}/get`);
            const result = await response.json();

            if (!response.ok || !result.status) {
                throw new Error(result.message || "Unable to fetch transactions");
            }

            setTransactions(result.data.map(formatTransaction));

        } catch (error) {
            console.error("Fetch Error:", error);
            toast.error("Unable to fetch transactions!");

        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchTransactions();
    }, [fetchTransactions]);


    // DASHBOARD CALCULATIONS
    const totalIncome = transactions
        .filter(item => item.type === "income")
        .reduce((total, item) => total + Number(item.amount), 0);

    const totalExpense = transactions
        .filter(item => item.type === "expense")
        .reduce((total, item) => total + Number(item.amount), 0);

    const netBalance = totalIncome - totalExpense;


    // ADD TRANSACTION TO MONGODB
    const addTransaction = useCallback(async (newTransaction) => {
        try {
            const response = await fetch(`${API_URL}/create`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    title: newTransaction.details.trim(),
                    amount: Number(newTransaction.amount),
                    type: newTransaction.type,
                    category: newTransaction.category,
                    description: newTransaction.details.trim()
                })
            });

            const result = await response.json();

            if (!response.ok || !result.status) {
                throw new Error(result.message || "Transaction not added");
            }

            setTransactions(prev => [
                ...prev,
                formatTransaction(result.data)
            ]);

            toast.success("Transaction Added Successfully!");

        } catch (error) {
            console.error("Add Error:", error);
            toast.error(error.message || "Unable to add transaction!");
        }
    }, []);


    // DELETE TRANSACTION FROM MONGODB
    const deleteTransaction = useCallback(async (id) => {
        try {
            const response = await fetch(`${API_URL}/delete/${id}`, {
                method: "DELETE"
            });

            const result = await response.json();

            if (!response.ok || !result.status) {
                throw new Error(result.message || "Delete failed");
            }

            setTransactions(prev =>
                prev.filter(item => item.id !== id)
            );

            toast.success("Transaction Deleted Successfully!");

        } catch (error) {
            console.error("Delete Error:", error);
            toast.error(error.message || "Unable to delete transaction!");
        }
    }, []);


    // OPEN UPDATE TRANSACTION FORM
    const editTransaction = useCallback((transaction) => {
        setSelectedTransaction(transaction);
    }, []);


    // UPDATE TRANSACTION IN MONGODB
    const updateTransaction = useCallback(async (updatedTransaction) => {

        try {
            const response = await fetch(
                `${API_URL}/update/${updatedTransaction.id}`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        title: updatedTransaction.details.trim(),
                        description: updatedTransaction.details.trim(),
                        amount: Number(updatedTransaction.amount),
                        type: updatedTransaction.type,
                        category: updatedTransaction.category
                    })
                }
            );

            const result = await response.json();

            if (!response.ok || !result.status) {
                throw new Error(result.message || "Update failed");
            }

            setTransactions(prev =>
                prev.map(item =>
                    item.id === updatedTransaction.id
                        ? formatTransaction(result.data)
                        : item
                )
            );

            setSelectedTransaction(null);

            toast.success("Transaction Updated Successfully!");

        } catch (error) {
            console.error("Update Error:", error);
            toast.error(error.message || "Unable to update transaction!");
        }

    }, []);


    // CANCEL UPDATE
    const cancelUpdate = () => {
        setSelectedTransaction(null);
    };


    return (
        <>
            <Toaster position="top-right" />

            <div className="container">

                <Header />

                {/* Dashboard */}
                <div className="dashboard">

                    <h2>Dashboard</h2>

                    <div className="dashboard-cards">

                        <div className="card expense-card">
                            <p>Total Expense</p>
                            <h3>₹ {totalExpense.toFixed(2)}</h3>
                        </div>

                        <div className="card income-card">
                            <p>Total Income</p>
                            <h3>₹ {totalIncome.toFixed(2)}</h3>
                        </div>

                        <div className="card balance-card">
                            <p>Net Balance</p>
                            <h3>₹ {netBalance.toFixed(2)}</h3>
                        </div>

                    </div>
                </div>

                {/* Add Transaction / Update Transaction */}
                {selectedTransaction ? (

                    <UpdateTransactionForm
                        transaction={selectedTransaction}
                        onUpdateTransaction={updateTransaction}
                        onCancel={cancelUpdate}
                    />

                ) : (

                    <TransactionForm
                        onAddTransaction={addTransaction}
                    />

                )}

                {/* Transaction List */}
                {loading ? (
                    <p className="no-data">Loading Transactions...</p>
                ) : (
                    <TransactionList
                        transactions={transactions}
                        onDelete={deleteTransaction}
                        onEdit={editTransaction}
                    />
                )}

            </div>
        </>
    );
}

export default App;
