import { useEffect, useState } from "react";

import {
  FaUser,
  FaEnvelope,
  FaShieldAlt,
  FaBell,
  FaLock,
  FaCheckCircle,
  FaTimes,
  FaEye,
  FaEyeSlash,
  FaSave,
} from "react-icons/fa";

import DashboardLayout from "../../components/dashboard/DashboardLayout";

import {
  getManagementProfile,
  updateManagementProfile,
  changeManagementPassword,
  getManagementNotificationPreferences,
  updateManagementNotificationPreferences,
} from "../../services/managementSettingsService";

export default function Settings() {
  // =====================================================
  // Profile State
  // =====================================================

  const [managementUser, setManagementUser] =
    useState(() => {
      try {
        return JSON.parse(
          localStorage.getItem(
            "managementUser"
          ) || "null"
        );
      } catch {
        return null;
      }
    });

  const [profileName, setProfileName] =
    useState("");

  const [profileEmail, setProfileEmail] =
    useState("");

  const [updatingProfile, setUpdatingProfile] =
    useState(false);

  // =====================================================
  // Notification Preferences
  // =====================================================

  const [
    notificationPreferences,
    setNotificationPreferences,
  ] = useState({
    appointments: true,
    patients: true,
    doctors: true,
    billing: true,
    medicalRecords: true,
  });

  const [
    loadingPreferences,
    setLoadingPreferences,
  ] = useState(true);

  const [
    updatingPreference,
    setUpdatingPreference,
  ] = useState(null);

  // =====================================================
  // Password Modal
  // =====================================================

  const [
    passwordModalOpen,
    setPasswordModalOpen,
  ] = useState(false);

  const [
    currentPassword,
    setCurrentPassword,
  ] = useState("");

  const [
    newPassword,
    setNewPassword,
  ] = useState("");

  const [
    confirmPassword,
    setConfirmPassword,
  ] = useState("");

  const [
    showCurrentPassword,
    setShowCurrentPassword,
  ] = useState(false);

  const [
    showNewPassword,
    setShowNewPassword,
  ] = useState(false);

  const [
    showConfirmPassword,
    setShowConfirmPassword,
  ] = useState(false);

  const [
    changingPassword,
    setChangingPassword,
  ] = useState(false);

  // =====================================================
  // Page Messages
  // =====================================================

  const [
    successMessage,
    setSuccessMessage,
  ] = useState("");

  const [
    errorMessage,
    setErrorMessage,
  ] = useState("");

  // =====================================================
  // Password Modal Messages
  // =====================================================

  const [
    passwordError,
    setPasswordError,
  ] = useState("");

  const [
    passwordSuccessMessage,
    setPasswordSuccessMessage,
  ] = useState("");

  // =====================================================
  // User Information
  // =====================================================

  const userName =
    managementUser?.name ||
    "MediFlow Admin";

  const email =
    managementUser?.email ||
    "Not available";

  const role =
    managementUser?.role ||
    "Admin";

  const status =
    managementUser?.status ||
    "Active";

  // =====================================================
  // Load Settings
  // =====================================================

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      setLoadingPreferences(true);

      // ===============================================
      // Get latest profile
      // ===============================================

      try {
        const profileResponse =
          await getManagementProfile();

        if (profileResponse?.user) {
          setManagementUser(
            profileResponse.user
          );

          setProfileName(
            profileResponse.user.name || ""
          );

          setProfileEmail(
            profileResponse.user.email || ""
          );

          localStorage.setItem(
            "managementUser",
            JSON.stringify(
              profileResponse.user
            )
          );
        }
      } catch (error) {
        console.error(
          "Failed to load management profile:",
          error
        );
      }

      // ===============================================
      // Get notification preferences
      // ===============================================

      const preferencesResponse =
        await getManagementNotificationPreferences();

      if (
        preferencesResponse?.notificationPreferences
      ) {
        setNotificationPreferences({
          appointments:
            preferencesResponse
              .notificationPreferences
              .appointments ?? true,

          patients:
            preferencesResponse
              .notificationPreferences
              .patients ?? true,

          doctors:
            preferencesResponse
              .notificationPreferences
              .doctors ?? true,

          billing:
            preferencesResponse
              .notificationPreferences
              .billing ?? true,

          medicalRecords:
            preferencesResponse
              .notificationPreferences
              .medicalRecords ?? true,
        });
      }
    } catch (error) {
      console.error(
        "Failed to load management settings:",
        error
      );

      setErrorMessage(
        error?.response?.data?.message ||
          "Failed to load notification preferences."
      );
    } finally {
      setLoadingPreferences(false);
    }
  };

  // =====================================================
  // Clear Page Messages
  // =====================================================

  const clearMessages = () => {
    setSuccessMessage("");
    setErrorMessage("");
  };

  // =====================================================
  // Update Management Profile
  // =====================================================

  const handleUpdateProfile = async (
    event
  ) => {
    event.preventDefault();

    clearMessages();

    // ===============================================
    // Validate Name
    // ===============================================

    if (!profileName.trim()) {
      setErrorMessage(
        "Full name cannot be empty."
      );

      return;
    }

    // ===============================================
    // Validate Email
    // ===============================================

    if (!profileEmail.trim()) {
      setErrorMessage(
        "Email address cannot be empty."
      );

      return;
    }

    // ===============================================
    // Basic Email Validation
    // ===============================================

    const emailRegex =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(profileEmail.trim())) {
      setErrorMessage(
        "Please enter a valid email address."
      );

      return;
    }

    try {
      setUpdatingProfile(true);

      const response =
        await updateManagementProfile({
          name: profileName.trim(),
          email: profileEmail
            .trim()
            .toLowerCase(),
        });

      // ===============================================
      // Update local state
      // ===============================================

      if (response?.user) {
        setManagementUser(
          response.user
        );

        setProfileName(
          response.user.name || ""
        );

        setProfileEmail(
          response.user.email || ""
        );

        // =============================================
        // Keep localStorage in sync
        // =============================================

        localStorage.setItem(
          "managementUser",
          JSON.stringify(
            response.user
          )
        );
      }

      // ===============================================
      // Success Message
      // ===============================================

      setSuccessMessage(
        "Profile updated successfully!"
      );

      setTimeout(() => {
        setSuccessMessage("");
      }, 3000);
    } catch (error) {
      console.error(
        "Update management profile error:",
        error
      );

      setErrorMessage(
        error?.response?.data?.message ||
          "Failed to update profile."
      );
    } finally {
      setUpdatingProfile(false);
    }
  };

  // =====================================================
  // Notification Preference Toggle
  // =====================================================

  const handlePreferenceToggle =
    async (preferenceName) => {
      clearMessages();

      const currentValue =
        notificationPreferences[
          preferenceName
        ];

      const newValue =
        !currentValue;

      // ===============================================
      // Optimistic UI update
      // ===============================================

      setNotificationPreferences(
        (previous) => ({
          ...previous,
          [preferenceName]:
            newValue,
        })
      );

      setUpdatingPreference(
        preferenceName
      );

      try {
        const response =
          await updateManagementNotificationPreferences(
            {
              [preferenceName]:
                newValue,
            }
          );

        if (
          response?.notificationPreferences
        ) {
          setNotificationPreferences({
            appointments:
              response
                .notificationPreferences
                .appointments ?? true,

            patients:
              response
                .notificationPreferences
                .patients ?? true,

            doctors:
              response
                .notificationPreferences
                .doctors ?? true,

            billing:
              response
                .notificationPreferences
                .billing ?? true,

            medicalRecords:
              response
                .notificationPreferences
                .medicalRecords ?? true,
          });
        }

        setSuccessMessage(
          "Notification preference updated successfully."
        );

        setTimeout(() => {
          setSuccessMessage("");
        }, 2500);
      } catch (error) {
        console.error(
          "Failed to update notification preference:",
          error
        );

        // =============================================
        // Revert UI if API fails
        // =============================================

        setNotificationPreferences(
          (previous) => ({
            ...previous,
            [preferenceName]:
              currentValue,
          })
        );

        setErrorMessage(
          error?.response?.data?.message ||
            "Failed to update notification preference."
        );
      } finally {
        setUpdatingPreference(null);
      }
    };

  // =====================================================
  // Open Password Modal
  // =====================================================

  const openPasswordModal = () => {
    clearMessages();

    setPasswordSuccessMessage("");

    setPasswordError("");

    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");

    setShowCurrentPassword(false);
    setShowNewPassword(false);
    setShowConfirmPassword(false);

    setPasswordModalOpen(true);
  };

  // =====================================================
  // Close Password Modal
  // =====================================================

  const closePasswordModal = () => {
    if (changingPassword) {
      return;
    }

    setPasswordModalOpen(false);

    setPasswordError("");

    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");

    setShowCurrentPassword(false);
    setShowNewPassword(false);
    setShowConfirmPassword(false);
  };

  // =====================================================
  // Change Password
  // =====================================================

  const handleChangePassword = async (
    event
  ) => {
    event.preventDefault();

    setPasswordError("");
    setPasswordSuccessMessage("");
    setSuccessMessage("");
    setErrorMessage("");

    // ===============================================
    // Current Password
    // ===============================================

    if (!currentPassword.trim()) {
      setPasswordError(
        "Please enter your current password."
      );

      return;
    }

    // ===============================================
    // New Password
    // ===============================================

    if (!newPassword.trim()) {
      setPasswordError(
        "Please enter a new password."
      );

      return;
    }

    // ===============================================
    // Minimum Password Length
    // ===============================================

    if (newPassword.length < 6) {
      setPasswordError(
        "New password must be at least 6 characters."
      );

      return;
    }

    // ===============================================
    // Confirm Password
    // ===============================================

    if (!confirmPassword.trim()) {
      setPasswordError(
        "Please confirm your new password."
      );

      return;
    }

    // ===============================================
    // Password Match
    // ===============================================

    if (
      newPassword !==
      confirmPassword
    ) {
      setPasswordError(
        "New password and confirm password do not match."
      );

      return;
    }

    // ===============================================
    // Same Password
    // ===============================================

    if (
      currentPassword ===
      newPassword
    ) {
      setPasswordError(
        "New password must be different from your current password."
      );

      return;
    }

    try {
      setChangingPassword(true);

      const response =
        await changeManagementPassword({
          currentPassword,
          newPassword,
          confirmPassword,
        });

      // =============================================
      // Successful Password Update
      // =============================================

      setPasswordModalOpen(false);

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      setShowCurrentPassword(false);
      setShowNewPassword(false);
      setShowConfirmPassword(false);

      setPasswordError("");

      setPasswordSuccessMessage(
        response?.message ||
          "Your password has been updated successfully!"
      );

      setTimeout(() => {
        setPasswordSuccessMessage("");
      }, 4000);
    } catch (error) {
      console.error(
        "Change password error:",
        error
      );

      setPasswordError(
        error?.response?.data?.message ||
          "Failed to change password."
      );
    } finally {
      setChangingPassword(false);
    }
  };

  return (
    <DashboardLayout>

      {/* =========================================
          PASSWORD SUCCESS TOAST
      ========================================= */}

      {passwordSuccessMessage && (
        <div
          className="
            fixed
            top-6
            right-6
            z-[9999]
            flex
            items-center
            gap-3
            px-5
            py-4
            rounded-xl
            bg-green-600
            text-white
            shadow-2xl
            border
            border-green-500
            max-w-sm
          "
        >
          <FaCheckCircle className="flex-shrink-0 text-xl" />

          <p className="text-sm font-semibold">
            {passwordSuccessMessage}
          </p>

          <button
            type="button"
            onClick={() =>
              setPasswordSuccessMessage("")
            }
            className="ml-2 text-white/80 hover:text-white transition"
            aria-label="Close success message"
          >
            <FaTimes />
          </button>
        </div>
      )}

      <div className="w-full max-w-6xl mx-auto">

        {/* =========================================
            PAGE HEADER
        ========================================= */}

        <div className="mb-8">

          <h1
            className="
              text-2xl
              sm:text-3xl
              font-bold
              text-slate-800
            "
          >
            Settings
          </h1>

          <p
            className="
              mt-2
              text-sm
              sm:text-base
              text-slate-500
            "
          >
            Manage your account, security and
            notification preferences.
          </p>

        </div>


        {/* =========================================
            SUCCESS MESSAGE
        ========================================= */}

        {successMessage && (
          <div
            className="
              mb-6
              flex
              items-center
              gap-3
              px-4
              py-3
              rounded-xl
              bg-green-50
              border
              border-green-200
              text-green-700
            "
          >
            <FaCheckCircle />

            <p className="text-sm font-medium">
              {successMessage}
            </p>
          </div>
        )}


        {/* =========================================
            PAGE ERROR MESSAGE
        ========================================= */}

        {errorMessage && (
          <div
            className="
              mb-6
              flex
              items-center
              gap-3
              px-4
              py-3
              rounded-xl
              bg-red-50
              border
              border-red-200
              text-red-700
            "
          >
            <FaTimes />

            <p className="text-sm font-medium">
              {errorMessage}
            </p>

            <button
              type="button"
              onClick={() =>
                setErrorMessage("")
              }
              className="ml-auto"
            >
              <FaTimes />
            </button>
          </div>
        )}


        {/* =========================================
            PROFILE INFORMATION
        ========================================= */}

        <section
          className="
            bg-white
            rounded-2xl
            border
            border-slate-200
            shadow-sm
            mb-6
            overflow-hidden
          "
        >

          <div
            className="
              px-5
              sm:px-6
              py-5
              border-b
              border-slate-200
              flex
              items-center
              gap-3
            "
          >

            <div
              className="
                w-10
                h-10
                rounded-xl
                bg-blue-50
                text-blue-600
                flex
                items-center
                justify-center
                flex-shrink-0
              "
            >
              <FaUser />
            </div>

            <div>

              <h2
                className="
                  text-lg
                  font-bold
                  text-slate-800
                "
              >
                Profile Information
              </h2>

              <p
                className="
                  text-sm
                  text-slate-500
                "
              >
                Manage your management account
                information
              </p>

            </div>

          </div>


          <form
            onSubmit={handleUpdateProfile}
            className="p-5 sm:p-6"
          >

            <div
              className="
                grid
                grid-cols-1
                md:grid-cols-2
                gap-5
              "
            >

              {/* Full Name */}

              <div>

                <label
                  className="
                    block
                    text-sm
                    font-semibold
                    text-slate-700
                    mb-2
                  "
                >
                  Full Name
                </label>

                <div className="relative">

                  <FaUser
                    className="
                      absolute
                      left-4
                      top-1/2
                      -translate-y-1/2
                      text-slate-400
                    "
                  />

                  <input
                    type="text"
                    value={profileName}
                    onChange={(event) => {
                      setProfileName(
                        event.target.value
                      );

                      if (errorMessage) {
                        setErrorMessage("");
                      }
                    }}
                    className="
                      w-full
                      pl-11
                      pr-4
                      py-3
                      rounded-xl
                      bg-white
                      border
                      border-slate-200
                      text-slate-800
                      outline-none
                      focus:border-blue-500
                      focus:ring-2
                      focus:ring-blue-100
                      transition
                    "
                    placeholder="Enter your full name"
                    autoComplete="name"
                  />

                </div>

              </div>


              {/* Email Address */}

              <div>

                <label
                  className="
                    block
                    text-sm
                    font-semibold
                    text-slate-700
                    mb-2
                  "
                >
                  Email Address
                </label>

                <div className="relative">

                  <FaEnvelope
                    className="
                      absolute
                      left-4
                      top-1/2
                      -translate-y-1/2
                      text-slate-400
                    "
                  />

                  <input
                    type="email"
                    value={profileEmail}
                    onChange={(event) => {
                      setProfileEmail(
                        event.target.value
                      );

                      if (errorMessage) {
                        setErrorMessage("");
                      }
                    }}
                    className="
                      w-full
                      pl-11
                      pr-4
                      py-3
                      rounded-xl
                      bg-white
                      border
                      border-slate-200
                      text-slate-800
                      outline-none
                      focus:border-blue-500
                      focus:ring-2
                      focus:ring-blue-100
                      transition
                    "
                    placeholder="Enter your email"
                    autoComplete="email"
                  />

                </div>

              </div>


              {/* Role */}

              <ProfileField
                label="Role"
                icon={<FaShieldAlt />}
                value={role}
              />


              {/* Account Status */}

              <div>

                <label
                  className="
                    block
                    text-sm
                    font-semibold
                    text-slate-700
                    mb-2
                  "
                >
                  Account Status
                </label>

                <div
                  className="
                    flex
                    items-center
                    gap-3
                    px-4
                    py-3
                    rounded-xl
                    bg-green-50
                    border
                    border-green-100
                  "
                >

                  <FaCheckCircle
                    className="text-green-500"
                  />

                  <span
                    className="
                      text-green-700
                      font-medium
                    "
                  >
                    {status}
                  </span>

                </div>

              </div>

            </div>


            {/* Save Button */}

            <div className="flex justify-end mt-6">

              <button
                type="submit"
                disabled={updatingProfile}
                className="
                  w-full
                  sm:w-auto
                  flex
                  items-center
                  justify-center
                  gap-2
                  px-6
                  py-3
                  rounded-xl
                  bg-blue-600
                  text-white
                  font-semibold
                  hover:bg-blue-700
                  transition
                  disabled:opacity-60
                  disabled:cursor-not-allowed
                "
              >

                <FaSave />

                {updatingProfile
                  ? "Saving..."
                  : "Save Changes"}

              </button>

            </div>

          </form>

        </section>


        {/* =========================================
            SECURITY
        ========================================= */}

        <section
          className="
            bg-white
            rounded-2xl
            border
            border-slate-200
            shadow-sm
            mb-6
            overflow-hidden
          "
        >

          <div
            className="
              px-5
              sm:px-6
              py-5
              border-b
              border-slate-200
              flex
              items-center
              gap-3
            "
          >

            <div
              className="
                w-10
                h-10
                rounded-xl
                bg-purple-50
                text-purple-600
                flex
                items-center
                justify-center
                flex-shrink-0
              "
            >
              <FaLock />
            </div>

            <div>

              <h2
                className="
                  text-lg
                  font-bold
                  text-slate-800
                "
              >
                Security
              </h2>

              <p
                className="
                  text-sm
                  text-slate-500
                "
              >
                Manage your account security
              </p>

            </div>

          </div>


          <div className="p-5 sm:p-6">

            <div
              className="
                flex
                flex-col
                sm:flex-row
                sm:items-center
                sm:justify-between
                gap-4
                p-4
                rounded-xl
                bg-slate-50
                border
                border-slate-200
              "
            >

              <div>

                <h3
                  className="
                    font-semibold
                    text-slate-800
                  "
                >
                  Change Password
                </h3>

                <p
                  className="
                    text-sm
                    text-slate-500
                    mt-1
                  "
                >
                  Update your management account
                  password.
                </p>

              </div>

              <button
                type="button"
                onClick={openPasswordModal}
                className="
                  w-full
                  sm:w-auto
                  px-5
                  py-2.5
                  rounded-xl
                  bg-blue-600
                  text-white
                  font-semibold
                  hover:bg-blue-700
                  transition
                "
              >
                Change Password
              </button>

            </div>

          </div>

        </section>


        {/* =========================================
            NOTIFICATION PREFERENCES
        ========================================= */}

        <section
          className="
            bg-white
            rounded-2xl
            border
            border-slate-200
            shadow-sm
            overflow-hidden
          "
        >

          <div
            className="
              px-5
              sm:px-6
              py-5
              border-b
              border-slate-200
              flex
              items-center
              gap-3
            "
          >

            <div
              className="
                w-10
                h-10
                rounded-xl
                bg-orange-50
                text-orange-500
                flex
                items-center
                justify-center
                flex-shrink-0
              "
            >
              <FaBell />
            </div>

            <div>

              <h2
                className="
                  text-lg
                  font-bold
                  text-slate-800
                "
              >
                Notification Preferences
              </h2>

              <p
                className="
                  text-sm
                  text-slate-500
                "
              >
                Manage which hospital events you
                want to receive.
              </p>

            </div>

          </div>


          <div className="p-5 sm:p-6">

            {loadingPreferences ? (
              <div
                className="
                  py-8
                  text-center
                  text-sm
                  text-slate-500
                "
              >
                Loading notification preferences...
              </div>
            ) : (
              <div className="space-y-4">

                <NotificationToggle
                  title="Appointment Notifications"
                  description="New appointments and status changes."
                  enabled={
                    notificationPreferences
                      .appointments
                  }
                  loading={
                    updatingPreference ===
                    "appointments"
                  }
                  onClick={() =>
                    handlePreferenceToggle(
                      "appointments"
                    )
                  }
                />

                <NotificationToggle
                  title="Patient Notifications"
                  description="New patient registrations."
                  enabled={
                    notificationPreferences
                      .patients
                  }
                  loading={
                    updatingPreference ===
                    "patients"
                  }
                  onClick={() =>
                    handlePreferenceToggle(
                      "patients"
                    )
                  }
                />

                <NotificationToggle
                  title="Doctor Notifications"
                  description="New doctors added to the hospital."
                  enabled={
                    notificationPreferences
                      .doctors
                  }
                  loading={
                    updatingPreference ===
                    "doctors"
                  }
                  onClick={() =>
                    handlePreferenceToggle(
                      "doctors"
                    )
                  }
                />

                <NotificationToggle
                  title="Billing & Payment Notifications"
                  description="Invoices and payment updates."
                  enabled={
                    notificationPreferences
                      .billing
                  }
                  loading={
                    updatingPreference ===
                    "billing"
                  }
                  onClick={() =>
                    handlePreferenceToggle(
                      "billing"
                    )
                  }
                />

                <NotificationToggle
                  title="Medical Record Notifications"
                  description="New and updated medical records."
                  enabled={
                    notificationPreferences
                      .medicalRecords
                  }
                  loading={
                    updatingPreference ===
                    "medicalRecords"
                  }
                  onClick={() =>
                    handlePreferenceToggle(
                      "medicalRecords"
                    )
                  }
                />

              </div>
            )}

          </div>

        </section>

      </div>


      {/* =========================================
          CHANGE PASSWORD MODAL
      ========================================= */}

      {passwordModalOpen && (
        <div
          className="
            fixed
            inset-0
            z-[100]
            flex
            items-center
            justify-center
            p-4
            bg-slate-900/50
          "
          onMouseDown={(event) => {
            if (
              event.target ===
              event.currentTarget
            ) {
              closePasswordModal();
            }
          }}
        >

          <div
            className="
              w-full
              max-w-md
              bg-white
              rounded-2xl
              shadow-2xl
              overflow-hidden
            "
          >

            {/* =====================================
                MODAL HEADER
            ===================================== */}

            <div
              className="
                px-5
                sm:px-6
                py-5
                border-b
                border-slate-200
                flex
                items-center
                justify-between
              "
            >

              <div>

                <h2
                  className="
                    text-xl
                    font-bold
                    text-slate-800
                  "
                >
                  Change Password
                </h2>

                <p
                  className="
                    text-sm
                    text-slate-500
                    mt-1
                  "
                >
                  Update your management account
                  password.
                </p>

              </div>

              <button
                type="button"
                onClick={closePasswordModal}
                disabled={changingPassword}
                className="
                  w-9
                  h-9
                  rounded-lg
                  flex
                  items-center
                  justify-center
                  text-slate-500
                  hover:bg-slate-100
                  transition
                "
              >
                <FaTimes />
              </button>

            </div>


            {/* =====================================
                PASSWORD FORM
            ===================================== */}

            <form
              onSubmit={handleChangePassword}
              className="p-5 sm:p-6"
            >

              {passwordError && (
                <div
                  className="
                    mb-5
                    flex
                    items-start
                    gap-3
                    px-4
                    py-3
                    rounded-xl
                    bg-red-50
                    border
                    border-red-200
                    text-red-700
                  "
                >

                  <FaTimes
                    className="
                      mt-0.5
                      flex-shrink-0
                    "
                  />

                  <p
                    className="
                      text-sm
                      font-medium
                    "
                  >
                    {passwordError}
                  </p>

                </div>
              )}


              <div className="space-y-5">

                <PasswordField
                  label="Current Password"
                  value={currentPassword}
                  onChange={(value) => {
                    setCurrentPassword(value);

                    if (passwordError) {
                      setPasswordError("");
                    }
                  }}
                  visible={
                    showCurrentPassword
                  }
                  onToggle={() =>
                    setShowCurrentPassword(
                      (value) => !value
                    )
                  }
                />


                <PasswordField
                  label="New Password"
                  value={newPassword}
                  onChange={(value) => {
                    setNewPassword(value);

                    if (passwordError) {
                      setPasswordError("");
                    }
                  }}
                  visible={showNewPassword}
                  onToggle={() =>
                    setShowNewPassword(
                      (value) => !value
                    )
                  }
                />


                <PasswordField
                  label="Confirm New Password"
                  value={confirmPassword}
                  onChange={(value) => {
                    setConfirmPassword(value);

                    if (passwordError) {
                      setPasswordError("");
                    }
                  }}
                  visible={
                    showConfirmPassword
                  }
                  onToggle={() =>
                    setShowConfirmPassword(
                      (value) => !value
                    )
                  }
                />

              </div>


              {/* ===================================
                  BUTTONS
              =================================== */}

              <div
                className="
                  flex
                  flex-col-reverse
                  sm:flex-row
                  gap-3
                  mt-7
                "
              >

                <button
                  type="button"
                  onClick={closePasswordModal}
                  disabled={changingPassword}
                  className="
                    w-full
                    sm:flex-1
                    px-5
                    py-3
                    rounded-xl
                    border
                    border-slate-200
                    text-slate-600
                    font-semibold
                    hover:bg-slate-50
                    transition
                    disabled:opacity-50
                  "
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={changingPassword}
                  className="
                    w-full
                    sm:flex-1
                    px-5
                    py-3
                    rounded-xl
                    bg-blue-600
                    text-white
                    font-semibold
                    hover:bg-blue-700
                    transition
                    disabled:opacity-60
                  "
                >
                  {changingPassword
                    ? "Updating..."
                    : "Update Password"}
                </button>

              </div>

            </form>

          </div>

        </div>
      )}

    </DashboardLayout>
  );
}


