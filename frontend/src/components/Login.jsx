import { useState } from "react";
import axios from "axios";

export default function Login({ onClose }) {
  const [form, setForm] = useState({
    email: "",
    password: ""
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      const res = await axios.post(
        "http://localhost:5000/login",
        form
      );

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));

      alert("Login successful!");

      if (onClose) onClose();

      window.location.reload();
    } catch (err) {
      console.log(err);
      alert(
        err.response?.data?.error || "Login failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="glass w-full max-w-md rounded-3xl border border-white/10 overflow-hidden">
        
        {/* HEADER */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-white/10">
          <div>
            <h2 className="text-2xl font-bold text-white">
              Welcome Back
            </h2>

            <p className="text-white/60 text-sm mt-1">
              Login to Lost & Found
            </p>
          </div>

          <button
            onClick={onClose}
            className="text-white/60 hover:text-white text-2xl"
          >
            ×
          </button>
        </div>

        {/* FORM */}
        <form
          onSubmit={handleLogin}
          className="p-6 space-y-5"
        >
          <div>
            <label className="text-white/80 text-sm block mb-2">
              Email
            </label>

            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              required
              placeholder="Enter your email"
              className="w-full rounded-2xl bg-[#081028] border border-white/10 px-4 py-3 text-white outline-none"
            />
          </div>

          <div>
            <label className="text-white/80 text-sm block mb-2">
              Password
            </label>

            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              required
              placeholder="Enter your password"
              className="w-full rounded-2xl bg-[#081028] border border-white/10 px-4 py-3 text-white outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-2xl bg-cyan-500 hover:bg-cyan-400 text-black font-bold transition"
          >
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>
      </div>
    </div>
  );
}