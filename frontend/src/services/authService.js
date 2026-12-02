import axios from "axios";
import api from "./api";

// Laravel web authentication client
const authApi = axios.create({
  baseURL: "http://localhost:8000",
  withCredentials: true,
  withXSRFToken: true,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

// Initialize Laravel CSRF protection
export const getCsrfCookie = async () => {
  await authApi.get("/sanctum/csrf-cookie");
};

// Register a new user
export const registerUser = async (userData) => {
  await getCsrfCookie();

  const response = await authApi.post("/register", userData);

  return response.data;
};

// Log in an existing user
export const loginUser = async (credentials) => {
  await getCsrfCookie();

  const response = await authApi.post("/login", credentials);

  return response.data;
};

// Log out the authenticated user
export const logoutUser = async () => {
  const response = await authApi.post("/logout");

  return response.data;
};

// Get the currently authenticated user
export const getAuthenticatedUser = async () => {
  const response = await api.get("/user");

  return response.data;
};

// Request a password reset link
export const forgotPassword = async (email) => {
  await getCsrfCookie();

  const response = await authApi.post("/forgot-password", {
    email,
  });

  return response.data;
};

// Reset the user's password
export const resetPassword = async (resetData) => {
  await getCsrfCookie();

  const response = await authApi.post("/reset-password", resetData);

  return response.data;
};

// Resend the email verification notification
export const resendVerificationEmail = async () => {
  await getCsrfCookie();

  const response = await authApi.post("/email/verification-notification");

  return response.data;
};
