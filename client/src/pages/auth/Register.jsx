import { useForm } from "react-hook-form";
import { toast } from "react-hot-toast";
import { useNavigate } from "react-router-dom";

import AuthLayout from "../../layouts/AuthLayout";
import InputField from "../../components/common/InputField";
import Button from "../../components/common/Button";

import {
  registerManagement,
} from "../../services/authService";

export default function Register() {
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    reset,
    formState: {
      isSubmitting,
    },
  } = useForm();

  const onSubmit = async (data) => {
    try {
      const managementData = {
        name: data.name,
        email: data.email,
        password: data.password,
        role: "Admin",
      };

      const response =
        await registerManagement(
          managementData
        );

      toast.success(
        response.message ||
          "Management account created successfully"
      );

      reset();

      setTimeout(() => {
        navigate("/login");
      }, 1000);
    } catch (error) {
      console.error(
        "Management registration error:",
        error
      );

      toast.error(
        error.response?.data?.message ||
          "Failed to create management account"
      );
    }
  };

  return (
    <AuthLayout>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-5"
      >
        {/* Name */}

        <InputField
          label="Full Name"
          placeholder="Enter your full name"
          register={register}
          name="name"
        />

        {/* Email */}

        <InputField
          label="Email"
          placeholder="Enter your management email"
          register={register}
          name="email"
        />

        {/* Password */}

        <InputField
          label="Password"
          type="password"
          placeholder="Create password"
          register={register}
          name="password"
        />

        {/* Account Information */}

        <div
          className="
            rounded-xl
            bg-blue-50
            border
            border-blue-100
            p-4
          "
        >
          <p className="text-sm font-semibold text-blue-800">
            Management Account
          </p>

          <p className="mt-1 text-xs text-blue-600">
            This account will be created as an
            Administrator.
          </p>
        </div>

        {/* Create Account */}

        <Button
          type="submit"
          loading={isSubmitting}
        >
          Create Management Account
        </Button>
      </form>
    </AuthLayout>
  );
}