// =====================================================
// Profile Field
// =====================================================

function ProfileField({
  label,
  icon,
  value,
}) {
  return (
    <div>

      <label
        className="
          block
          text-sm
          font-semibold
          text-slate-700
          mb-2
        "
      >
        {label}
      </label>

      <div
        className="
          flex
          items-center
          gap-3
          px-4
          py-3
          rounded-xl
          bg-slate-50
          border
          border-slate-200
        "
      >

        <span className="text-slate-400">
          {icon}
        </span>

        <span
          className="
            text-slate-700
            truncate
          "
        >
          {value}
        </span>

      </div>

    </div>
  );
}


// =====================================================
// Notification Toggle
// =====================================================

function NotificationToggle({
  title,
  description,
  enabled,
  loading,
  onClick,
}) {
  return (
    <div
      className="
        flex
        items-center
        justify-between
        gap-4
        p-4
        rounded-xl
        border
        border-slate-200
        bg-white
      "
    >

      <div className="min-w-0">

        <p
          className="
            font-semibold
            text-slate-800
          "
        >
          {title}
        </p>

        <p
          className="
            text-sm
            text-slate-500
            mt-1
          "
        >
          {description}
        </p>

      </div>


      <button
        type="button"
        onClick={onClick}
        disabled={loading}
        aria-label={`Toggle ${title}`}
        className={`
          w-12
          h-7
          rounded-full
          relative
          flex-shrink-0
          transition
          duration-200
          ${
            enabled
              ? "bg-blue-600"
              : "bg-slate-300"
          }
          ${
            loading
              ? "opacity-60 cursor-wait"
              : "cursor-pointer"
          }
        `}
      >

        <span
          className={`
            absolute
            top-1
            w-5
            h-5
            rounded-full
            bg-white
            shadow-sm
            transition
            duration-200
            ${
              enabled
                ? "left-6"
                : "left-1"
            }
          `}
        />

      </button>

    </div>
  );
}


// =====================================================
// Password Field
// =====================================================

function PasswordField({
  label,
  value,
  onChange,
  visible,
  onToggle,
}) {
  return (
    <div>

      <label
        className="
          block
          text-sm
          font-semibold
          text-slate-700
          mb-2
        "
      >
        {label}
      </label>

      <div className="relative">

        <input
          type={
            visible
              ? "text"
              : "password"
          }
          value={value}
          onChange={(event) =>
            onChange(
              event.target.value
            )
          }
          className="
            w-full
            px-4
            py-3
            pr-12
            rounded-xl
            border
            border-slate-200
            bg-white
            text-slate-800
            outline-none
            focus:border-blue-500
            focus:ring-2
            focus:ring-blue-100
            transition
          "
          placeholder={`Enter ${label.toLowerCase()}`}
          autoComplete="new-password"
        />

        <button
          type="button"
          onClick={onToggle}
          className="
            absolute
            right-3
            top-1/2
            -translate-y-1/2
            text-slate-400
            hover:text-slate-600
          "
          aria-label={
            visible
              ? "Hide password"
              : "Show password"
          }
        >
          {visible ? (
            <FaEyeSlash />
          ) : (
            <FaEye />
          )}
        </button>

      </div>

    </div>
  );
}