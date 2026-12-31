export const money = value => `₹${Number(value || 0).toLocaleString("en-IN")}`;
export const errorMessage = error => error.response?.data?.message || error.message || "Something went wrong";
