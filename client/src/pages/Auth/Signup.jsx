import { useState } from "react";

import {
  Link,
  useNavigate,
} from "react-router-dom";

import { Sparkles } from "lucide-react";

import { useAuth } from "../../context/AuthContext";


const Signup = () => {

  const navigate = useNavigate();

  const { signup } = useAuth();


  const [name, setName] = useState("");

  const [email, setEmail] = useState("");

  const [password, setPassword] =
    useState("");

  const [confirmPassword, setConfirmPassword] =
    useState("");

  const [error, setError] = useState("");

  const [loading, setLoading] = useState(false);


  const handleSubmit = async (e) => {

    e.preventDefault();

    setError("");


    if (password !== confirmPassword) {

      setError(
        "Passwords do not match"
      );

      return;

    }


    if (password.length < 6) {

      setError(
        "Password must contain at least 6 characters"
      );

      return;

    }


    setLoading(true);


    try {

      await signup(
        name,
        email,
        password
      );

      navigate("/dashboard");

    } catch (error) {

      setError(error.message);

    } finally {

      setLoading(false);

    }

  };


  return (

    <div className="auth-page">

      <div className="auth-card">

        <div className="auth-logo">

          <Sparkles size={28} />

        </div>


        <h1>Create account</h1>

        <p>
          Start using Nova AI today
        </p>


        {error && (

          <div className="auth-error">
            {error}
          </div>

        )}


        <form onSubmit={handleSubmit}>

          <div className="form-group">

            <label>Name</label>

            <input
              type="text"
              placeholder="Your name"
              value={name}
              onChange={(e) =>
                setName(e.target.value)
              }
              required
            />

          </div>


          <div className="form-group">

            <label>Email</label>

            <input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) =>
                setEmail(e.target.value)
              }
              required
            />

          </div>


          <div className="form-group">

            <label>Password</label>

            <input
              type="password"
              placeholder="Minimum 6 characters"
              value={password}
              onChange={(e) =>
                setPassword(e.target.value)
              }
              required
            />

          </div>


          <div className="form-group">

            <label>Confirm Password</label>

            <input
              type="password"
              placeholder="Confirm password"
              value={confirmPassword}
              onChange={(e) =>
                setConfirmPassword(
                  e.target.value
                )
              }
              required
            />

          </div>


          <button
            className="auth-button"
            type="submit"
            disabled={loading}
          >

            {loading
              ? "Creating account..."
              : "Create Account"}

          </button>

        </form>


        <p className="auth-footer">

          Already have an account?

          {" "}

          <Link to="/login">
            Sign in
          </Link>

        </p>

      </div>

    </div>

  );

};


export default Signup;