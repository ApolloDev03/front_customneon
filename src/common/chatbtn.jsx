import React, { useState, useEffect } from "react";
import "./ContactButton.css";

const ContactButton = () => {
  const [isActive, setIsActive] = useState(false);

  const toggleActive = () => {
    setIsActive(!isActive);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest(".ws-contact-icon")) {
        setIsActive(false);
      }
    };

    document.addEventListener("mouseup", handleClickOutside);
    return () => {
      document.removeEventListener("mouseup", handleClickOutside);
    };
  }, []);

  return (
    <div>
      <div className="ws-contact">
        <a
          href="tel:0973529090"
          title="Call me"
          className={`ws-contact-icon call ${isActive ? "is-active" : ""}`}
        ></a>
        <a
          href="https://www.pinterest.com/Custom_Neon_India/"
          title="Send mail"
          className={`ws-contact-icon mail ${isActive ? "is-active" : ""}`}
        ></a>
        <a
          href="https://www.facebook.com/WebSeoVietNam"
          title="Fanpage Facebook"
          className={`ws-contact-icon facebook ${isActive ? "is-active" : ""}`}
          target="_blank"
          rel="noopener noreferrer"
        ></a>
        <a
          href="https://www.instagram.com/customneon.in"
          title="Inbox to me"
          className={`ws-contact-icon message ${isActive ? "is-active" : ""}`}
          target="_blank"
          rel="noopener noreferrer"
        ></a>

        <button>
          <img
            className="ws-contact-icon btnn"
            title="Contact Info"
            onClick={toggleActive}
            src="/images/chat.png"
            alt=""
          />
        </button>
      </div>
    </div>
  );
};

export default ContactButton;
