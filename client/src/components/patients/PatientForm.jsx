import { useEffect } from "react";
import { useForm } from "react-hook-form";

import InputField from "../common/InputField";
import SelectField from "../common/SelectField";
import TextAreaField from "../common/TextAreaField";
import Button from "../common/Button";

export default function PatientForm({
  onSubmit,
  loading = false,
  defaultValues = {},
}) {
  const {
    register,
    handleSubmit,
    reset,
    } = useForm();

    useEffect(() => {
    reset(defaultValues);
    }, [defaultValues, reset]);

  const submitHandler = (data) => {
    onSubmit(data);
    reset();
  };

  return (
    <form
      onSubmit={handleSubmit(submitHandler)}
      className="space-y-5"
    >
      {/* Full Name */}
      <InputField
        label="Full Name"
        name="fullName"
        placeholder="Enter full name"
        register={register}
        required
      />

      {/* Email */}
      <InputField
        label="Email"
        name="email"
        type="email"
        placeholder="Enter email"
        register={register}
        required
      />

      {/* Password */}
      <InputField
        label="Password"
        name="password"
        type="password"
        placeholder="Enter password"
        register={register}
        required
      />

      {/* Phone */}
      <InputField
        label="Phone Number"
        name="phone"
        placeholder="Enter phone number"
        register={register}
        required
      />

      {/* Date of Birth */}
      <InputField
        label="Date of Birth"
        name="dateOfBirth"
        type="date"
        register={register}
        required
      />

      {/* Gender */}
      <SelectField
        label="Gender"
        name="gender"
        register={register}
        required
        options={[
          { value: "Male", label: "Male" },
          { value: "Female", label: "Female" },
          { value: "Other", label: "Other" },
        ]}
      />

      {/* Blood Group */}
      <SelectField
        label="Blood Group"
        name="bloodGroup"
        register={register}
        options={[
          { value: "A+", label: "A+" },
          { value: "A-", label: "A-" },
          { value: "B+", label: "B+" },
          { value: "B-", label: "B-" },
          { value: "AB+", label: "AB+" },
          { value: "AB-", label: "AB-" },
          { value: "O+", label: "O+" },
          { value: "O-", label: "O-" },
        ]}
      />

      {/* Address */}
      <TextAreaField
        label="Address"
        name="address"
        register={register}
        placeholder="Enter address"
        rows={4}
        required
      />

      {/* Submit Button */}
      <Button
        type="submit"
        loading={loading}
      >
        Save Patient
      </Button>
    </form>
  );
}