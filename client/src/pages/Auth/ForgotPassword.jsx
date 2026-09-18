import { useState } from "react";

import { Link } from "react-router-dom";

import { Mail, Sparkles } from "lucide-react";


const ForgotPassword = () => {

  const [email, setEmail] = useState("");

  const [submitted, setSubmitted] =
    useState(false);


  const handleSubmit = (e) => {

    e.preventDefault();

    setSubmitted(true);

  };


  return (

    <div className="auth-page">

      <div className="auth-card">

        <div className="auth-logo">

          <Sparkles size={28} />

        </div>


        <h1>Forgot password?</h1>

        <p>
          Enter your email and we'll help
          you reset your password.
        </p>


        {submitted ? (

          <div className="success-message">

            <Mail size={20} />

            <p>
              If an account exists with this
              email, reset instructions will
              be sent.
            </p>

          </div>

        ) : (

          <form onSubmit={handleSubmit}>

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


            <button
              className="auth-button"
              type="submit"
            >
              Send Reset Link
            </button>

          </form>

        )}


        <p className="auth-footer">

          <Link to="/login">
            Back to login
          </Link>

        </p>

      </div>

    </div>

  );

};


export default ForgotPassword;