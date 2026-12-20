import { useState, useEffect } from "react";
import axios from "axios";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";

import {
  Bot,
  Plus,
  MessageSquare,
  Search,
  Paperclip,
  Send,
  Sparkles,
  Menu,
  PanelLeftClose,
  Copy,
  Check,
  LayoutDashboard,
  ShoppingCart,
  Users,
  RefreshCw,
  X,
  Sun,
  Moon,
  Settings,
  LogOut,
  Lock,
  Mail,
  Eye,
  EyeOff,
  ShieldCheck,
  User,
  Clock,
} from "lucide-react";

import "highlight.js/styles/github-dark.css";
import "./App.css";

// Spring Boot backend URLs (strips any accidental trailing slash)
const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8081"
).replace(/\/+$/, "");

const ORDERS_API_URL = `${API_BASE_URL}/api/orders`;
const CUSTOMERS_API_URL = `${API_BASE_URL}/api/customers`;
const AUTH_API_URL = `${API_BASE_URL}/api/auth`;
const DEFAULT_ADMIN = {
  id: null,
  name: "WorkMate Admin",
  email: "admin@workmate.ai",
  role: "Admin",
  workspace: "WorkMate Enterprise",
};

function extractOrders(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.orders)) return data.orders;
  if (Array.isArray(data?.content)) return data.content;
  if (Array.isArray(data?.data)) return data.data;
  if (data && typeof data === "object" && data.orderId) {
    return [data];
  }
  return [];
}

function formatCustomersMarkdown(customers, title = "All Customers") {
  if (!Array.isArray(customers) || customers.length === 0) {
    return "No matching customers found in the database.";
  }

  const header =
    "| ID | Name | Contact No | Email | Address |\n| :--- | :--- | :--- | :--- | :--- |";
  const rows = customers.map(
    (c) =>
      `| #${c.customerId} | ${c.name || "-"} | ${c.contactNo || "-"} | ${c.email || "-"} | ${c.address || "-"} |`,
  );

  return `### ${title} (${customers.length})\n\n${header}\n${rows.join("\n")}`;
}

function formatOrdersMarkdown(orders, title = "All Orders") {
  if (!Array.isArray(orders) || orders.length === 0) {
    return "No matching orders found in the database.";
  }

  const header =
    "| Order ID | Customer | Product | Qty | Order Date | Delivery | Status |\n| :--- | :--- | :--- | :--- | :--- | :--- | :--- |";
  const rows = orders.map(
    (o) =>
      `| #${o.orderId} | ${o.customerName || "-"} | ${o.productName || "-"} | ${o.quantity ?? "-"} | ${o.orderDate || "-"} | ${o.expectedDelivery || "-"} | ${o.orderStatus || "-"} |`,
  );

  return `### ${title} (${orders.length})\n\n${header}\n${rows.join("\n")}`;
}

// ==========================================
// ADMIN LOGIN & REGISTER PAGE COMPONENT
// ==========================================

