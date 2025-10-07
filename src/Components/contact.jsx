import React, { useEffect, useState } from "react";
import axios from "axios";
import useSeo from "./seo/useseo.jsx";
import { Link } from "react-router-dom";
import {
  loadCaptchaEnginge,
  LoadCanvasTemplate,
  validateCaptcha,
} from "react-simple-captcha";

function Contact() {
  useSeo("/about");
  const [user, setUser] = useState({
    strFirstName: "",
    strLastName: "",
    strMail: "",
    iPhoneNumber: "",
    strDescription: "",
    captcha: "",
  });

  const [errors, setErrors] = useState({});
  const [feedback, setFeedback] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    loadCaptchaEnginge(4);
  }, []);

  const handleInputs = (e) => {
    const { name, value } = e.target;

    if (name === "iPhoneNumber") {
      const numericValue = value.replace(/\D/g, "");
      if (numericValue.length <= 10) {
        setUser({ ...user, [name]: numericValue });
      }
    } else {
      setUser({ ...user, [name]: value });
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!user.strFirstName) newErrors.strFirstName = "First name is required";
    if (!user.strLastName) newErrors.strLastName = "Last name is required";
    if (!user.strMail) {
      newErrors.strMail = "Email address is required";
    } else if (!/\S+@\S+\.\S+/.test(user.strMail)) {
      newErrors.strMail = "Email address is invalid";
    }
    if (!user.iPhoneNumber) {
      newErrors.iPhoneNumber = "Phone number is required";
    } else if (user.iPhoneNumber.length !== 10) {
      newErrors.iPhoneNumber = "Phone number must be exactly 10 digits";
    }

    if (!validateCaptcha(user.captcha)) {
      newErrors.captcha = "Invalid CAPTCHA.";
    }

    if (!user.strDescription) newErrors.strDescription = "Message is required";
    return newErrors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const newErrors = validate();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
    } else {
      setErrors({});
      setLoading(true);
      axios
        .post("https://customneon.in/admin/api/submit_inquiry", user, {
          headers: {
            "Content-Type": "application/json",
          },
        })
        .then((response) => {
          console.log("Success:", response.data);
          setFeedback("Your form has been submitted successfully");
          setLoading(false);
          setShowModal(true);
          setUser({
            strFirstName: "",
            strLastName: "",
            strMail: "",
            iPhoneNumber: "",
            strDescription: "",
            captcha: "",
          });
          loadCaptchaEnginge(4); // Reload captcha after submission
        })
        .catch((error) => {
          console.error("Error:", error.message);
          setFeedback("Error submitting form. Please try again.");
          setLoading(false);
        });
    }
  };

  const reloadCaptcha = () => {
    loadCaptchaEnginge(4); // Reloads the captcha
  };

  const closeModal = () => {
    setShowModal(false);
    setFeedback(null);
  };

  return (
    <>
      <nav data-mdb-navbar-init className="navbar navbar-expand-lg bg-main">
        <div className="container">
          <nav aria-label="breadcrumb">
            <ol className="breadcrumb">
              <li className="breadcrumb-item">
                <Link to="/">Home</Link>
              </li>
              <li className="breadcrumb-item">
                <img src="/images/breadcrumb.png" alt="" />
              </li>
              <li className="breadcrumb-item">
                <Link to="#">Contact Us</Link>
              </li>
            </ol>
          </nav>
        </div>
      </nav>
      <section className="section-gap bg-blue-100">
        <div className="container">
          <div className="row cn-frm-clr bor-12 align-items-center sm-mb50 service-pgap">
            <div className="col-lg-6">
              <div className="contact-img">
                <img
                  className="img-fluid mx-auto"
                  src="images/contact.avif"
                  alt="Contact"
                  loading="lazy"
                />
              </div>
            </div>
            <div className="col-lg-6">
              <div>
                <form className="row" onSubmit={handleSubmit}>
                  <div className="col-12 col-md-6 col-lg-6">
                    <p className="mb-2 mt-2 font-bold">
                      <label htmlFor="strFirstName">
                        first name <span className="text-danger">*</span>
                      </label>
                    </p>
                    <input
                      className="con-inp"
                      type="text"
                      name="strFirstName"
                      value={user.strFirstName}
                      onChange={handleInputs}
                      style={{
                        border: errors.strFirstName
                          ? "1px solid red"
                          : "1px solid #ccc",
                      }}
                    />
                    {errors.strFirstName && (
                      <p style={{ color: "red" }}>{errors.strFirstName}</p>
                    )}
                  </div>
                  <div className="col-12 col-md-6 col-lg-6">
                    <p className="mb-2 mt-2 font-bold">
                      <label htmlFor="strLastName">
                        last name <span className="text-danger">*</span>
                      </label>
                    </p>
                    <input
                      className="con-inp"
                      type="text"
                      name="strLastName"
                      value={user.strLastName}
                      onChange={handleInputs}
                      style={{
                        border: errors.strLastName
                          ? "1px solid red"
                          : "1px solid #ccc",
                      }}
                    />
                    {errors.strLastName && (
                      <p style={{ color: "red" }}>{errors.strLastName}</p>
                    )}
                  </div>
                  <div className="col-12 col-md-6 col-lg-6">
                    <p className="mb-2 mt-4 font-bold">
                      <label htmlFor="strMail">
                        mail <span className="text-danger">*</span>
                      </label>
                    </p>
                    <input
                      className="con-inp"
                      name="strMail"
                      type="email"
                      value={user.strMail}
                      onChange={handleInputs}
                      style={{
                        border: errors.strMail
                          ? "1px solid red"
                          : "1px solid #ccc",
                      }}
                    />
                    {errors.strMail && (
                      <p style={{ color: "red" }}>{errors.strMail}</p>
                    )}
                  </div>
                  <div className="col-12 col-md-6 col-lg-6">
                    <p className="mb-2 mt-4 font-bold">
                      <label htmlFor="iPhoneNumber">
                        Phone Number <span className="text-danger">*</span>
                      </label>
                    </p>
                    <input
                      className="con-inp"
                      name="iPhoneNumber"
                      type="tel"
                      value={user.iPhoneNumber}
                      onChange={handleInputs}
                      style={{
                        border: errors.iPhoneNumber
                          ? "1px solid red"
                          : "1px solid #ccc",
                      }}
                    />
                    {errors.iPhoneNumber && (
                      <p style={{ color: "red" }}>{errors.iPhoneNumber}</p>
                    )}
                  </div>
                  <div className="col-lg-12">
                    <p className="mb-2 mt-4 font-bold">
                      <label htmlFor="strDescription">
                        description <span className="text-danger">*</span>
                      </label>
                    </p>
                    <textarea
                      className="con-inp"
                      name="strDescription"
                      rows="4"
                      value={user.strDescription}
                      onChange={handleInputs}
                      style={{
                        border: errors.strDescription
                          ? "1px solid red"
                          : "1px solid #ccc",
                      }}
                    ></textarea>
                    {errors.strDescription && (
                      <p style={{ color: "red" }}>{errors.strDescription}</p>
                    )}
                  </div>
                  <div className="col-lg-12">
                    <div className="single-input">
                      <LoadCanvasTemplate />
                      <div className="d-flex align-items-baseline">
                        <input
                          type="text"
                          className="w-30"
                          name="captcha"
                          placeholder="Enter Captcha"
                          value={user.captcha}
                          onChange={handleInputs}
                        />
                        <button
                          type="button"
                          onClick={reloadCaptcha}
                          className="reload-captcha-button"
                        >
                          <i className="fas fa-sync-alt text-black"></i>
                        </button>
                      </div>
                      <p>
                        {errors.captcha && (
                          <p style={{ color: "red" }}>{errors.captcha}</p>
                        )}
                      </p>
                    </div>
                  </div>
                  <div className="col-lg-12 mt-4 mb-5">
                    <button
                      className="add-cart-btn w-25"
                      type="submit"
                      disabled={loading}
                    >
                      {loading ? "Loading..." : "Submit"}
                    </button>
                  </div>
                </form>

                {feedback && <p className="feedback">{feedback}</p>}
              </div>
            </div>
          </div>
        </div>
      </section>

      {showModal && (
        <div style={modalStyle}>
          <div style={modalContentStyle}>
            <span style={closeStyle} onClick={closeModal}>
              &times;
            </span>
            <h2
              style={{
                margin: "45px 0px 0px 0px",
                textAlign: "center",
              }}
            >
              Thank You!
            </h2>
            <p
              style={{
                margin: "5px 0px 0px 0px",
                textAlign: "center",
              }}
            >
              {feedback}
            </p>
          </div>
        </div>
      )}
    </>
  );
}

const modalStyle = {
  display: "block",
  position: "fixed",
  zIndex: 1,
  left: 0,
  top: 0,
  width: "100%",
  height: "100%",
  overflow: "auto",
  backgroundColor: "rgba(0,0,0,0.4)",
};

const modalContentStyle = {
  backgroundColor: "#fefefe",
  margin: "15% auto",
  padding: "20px",
  border: "1px solid #888",
  width: "35%",
};

const closeStyle = {
  color: "#aaa",
  float: "right",
  fontSize: "28px",
  fontWeight: "bold",
  cursor: "pointer",
};

export default Contact;
