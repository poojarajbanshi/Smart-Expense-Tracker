
import React, { useEffect, useRef, useState } from "react";
import { navbarStyles } from "../assets/dummyStyles";
import img1 from "../assets/logo.png";
import { ChevronDown, LogOut, User } from "lucide-react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const BASE_URL = "http://localhost:4000/api";

const Navbar = ({ user: propUser, onlogout }) => {
  const navigate = useNavigate();
  const menuRef = useRef(null);

  const [menuOpen, setMenuOpen] = useState(false);
  const [user, setUser] = useState(propUser || null);

  // Update user when parent provides user data
  useEffect(() => {
    setUser(propUser || null);
  }, [propUser]);

 
  // Fetch logged-in user profile
  useEffect(() => {
    const fetchUserData = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        setUser(null);
        return;
      }

      try {
        const response = await axios.get(`${BASE_URL}/user/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const userData = response.data.user || response.data;
        setUser(userData);
      } catch (error) {
        console.error(
          "Failed to load profile:",
          error.response?.data || error.message
        );

        if (error.response?.status === 401) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          setUser(null);
          navigate("/login");
        }
      }
    };

    if (!propUser) {
      fetchUserData();
    }
  }, [propUser, navigate]);


  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        menuRef.current &&
        !menuRef.current.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const toggleMenu = () => {
    setMenuOpen((previous) => !previous);
  };

  const handleLogout = () => {
    setMenuOpen(false);

    localStorage.removeItem("token");
    localStorage.removeItem("user");
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");

    setUser(null);

    if (onlogout) {
      onlogout();
    } else {
      navigate("/login");
    }
  };

  return (
    <header className={navbarStyles.header}>
      <div className={navbarStyles.container}>
        {/* Logo */}
        <div
          onClick={() => navigate("/")}
          className={navbarStyles.logoContainer}
          role="button"
          tabIndex={0}
        >
     <div className={navbarStyles.logoImage}>
       <img
        src={img1}
        alt="Expense Tracker Logo"
        style={{ width: "56px", height: "56px", objectFit: "contain" }}
        onError={() => console.log("Logo load failed")}
      />
     </div>
          <span className={navbarStyles.logoText}>
            Expense Tracker
          </span>
        </div>

        {/* User Profile */}
        {user && (
          <div
            className={navbarStyles.userContainer}
            ref={menuRef}
          >
            <button
              type="button"
              onClick={toggleMenu}
              className={navbarStyles.userButton}
            >
              <div className="relative">
                <div className={navbarStyles.userAvatar}>
                  {user.name?.[0]?.toUpperCase() || "U"}
                </div>

                <div className={navbarStyles.statusIndicator} />
              </div>

              <div>
                <p className={navbarStyles.userName}>
                  {user.name || "User"}
                </p>

                <p className={navbarStyles.userEmail}>
                  {user.email || ""}
                </p>
              </div>

              <ChevronDown
              className={`${navbarStyles.ChevronDown} ${menuOpen ? "rotate-180" : ""}`}
              />
            </button>

            {/* Dropdown Menu */}
            {menuOpen && (
              <div className={navbarStyles.dropdonMenu}>
                <div className={navbarStyles.dropdonHeader}>
                  <div className="flex items-center gap-3">
                    <div className={navbarStyles.dropdonAvatar}>
                      {user.name?.[0]?.toUpperCase() || "U"}
                    </div>

                    <div>
                      <div className={navbarStyles.dropdonName}>
                        {user.name || "User"}
                      </div>

                      <div className={navbarStyles.dropdonEmail}>
                        {user.email || ""}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Profile Button */}
                <div className={navbarStyles.menIemContener}>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      navigate("/profile");
                    }}
                    className={navbarStyles.menIem}
                  >
                    <User className="h-4 w-4" />
                    <span>My Profile</span>
                  </button>
                </div>

                {/* Logout Button */}
                <div className={navbarStyles.menuItemBorder}>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className={navbarStyles.onlogoutButton}
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Logout</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;