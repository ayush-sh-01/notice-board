import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import AdminDashboard from "./pages/AdminDashboard";
import StudentFeed from "./pages/StudentFeed";

// App.js is like a traffic controller
// It decides which page to show based on the URL

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/student" element={<StudentFeed />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;