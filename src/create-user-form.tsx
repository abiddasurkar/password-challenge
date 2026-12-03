import React, { useState, useEffect } from 'react';

const CreateUserForm: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState('');
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [userCreated, setUserCreated] = useState(false);

  // Password validation criteria
  const validatePassword = (pwd: string): string[] => {
    const errors: string[] = [];

    if (pwd.length < 10) {
      errors.push('Password must be at least 10 characters long');
    }
    if (pwd.length > 24) {
      errors.push('Password must be at most 24 characters long');
    }
    if (pwd.includes(' ')) {
      errors.push('Password cannot contain spaces');
    }
    if (!/\d/.test(pwd)) {
      errors.push('Password must contain at least one number');
    }
    if (!/[A-Z]/.test(pwd)) {
      errors.push('Password must contain at least one uppercase letter');
    }
    if (!/[a-z]/.test(pwd)) {
      errors.push('Password must contain at least one lowercase letter');
    }

    return errors;
  };

  // Update validation errors as user types
  useEffect(() => {
    if (password) {
      setValidationErrors(validatePassword(password));
    } else {
      setValidationErrors([]);
    }
  }, [password]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Clear previous API errors when form is resubmitted
    setApiError('');

    // Don't submit if username is blank or password is invalid
    if (!username.trim() || validationErrors.length > 0) {
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch('https://api.challenge.hennge.com/password-validation-challenge-api/001/challenge-signup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJhdWQiOlsiYWJpZGRhc3Vya2FyQGdtYWlsLmNvbSJdLCJpc3MiOiJoZW5uZ2UtYWRtaXNzaW9uLWNoYWxsZW5nZSIsInN1YiI6ImNoYWxsZW5nZSJ9.6bbFlXe9ap9X-MGrMM6F2c9yhC-p81f1tFccd7_MvQw', // Your actual token
        },
        body: JSON.stringify({
          username: username.trim(),
          password: password,
        }),
      });

      if (response.ok) {
        // Success - show success state
        setUserCreated(true);
      } else if (response.status === 401 || response.status === 403) {
        // Unauthorized
        setApiError('Not authenticated to access this resource.');
      } else if (response.status === 400 || response.status === 422) {
        // Handle validation errors
        try {
          const errorData = await response.json();
          // Check if it's a password not allowed error (based on OpenAPI spec)
          if (errorData.errors && errorData.errors.includes('not_allowed')) {
            setApiError('Sorry, the entered password is not allowed, please try a different one.');
          } else {
            setApiError('Something went wrong, please try again.');
          }
        } catch {
          setApiError('Something went wrong, please try again.');
        }
      } else {
        // Generic error (500 or other)
        setApiError('Something went wrong, please try again.');
      }
    } catch (error) {
      // Network or other errors
      setApiError('Something went wrong, please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setUserCreated(false);
    setUsername('');
    setPassword('');
    setApiError('');
    setValidationErrors([]);
  };

  const isFormValid = username.trim() && validationErrors.length === 0;

  // Success State
  if (userCreated) {
    return (
      <>
        <style>{`
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }

          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            display: flex;
            justify-content: center;
            align-items: center;
            padding: 20px;
          }

          .app-container {
            background: white;
            border-radius: 12px;
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
            padding: 40px;
            width: 100%;
            max-width: 500px;
          }

          .create-user-form h2 {
            color: #333;
            margin-bottom: 30px;
            text-align: center;
            font-size: 28px;
            font-weight: 600;
          }

          .form-group {
            margin-bottom: 20px;
          }

          .form-group label {
            display: block;
            margin-bottom: 8px;
            font-weight: 600;
            color: #555;
            font-size: 14px;
          }

          .form-group input {
            width: 100%;
            padding: 12px 16px;
            border: 2px solid #e1e5e9;
            border-radius: 8px;
            font-size: 16px;
            transition: all 0.3s ease;
            background: #fff;
          }

          .form-group input:focus {
            outline: none;
            border-color: #667eea;
            box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
          }

          .form-group input[aria-invalid="true"] {
            border-color: #e74c3c;
          }

          .validation-errors {
            background: #fdf2f2;
            border: 1px solid #f5c6c6;
            border-radius: 8px;
            padding: 16px;
            margin: 16px 0;
          }

          .validation-errors ul {
            list-style: none;
            margin: 0;
            padding: 0;
          }

          .validation-errors li {
            color: #e74c3c;
            font-size: 14px;
            margin-bottom: 8px;
            padding-left: 20px;
            position: relative;
          }

          .validation-errors li:before {
            content: "•";
            color: #e74c3c;
            font-weight: bold;
            position: absolute;
            left: 0;
          }

          .validation-errors li:last-child {
            margin-bottom: 0;
          }

          .api-error {
            background: #fdf2f2;
            border: 1px solid #f5c6c6;
            border-radius: 8px;
            padding: 16px;
            margin: 16px 0;
            color: #e74c3c;
            font-size: 14px;
            text-align: center;
            font-weight: 500;
          }

          .submit-btn {
            width: 100%;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            border: none;
            padding: 14px 24px;
            border-radius: 8px;
            font-size: 16px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s ease;
            margin-top: 20px;
          }

          .submit-btn:hover:not(:disabled) {
            transform: translateY(-2px);
            box-shadow: 0 8px 25px rgba(102, 126, 234, 0.3);
          }

          .submit-btn:disabled {
            background: #bdc3c7;
            cursor: not-allowed;
            transform: none;
            box-shadow: none;
          }

          .success-state {
            text-align: center;
            padding: 40px 20px;
          }

          .success-state h2 {
            color: #27ae60;
            font-size: 28px;
            margin-bottom: 16px;
          }

          .success-state p {
            color: #555;
            font-size: 16px;
            margin-bottom: 30px;
          }

          .success-checkmark {
            font-size: 60px;
            color: #27ae60;
            margin-bottom: 20px;
          }

          .reset-btn {
            background: transparent;
            border: 2px solid #667eea;
            color: #667eea;
            padding: 10px 20px;
            border-radius: 6px;
            cursor: pointer;
            font-size: 14px;
            transition: all 0.3s ease;
          }

          .reset-btn:hover {
            background: #667eea;
            color: white;
          }
        `}</style>
        <div className="app-container">
        <div className="success-state">
          <div className="success-checkmark">✓</div>
          <h2>Success!</h2>
          <p>User was successfully created</p>
          <button className="reset-btn" onClick={handleReset}>
            Create Another User
          </button>
        </div>
              </div>
      </>
    );
  }

  // Form State
  return (
    <>
      <style>{`
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          min-height: 100vh;
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 20px;
        }

        .app-container {
          background: white;
          border-radius: 12px;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.2);
          padding: 40px;
          width: 100%;
          max-width: 500px;
        }

        .create-user-form h2 {
          color: #333;
          margin-bottom: 30px;
          text-align: center;
          font-size: 28px;
          font-weight: 600;
        }

        .form-group {
          margin-bottom: 20px;
        }

        .form-group label {
          display: block;
          margin-bottom: 8px;
          font-weight: 600;
          color: #555;
          font-size: 14px;
        }

        .form-group input {
          width: 100%;
          padding: 12px 16px;
          border: 2px solid #e1e5e9;
          border-radius: 8px;
          font-size: 16px;
          transition: all 0.3s ease;
          background: #fff;
        }

        .form-group input:focus {
          outline: none;
          border-color: #667eea;
          box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
        }

        .form-group input[aria-invalid="true"] {
          border-color: #e74c3c;
        }

        .validation-errors {
          background: #fdf2f2;
          border: 1px solid #f5c6c6;
          border-radius: 8px;
          padding: 16px;
          margin: 16px 0;
        }

        .validation-errors ul {
          list-style: none;
          margin: 0;
          padding: 0;
        }

        .validation-errors li {
          color: #e74c3c;
          font-size: 14px;
          margin-bottom: 8px;
          padding-left: 20px;
          position: relative;
        }

        .validation-errors li:before {
          content: "•";
          color: #e74c3c;
          font-weight: bold;
          position: absolute;
          left: 0;
        }

        .validation-errors li:last-child {
          margin-bottom: 0;
        }

        .api-error {
          background: #fdf2f2;
          border: 1px solid #f5c6c6;
          border-radius: 8px;
          padding: 16px;
          margin: 16px 0;
          color: #e74c3c;
          font-size: 14px;
          text-align: center;
          font-weight: 500;
        }

        .submit-btn {
          width: 100%;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          border: none;
          padding: 14px 24px;
          border-radius: 8px;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          margin-top: 20px;
        }

        .submit-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(102, 126, 234, 0.3);
        }

        .submit-btn:disabled {
          background: #bdc3c7;
          cursor: not-allowed;
          transform: none;
          box-shadow: none;
        }

        .success-state {
          text-align: center;
          padding: 40px 20px;
        }

        .success-state h2 {
          color: #27ae60;
          font-size: 28px;
          margin-bottom: 16px;
        }

        .success-state p {
          color: #555;
          font-size: 16px;
          margin-bottom: 30px;
        }

        .success-checkmark {
          font-size: 60px;
          color: #27ae60;
          margin-bottom: 20px;
        }

        .reset-btn {
          background: transparent;
          border: 2px solid #667eea;
          color: #667eea;
          padding: 10px 20px;
          border-radius: 6px;
          cursor: pointer;
          font-size: 14px;
          transition: all 0.3s ease;
        }

        .reset-btn:hover {
          background: #667eea;
          color: white;
        }
      `}</style>
      <div className="app-container">
      <div className="create-user-form">
        <h2>Create User</h2>
        
        <form onSubmit={handleSubmit} noValidate>
          {/* Username Input */}
          <div className="form-group">
            <label htmlFor="username">
              Username
            </label>
            <input
              id="username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              aria-label="Username"
              aria-invalid={!username.trim() ? 'true' : 'false'}
              disabled={isSubmitting}
              placeholder="Enter your username"
            />
          </div>

          {/* Password Input */}
          <div className="form-group">
            <label htmlFor="password">
              Password
            </label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-label="Password"
              aria-invalid={validationErrors.length > 0 ? 'true' : 'false'}
              disabled={isSubmitting}
              placeholder="Enter your password"
            />
          </div>

          {/* Client-side Validation Errors */}
          {validationErrors.length > 0 && (
            <div className="validation-errors" role="alert">
              <ul>
                {validationErrors.map((error, index) => (
                  <li key={index}>{error}</li>
                ))}
              </ul>
            </div>
          )}

          {/* API Error Messages */}
          {apiError && (
            <div className="api-error" role="alert">
              {apiError}
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={!isFormValid || isSubmitting}
            className="submit-btn"
          >
            {isSubmitting ? 'Creating User...' : 'Create User'}
          </button>
        </form>
      </div>
    </div>
    </>
  );
};

export default CreateUserForm;