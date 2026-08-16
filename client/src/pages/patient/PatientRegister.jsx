import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { FaHospital } from "react-icons/fa";

import AuthLayout from "../../layouts/AuthLayout";
import InputField from "../../components/common/InputField";
import Button from "../../components/common/Button";

import { registerPatient } from "../../services/authService";

export default function PatientRegister() {
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm();

  const onSubmit = async (data) => {
    try {
      const response = await registerPatient(data);

      toast.success(response.message);

      reset();

      setTimeout(() => {
        navigate("/patient/login");
      }, 800);
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "Registration failed"
      );
    }
  };

  return (
    <AuthLayout>
      <div className="space-y-6">

        {/* Header */}
        <div className="text-center">

          <div
            className="
              w-14
              h-14
              mx-auto
              rounded-2xl
              bg-blue-600
              text-white
              flex
              items-center
              justify-center
              text-2xl
            "
          >
            <FaHospital />
          </div>

          <h2 className="mt-4 text-2xl font-bold text-slate-800">
            Create Patient Account
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Register to access the MediFlow patient portal
          </p>

        </div>

        {/* Form */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-5"
        >

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

            <InputField
              label="Full Name"
              placeholder="Enter your full name"
              register={register}
              name="fullName"
            />

            <InputField
              label="Email"
              type="email"
              placeholder="Enter your email"
              register={register}
              name="email"
            />

            <InputField
              label="Password"
              type="password"
              placeholder="Create password"
              register={register}
              name="password"
            />

            <InputField
              label="Phone Number"
              placeholder="Enter your phone number"
              register={register}
              name="phone"
            />

            <InputField
              label="Date of Birth"
              type="date"
              register={register}
              name="dateOfBirth"
            />

            <div>
              <label className="block mb-2 text-sm font-medium text-slate-700">
                Gender
              </label>

              <select
                {...register("gender")}
                className="
                  w-full
                  rounded-xl
                  border
                  border-slate-300
                  px-4
                  py-2.5
                  outline-none
                  transition
                  focus:border-blue-600
                  focus:ring-4
                  focus:ring-blue-100
                  bg-white
                "
              >
                <option value="">
                  Select Gender
                </option>

                <option value="Male">
                  Male
                </option>

                <option value="Female">
                  Female
                </option>

                <option value="Other">
                  Other
                </option>
              </select>
            </div>

            <InputField
              label="Blood Group"
              placeholder="Ex: O+"
              register={register}
              name="bloodGroup"
            />

            <InputField
              label="Address"
              placeholder="City, State"
              register={register}
              name="address"
            />

          </div>

          <Button
            type="submit"
            loading={isSubmitting}
          >
            Create Account
          </Button>

        </form>

        {/* Login */}
        <p className="text-center text-sm text-slate-500">
          Already have an account?{" "}

          <Link
            to="/patient/login"
            className="text-blue-600 font-semibold hover:underline"
          >
            Login
          </Link>
        </p>

        {/* Management Portal */}
        <div className="text-center pt-2">

          <Link
            to="/login"
            className="text-sm text-slate-500 hover:text-blue-600 transition"
          >
            Management Portal →
          </Link>

        </div>

      </div>
    </AuthLayout>
  );
}