import { useEffect, useState } from "react";
import {
  User,
  Mail,
  Lock,
  Bell,
  CreditCard,
  Save,
  Eye,
  EyeOff,
  CheckCircle,
  Settings as SettingsIcon,
  Sparkles,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const API_URL = import.meta.env.VITE_API_URL;

function Settings() {
  const { user, token } = useAuth();

  const [activeTab, setActiveTab] = useState("profile");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [emailNotifications, setEmailNotifications] = useState(true);
  const [productNotifications, setProductNotifications] = useState(true);

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await fetch(`${API_URL}/profile`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        if (data.success) {
          setName(data.user.name || "");
          setEmail(data.user.email || "");

          setEmailNotifications(
            data.user.notifications?.email ?? true
          );

          setProductNotifications(
            data.user.notifications?.product ?? true
          );
        }
      } catch (error) {
        console.error("Profile error:", error);
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchProfile();
    }
  }, [token]);

  const showMessage = (text, type = "success") => {
    setMessage(text);
    setMessageType(type);

    setTimeout(() => {
      setMessage("");
    }, 3000);
  };

  const updateProfile = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch(`${API_URL}/profile`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name,
        }),
      });

      const data = await response.json();

      if (data.success) {
        showMessage("Profile updated successfully");
      } else {
        showMessage(data.message || "Update failed", "error");
      }
    } catch (error) {
      showMessage("Server error", "error");
    }
  };

  const updatePassword = async (e) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      showMessage("New passwords do not match", "error");
      return;
    }

    if (newPassword.length < 6) {
      showMessage(
        "Password must contain at least 6 characters",
        "error"
      );
      return;
    }

    try {
      const response = await fetch(`${API_URL}/profile/password`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          currentPassword,
          newPassword,
        }),
      });

      const data = await response.json();

      if (data.success) {
        showMessage("Password changed successfully");

        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      } else {
        showMessage(data.message || "Password update failed", "error");
      }
    } catch (error) {
      showMessage("Server error", "error");
    }
  };

  const updateNotifications = async () => {
    try {
      const response = await fetch(
        `${API_URL}/profile/notifications`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            email: emailNotifications,
            product: productNotifications,
          }),
        }
      );

      const data = await response.json();

      if (data.success) {
        showMessage("Notification preferences updated");
      } else {
        showMessage(data.message || "Update failed", "error");
      }
    } catch (error) {
      showMessage("Server error", "error");
    }
  };

  if (loading) {
    return (
      <div className="settings-loading">
        <div className="loading-spinner"></div>
        <p>Loading settings...</p>
      </div>
    );
  }

  const initials =
    name
      ?.split(" ")
      .map((word) => word[0])
      .join("")
      .substring(0, 2)
      .toUpperCase() || "U";

  return (
    <div className="settings-page">

      {/* TOP HEADER */}

      <div className="settings-header">
        <div>
          <div className="settings-title-row">
            <SettingsIcon size={26} />
            <h1>Settings</h1>
          </div>

          <p>
            Manage your account, preferences and security.
          </p>
        </div>

        <div className="settings-user">
          <div className="avatar">
            {initials}
          </div>

          <div>
            <strong>{name}</strong>
            <span>{email}</span>
          </div>
        </div>
      </div>

      {/* MESSAGE */}

      {message && (
        <div
          className={`settings-message ${
            messageType === "error" ? "error" : ""
          }`}
        >
          <CheckCircle size={18} />
          {message}
        </div>
      )}

      {/* MAIN CONTENT */}

      <div className="settings-container">

        {/* SIDEBAR */}

        <aside className="settings-sidebar">

          <button
            className={activeTab === "profile" ? "active" : ""}
            onClick={() => setActiveTab("profile")}
          >
            <User size={19} />
            Profile
          </button>

          <button
            className={activeTab === "security" ? "active" : ""}
            onClick={() => setActiveTab("security")}
          >
            <Lock size={19} />
            Security
          </button>

          <button
            className={activeTab === "notifications" ? "active" : ""}
            onClick={() => setActiveTab("notifications")}
          >
            <Bell size={19} />
            Notifications
          </button>

          <button
            className={activeTab === "billing" ? "active" : ""}
            onClick={() => setActiveTab("billing")}
          >
            <CreditCard size={19} />
            Plan & Billing
          </button>

        </aside>

        {/* CONTENT */}

        <main className="settings-content">

          {/* PROFILE */}

          {activeTab === "profile" && (
            <section className="settings-card">

              <div className="card-header">
                <div className="card-icon">
                  <User size={20} />
                </div>

                <div>
                  <h2>Profile Information</h2>
                  <p>
                    Update your personal information.
                  </p>
                </div>
              </div>

              <form onSubmit={updateProfile}>

                <div className="profile-preview">

                  <div className="large-avatar">
                    {initials}
                  </div>

                  <div>
                    <h3>{name}</h3>
                    <p>{email}</p>
                  </div>

                </div>

                <div className="form-grid">

                  <div className="form-group">

                    <label>Full Name</label>

                    <div className="input-wrapper">

                      <User size={18} />

                      <input
                        type="text"
                        value={name}
                        onChange={(e) =>
                          setName(e.target.value)
                        }
                        placeholder="Enter your name"
                      />

                    </div>

                  </div>

                  <div className="form-group">

                    <label>Email Address</label>

                    <div className="input-wrapper disabled">

                      <Mail size={18} />

                      <input
                        type="email"
                        value={email}
                        disabled
                      />

                    </div>

                    <small>
                      Email address cannot be changed.
                    </small>

                  </div>

                </div>

                <button className="primary-btn">
                  <Save size={18} />
                  Save Changes
                </button>

              </form>

            </section>
          )}

          {/* SECURITY */}

          {activeTab === "security" && (
            <section className="settings-card">

              <div className="card-header">
                <div className="card-icon">
                  <Lock size={20} />
                </div>

                <div>
                  <h2>Password & Security</h2>
                  <p>
                    Keep your Nova AI account secure.
                  </p>
                </div>
              </div>

              <form onSubmit={updatePassword}>

                <PasswordInput
                  label="Current Password"
                  value={currentPassword}
                  setValue={setCurrentPassword}
                  show={showCurrent}
                  setShow={setShowCurrent}
                />

                <PasswordInput
                  label="New Password"
                  value={newPassword}
                  setValue={setNewPassword}
                  show={showNew}
                  setShow={setShowNew}
                />

                <PasswordInput
                  label="Confirm New Password"
                  value={confirmPassword}
                  setValue={setConfirmPassword}
                  show={showConfirm}
                  setShow={setShowConfirm}
                />

                <button className="primary-btn">
                  <Lock size={18} />
                  Change Password
                </button>

              </form>

            </section>
          )}

          {/* NOTIFICATIONS */}

          {activeTab === "notifications" && (
            <section className="settings-card">

              <div className="card-header">

                <div className="card-icon">
                  <Bell size={20} />
                </div>

                <div>
                  <h2>Notifications</h2>
                  <p>
                    Choose what notifications you receive.
                  </p>
                </div>

              </div>

              <NotificationToggle
                title="Email Notifications"
                description="Receive important account notifications by email."
                enabled={emailNotifications}
                setEnabled={setEmailNotifications}
              />

              <NotificationToggle
                title="Product Updates"
                description="Receive updates about new Nova AI features."
                enabled={productNotifications}
                setEnabled={setProductNotifications}
              />

              <button
                className="primary-btn"
                onClick={updateNotifications}
              >
                <Save size={18} />
                Save Preferences
              </button>

            </section>
          )}

          {/* BILLING */}

          {activeTab === "billing" && (
            <section className="settings-card">

              <div className="card-header">

                <div className="card-icon">
                  <CreditCard size={20} />
                </div>

                <div>
                  <h2>Plan & Billing</h2>
                  <p>
                    Manage your Nova AI subscription.
                  </p>
                </div>

              </div>

              <div className="current-plan">

                <div className="plan-icon">
                  <Sparkles size={24} />
                </div>

                <div className="plan-info">
                  <span>Current Plan</span>
                  <h2>
                    {(user?.plan || "Free").toUpperCase()}
                  </h2>
                  <p>
                    Your current Nova AI subscription.
                  </p>
                </div>

                <button className="upgrade-btn">
                  Upgrade Plan
                </button>

              </div>

              <div className="plan-features">

                <div>✓ AI Chat</div>
                <div>✓ Image Generation</div>
                <div>✓ Code Generation</div>
                <div>✓ AI Summarizer</div>

              </div>

            </section>
          )}

        </main>

      </div>

      <style>{`

        * {
          box-sizing: border-box;
        }

        .settings-page {
          min-height: 100vh;
          padding: 35px;
          background: #f8fafc;
          color: #0f172a;
        }

        .settings-header {
          max-width: 1150px;
          margin: auto;
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 30px;
        }

        .settings-title-row {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .settings-title-row h1 {
          margin: 0;
          font-size: 30px;
        }

        .settings-header p {
          color: #64748b;
          margin-top: 7px;
        }

        .settings-user {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .settings-user span {
          display: block;
          font-size: 13px;
          color: #64748b;
          margin-top: 3px;
        }

        .avatar,
        .large-avatar {
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          background: linear-gradient(135deg,#6366f1,#8b5cf6);
          color: white;
          font-weight: 700;
        }

        .avatar {
          width: 45px;
          height: 45px;
        }

        .large-avatar {
          width: 65px;
          height: 65px;
          font-size: 20px;
        }

        .settings-container {
          max-width: 1150px;
          margin: auto;
          display: grid;
          grid-template-columns: 230px 1fr;
          gap: 25px;
        }

        .settings-sidebar {
          background: white;
          border: 1px solid #e2e8f0;
          border-radius: 14px;
          padding: 10px;
          height: fit-content;
        }

        .settings-sidebar button {
          width: 100%;
          border: none;
          background: transparent;
          padding: 13px 14px;
          border-radius: 9px;
          display: flex;
          align-items: center;
          gap: 12px;
          cursor: pointer;
          font-size: 14px;
          color: #475569;
          text-align: left;
          margin-bottom: 4px;
        }

        .settings-sidebar button:hover {
          background: #f1f5f9;
        }

        .settings-sidebar button.active {
          background: #eef2ff;
          color: #4f46e5;
          font-weight: 600;
        }

        .settings-card {
          background: white;
          border: 1px solid #e2e8f0;
          border-radius: 16px;
          padding: 30px;
          box-shadow: 0 5px 20px rgba(15,23,42,.04);
        }

        .card-header {
          display: flex;
          gap: 14px;
          align-items: flex-start;
          border-bottom: 1px solid #e2e8f0;
          padding-bottom: 22px;
          margin-bottom: 25px;
        }

        .card-header h2 {
          margin: 0;
          font-size: 20px;
        }

        .card-header p {
          margin: 5px 0 0;
          color: #64748b;
          font-size: 14px;
        }

        .card-icon {
          width: 42px;
          height: 42px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 10px;
          background: #eef2ff;
          color: #4f46e5;
        }

        .profile-preview {
          display: flex;
          align-items: center;
          gap: 15px;
          margin-bottom: 30px;
        }

        .profile-preview h3 {
          margin: 0;
        }

        .profile-preview p {
          margin: 4px 0;
          color: #64748b;
        }

        .form-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
          margin-bottom: 25px;
        }

        .form-group label {
          display: block;
          font-size: 14px;
          font-weight: 600;
          margin-bottom: 8px;
        }

        .input-wrapper {
          display: flex;
          align-items: center;
          gap: 10px;
          border: 1px solid #cbd5e1;
          border-radius: 9px;
          padding: 0 13px;
          height: 46px;
          transition: .2s;
        }

        .input-wrapper:focus-within {
          border-color: #6366f1;
          box-shadow: 0 0 0 3px rgba(99,102,241,.1);
        }

        .input-wrapper svg {
          color: #94a3b8;
        }

        .input-wrapper input {
          border: none;
          outline: none;
          width: 100%;
          height: 100%;
          font-size: 14px;
        }

        .input-wrapper.disabled {
          background: #f8fafc;
        }

        .form-group small {
          color: #94a3b8;
          display: block;
          margin-top: 6px;
        }

        .password-field {
          margin-bottom: 20px;
        }

        .password-container {
          position: relative;
        }

        .password-container .input-wrapper {
          padding-right: 45px;
        }

        .password-eye {
          position: absolute;
          right: 12px;
          top: 13px;
          border: none;
          background: transparent;
          cursor: pointer;
          color: #64748b;
        }

        .primary-btn {
          border: none;
          background: linear-gradient(135deg,#6366f1,#7c3aed);
          color: white;
          padding: 11px 18px;
          border-radius: 9px;
          display: flex;
          align-items: center;
          gap: 8px;
          cursor: pointer;
          font-weight: 600;
          margin-top: 10px;
        }

        .primary-btn:hover {
          opacity: .9;
        }

        .notification-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 20px 0;
          border-bottom: 1px solid #e2e8f0;
        }

        .notification-row h3 {
          margin: 0;
          font-size: 15px;
        }

        .notification-row p {
          margin: 5px 0 0;
          color: #64748b;
          font-size: 13px;
        }

        .switch {
          width: 46px;
          height: 25px;
          border-radius: 20px;
          background: #cbd5e1;
          border: none;
          cursor: pointer;
          padding: 3px;
        }

        .switch.on {
          background: #6366f1;
        }

        .switch-circle {
          width: 19px;
          height: 19px;
          border-radius: 50%;
          background: white;
          transition: .2s;
        }

        .switch.on .switch-circle {
          transform: translateX(21px);
        }

        .current-plan {
          display: flex;
          align-items: center;
          gap: 18px;
          padding: 22px;
          border-radius: 12px;
          background: #f8fafc;
          border: 1px solid #e2e8f0;
        }

        .plan-icon {
          width: 50px;
          height: 50px;
          border-radius: 12px;
          background: #eef2ff;
          color: #6366f1;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .plan-info {
          flex: 1;
        }

        .plan-info span {
          color: #64748b;
          font-size: 13px;
        }

        .plan-info h2 {
          margin: 3px 0;
        }

        .plan-info p {
          margin: 0;
          color: #64748b;
          font-size: 13px;
        }

        .upgrade-btn {
          border: 1px solid #6366f1;
          color: #6366f1;
          background: white;
          padding: 10px 15px;
          border-radius: 8px;
          cursor: pointer;
          font-weight: 600;
        }

        .plan-features {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
          margin-top: 25px;
          color: #475569;
          font-size: 14px;
        }

        .settings-message {
          max-width: 1150px;
          margin: 0 auto 20px;
          padding: 12px 15px;
          border-radius: 9px;
          background: #ecfdf5;
          color: #047857;
          display: flex;
          gap: 8px;
          align-items: center;
        }

        .settings-message.error {
          background: #fef2f2;
          color: #dc2626;
        }

        .settings-loading {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
        }

        .loading-spinner {
          width: 35px;
          height: 35px;
          border: 3px solid #e2e8f0;
          border-top-color: #6366f1;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }

        @media (max-width: 800px) {

          .settings-page {
            padding: 20px;
          }

          .settings-header {
            flex-direction: column;
            align-items: flex-start;
            gap: 20px;
          }

          .settings-container {
            grid-template-columns: 1fr;
          }

          .settings-sidebar {
            display: grid;
            grid-template-columns: 1fr 1fr;
          }

          .form-grid {
            grid-template-columns: 1fr;
          }

          .current-plan {
            flex-direction: column;
            align-items: flex-start;
          }

        }

      `}</style>
    </div>
  );
}


/* =========================
   PASSWORD INPUT
========================= */

function PasswordInput({
  label,
  value,
  setValue,
  show,
  setShow,
}) {
  return (
    <div className="form-group password-field">

      <label>{label}</label>

      <div className="password-container">

        <div className="input-wrapper">

          <Lock size={18} />

          <input
            type={show ? "text" : "password"}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder={label}
          />

        </div>

        <button
          type="button"
          className="password-eye"
          onClick={() => setShow(!show)}
        >
          {show ? (
            <EyeOff size={18} />
          ) : (
            <Eye size={18} />
          )}
        </button>

      </div>

    </div>
  );
}


/* =========================
   NOTIFICATION TOGGLE
========================= */

function NotificationToggle({
  title,
  description,
  enabled,
  setEnabled,
}) {
  return (
    <div className="notification-row">

      <div>
        <h3>{title}</h3>
        <p>{description}</p>
      </div>

      <button
        type="button"
        className={`switch ${enabled ? "on" : ""}`}
        onClick={() => setEnabled(!enabled)}
      >
        <div className="switch-circle"></div>
      </button>

    </div>
  );
}

export default Settings;