// src/features/auth/config/formConfig.js
import { countries } from "./countries.constants";
import { User, Mail, Phone, CreditCard, Lock } from "lucide-react";

export const signupFormControls = [
  {
    name: "name",
    label: "Full Name",
    componentType: "input",
    type: "text",
    placeholder: "Enter your full name",
    icon: User,
  },
  {
    name: "email",
    label: "Email Address",
    componentType: "input",
    type: "email",
    placeholder: "Enter your email",
    icon: Mail,
  },
  {
    name: "country",
    label: "Country",
    componentType: "select",
    placeholder: "Country",
    showFlagPreview: true,
    options: countries,
  },
  {
    name: "phone",
    label: "Phone Number",
    componentType: "input",
    type: "text",
    placeholder: "Phone number",
    icon: Phone,
  },
  {
    name: "cnic",
    label: "CNIC",
    componentType: "input",
    type: "text",
    placeholder: "13503-1214450-7",
    icon: CreditCard,
  },
  {
    name: "password",
    label: "Password",
    componentType: "input",
    type: "password",
    placeholder: "Create a strong password",
    icon: Lock,
  },
  {
    name: "confirmPassword",
    label: "Confirm Password",
    componentType: "input",
    type: "password",
    placeholder: "Confirm your password",
    icon: Lock,
  },
];

export const loginFormControls = [
  {
    name: "identifier",
    label: "Email or Phone",
    componentType: "input",
    type: "text",
    placeholder: "Enter your email or phone",
    icon: Mail,
  },
  {
    name: "password",
    label: "Password",
    componentType: "input",
    type: "password",
    placeholder: "Enter your password",
    icon: Lock,
  },
];

export const forgotIdentifierControls = [
  {
    name: "identifier",
    label: "Email or Phone",
    componentType: "input",
    type: "text",
    placeholder: "Enter your registered email or phone",
    icon: Mail,
  },
];

export const forgotPhoneControls = [
  {
    name: "phone",
    label: "Registered Phone Number",
    componentType: "input",
    type: "text",
    placeholder: "+92XXXXXXXXXX",
    icon: Phone,
  },
];

export const resetPasswordControls = [
  {
    name: "newPassword",
    label: "New Password",
    componentType: "input",
    type: "password",
    placeholder: "Create a strong password",
    icon: Lock,
  },
  {
    name: "confirmNewPassword",
    label: "Confirm New Password",
    componentType: "input",
    type: "password",
    placeholder: "Confirm your new password",
    icon: Lock,
  },
];

export const updateProfileFormControls = [
  {
    name: "name",
    label: "Full Name",
    componentType: "input",
    type: "text",
    placeholder: "Enter your full name",
    icon: User,
  },
  {
    name: "email",
    label: "Email",
    componentType: "input",
    type: "email",
    placeholder: "Enter your email",
    icon: Mail,
  },
  {
    name: "phone",
    label: "Phone",
    componentType: "input",
    type: "text",
    placeholder: "Enter phone number",
    icon: Phone,
  },
];
