import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import Login from "./pages/Auth/Login";
import Signup from "./pages/Auth/Signup";
import ForgotPassword from "./pages/Auth/ForgotPassword";

import Dashboard from "./pages/Dashboard/Dashboard";

import Chat from "./pages/Chat";

import ImageGenerator from "./pages/ImageGenerator";

import CodeGenerator from "./pages/CodeGenerator";

import EmailGenerator from "./pages/EmailGenerator";

import ProtectedRoute from "./components/common/ProtectedRoute";
 
import BlogGenerator from "./pages/BlogGenerator";

import Summarizer from "./pages/Summarizer";
import History from "./pages/History";
import Settings from "./pages/Settings";
import Pricing from "./pages/Pricing";

function App() {

  return (
    <BrowserRouter>

      <Routes>

        {/* =========================
            AUTH PAGES
        ========================= */}

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/signup"
          element={<Signup />}
        />

        <Route
          path="/forgot-password"
          element={<ForgotPassword />}
        />


        {/* =========================
            PROTECTED PAGES
        ========================= */}

        <Route element={<ProtectedRoute />}>
  <Route path="/dashboard" element={<Dashboard />} />

  <Route path="/tools/chat" element={<Chat />} />
  <Route path="/tools/image" element={<ImageGenerator />} />
  <Route path="/tools/code" element={<CodeGenerator />} />
  <Route path="/tools/email" element={<EmailGenerator />} />
  <Route path="/tools/blog" element={<BlogGenerator />} />
  <Route path="/tools/summarizer" element={<Summarizer />} />
  <Route path="/history" element={<History />} />
  <Route path="/pricing" element={<Pricing />} />

  <Route path="/settings" element={<Settings />} />
  <Route path="/profile" element={<Settings />} />
</Route>


        {/* =========================
            UNKNOWN PAGE
        ========================= */}

        <Route
          path="*"
          element={
            <Navigate
              to="/login"
              replace
            />
          }
        />

      </Routes>

    </BrowserRouter>
  );
}


export default App;