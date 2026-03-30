import { useState } from "react";
import { auth, db } from "../firebase/config";
import { signInWithEmailAndPassword } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";

function Login() {
  // useState stores values that can change
  // When email changes, React re-renders the component
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate(); // lets you go to different pages

  const handleLogin = async () => {
    if (!email || !password) {
      toast.error("Please enter email and password");
      return;
    }

    setLoading(true);

    try {
      // Step 1: Firebase checks email + password
      const userCredential = await signInWithEmailAndPassword(
        auth, email, password
      );
      const user = userCredential.user;

      // Step 2: Check user's ROLE in Firestore database
      // We go to "users" collection → find document with user's ID → get role
      const userDoc = await getDoc(doc(db, "users", user.uid));
      const role = userDoc.data().role;

      // Step 3: Send to correct page based on role
      if (role === "admin") {
        navigate("/admin");
      } else {
        navigate("/student");
      }

      toast.success("Logged in successfully!");

    } catch (error) {
      toast.error("Invalid email or password");
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <Toaster /> {/* Shows toast notifications */}

      <div className="bg-white p-8 rounded-xl shadow-md w-full max-w-md">

        {/* Header */}
        <h1 className="text-2xl font-bold text-center text-blue-600 mb-2">
          College Notice Board
        </h1>
        <p className="text-center text-gray-500 mb-6">
          Sign in to continue
        </p>

        {/* Email Input */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Email
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            className="w-full border border-gray-300 rounded-lg px-4 py-2
                       focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Password Input */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Password
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            className="w-full border border-gray-300 rounded-lg px-4 py-2
                       focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Login Button */}
        <button
          onClick={handleLogin}
          disabled={loading}
          className="w-full bg-blue-600 text-white py-2 rounded-lg
                     hover:bg-blue-700 font-semibold transition"
        >
          {loading ? "Signing in..." : "Sign In"}
        </button>

      </div>
    </div>
  );
}

export default Login;