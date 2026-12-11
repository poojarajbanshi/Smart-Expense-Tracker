
import React, { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  Home,
  ArrowUp,
  ArrowDown,
  User,
  HelpCircle,
  LogOut,
  X,
  Menu,
  ChevronLeft,
} from "lucide-react";
import { sidebarStyles, cn } from "../assets/dummyStyles";

const MENU_ITEMS = [
  { text: "Dashboard", path: "/", icon: Home },
  { text: "Income", path: "/income", icon: ArrowUp },
  { text: "Expense", path: "/expense", icon: ArrowDown },
  { text: "Profile", path: "/profile", icon: User },
];

const SUPPORT_URL =
  "https://www.hexagondigitalservices.com/contact";

const Sidebar = ({
  user,
  isCollapsed = false,
  setIsCollapsed,
}) => {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeHover, setActiveHover] = useState(null);

  const username = user?.name || "User";
  const email = user?.email || "user@example.com";
  const initial = username.charAt(0).toUpperCase();

  // Prevent background scrolling on mobile
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";

    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  // Close menu with Escape
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  // Close mobile menu after navigation
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    setMobileOpen(false);
    navigate("/login", { replace: true });
  };

  // Collapse or expand desktop sidebar
  const toggleSidebar = () => {
    if (typeof setIsCollapsed === "function") {
      setIsCollapsed((previous) => !previous);
    }
  };

  // Desktop menu item
  const renderMenuItem = ({ text, path, icon: Icon }) => {
    const isActive =
      pathname === path ||
      (path !== "/" && pathname.startsWith(`${path}/`));

    return (
      <motion.li
        key={text}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
      >
        <Link
          to={path}
          title={isCollapsed ? text : undefined}
          aria-current={isActive ? "page" : undefined}
          className={cn(
            sidebarStyles.menuItem.base,
            isActive
              ? sidebarStyles.menuItem.active
              : sidebarStyles.menuItem.inactive,
            isCollapsed
              ? sidebarStyles.menuItem.collapsed
              : sidebarStyles.menuItem.expanded
          )}
          onMouseEnter={() => setActiveHover(text)}
          onMouseLeave={() => setActiveHover(null)}
          onClick={() => setMobileOpen(false)}
        >
          <span
            className={
              isActive
                ? sidebarStyles.menuIcon.active
                : sidebarStyles.menuIcon.inactive
            }
          >
            <Icon size={20} />
          </span>

          {!isCollapsed && (
            <motion.span
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
            >
              {text}
            </motion.span>
          )}

          {activeHover === text &&
            !isActive &&
            !isCollapsed && (
              <span className={sidebarStyles.activeIndicator} />
            )}
        </Link>
      </motion.li>
    );
  };

  // Mobile menu item
  const renderMobileMenuItem = ({ text, path, icon: Icon }) => {
    const isActive =
      pathname === path ||
      (path !== "/" && pathname.startsWith(`${path}/`));

    return (
      <motion.li key={text} whileTap={{ scale: 0.98 }}>
        <Link
          to={path}
          onClick={() => setMobileOpen(false)}
          aria-current={isActive ? "page" : undefined}
          className={cn(
            sidebarStyles.menuItem.base,
            isActive
              ? sidebarStyles.menuItem.active
              : sidebarStyles.menuItem.inactive,
            sidebarStyles.menuItem.expanded
          )}
        >
          <span
            className={
              isActive
                ? sidebarStyles.menuIcon.active
                : sidebarStyles.menuIcon.inactive
            }
          >
            <Icon size={20} />
          </span>

          <span>{text}</span>
        </Link>
      </motion.li>
    );
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <motion.aside
        className={sidebarStyles.sidebarContainer.base}
        initial={false}
        animate={{
          x: 0,
          opacity: 1,
          width: isCollapsed ? 80 : 256,
        }}
        transition={{ type: "spring", damping: 25 }}
      >
        <div className={sidebarStyles.sidebarInner.base}>
          {/* Collapse Button */}
          <button
            type="button"
            onClick={toggleSidebar}
            className={sidebarStyles.toggleButton.base}
            aria-label={
              isCollapsed ? "Expand sidebar" : "Collapse sidebar"
            }
            title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            <motion.span
              animate={{ rotate: isCollapsed ? 180 : 0 }}
              transition={{ duration: 0.3 }}
              className="flex"
            >
              <ChevronLeft size={18} />
            </motion.span>
          </button>

          {/* User Profile */}
          <div
            className={cn(
              sidebarStyles.userProfileContainer.base,
              isCollapsed
                ? sidebarStyles.userProfileContainer.collapsed
                : sidebarStyles.userProfileContainer.expanded
            )}
          >
            <div className="flex items-center min-w-0">
              <div className={sidebarStyles.userInitials.base}>
                {initial}
              </div>

              {!isCollapsed && (
                <motion.div
                  className="ml-3 min-w-0"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                >
                  <h2 className="text-sm font-bold text-gray-800 truncate">
                    {username}
                  </h2>

                  <p className="text-xs text-gray-500 truncate">
                    {email}
                  </p>
                </motion.div>
              )}
            </div>
          </div>

          {/* Desktop Menu */}
          <div className="flex-1 overflow-y-auto py-4 custom-scrollbar">
            <ul className={sidebarStyles.menuList.base}>
              {MENU_ITEMS.map(renderMenuItem)}
            </ul>
          </div>

          {/* Desktop Footer */}
          <div
            className={cn(
              sidebarStyles.footerContainer.base,
              isCollapsed
                ? sidebarStyles.footerContainer.collapsed
                : sidebarStyles.footerContainer.expanded
            )}
          >
            <a
              href={SUPPORT_URL}
              target="_blank"
              rel="noopener noreferrer"
              title={isCollapsed ? "Support" : undefined}
              className={cn(
                sidebarStyles.footerLink.base,
                isCollapsed && sidebarStyles.footerLink.collapsed
              )}
            >
              <HelpCircle size={20} className="text-gray-500" />
              {!isCollapsed && <span>Support</span>}
            </a>

            <button
              type="button"
              onClick={handleLogout}
              title={isCollapsed ? "Logout" : undefined}
              className={cn(
                sidebarStyles.logoutButton.base,
                isCollapsed && sidebarStyles.logoutButton.collapsed
              )}
            >
              <LogOut size={20} className="text-gray-500" />
              {!isCollapsed && <span>Logout</span>}
            </button>
          </div>
        </div>
      </motion.aside>

      {/* Mobile Menu Button */}
      <motion.button
        type="button"
        onClick={() => setMobileOpen((previous) => !previous)}
        className={sidebarStyles.mobileMenuButton}
        whileTap={{ scale: 0.95 }}
        aria-label={mobileOpen ? "Close menu" : "Open menu"}
        aria-expanded={mobileOpen}
      >
        {mobileOpen ? <X size={24} /> : <Menu size={24} />}
      </motion.button>

      {/* Mobile Sidebar */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            className={sidebarStyles.mobileOverlay}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {/* Backdrop */}
            <motion.div
              className={sidebarStyles.mobileBackdrop}
              onClick={() => setMobileOpen(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              aria-hidden="true"
            />

            {/* Mobile Drawer */}
            <motion.aside
              className={sidebarStyles.mobileSidebar.base}
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{
                type: "spring",
                damping: 25,
                stiffness: 200,
              }}
              aria-label="Mobile navigation"
            >
              <div className="relative h-full flex flex-col">
                {/* Mobile Header */}
                <div className={sidebarStyles.mobileHeader}>
                  <div className={sidebarStyles.mobileUserContainer}>
                    <div className={sidebarStyles.userInitials.base}>
                      {initial}
                    </div>

                    <div className="min-w-0">
                      <h2 className="text-lg font-bold text-gray-800 truncate">
                        {username}
                      </h2>

                      <p className="text-sm text-gray-500 truncate">
                        {email}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    className={sidebarStyles.mobileCloseButton}
                    aria-label="Close mobile menu"
                  >
                    <X size={24} className="text-gray-600" />
                  </button>
                </div>

                {/* Mobile Menu Links */}
                <nav className="flex-1 overflow-y-auto p-4">
                  <ul className={sidebarStyles.menuList.base}>
                    {MENU_ITEMS.map(renderMobileMenuItem)}
                  </ul>
                </nav>

                {/* Mobile Footer */}
                <div className="border-t border-gray-200 p-4 space-y-3">
                  <a
                    href={SUPPORT_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 p-3 text-gray-600 hover:bg-gray-100 rounded-lg"
                  >
                    <HelpCircle size={20} />
                    <span>Support</span>
                  </a>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex items-center gap-3 p-3 w-full text-left text-gray-600 hover:bg-gray-100 rounded-lg"
                  >
                    <LogOut size={20} />
                    <span>Logout</span>
                  </button>
                </div>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Sidebar;
