import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./auth/AuthContext";
import PrivateRoute from "./auth/PrivateRoute";

// import Login from "./pages/Login";
// import Register from "./pages/Register";
import AuthPage from "./pages/AuthPage";
import Events from "./pages/Events";
import AdminDashboard from "./pages/AdminDashboard";
import MyEvents from "./pages/MyEvents";
import OAuth2Redirect from "./pages/OAuth2Redirect";

function App() {
  return (
    <AuthProvider>      
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<AuthPage />} />
          <Route path="/events" element={<PrivateRoute><Events /></PrivateRoute>} />
          <Route path="/my-events" element={<PrivateRoute><MyEvents /></PrivateRoute>} />
          <Route path="/admin" element={<PrivateRoute><AdminDashboard /></PrivateRoute>} />
          <Route path="/oauth2/redirect" element={<OAuth2Redirect />} />          
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
