import api from "./api";

// Update the authenticated user's profile.
export const updateProfile = async (profileData) => {
  const response = await api.put("/profile", profileData);

  return response.data;
};