function LoginPage({ onLoginSuccess, theme, adminProfile }) {
  const [mode, setMode] = useState("login"); // "login" | "register"

  // Shared fields
  const [email, setEmail] = useState(adminProfile.email || DEFAULT_ADMIN.email);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Register-only fields
  const [name, setName] = useState("");
  const [workspace, setWorkspace] = useState("WorkMate Enterprise");
  const [confirmPassword, setConfirmPassword] = useState("");

  // UI state
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError("");
    setSuccess("");
    setPassword("");
    setConfirmPassword("");
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);

    try {
      const response = await axios.post(`${AUTH_API_URL}/login`, {
        email: email.trim(),
        password,
      });

      const adminData = response.data;
      const sessionData = {
        loggedIn: true,
        loginTime: new Date().toLocaleString(),
        id: adminData.id,
        email: adminData.email,
      };

      onLoginSuccess(sessionData, rememberMe, adminData);
    } catch (err) {
      console.error("Login Error:", err);
      setError(
        err.response?.data?.message ||
          "Invalid admin email or password. Please check your backend connection.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await axios.post(`${AUTH_API_URL}/register`, {
        name: name.trim(),
        email: email.trim(),
        workspace: workspace.trim() || "WorkMate Enterprise",
        password,
      });

      // Switch straight to Login with email pre-filled
      setMode("login");
      setEmail(response.data?.email || email.trim());
      setPassword("");
      setConfirmPassword("");
      setSuccess(
        response.data?.message ||
          "Registration successful! Please log in with your credentials.",
      );
    } catch (err) {
      console.error("Register Error:", err);
      setError(
        err.response?.data?.message ||
          "Unable to register admin. Please check your backend connection.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={`login-page ${theme === "light" ? "light-theme" : ""}`}>
      <div className="login-card">
        <div className="login-brand">
          <div className="logo-icon">
            <Bot size={26} />
          </div>
          <h1>
            WorkMate <span>AI</span>
          </h1>
          <p className="login-subtitle">
            {mode === "login"
              ? "Sign in to access your Admin workspace"
              : "Create your Administrator account"}
          </p>
        </div>

        {/* LOGIN / REGISTER TABS */}
        <div className="auth-tabs">
          <button
            type="button"
            className={`auth-tab ${mode === "login" ? "active" : ""}`}
            onClick={() => switchMode("login")}
          >
            Login
          </button>
          <button
            type="button"
            className={`auth-tab ${mode === "register" ? "active" : ""}`}
            onClick={() => switchMode("register")}
          >
            Register
          </button>
        </div>

        {error && <div className="alert error-alert login-alert">{error}</div>}
        {success && (
          <div className="alert success-alert login-alert">{success}</div>
        )}

        {mode === "login" ? (
          <form className="login-form" onSubmit={handleLogin}>
            <div className="form-group">
              <label>Admin Email</label>
              <div className="login-input-wrapper">
                <Mail size={17} className="login-input-icon" />
                <input
                  type="email"
                  placeholder="admin@workmate.ai"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Password</label>
              <div className="login-input-wrapper">
                <Lock size={17} className="login-input-icon" />
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter admin password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <div className="login-options">
              <label className="remember-me">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <span>Remember me</span>
              </label>
              <span className="admin-only-badge">
                <ShieldCheck size={14} /> Admin Only
              </span>
            </div>

            <button
              type="submit"
              className="login-submit-btn"
              disabled={submitting}
            >
              {submitting ? "Signing in..." : "Sign In to Workspace"}
            </button>
          </form>
        ) : (
          <form className="login-form" onSubmit={handleRegister}>
            <div className="form-group">
              <label>Full Name</label>
              <div className="login-input-wrapper">
                <User size={17} className="login-input-icon" />
                <input
                  type="text"
                  placeholder="Enter admin name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Admin Email</label>
              <div className="login-input-wrapper">
                <Mail size={17} className="login-input-icon" />
                <input
                  type="email"
                  placeholder="admin@workmate.ai"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Workspace Name</label>
              <div className="login-input-wrapper">
                <ShieldCheck size={17} className="login-input-icon" />
                <input
                  type="text"
                  placeholder="WorkMate Enterprise"
                  value={workspace}
                  onChange={(e) => setWorkspace(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Password</label>
              <div className="login-input-wrapper">
                <Lock size={17} className="login-input-icon" />
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="At least 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <div className="form-group">
              <label>Confirm Password</label>
              <div className="login-input-wrapper">
                <Lock size={17} className="login-input-icon" />
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Re-enter password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="login-submit-btn"
              disabled={submitting}
            >
              {submitting ? "Creating account..." : "Register Admin Account"}
            </button>
          </form>
        )}

        <div className="login-hint">
          {mode === "login" ? (
            <>
              New admin?{" "}
              <button
                type="button"
                className="auth-switch-link"
                onClick={() => switchMode("register")}
              >
                Create an account
              </button>
            </>
          ) : (
            <>
              Already registered?{" "}
              <button
                type="button"
                className="auth-switch-link"
                onClick={() => switchMode("login")}
              >
                Sign in here
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ==========================================
// SETTINGS PAGE COMPONENT
// ==========================================

function SettingsPage({
  adminProfile,
  onUpdateProfile,
  theme,
  onToggleTheme,
  sessionInfo,
  onLogout,
}) {
  const [name, setName] = useState(adminProfile.name);
  const [email, setEmail] = useState(adminProfile.email);
  const [workspace, setWorkspace] = useState(adminProfile.workspace);
  const [savedMessage, setSavedMessage] = useState("");
  const [saving, setSaving] = useState(false);

  // Change Password state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordMsg, setPasswordMsg] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [changingPassword, setChangingPassword] = useState(false);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onUpdateProfile({
        ...adminProfile,
        name: name.trim() || DEFAULT_ADMIN.name,
        email: email.trim() || DEFAULT_ADMIN.email,
        workspace: workspace.trim() || DEFAULT_ADMIN.workspace,
      });
      setSavedMessage("Admin profile updated successfully!");
      setTimeout(() => setSavedMessage(""), 3000);
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordMsg("");
    setPasswordError("");

    if (newPassword.length < 6) {
      setPasswordError("New password must be at least 6 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("New password and confirm password do not match.");
      return;
    }

    if (!sessionInfo?.id) {
      setPasswordError(
        "Admin session ID missing. Please log out and log back in.",
      );
      return;
    }

    setChangingPassword(true);
    try {
      await axios.put(`${AUTH_API_URL}/change-password/${sessionInfo.id}`, {
        currentPassword,
        newPassword,
      });

      setPasswordMsg("Password changed successfully!");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setTimeout(() => setPasswordMsg(""), 3000);
    } catch (err) {
      console.error("Change Password Error:", err);
      setPasswordError(
        err.response?.data?.message || "Unable to change password.",
      );
    } finally {
      setChangingPassword(false);
    }
  };

  return (
    <div className="management-page">
      <div className="management-header">
        <div>
          <p className="page-tag">WORKSPACE / PREFERENCES</p>
          <h1>Settings</h1>
          <p>Manage your admin profile, password, appearance, and session.</p>
        </div>
      </div>

      {savedMessage && (
        <div className="alert success-alert">{savedMessage}</div>
      )}

      <div className="settings-grid">
        {/* LEFT COLUMN: PROFILE + CHANGE PASSWORD */}
        <div className="settings-side-stack">
          {/* ADMIN PROFILE CARD */}
          <div className="settings-card">
            <div className="settings-card-header">
              <div className="settings-avatar">
                {(adminProfile.name || "A").charAt(0).toUpperCase()}
              </div>
              <div>
                <h2>{adminProfile.name}</h2>
                <p>{adminProfile.email}</p>
              </div>
              <span className="role-badge">
                <ShieldCheck size={14} /> {adminProfile.role}
              </span>
            </div>

            <form className="settings-form" onSubmit={handleSaveProfile}>
              <div className="form-group">
                <label>
                  <User size={14} /> Admin Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>
                  <Mail size={14} /> Admin Email
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>Workspace Name</label>
                <input
                  type="text"
                  value={workspace}
                  onChange={(e) => setWorkspace(e.target.value)}
                  required
                />
              </div>

              <div className="settings-actions">
                <button
                  type="submit"
                  className="add-order-btn"
                  disabled={saving}
                >
                  <Check size={16} /> {saving ? "Saving..." : "Save Profile"}
                </button>
              </div>
            </form>
          </div>

          {/* CHANGE PASSWORD CARD */}
          <div className="settings-card">
            <h3>Change Password</h3>
            <p className="settings-card-desc">
              Update your administrator login password (stored securely with
              BCrypt).
            </p>

            {passwordError && (
              <div
                className="alert error-alert"
                style={{ marginBottom: "12px" }}
              >
                {passwordError}
              </div>
            )}
            {passwordMsg && (
              <div
                className="alert success-alert"
                style={{ marginBottom: "12px" }}
              >
                {passwordMsg}
              </div>
            )}

            <form className="settings-form" onSubmit={handleChangePassword}>
              <div className="form-group">
                <label>
                  <Lock size={14} /> Current Password
                </label>
                <input
                  type="password"
                  placeholder="Enter current password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>
                  <Lock size={14} /> New Password
                </label>
                <input
                  type="password"
                  placeholder="At least 6 characters"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>
                  <Lock size={14} /> Confirm New Password
                </label>
                <input
                  type="password"
                  placeholder="Re-enter new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>

              <div className="settings-actions">
                <button
                  type="submit"
                  className="add-order-btn"
                  disabled={changingPassword}
                >
                  <ShieldCheck size={16} />{" "}
                  {changingPassword ? "Updating..." : "Update Password"}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* RIGHT COLUMN: APPEARANCE & SESSION */}
        <div className="settings-side-stack">
          {/* THEME CARD */}
          <div className="settings-card">
            <h3>Appearance</h3>
            <p className="settings-card-desc">
              Choose how WorkMate AI looks for your workspace.
            </p>

            <div className="theme-switcher-row">
              <button
                type="button"
                className={`theme-choice-btn ${theme === "dark" ? "active" : ""}`}
                onClick={() => theme !== "dark" && onToggleTheme()}
              >
                <Moon size={18} /> Dark Mode
              </button>

              <button
                type="button"
                className={`theme-choice-btn ${theme === "light" ? "active" : ""}`}
                onClick={() => theme !== "light" && onToggleTheme()}
              >
                <Sun size={18} /> Light Mode
              </button>
            </div>
          </div>

          {/* SESSION & LOGOUT CARD */}
          <div className="settings-card">
            <h3>Session & Security</h3>
            <p className="settings-card-desc">
              Current active administrator session details.
            </p>

            <div className="session-info-list">
              <div className="session-info-item">
                <span className="session-label">
                  <ShieldCheck size={15} /> Account Status
                </span>
                <span className="session-value status-active">
                  Active Admin
                </span>
              </div>
              <div className="session-info-item">
                <span className="session-label">
                  <Clock size={15} /> Logged In At
                </span>
                <span className="session-value">
                  {sessionInfo?.loginTime || "Current Session"}
                </span>
              </div>
            </div>

            <button type="button" className="logout-btn" onClick={onLogout}>
              <LogOut size={17} /> Log Out of WorkMate AI
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ==========================================
// AI RESPONSE COMPONENT (WITH TABLE SUPPORT)
// ==========================================

function AIResponse({ content }) {
  const [copiedCode, setCopiedCode] = useState(null);

  const copyCode = async (code) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      setTimeout(() => setCopiedCode(null), 2000);
    } catch (error) {
      console.error("Copy failed:", error);
    }
  };

  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      rehypePlugins={[rehypeHighlight]}
      components={{
        pre({ children }) {
          return <>{children}</>;
        },
        table({ children }) {
          return (
            <div className="orders-table-wrapper" style={{ marginTop: "10px" }}>
              <table className="orders-table">{children}</table>
            </div>
          );
        },
        code({ children, className, ...props }) {
          const match = /language-(\w+)/.exec(className || "");
          const code = String(children).replace(/\n$/, "");

          if (match) {
            return (
              <div className="code-block">
                <div className="code-header">
                  <span>{match[1]}</span>
                  <button
                    className="copy-code-btn"
                    onClick={() => copyCode(code)}
                  >
                    {copiedCode === code ? (
                      <>
                        <Check size={14} /> Copied
                      </>
                    ) : (
                      <>
                        <Copy size={14} /> Copy Code
                      </>
                    )}
                  </button>
                </div>
                <pre>
                  <code className={className} {...props}>
                    {children}
                  </code>
                </pre>
              </div>
            );
          }

          return (
            <code className="inline-code" {...props}>
              {children}
            </code>
          );
        },
      }}
    >
      {content}
    </ReactMarkdown>
  );
}

// ==========================================
// ORDER MANAGEMENT COMPONENT
// ==========================================

function OrdersPage({ page }) {
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingOrder, setEditingOrder] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState({
    customerName: "",
    productName: "",
    quantity: 1,
    orderDate: "",
    expectedDelivery: "",
    contactNo: "",
    email: "",
    address: "",
  });

  // SEARCH ORDERS
  const handleSearch = async (e) => {
    e.preventDefault();
    setLoadingOrders(true);
    setError("");

    try {
      const response = await axios.get(`${ORDERS_API_URL}/search`, {
        params: { keyword: searchTerm.trim() },
      });
      setOrders(extractOrders(response.data));
    } catch (err) {
      console.error("Search Orders Error:", err);
      setError("Unable to search orders.");
    } finally {
      setLoadingOrders(false);
    }
  };

  // FILTER ORDERS BY STATUS
  const handleStatusFilter = async (status) => {
    setStatusFilter(status);
    setLoadingOrders(true);
    setError("");

    try {
      if (!status) {
        const response = await axios.get(ORDERS_API_URL);
        setOrders(extractOrders(response.data));
      } else {
        const response = await axios.get(`${ORDERS_API_URL}/status`, {
          params: { status },
        });
        setOrders(extractOrders(response.data));
      }
    } catch (err) {
      console.error("Filter Orders Error:", err);
      setError("Unable to filter orders.");
    } finally {
      setLoadingOrders(false);
    }
  };

  // FETCH ORDERS
  const fetchOrders = async () => {
    setLoadingOrders(true);
    setError("");

    try {
      const response = await axios.get(ORDERS_API_URL);
      const fetchedOrders = extractOrders(response.data);
      setOrders(fetchedOrders);
    } catch (err) {
      console.error("Orders API Error:", err);
      setError("Unable to load orders. Check backend connection.");
    } finally {
      setLoadingOrders(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [page]);

  // COMPLETE ORDER
  const handleComplete = async (orderId) => {
    try {
      await axios.put(`${ORDERS_API_URL}/${orderId}/complete`);
      setSuccess(`Order #${orderId} completed successfully!`);
      await fetchOrders();
    } catch (err) {
      console.error("Complete Order Error:", err);
      setError("Unable to complete order.");
    }
  };

  // ADD ORDER (AND AUTO-SAVE CUSTOMER)
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!/^[0-9]{10}$/.test(formData.contactNo.trim())) {
      setError("Contact number must be a valid 10-digit mobile number.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    if (formData.expectedDelivery < formData.orderDate) {
      setError("Delivery date cannot be earlier than the order date.");
      return;
    }

    try {
      const response = await axios.post(ORDERS_API_URL, {
        customerName: formData.customerName.trim(),
        productName: formData.productName.trim(),
        quantity: Number(formData.quantity),
        orderDate: formData.orderDate,
        expectedDelivery: formData.expectedDelivery,
        contactNo: formData.contactNo.trim(),
        email: formData.email.trim(),
        address: formData.address.trim(),
      });

      setSuccess(
        `Order #${response.data.orderId} created and customer details saved!`,
      );

      setFormData({
        customerName: "",
        productName: "",
        quantity: 1,
        orderDate: "",
        expectedDelivery: "",
        contactNo: "",
        email: "",
        address: "",
      });

      setShowForm(false);
      await fetchOrders();
    } catch (err) {
      console.error("Create Order Error:", err);
      setError(
        err.response?.data?.message ||
          "Unable to create order. Please check all fields.",
      );
    }
  };

  // EDIT ORDER
  const handleEditClick = (order) => {
    setEditingOrder({
      orderId: order.orderId,
      customerName: order.customerName || "",
      productName: order.productName || "",
      quantity: order.quantity ?? 1,
      expectedDelivery: order.expectedDelivery || "",
    });
    setError("");
    setSuccess("");
  };

  const handleUpdateOrder = async (e) => {
    e.preventDefault();
    if (!editingOrder) return;

    setError("");
    setSuccess("");
    setSavingEdit(true);

    try {
      await axios.put(`${ORDERS_API_URL}/${editingOrder.orderId}`, {
        customerName: editingOrder.customerName.trim(),
        productName: editingOrder.productName.trim(),
        quantity: Number(editingOrder.quantity),
        expectedDelivery: editingOrder.expectedDelivery || null,
      });

      setSuccess(`Order #${editingOrder.orderId} updated successfully!`);
      setEditingOrder(null);
      await fetchOrders();
    } catch (err) {
      console.error("Update Order Error:", err);
      setError(
        err.response?.data?.message ||
          "Unable to update order. Please check the update API.",
      );
    } finally {
      setSavingEdit(false);
    }
  };

  // DELETE ORDER
  const handleDelete = async (orderId) => {
    const confirmed = window.confirm(
      `Are you sure you want to permanently delete order #${orderId}?`,
    );
    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await axios.delete(`${ORDERS_API_URL}/${orderId}`);
      setSuccess(`Order #${orderId} deleted successfully!`);
      await fetchOrders();
    } catch (err) {
      console.error("Delete Order Error:", err);
      setError(
        err.response?.data?.message ||
          "Unable to delete order. Please check the delete API.",
      );
    }
  };

  // CANCEL ORDER
  const handleCancel = async (orderId) => {
    const confirmed = window.confirm(
      `Are you sure you want to cancel order #${orderId}?`,
    );
    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await axios.put(`${ORDERS_API_URL}/${orderId}/cancel`);
      setSuccess(`Order #${orderId} cancelled successfully!`);
      await fetchOrders();
    } catch (err) {
      console.error("Cancel Order Error:", err);
      setError("Unable to cancel order. Check your API endpoint.");
    }
  };

  // STATISTICS
  const pending = orders.filter(
    (order) => order.orderStatus?.toLowerCase() === "pending",
  ).length;

  const completed = orders.filter(
    (order) => order.orderStatus?.toLowerCase() === "completed",
  ).length;

  const cancelled = orders.filter(
    (order) => order.orderStatus?.toLowerCase() === "cancelled",
  ).length;

  return (
    <div className="management-page">
      {/* HEADER */}
      <div className="management-header">
        <div>
          <p className="page-tag">WORKSPACE / MANAGEMENT</p>
          <h1>{page === "dashboard" ? "Dashboard" : "Order Management"}</h1>
          <p>
            {page === "dashboard"
              ? "Overview of your business operations."
              : "Create, view and manage customer orders."}
          </p>
        </div>

        <button
          className="refresh-btn"
          onClick={fetchOrders}
          disabled={loadingOrders}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* ALERTS */}
      {error && <div className="alert error-alert">{error}</div>}
      {success && <div className="alert success-alert">{success}</div>}

      {/* STATISTICS */}
      <div className="stats-grid">
        <div className="stat-card">
          <span>Total Orders</span>
          <h2>{orders.length}</h2>
          <ShoppingCart />
        </div>

        <div className="stat-card">
          <span>Pending Orders</span>
          <h2>{pending}</h2>
          <span className="stat-indicator pending-indicator" />
        </div>

        <div className="stat-card">
          <span>Completed Orders</span>
          <h2>{completed}</h2>
          <span className="stat-indicator completed-indicator" />
        </div>

        <div className="stat-card">
          <span>Cancelled Orders</span>
          <h2>{cancelled}</h2>
          <span className="stat-indicator cancelled-indicator" />
        </div>
      </div>

      {/* ORDERS TABLE SECTION */}
      <div className="orders-section">
        <div className="orders-heading">
          <div>
            <h2>{page === "dashboard" ? "Recent Orders" : "All Orders"}</h2>
            <p>Orders stored in your database</p>
          </div>

          {page === "orders" && (
            <button
              className="add-order-btn"
              onClick={() => {
                setShowForm(!showForm);
                setError("");
                setSuccess("");
              }}
            >
              {showForm ? <X size={17} /> : <Plus size={17} />}
              {showForm ? "Close Form" : "Add Order"}
            </button>
          )}
        </div>

        {/* ADD ORDER FORM */}
        {showForm && page === "orders" && (
          <form className="order-form" onSubmit={handleSubmit}>
            <h3>Create New Order</h3>

            <div className="form-grid">
              <div className="form-group">
                <label>Customer Name *</label>
                <input
                  type="text"
                  placeholder="Enter customer name"
                  value={formData.customerName}
                  onChange={(e) =>
                    setFormData({ ...formData, customerName: e.target.value })
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label>Product Name *</label>
                <input
                  type="text"
                  placeholder="Enter product name"
                  value={formData.productName}
                  onChange={(e) =>
                    setFormData({ ...formData, productName: e.target.value })
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label>Quantity *</label>
                <input
                  type="number"
                  min="1"
                  value={formData.quantity}
                  onChange={(e) =>
                    setFormData({ ...formData, quantity: e.target.value })
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label>Order Date *</label>
                <input
                  type="date"
                  value={formData.orderDate}
                  onChange={(e) =>
                    setFormData({ ...formData, orderDate: e.target.value })
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label>Delivery Date *</label>
                <input
                  type="date"
                  value={formData.expectedDelivery}
                  min={formData.orderDate || undefined}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      expectedDelivery: e.target.value,
                    })
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label>Contact / Mobile No *</label>
                <input
                  type="tel"
                  placeholder="10-digit mobile number"
                  pattern="[0-9]{10}"
                  maxLength={10}
                  value={formData.contactNo}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      contactNo: e.target.value.replace(/\D/g, ""),
                    })
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label>Email *</label>
                <input
                  type="email"
                  placeholder="Enter email address"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label>Address *</label>
                <input
                  type="text"
                  placeholder="Enter full address"
                  value={formData.address}
                  onChange={(e) =>
                    setFormData({ ...formData, address: e.target.value })
                  }
                  required
                />
              </div>
            </div>

            <button type="submit" className="add-order-btn">
              <Plus size={17} />
              Save Order
            </button>
          </form>
        )}

        {/* EDIT ORDER FORM */}
        {editingOrder && page === "orders" && (
          <form
            className="order-form edit-order-form"
            onSubmit={handleUpdateOrder}
          >
            <div className="edit-form-heading">
              <h3>Edit Order #{editingOrder.orderId}</h3>
              <button
                type="button"
                className="close-edit-btn"
                onClick={() => setEditingOrder(null)}
                aria-label="Close edit form"
              >
                <X size={18} />
              </button>
            </div>

            <div className="form-grid">
              <div className="form-group">
                <label>Customer Name</label>
                <input
                  type="text"
                  value={editingOrder.customerName}
                  onChange={(e) =>
                    setEditingOrder({
                      ...editingOrder,
                      customerName: e.target.value,
                    })
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label>Product Name</label>
                <input
                  type="text"
                  value={editingOrder.productName}
                  onChange={(e) =>
                    setEditingOrder({
                      ...editingOrder,
                      productName: e.target.value,
                    })
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label>Quantity</label>
                <input
                  type="number"
                  min="1"
                  value={editingOrder.quantity}
                  onChange={(e) =>
                    setEditingOrder({
                      ...editingOrder,
                      quantity: e.target.value,
                    })
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label>Expected Delivery</label>
                <input
                  type="date"
                  value={editingOrder.expectedDelivery}
                  onChange={(e) =>
                    setEditingOrder({
                      ...editingOrder,
                      expectedDelivery: e.target.value,
                    })
                  }
                />
              </div>
            </div>

            <div className="edit-form-actions">
              <button
                type="submit"
                className="add-order-btn"
                disabled={savingEdit}
              >
                {savingEdit ? "Saving..." : "Update Order"}
              </button>
              <button
                type="button"
                className="edit-cancel-btn"
                onClick={() => setEditingOrder(null)}
                disabled={savingEdit}
              >
                Close
              </button>
            </div>
          </form>
        )}

        {/* SEARCH AND FILTER */}
        {page === "orders" && (
          <div className="order-toolbar">
            <form className="order-search" onSubmit={handleSearch}>
              <Search size={18} />
              <input
                type="text"
                placeholder="Search by order ID, customer or product..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <button type="submit">Search</button>
            </form>

            <select
              className="order-filter"
              value={statusFilter}
              onChange={(e) => handleStatusFilter(e.target.value)}
            >
              <option value="">All Status</option>
              <option value="Pending">Pending</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
        )}

        {/* TABLE */}
        <div className="orders-table-wrapper">
          {loadingOrders ? (
            <p className="empty-message">Loading orders...</p>
          ) : orders.length === 0 ? (
            <p className="empty-message">
              No orders found. Create your first order!
            </p>
          ) : (
            <table className="orders-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Product</th>
                  <th>Quantity</th>
                  <th>Order Date</th>
                  <th>Delivery</th>
                  <th>Status</th>
                  {page === "orders" && <th>Action</th>}
                </tr>
              </thead>

              <tbody>
                {(page === "dashboard" ? orders.slice(0, 5) : orders).map(
                  (order) => (
                    <tr key={order.orderId}>
                      <td>#{order.orderId}</td>
                      <td>{order.customerName}</td>
                      <td>{order.productName}</td>
                      <td>{order.quantity}</td>
                      <td>{order.orderDate || "-"}</td>
                      <td>{order.expectedDelivery || "-"}</td>
                      <td>
                        <span
                          className={`order-status ${order.orderStatus?.toLowerCase()}`}
                        >
                          {order.orderStatus}
                        </span>
                      </td>

                      {page === "orders" && (
                        <td>
                          <div className="order-action-group">
                            <button
                              type="button"
                              className="edit-order-btn"
                              onClick={() => handleEditClick(order)}
                            >
                              Edit
                            </button>

                            {order.orderStatus?.toLowerCase() === "pending" && (
                              <>
                                <button
                                  type="button"
                                  className="complete-order-btn"
                                  onClick={() => handleComplete(order.orderId)}
                                >
                                  Complete
                                </button>

                                <button
                                  type="button"
                                  className="cancel-order-btn"
                                  onClick={() => handleCancel(order.orderId)}
                                >
                                  Cancel
                                </button>
                              </>
                            )}

                            <button
                              type="button"
                              className="delete-order-btn"
                              onClick={() => handleDelete(order.orderId)}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ),
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}

// ==========================================
// CUSTOMER MANAGEMENT COMPONENT
// ==========================================

function CustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [loadingCustomers, setLoadingCustomers] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // FETCH ALL CUSTOMERS
  const fetchCustomers = async () => {
    setLoadingCustomers(true);
    setError("");

    try {
      const response = await axios.get(CUSTOMERS_API_URL);
      setCustomers(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error("Customers API Error:", err);
      setError("Unable to load customers. Check backend connection.");
    } finally {
      setLoadingCustomers(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  // SEARCH CUSTOMERS
  const handleSearch = async (e) => {
    e.preventDefault();
    setLoadingCustomers(true);
    setError("");

    try {
      const response = await axios.get(`${CUSTOMERS_API_URL}/search`, {
        params: { keyword: searchTerm.trim() },
      });
      setCustomers(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error("Search Customers Error:", err);
      setError("Unable to search customers.");
    } finally {
      setLoadingCustomers(false);
    }
  };

  // EDIT CUSTOMER
  const handleEditClick = (customer) => {
    setEditingCustomer({
      customerId: customer.customerId,
      name: customer.name || "",
      contactNo: customer.contactNo || "",
      email: customer.email || "",
      address: customer.address || "",
    });
    setError("");
    setSuccess("");
  };

  const handleUpdateCustomer = async (e) => {
    e.preventDefault();
    if (!editingCustomer) return;

    setError("");
    setSuccess("");
    setSavingEdit(true);

    try {
      await axios.put(`${CUSTOMERS_API_URL}/${editingCustomer.customerId}`, {
        name: editingCustomer.name.trim(),
        contactNo: editingCustomer.contactNo.trim(),
        email: editingCustomer.email.trim(),
        address: editingCustomer.address.trim(),
      });

      setSuccess(`Customer #${editingCustomer.customerId} updated!`);
      setEditingCustomer(null);
      await fetchCustomers();
    } catch (err) {
      console.error("Update Customer Error:", err);
      setError("Unable to update customer.");
    } finally {
      setSavingEdit(false);
    }
  };

  // DELETE CUSTOMER
  const handleDelete = async (customerId) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete customer #${customerId}?`,
    );
    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await axios.delete(`${CUSTOMERS_API_URL}/${customerId}`);
      setSuccess(`Customer #${customerId} deleted successfully!`);
      await fetchCustomers();
    } catch (err) {
      console.error("Delete Customer Error:", err);
      setError("Unable to delete customer.");
    }
  };

  return (
    <div className="management-page">
      {/* HEADER */}
      <div className="management-header">
        <div>
          <p className="page-tag">WORKSPACE / MANAGEMENT</p>
          <h1>Customers</h1>
          <p>View and manage your customer details.</p>
        </div>

        <button
          className="refresh-btn"
          onClick={fetchCustomers}
          disabled={loadingCustomers}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* ALERTS */}
      {error && <div className="alert error-alert">{error}</div>}
      {success && <div className="alert success-alert">{success}</div>}

      {/* STATS */}
      <div className="stats-grid">
        <div className="stat-card">
          <span>Total Customers</span>
          <h2>{customers.length}</h2>
          <Users />
        </div>
      </div>

      {/* CUSTOMERS SECTION */}
      <div className="orders-section">
        <div className="orders-heading">
          <div>
            <h2>All Customers</h2>
            <p>
              Customers are automatically added when a new order is created.
            </p>
          </div>
        </div>

        {/* EDIT CUSTOMER FORM */}
        {editingCustomer && (
          <form
            className="order-form edit-order-form"
            onSubmit={handleUpdateCustomer}
          >
            <div className="edit-form-heading">
              <h3>Edit Customer #{editingCustomer.customerId}</h3>
              <button
                type="button"
                className="close-edit-btn"
                onClick={() => setEditingCustomer(null)}
              >
                <X size={18} />
              </button>
            </div>

            <div className="form-grid">
              <div className="form-group">
                <label>Name</label>
                <input
                  type="text"
                  value={editingCustomer.name}
                  onChange={(e) =>
                    setEditingCustomer({
                      ...editingCustomer,
                      name: e.target.value,
                    })
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label>Contact No</label>
                <input
                  type="tel"
                  value={editingCustomer.contactNo}
                  onChange={(e) =>
                    setEditingCustomer({
                      ...editingCustomer,
                      contactNo: e.target.value,
                    })
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  value={editingCustomer.email}
                  onChange={(e) =>
                    setEditingCustomer({
                      ...editingCustomer,
                      email: e.target.value,
                    })
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label>Address</label>
                <input
                  type="text"
                  value={editingCustomer.address}
                  onChange={(e) =>
                    setEditingCustomer({
                      ...editingCustomer,
                      address: e.target.value,
                    })
                  }
                />
              </div>
            </div>

            <div className="edit-form-actions">
              <button
                type="submit"
                className="add-order-btn"
                disabled={savingEdit}
              >
                {savingEdit ? "Saving..." : "Update Customer"}
              </button>
              <button
                type="button"
                className="edit-cancel-btn"
                onClick={() => setEditingCustomer(null)}
                disabled={savingEdit}
              >
                Close
              </button>
            </div>
          </form>
        )}

        {/* SEARCH */}
        <div className="order-toolbar">
          <form className="order-search" onSubmit={handleSearch}>
            <Search size={18} />
            <input
              type="text"
              placeholder="Search by name, contact no, or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <button type="submit">Search</button>
          </form>
        </div>

        {/* TABLE */}
        <div className="orders-table-wrapper">
          {loadingCustomers ? (
            <p className="empty-message">Loading customers...</p>
          ) : customers.length === 0 ? (
            <p className="empty-message">
              No customers found yet. Create an order to add a customer!
            </p>
          ) : (
            <table className="orders-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Contact No</th>
                  <th>Email</th>
                  <th>Address</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((customer) => (
                  <tr key={customer.customerId}>
                    <td>#{customer.customerId}</td>
                    <td>{customer.name}</td>
                    <td>{customer.contactNo}</td>
                    <td>{customer.email}</td>
                    <td>{customer.address || "-"}</td>
                    <td>
                      <div className="order-action-group">
                        <button
                          type="button"
                          className="edit-order-btn"
                          onClick={() => handleEditClick(customer)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="delete-order-btn"
                          onClick={() => handleDelete(customer.customerId)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}

// ==========================================
// MAIN APPLICATION
// ==========================================

function App() {
  const [message, setMessage] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [loading, setLoading] = useState(false);

  const [activePage, setActivePage] = useState("assistant");
  const [chatSearch, setChatSearch] = useState("");

  // Theme state
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem("workmate_theme") || "dark";
    } catch {
      return "dark";
    }
  });

  // Admin Profile state
  const [adminProfile, setAdminProfile] = useState(() => {
    try {
      const saved = localStorage.getItem("workmate_admin_profile");
      return saved ? JSON.parse(saved) : DEFAULT_ADMIN;
    } catch {
      return DEFAULT_ADMIN;
    }
  });

  // Auth / Session state
  const [sessionInfo, setSessionInfo] = useState(() => {
    try {
      const local = localStorage.getItem("workmate_auth");
      if (local) return JSON.parse(local);
      const session = sessionStorage.getItem("workmate_auth");
      if (session) return JSON.parse(session);
      return null;
    } catch {
      return null;
    }
  });

  // Unique localStorage keys per logged-in admin
  const currentAdminKey = sessionInfo?.email
    ? sessionInfo.email.trim().toLowerCase()
    : null;
  const chatsStorageKey = currentAdminKey
    ? `workmate_chats_${currentAdminKey}`
    : null;
  const activeChatStorageKey = currentAdminKey
    ? `workmate_active_chat_${currentAdminKey}`
    : null;

  const [chats, setChats] = useState([]);
  const [activeChat, setActiveChat] = useState(null);

  // Load THAT admin's chat history whenever the logged-in admin changes
  useEffect(() => {
    if (!chatsStorageKey || !activeChatStorageKey) {
      setChats([]);
      setActiveChat(null);
      return;
    }

    try {
      const savedChats = localStorage.getItem(chatsStorageKey);
      const savedActive = localStorage.getItem(activeChatStorageKey);
      setChats(savedChats ? JSON.parse(savedChats) : []);
      setActiveChat(savedActive ? JSON.parse(savedActive) : null);
    } catch {
      setChats([]);
      setActiveChat(null);
    }
  }, [chatsStorageKey, activeChatStorageKey]);

  // Save chats under THAT admin's key whenever they change
  useEffect(() => {
    if (!chatsStorageKey) return;
    try {
      localStorage.setItem(chatsStorageKey, JSON.stringify(chats));
    } catch {
      // ignore storage errors
    }
  }, [chats, chatsStorageKey]);

  // Save active chat ID under THAT admin's key whenever it changes
  useEffect(() => {
    if (!activeChatStorageKey) return;
    try {
      if (activeChat !== null) {
        localStorage.setItem(activeChatStorageKey, JSON.stringify(activeChat));
      } else {
        localStorage.removeItem(activeChatStorageKey);
      }
    } catch {
      // ignore storage errors
    }
  }, [activeChat, activeChatStorageKey]);

  const handleLoginSuccess = (sessionData, rememberMe, adminData) => {
    setSessionInfo(sessionData);
    if (adminData) {
      setAdminProfile(adminData);
      try {
        localStorage.setItem(
          "workmate_admin_profile",
          JSON.stringify(adminData),
        );
      } catch {
        // ignore storage errors
      }
    }
    try {
      if (rememberMe) {
        localStorage.setItem("workmate_auth", JSON.stringify(sessionData));
        sessionStorage.removeItem("workmate_auth");
      } else {
        sessionStorage.setItem("workmate_auth", JSON.stringify(sessionData));
        localStorage.removeItem("workmate_auth");
      }
    } catch {
      // ignore storage errors
    }
    setActivePage("assistant");
  };

  const handleLogout = () => {
    const confirmed = window.confirm("Are you sure you want to log out?");
    if (!confirmed) return;

    setSessionInfo(null);
    setActiveChat(null);
    setMessage("");
    try {
      localStorage.removeItem("workmate_auth");
      sessionStorage.removeItem("workmate_auth");
    } catch {
      // ignore storage errors
    }
  };

  const handleUpdateProfile = async (updatedProfile) => {
    setAdminProfile(updatedProfile);
    try {
      localStorage.setItem(
        "workmate_admin_profile",
        JSON.stringify(updatedProfile),
      );
      if (sessionInfo?.id) {
        await axios.put(`${AUTH_API_URL}/profile/${sessionInfo.id}`, {
          name: updatedProfile.name,
          email: updatedProfile.email,
          workspace: updatedProfile.workspace,
        });
      }
    } catch (err) {
      console.error("Profile Update Error:", err);
    }
  };

  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    try {
      localStorage.setItem("workmate_theme", nextTheme);
    } catch {
      // ignore storage errors
    }
  };

  // Gate entire workspace behind Admin Login
  if (!sessionInfo?.loggedIn) {
    return (
      <LoginPage
        onLoginSuccess={handleLoginSuccess}
        theme={theme}
        adminProfile={adminProfile}
      />
    );
  }

  const suggestions = [
    {
      icon: <ShoppingCart />,
      title: "Show all orders",
      description: "View a complete list of all orders in table format.",
    },
    {
      icon: <Users />,
      title: "Show all customers",
      description: "Display all saved customer profiles in table format.",
    },
    {
      icon: <Search />,
      title: "Show status of order id=",
      description: "Check the current delivery status of a specific order.",
    },
    {
      icon: <LayoutDashboard />,
      title: "Count of orders",
      description: "Get the total number of orders placed so far.",
    },
  ];

  const filteredChats = chats.filter((chat) => {
    const q = chatSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      chat.title.toLowerCase().includes(q) ||
      chat.messages.some((m) => m.text.toLowerCase().includes(q))
    );
  });

  const handleNewChat = () => {
    if (loading) return;
    setActiveChat(null);
    setMessage("");
    setActivePage("assistant");
  };

  const handleSmartQuery = async (userMessage) => {
    const lower = userMessage.toLowerCase().trim();

    // 1. CUSTOMER QUERIES (returns formatted Markdown table)
    if (lower.includes("customer")) {
      const res = await axios.get(CUSTOMERS_API_URL);
      const allCustomers = Array.isArray(res.data) ? res.data : [];

      if (
        lower.includes("count") ||
        lower.includes("how many") ||
        lower.includes("total")
      ) {
        return `You currently have **${allCustomers.length}** customers in your database.`;
      }

      const idMatch = lower.match(/(?:id\s*=?\s*|#)(\d+)/);
      if (idMatch) {
        const targetId = Number(idMatch[1]);
        const matched = allCustomers.filter(
          (c) => Number(c.customerId) === targetId,
        );
        return formatCustomersMarkdown(matched, `Customer #${targetId}`);
      }

      const keyword = lower
        .replace(
          /\b(show|all|list|get|find|search|give|me|the|details?|info|information|customers?|table|format|with|from|in|by|of|for|whose|name|city|address|email|phone|contact|number|is|are|please)\b/g,
          "",
        )
        .replace(/[?=:,]/g, "")
        .trim();

      if (!keyword) {
        return formatCustomersMarkdown(allCustomers, "All Customers");
      }

      const matched = allCustomers.filter((c) =>
        [c.customerId, c.name, c.contactNo, c.email, c.address]
          .filter(Boolean)
          .some((field) => String(field).toLowerCase().includes(keyword)),
      );

      return matched.length > 0
        ? formatCustomersMarkdown(matched, `Customers matching "${keyword}"`)
        : `No customers found matching **"${keyword}"**.`;
    }

    // 2. ORDER QUERIES (returns formatted Markdown table)
    if (lower.includes("order")) {
      const res = await axios.get(ORDERS_API_URL);
      const allOrders = extractOrders(res.data);

      if (
        lower.includes("count") ||
        lower.includes("how many") ||
        lower.includes("total")
      ) {
        if (lower.includes("pending")) {
          const count = allOrders.filter(
            (o) => o.orderStatus?.toLowerCase() === "pending",
          ).length;
          return `You have **${count}** pending orders.`;
        }
        if (lower.includes("completed")) {
          const count = allOrders.filter(
            (o) => o.orderStatus?.toLowerCase() === "completed",
          ).length;
          return `You have **${count}** completed orders.`;
        }
        if (lower.includes("cancelled")) {
          const count = allOrders.filter(
            (o) => o.orderStatus?.toLowerCase() === "cancelled",
          ).length;
          return `You have **${count}** cancelled orders.`;
        }
        return `You currently have **${allOrders.length}** total orders.`;
      }

      const idMatch = lower.match(/(?:id\s*=?\s*|#)(\d+)/);
      if (idMatch) {
        const targetId = Number(idMatch[1]);
        const order = allOrders.find((o) => Number(o.orderId) === targetId);
        if (!order) {
          return `Order **#${targetId}** was not found in the database.`;
        }
        if (lower.includes("status")) {
          return `Order **#${order.orderId}** (${order.productName} for ${order.customerName}) is currently **${order.orderStatus}**.`;
        }
        return formatOrdersMarkdown([order], `Order #${targetId}`);
      }

      const statusWords = ["pending", "completed", "cancelled"];
      const matchedStatus = statusWords.find((s) => lower.includes(s));
      if (matchedStatus) {
        const matched = allOrders.filter(
          (o) => o.orderStatus?.toLowerCase() === matchedStatus,
        );
        return formatOrdersMarkdown(
          matched,
          `${matchedStatus.charAt(0).toUpperCase() + matchedStatus.slice(1)} Orders`,
        );
      }

      const keyword = lower
        .replace(
          /\b(show|all|list|get|find|search|give|me|the|status|details?|info|information|orders?|table|format|with|from|in|by|of|for|is|are|please)\b/g,
          "",
        )
        .replace(/[?=:,]/g, "")
        .trim();

      if (!keyword) {
        return formatOrdersMarkdown(allOrders, "All Orders");
      }

      const matched = allOrders.filter((o) =>
        [o.orderId, o.customerName, o.productName, o.orderStatus]
          .filter(Boolean)
          .some((field) => String(field).toLowerCase().includes(keyword)),
      );

      return matched.length > 0
        ? formatOrdersMarkdown(matched, `Orders matching "${keyword}"`)
        : `No orders found matching **"${keyword}"**.`;
    }

    // 3. Fallback to Gemini AI for general chat
    const response = await axios.post(`${API_BASE_URL}/chat`, userMessage, {
      headers: {
        "Content-Type": "text/plain",
      },
    });
    return typeof response.data === "string"
      ? response.data
      : JSON.stringify(response.data);
  };

  const handleSend = async () => {
    const userMessage = message.trim();
    if (!userMessage || loading) return;

    const chatId = activeChat || Date.now();

    const newMessage = {
      id: Date.now(),
      text: userMessage,
      sender: "user",
    };

    if (!activeChat) {
      const newChat = {
        id: chatId,
        title: userMessage.slice(0, 30),
        messages: [newMessage],
      };

      setChats((prev) => [newChat, ...prev]);
      setActiveChat(chatId);
    } else {
      setChats((prev) =>
        prev.map((chat) =>
          chat.id === chatId
            ? {
                ...chat,
                messages: [...chat.messages, newMessage],
              }
            : chat,
        ),
      );
    }

    setMessage("");
    setLoading(true);

    try {
      const aiText = await handleSmartQuery(userMessage);

      const aiMessage = {
        id: Date.now() + 1,
        text: aiText,
        sender: "ai",
      };

      setChats((prev) =>
        prev.map((chat) =>
          chat.id === chatId
            ? {
                ...chat,
                messages: [...chat.messages, aiMessage],
              }
            : chat,
        ),
      );
    } catch (error) {
      console.error("AI API Error:", error);

      const errorMessage = {
        id: Date.now() + 2,
        text: "Sorry, I couldn't connect to the server. Please check your backend connection.",
        sender: "ai",
      };

      setChats((prev) =>
        prev.map((chat) =>
          chat.id === chatId
            ? {
                ...chat,
                messages: [...chat.messages, errorMessage],
              }
            : chat,
        ),
      );
    } finally {
      setLoading(false);
    }
  };

  const currentChat = chats.find((chat) => chat.id === activeChat);

  return (
    <div className={`app-container ${theme === "light" ? "light-theme" : ""}`}>
      {/* SIDEBAR */}
      {sidebarOpen && (
        <aside className="sidebar">
          <div className="logo-section">
            <div className="logo-icon">
              <Bot />
            </div>

            <h2>
              WorkMate <span>AI</span>
            </h2>

            <button
              type="button"
              className="icon-btn"
              onClick={() => setSidebarOpen(false)}
            >
              <PanelLeftClose />
            </button>
          </div>

          <button
            type="button"
            className="new-chat-btn"
            onClick={handleNewChat}
          >
            <Plus size={19} />
            New Chat
          </button>

          <div className="navigation-section">
            <p className="section-label">WORKSPACE</p>

            <button
              type="button"
              className={`nav-item ${
                activePage === "dashboard" ? "active" : ""
              }`}
              onClick={() => setActivePage("dashboard")}
            >
              <LayoutDashboard size={18} />
              Dashboard
            </button>

            <button
              type="button"
              className={`nav-item ${
                activePage === "assistant" ? "active" : ""
              }`}
              onClick={() => setActivePage("assistant")}
            >
              <Bot size={18} />
              AI Assistant
            </button>

            <button
              type="button"
              className={`nav-item ${activePage === "orders" ? "active" : ""}`}
              onClick={() => setActivePage("orders")}
            >
              <ShoppingCart size={18} />
              Orders
            </button>

            <button
              type="button"
              className={`nav-item ${
                activePage === "customers" ? "active" : ""
              }`}
              onClick={() => setActivePage("customers")}
            >
              <Users size={18} />
              Customers
            </button>
          </div>

          {/* SEARCH CHATS */}
          <div className="sidebar-search">
            <Search size={17} />
            <input
              type="text"
              placeholder="Search chats"
              value={chatSearch}
              onChange={(e) => setChatSearch(e.target.value)}
            />
            {chatSearch && (
              <button
                type="button"
                className="clear-search-btn"
                onClick={() => setChatSearch("")}
                aria-label="Clear search"
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* CHAT HISTORY */}
          <div className="history-section">
            <p className="section-label">RECENT CHATS</p>

            {filteredChats.length === 0 ? (
              <p className="no-chats-msg">
                {chatSearch ? "No matching chats" : "No chats yet"}
              </p>
            ) : (
              filteredChats.map((chat) => (
                <button
                  type="button"
                  key={chat.id}
                  className={`history-item ${
                    activeChat === chat.id ? "active" : ""
                  }`}
                  onClick={() => {
                    setActiveChat(chat.id);
                    setActivePage("assistant");
                  }}
                >
                  <MessageSquare size={17} />
                  <span>{chat.title}</span>
                </button>
              ))
            )}
          </div>

          {/* PROFILE & SETTINGS BUTTON */}
          <div className="sidebar-bottom">
            <div className="user-profile">
              <div className="avatar">
                {(adminProfile.name || "A").charAt(0).toUpperCase()}
              </div>
              <div>
                <h4>{adminProfile.name}</h4>
                <p>{adminProfile.role}</p>
              </div>
              <button
                type="button"
                className={`icon-btn ${
                  activePage === "settings" ? "settings-active-icon" : ""
                }`}
                onClick={() => setActivePage("settings")}
                title="Settings"
                aria-label="Open Settings"
              >
                <Settings size={19} />
              </button>
            </div>
          </div>
        </aside>
      )}

      {/* MAIN CONTENT */}
      <main className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            {!sidebarOpen && (
              <button
                type="button"
                className="icon-btn"
                onClick={() => setSidebarOpen(true)}
              >
                <Menu />
              </button>
            )}

            <span className="workspace-name">
              Workspace /{" "}
              <b>
                {activePage === "assistant"
                  ? "Assistant"
                  : activePage === "dashboard"
                    ? "Dashboard"
                    : activePage === "customers"
                      ? "Customers"
                      : activePage === "settings"
                        ? "Settings"
                        : "Orders"}
              </b>
            </span>
          </div>

          <div className="status">
            <span className="status-dot"></span>
            Gemini AI Connected
          </div>
        </header>

        {/* PAGE SWITCHING */}
        {activePage === "assistant" ? (
          <>
            <div className="chat-content">
              {!currentChat ? (
                <div className="welcome-screen">
                  <div className="welcome-icon">
                    <Sparkles size={30} />
                  </div>

                  <p className="welcome-tag">YOUR INTELLIGENT WORKSPACE</p>

                  <h1>
                    How can I help you
                    <br />
                    <span>today?</span>
                  </h1>

                  <p className="welcome-description">
                    Your intelligent enterprise assistant. Ask questions,
                    generate ideas, write code and get work done.
                  </p>

                  <div className="suggestion-grid">
                    {suggestions.map((item, index) => (
                      <button
                        type="button"
                        className="suggestion-card"
                        key={index}
                        onClick={() => setMessage(item.title)}
                      >
                        <div className="suggestion-icon">{item.icon}</div>
                        <h3>{item.title}</h3>
                        <p>{item.description}</p>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="messages-area">
                  {currentChat.messages.map((msg) => (
                    <div className={`message ${msg.sender}`} key={msg.id}>
                      <div className="message-avatar">
                        {msg.sender === "user" ? "U" : <Bot size={20} />}
                      </div>

                      <div className="message-text">
                        {msg.sender === "ai" ? (
                          <AIResponse content={msg.text} />
                        ) : (
                          msg.text
                        )}
                      </div>
                    </div>
                  ))}

                  {loading && (
                    <div className="message ai">
                      <div className="message-avatar">
                        <Bot size={20} />
                      </div>
                      <div className="message-text">
                        WorkMate AI is thinking...
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="input-container">
              <div className="input-box">
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Message WorkMate AI..."
                  rows="1"
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSend();
                    }
                  }}
                />

                <div className="input-actions">
                  <button type="button" className="attachment-btn">
                    <Paperclip size={19} />
                  </button>

                  <button
                    type="button"
                    className="send-btn"
                    onClick={handleSend}
                    disabled={!message.trim() || loading}
                  >
                    <Send size={18} />
                  </button>
                </div>
              </div>

              <p className="input-footer">
                WorkMate AI can make mistakes. Verify important information.
              </p>
            </div>
          </>
        ) : activePage === "customers" ? (
          <CustomersPage />
        ) : activePage === "settings" ? (
          <SettingsPage
            adminProfile={adminProfile}
            onUpdateProfile={handleUpdateProfile}
            theme={theme}
            onToggleTheme={toggleTheme}
            sessionInfo={sessionInfo}
            onLogout={handleLogout}
          />
        ) : (
          <OrdersPage page={activePage} />
        )}
      </main>
    </div>
  );
}

export default App;
