
import { useEffect, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import {
  getCustomerProfile,
  updateCustomerProfile,
  changeCustomerPassword,
  logoutUser
} from "../services/api";

import "./CustomerProfile.css";

export default function CustomerProfile() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    postalCode: ""
  });

  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: ""
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadProfile() {
      if (!localStorage.getItem("token")) {
        navigate("/login");
        return;
      }

      try {
        const data = await getCustomerProfile();
        setProfile(data.user);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, [navigate]);

  function handleProfileChange(e) {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value
    });
  }

  async function handleProfileSubmit(e) {
    e.preventDefault();
    setMessage("");
    setError("");
    setSaving(true);

    try {
      const data = await updateCustomerProfile(profile);
      setProfile(data.user);
      setMessage("Your profile has been updated successfully!");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  function handlePasswordChange(e) {
    setPasswords({
      ...passwords,
      [e.target.name]: e.target.value
    });
  }

  async function handlePasswordSubmit(e) {
    e.preventDefault();
    setMessage("");
    setError("");

    try {
      await changeCustomerPassword(passwords);

      setMessage("Password changed! Please log in again.");
      setPasswords({
        currentPassword: "",
        newPassword: ""
      });

      await logoutUser();
      navigate("/login");
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleLogout() {
    await logoutUser();
    navigate("/login");
  }

  if (loading) {
    return <div className="profile-loading">LOADING PROFILE...</div>;
  }

  return (
    <div className="profile-page">
      
      <div className="profile-container">
        <div className="profile-heading">
          <p className="profile-eyebrow">YOUR STWELVE ACCOUNT</p>
          <h1>MY PROFILE</h1>
          <p>Manage your personal information and account security.</p>
        </div>

        {message && <div className="profile-success">{message}</div>}
        {error && <div className="profile-error">{error}</div>}

        <form onSubmit={handleProfileSubmit} className="profile-card">
          <div className="profile-card-heading">
            <div>
              <span>01 / PERSONAL INFORMATION</span>
              <h2>Account Details</h2>
            </div>
          </div>

          <div className="profile-form-grid">
            <label>
              FULL NAME
              <input
                type="text"
                name="name"
                value={profile.name}
                onChange={handleProfileChange}
                required
              />
            </label>

            <label>
              EMAIL ADDRESS
              <input
                type="email"
                name="email"
                value={profile.email}
                onChange={handleProfileChange}
                required
              />
            </label>

            <label>
              PHONE NUMBER
              <input
                type="tel"
                name="phone"
                value={profile.phone}
                onChange={handleProfileChange}
                placeholder="Enter your phone number"
              />
            </label>

            <label>
              STREET ADDRESS
              <input
                type="text"
                name="address"
                value={profile.address}
                onChange={handleProfileChange}
                placeholder="House number, street, barangay"
              />
            </label>

            <label>
              CITY
              <input
                type="text"
                name="city"
                value={profile.city}
                onChange={handleProfileChange}
                placeholder="Enter your city"
              />
            </label>

            <label>
              POSTAL CODE
              <input
                type="text"
                name="postalCode"
                value={profile.postalCode}
                onChange={handleProfileChange}
                placeholder="Enter postal code"
              />
            </label>
          </div>

          <button
            type="submit"
            className="profile-save"
            disabled={saving}
          >
            {saving ? "SAVING..." : "SAVE CHANGES"}
          </button>
        </form>

        <form onSubmit={handlePasswordSubmit} className="profile-card">
          <div className="profile-card-heading">
            <div>
              <span>02 / ACCOUNT SECURITY</span>
              <h2>Change Password</h2>
            </div>
          </div>

          <div className="profile-form-grid">
            <label>
              CURRENT PASSWORD
              <input
                type="password"
                name="currentPassword"
                value={passwords.currentPassword}
                onChange={handlePasswordChange}
                required
              />
            </label>

            <label>
              NEW PASSWORD
              <input
                type="password"
                name="newPassword"
                value={passwords.newPassword}
                onChange={handlePasswordChange}
                minLength="6"
                required
              />
            </label>
          </div>

          <button type="submit" className="profile-save">
            UPDATE PASSWORD
          </button>
        </form>

        <Link to="/" className="profile-back">
          ← BACK TO SHOP
        </Link>
      </div>

      <footer className="profile-footer">
        © 2026 STWELVE COLLECTION. ALL RIGHTS RESERVED.
      </footer>
    </div>
  );
}

