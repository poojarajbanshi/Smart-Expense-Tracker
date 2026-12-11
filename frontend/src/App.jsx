
import React, { useEffect, useState } from "react";
import {
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";

import Layout from "./Components/Layout";
import Dashboard from "./pages/Dashboard";
import Login from "./Components/Login.jsx";
import Signup from "./Components/Signup.jsx";
import axios from "axios";
import Expense from "./pages/Expense.jsx";
import Income from "./pages/Income.jsx";
import ProfilePage from "./pages/Profile";

const API_URL = "http://localhost:4000/api";

// to get transaction from localstorage
const getTransactionsFromStorage = () => {
  const saved = localStorage.getItem("transactions");
  return saved ? JSON.parse(saved) : [];
};

// to protect the routes
const ProtectedRoute = ({ user, children }) => {
  const localToken = localStorage.getItem("token");
  const sessionToken = sessionStorage.getItem("token");
  const hasToken = localToken || sessionToken;

  if (!user || !hasToken) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

// to scroll to top when page gets reload or new page is visited
const ScrollToTop = () => {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [location.pathname]);

  return null;
};

const App = () => {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("user") ||
          sessionStorage.getItem("user")
      );
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(
    () =>
      localStorage.getItem("token") ||
      sessionStorage.getItem("token")
  );

  const [transactions, setTransactions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const navigate = useNavigate();

  const persistAuth = (userObj, tokenStr, remember = false) => {
    const storage = remember ? localStorage : sessionStorage;
    const otherStorage = remember ? sessionStorage : localStorage;

    if (userObj && tokenStr) {
      storage.setItem("user", JSON.stringify(userObj));
      storage.setItem("token", tokenStr);
      otherStorage.removeItem("user");
      otherStorage.removeItem("token");

      setUser(userObj);
      setToken(tokenStr);
    } else {
      setUser(null);
      setToken(null);
    }
  };

  // to update userData both in state and storage
  const updateUserData = (updatedUser) => {
    setUser(updatedUser);

    const localToken = localStorage.getItem("token");
    const sessionToken = sessionStorage.getItem("token");

    if (localToken) {
      localStorage.setItem("user", JSON.stringify(updatedUser));
    } else if (sessionToken) {
      sessionStorage.setItem("user", JSON.stringify(updatedUser));
    }
  };

  // try to load user with token when mounted
  useEffect(() => {
    (async () => {
      try {
        const localUserRaw = localStorage.getItem("user");
        const sessionUserRaw = sessionStorage.getItem("user");
        const localToken = localStorage.getItem("token");
        const sessionToken = sessionStorage.getItem("token");

        const storedUser = localUserRaw
          ? JSON.parse(localUserRaw)
          : sessionUserRaw
          ? JSON.parse(sessionUserRaw)
          : null;

        const storedToken = localToken || sessionToken || null;
        const tokenFromLocal = !!localToken;

        if (storedUser && storedToken) {
          setUser(storedUser);
          setToken(storedToken);

          try {
            const res = await axios.get(`${API_URL}/user/me`, {
              headers: {
                Authorization: `Bearer ${storedToken}`,
              },
            });

            const profile = res.data;
            persistAuth(profile, storedToken, tokenFromLocal);
          } catch (fetchErr) {
            console.warn(
              "Could not fetch profile with the stored token",
              fetchErr
            );
            clearAuth();
          }
        }
      } catch (err) {
        console.warn("Error bootstrapping auth:", err);
      } finally {
        setIsLoading(false);

        try {
          setTransactions(getTransactionsFromStorage());
        } catch (txErr) {
          console.error("Error loading transactions:", txErr);
        }
      }
    })();
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
      );
    } catch (err) {
      console.error("Error saving transactions:", err);
    }
  }, [transactions]);

  const clearAuth = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    sessionStorage.removeItem("user");
    sessionStorage.removeItem("token");

    setUser(null);
    setToken(null);
  };

  const handleLogin = (userData, remember = false, tokenFromApi = null) => {
    if (!userData || !tokenFromApi) {
      console.error("Login response is missing user data or token.");
      return;
    }

    persistAuth(userData, tokenFromApi, remember);
    navigate("/");
  };

  const handleSignup = (userData, remember = false, tokenFromApi = null) => {
    if (!userData || !tokenFromApi) {
      console.error("Signup response is missing user data or token.");
      return;
    }

    persistAuth(userData, tokenFromApi, remember);
    navigate("/");
  };

  const handleLogout = () => {
    clearAuth();
    navigate("/login");
  };

  const isAuthenticated = Boolean(user && token);

  const protectedLayout = (
    <Layout
      user={user}
      token={token}
      setUser={setUser}
      setToken={setToken}
      onLogout={handleLogout}
    />
  );

  // transaction helpers
  const addTransaction = (newTransaction) =>
    setTransactions((p) => [newTransaction, ...p]);

  const editTransaction = (id, updatedTransaction) =>
    setTransactions((p) =>
      p.map((t) => (t.id === id ? { ...updatedTransaction, id } : t))
    );

  const deleteTransaction = (id) =>
    setTransactions((p) => p.filter((t) => t.id !== id));

  const refreshTransactions = () =>
    setTransactions(getTransactionsFromStorage());

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <ScrollToTop />

      <Routes>
        <Route
          path="/login"
          element={<Login onLogin={handleLogin} />}
        />

        <Route
          path="/signup"
          element={<Signup onSignup={handleSignup} />}
        />


<Route
  path="/"
  element={
    <ProtectedRoute user={user}>
      <Layout user={user} onLogout={handleLogout} />
    </ProtectedRoute>
  }
>
  <Route
    index
    element={
      <Dashboard
        transactions={transactions}
        addTransaction={addTransaction}
        editTransaction={editTransaction}
        deleteTransaction={deleteTransaction}
        refreshTransactions={refreshTransactions}
      /> 
    }
  />

  <Route
    path="/income"
    element={
      <Income
        transactions={transactions}
        addTransaction={addTransaction}
        editTransaction={editTransaction}
        deleteTransaction={deleteTransaction}
        refreshTransactions={refreshTransactions}
      /> 
    }
  />


  <Route
    path="/expense"
    element={
      <Expense
        transactions={transactions}
        addTransaction={addTransaction}
        editTransaction={editTransaction}
        deleteTransaction={deleteTransaction}
        refreshTransactions={refreshTransactions}
      /> 
    }
  />

    <Route
  path="/profile"
  element={
    <ProfilePage
      user={user}
      onUpdateProfile={updateUserData}
      onLogout={handleLogout}
    />
  }
/>

</Route>

<Route path="*" element={<Navigate to={user ? "/" : "/login"} replace/>}
/>
</Routes>
</>
);
};
export default App;