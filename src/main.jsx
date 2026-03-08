import React from "react";
import ReactDOM from "react-dom/client";
import { Provider } from "react-redux";
import { BrowserRouter } from "react-router-dom";

import App from "./App.jsx";
import store from "./store/store.js";
import "./index.css";

// ✅ Import Toaster from Sonner
import { Toaster } from "sonner";

ReactDOM.createRoot(document.getElementById("root")).render(
  
    <Provider store={store}>
      <BrowserRouter>
        {/* Toaster must be rendered once globally */}
        <Toaster position="top-right" richColors />
        <App />
      </BrowserRouter>
    </Provider>
  
);
