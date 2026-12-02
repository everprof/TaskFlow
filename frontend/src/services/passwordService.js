import api from "./api";

// Update the authenticated user's password.
export const updatePassword = async (passwordData) => {
  const response = await api.put("/password", passwordData);

  return response.data;
};
