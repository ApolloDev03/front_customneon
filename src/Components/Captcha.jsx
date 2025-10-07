import React, { useState, useEffect } from "react";
import { FaSyncAlt } from "react-icons/fa";

const Captcha = ({ onCaptchaChange }) => {
  const [captchaText, setCaptchaText] = useState("");
  const [userInput, setUserInput] = useState("");

  // Generate a random CAPTCHA string
  useEffect(() => {
    generateCaptcha();
  }, []);

  const generateCaptcha = () => {
    const randomString = Math.random()
      .toString(36)
      .substring(2, 8)
      .toUpperCase();
    setCaptchaText(randomString);
    onCaptchaChange(""); // Clear previous input
  };

  const handleInputChange = (e) => {
    setUserInput(e.target.value);
    onCaptchaChange(e.target.value);
  };

  return (
    <div style={{ marginBottom: "20px" }}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: "10px",
          width: "45%",
        }}
      >
        <div
          style={{
            padding: "10px",
            backgroundColor: "#f0f0f0",
            borderRadius: "5px",
            border: "1px solid #ccc",
            fontSize: "20px",
            fontWeight: "bold",
            letterSpacing: "5px",
            userSelect: "none",
            textAlign: "center",
            flex: 1,
            marginRight: "10px",
          }}
        >
          <div>{captchaText}</div>
        </div>
        <button
          type="button"
          onClick={generateCaptcha}
          style={{
            padding: "10px 15px",
            backgroundColor: "#211951",
            color: "#fff",
            border: "none",
            borderRadius: "5px",
            cursor: "pointer",
            fontSize: "14px",
            display: "flex",
            alignItems: "center",
            gap: "5px",
          }}
        >
          <FaSyncAlt />
        </button>
      </div>
      <input
        type="text"
        placeholder="Enter CAPTCHA"
        value={userInput}
        onChange={handleInputChange}
        style={{
          padding: "10px",
          width: "35%",
          borderRadius: "5px",
          border: "1px solid #ccc",
          fontSize: "16px",
        }}
      />
    </div>
  );
};

export default Captcha;
