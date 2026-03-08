import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  status:null , // HTTP status code (404, 500, etc.)
  title: "", // Error title
  message: "", // Detailed message
};

const errorSlice = createSlice({
  name: "error",
  initialState,
  reducers: {
    // Set a new error
    setError: (state, action) => {
      const { status, title, message } = action.payload;
      state.status = status;
      state.title = title;
      state.message = message;
    },

    // Clear error (after showing, or navigating away)
    clearError: (state) => {
      state.status = null;
      state.title = "";
      state.message = "";
    },
  },
});

// Export actions to dispatch from anywhere
export const { setError, clearError } = errorSlice.actions;

// Export reducer to add in rootReducer
export default errorSlice.reducer;
