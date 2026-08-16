import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import {
  FaEye,
  FaEyeSlash,
} from "react-icons/fa";

import AuthLayout from "../../layouts/AuthLayout";
import InputField from "../../components/common/InputField";
import Button from "../../components/common/Button";

import { loginManagement } from "../../services/authService";

export default function Login() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] =
    useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { isSubmitting },
  } = useForm();

  const onSubmit = async (data) => {
    try {
      const response = await loginManagement(data);

      // =====================================================
      // Clear other portal sessions
      // =====================================================

      localStorage.removeItem("patientToken");
      localStorage.removeItem("patient");

      localStorage.removeItem("doctorToken");
      localStorage.removeItem("doctor");

      // =====================================================
      // Save Management session
      // =====================================================

      localStorage.setItem(
        "managementToken",
        response.token
      );

      localStorage.setItem(
        "managementUser",
        JSON.stringify(response.user)
      );

      toast.success(
        response.message ||
          "Management login successful"
      );

      setTimeout(() => {
        navigate("/dashboard", {
          replace: true,
        });
      }, 700);

    } catch (error) {
      console.error(
        "Management login error:",
        error
      );

      toast.error(
        error.response?.data?.message ||
          "Login failed"
      );
    }
  };

  return (
    <AuthLayout>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-4"
      >

        {/* =====================================================
            LOGIN HEADER
        ===================================================== */}

        <div className="text-center mb-4">

          <h2 className="text-3xl font-bold text-slate-800">
            Management Portal
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Sign in to access the management dashboard
          </p>

        </div>

        {/* =====================================================
            EMAIL
        ===================================================== */}

        <InputField
          label="Email"
          type="email"
          placeholder="Enter your email"
          register={register}
          name="email"
        />

        {/* =====================================================
            PASSWORD
        ===================================================== */}

        <div>

          <label className="block mb-1.5 text-sm font-medium text-slate-700">
            Password
          </label>

          <div className="relative">

            <input
              type={
                showPassword
                  ? "text"
                  : "password"
              }
              placeholder="Enter your password"
              {...register("password")}
              className="
                w-full
                rounded-xl
                border
                border-slate-300
                px-4
                py-2.5
                pr-12
                outline-none
                transition
                focus:border-blue-600
                focus:ring-4
                focus:ring-blue-100
              "
            />

            <button
              type="button"
              onClick={() =>
                setShowPassword(
                  (prev) => !prev
                )
              }
              className="
                absolute
                right-4
                top-1/2
                -translate-y-1/2
                text-slate-500
                hover:text-blue-600
                transition
              "
            >
              {showPassword ? (
                <FaEyeSlash />
              ) : (
                <FaEye />
              )}
            </button>

          </div>

        </div>

        {/* =====================================================
            OPTIONS
        ===================================================== */}

        <div className="flex items-center justify-between text-sm">

          <label className="flex items-center gap-2 text-slate-600">

            <input
              type="checkbox"
              className="rounded"
            />

            Remember Me

          </label>

          <button
            type="button"
            className="
              text-blue-600
              hover:underline
            "
          >
            Forgot Password?
          </button>

        </div>

        {/* =====================================================
            DEMO CREDENTIALS
        ===================================================== */}

        <button
          type="button"
          onClick={() => {
            setValue(
              "email",
              "admin.demo@mediflow.demo"
            );

            setValue(
              "password",
              "Admin@123"
            );

            toast.success(
              "Demo management credentials filled"
            );
          }}
          className="
            w-full
            rounded-xl
            border
            border-blue-200
            bg-blue-50
            px-4
            py-2.5
            text-sm
            font-semibold
            text-blue-700
            hover:bg-blue-100
            transition
          "
        >
          🎯 Use Demo Credentials
        </button>

        {/* =====================================================
            LOGIN
        ===================================================== */}

        <Button
          type="submit"
          loading={isSubmitting}
          className="w-full"
        >
          Login
        </Button>

        {/* =====================================================
            CREATE ACCOUNT
        ===================================================== */}

        <p className="text-center text-sm text-slate-500 pt-1">

          Don't have an account?{" "}

          <Link
            to="/register"
            className="
              text-blue-600
              font-semibold
              hover:underline
            "
          >
            Create Account
          </Link>

        </p>

        {/* =====================================================
            PORTAL LINKS
        ===================================================== */}

        <div className="flex items-center justify-center gap-4 text-sm pt-1">

          <Link
            to="/patient/login"
            className="
              text-slate-500
              hover:text-blue-600
              transition
            "
          >
            Patient Login
          </Link>

          <span className="text-slate-300">
            |
          </span>

          <Link
            to="/doctor/login"
            className="
              text-slate-500
              hover:text-blue-600
              transition
            "
          >
            Doctor Login
          </Link>

        </div>

      </form>

    </AuthLayout>
  );
}