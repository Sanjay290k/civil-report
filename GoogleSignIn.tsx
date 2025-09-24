import React, { useEffect, useRef } from "react";

// Extend window type for Google API
declare global {
  interface Window {
    google: {
      accounts: {
        id: {
          initialize: (config: {
            client_id: string;
            callback: (response: any) => void;
          }) => void;
          renderButton: (element: HTMLElement | null, options: {
            theme: string;
            size: string;
            text: string;
            shape: string;
          }) => void;
        };
      };
    };
  }
}

export default function SignInPage() {
  const googleButton = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Load Google Sign-In
    if (window.google && googleButton.current) {
      window.google.accounts.id.initialize({
        client_id: "YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com", // Replace with your Google Client ID
        callback: handleGoogleResponse,
      });

      window.google.accounts.id.renderButton(googleButton.current, {
        theme: "outline",
        size: "large",
        text: "signin_with",
        shape: "rectangular",
      });
    }
  }, []);

  // Handle Google Login Response
  const handleGoogleResponse = (response: any) => {
    console.log("✅ Google ID Token:", response.credential);
    alert("Google Sign-In Success! Token in console.");
    // 👉 Send response.credential to backend for verification
  };

  // Handle Normal Sign In
  const handleFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const email = (e.target as HTMLFormElement).email.value;
    const password = (e.target as HTMLFormElement).password.value;

    console.log("📧 Email:", email, "🔑 Password:", password);
    alert("Normal Sign-In attempted (check console)");
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-100">
      <div className="bg-white p-6 rounded-lg shadow-md w-80">
        <h2 className="text-xl font-bold mb-4 text-center">
          Civil Report Issue - Sign In
        </h2>

        {/* Normal Email/Password Sign In */}
        <form className="space-y-4" onSubmit={handleFormSubmit}>
          <input
            type="email"
            name="email"
            placeholder="Email"
            className="w-full border p-2 rounded"
            required
          />
          <input
            type="password"
            name="password"
            placeholder="Password"
            className="w-full border p-2 rounded"
            required
          />
          <button
            type="submit"
            className="w-full bg-blue-600 text-white py-2 rounded"
          >
            Sign In
          </button>
        </form>

        {/* Google Sign-In Button Below */}
        <div ref={googleButton} className="mt-4 flex justify-center"></div>
      </div>
    </div>
  );
}
