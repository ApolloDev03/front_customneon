import React, { useState, useEffect } from "react";
import footerLogo from "/images/custoum_neon.jpg";
import masterCardImg from "/images/payment-icon/master.png";
import gpayImg from "/images/payment-icon/GooglePay.png";
import paypalImg from "/images/payment-icon/paypal-svgrepo-com4.png";
import stImg from "/images/payment-icon/st.png";
import { Link } from "react-router-dom";
import ChatBtn from "./chatbtn.jsx";
import { apiUrl } from "../config";
import "./Footer.css";

function Footer() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const handleSubscribe = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`${apiUrl}/SubscribeMail`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ SubscribeMail: email }),
      });
      const data = await response.json();
      if (data.status === 1) {
        setMessage("Subscribed Added Successfully!");
        setEmail(""); // Clear the input field
      } else {
        setMessage("Subscription failed. Please try again.");
      }
    } catch (error) {
      setMessage("An error occurred. Please try again.");
    }
  };

  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => {
        setMessage("");
      }, 5000); // Clear message after 5 seconds

      return () => clearTimeout(timer); // Cleanup timeout on component unmount or when message changes
    }
  }, [message]);

  return (
    <>
      <footer className="footer-section">
        <ChatBtn />
        <div className="container">
          <div className="footer-cta py-2">
            <div className="flex flex-wrap justify-center gap-12 md:gap-40 text-white  py-6">
              <div className="flex items-start gap-4 max-w-xs">
                <div className="single-cta">
                  <i className="fas fa-map-marker-alt"></i>
                  <div className="cta-text">
                    <h4>Find us</h4>
                    <span>
                      101, 1A, Paradise Industrial Park, <br /> Ahmedabad,
                      Gujarat, India
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-4 max-w-xs">
                <div className="single-cta">
                  <i className="fas fa-phone"></i>
                  <div className="cta-text">
                    <h4>Call us</h4>
                    <span>+91 9081628162</span>
                  </div>
                </div>
              </div>
              <div className="flex items-start gap-4 max-w-xs">
                <div className="single-cta">
                  <i className="far fa-envelope-open"></i>
                  <div className="cta-text">
                    <h4>Mail us</h4>
                    <span>sales@customneon.in</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="footer-content pt-5 pb-5">
            <div className="row">
              <div className="col-xl-4 col-lg-4 mb-50">
                <div className="footer-widget">
                  <div className="footer-logo">
                    <a href="/">
                      <img src={footerLogo} className="img-fluid" alt="logo" />
                    </a>
                  </div>
                  <div className="footer-text"></div>

                  <div className="footer-social-icon">
                    <span>Follow us</span>
                    <div className="flex gap-3 my-3">
                      <a href="#" className="block m-0 p-0">
                        <i className="fab fa-facebook-f facebook-bg"></i>
                      </a>
                      <a href="#" className="block m-0 p-0">
                        <i className="fab fa-twitter twitter-bg"></i>
                      </a>
                      <a href="#" className="block m-0 p-0">
                        <i className="fab fa-google-plus-g google-bg"></i>
                      </a>
                      <a href="#" className="block m-0 p-0">
                        <i className="fab fa-instagram instagram-bg"></i>
                      </a>
                    </div>
                    <div className="flex gap-3 my-3">
                      <a href="#" className="block m-0 p-0">
                        <i className="fab fa-tiktok tiktok-bg"></i>
                      </a>
                      <a href="#" className="block m-0 p-0">
                        <i className="fab fa-pinterest-p pinterest-bg"></i>
                      </a>
                      <a href="#" className="block m-0 p-0">
                        <i className="fab fa-linkedin-in linkedin-bg"></i>
                      </a>
                      <a href="#" className="block m-0 p-0">
                        <i className="fab fa-youtube youtube-bg"></i>
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-xl-4 col-lg-4 col-md-6 mb-30">
                <div className="footer-widget">
                  <div className="footer-widget-heading">
                    <h3>Useful Links</h3>
                  </div>
                  <ul className="mb-0 pl-0">
                    <li>
                      <Link to="/">Home</Link>
                    </li>
                    <li>
                      <Link to="/design-your-own">Design Your Own</Link>
                    </li>
                    <li>
                      <Link to="/faq">FAQs</Link>
                    </li>
                    <li>
                      <Link to="/our-creations">Our Creations</Link>
                    </li>

                    <li>
                      <Link to="/aboutus">About Us</Link>
                    </li>
                    <li>
                      <Link to="/get-a-quote">Get A Quote</Link>
                    </li>
                    <li>
                      <Link to="/">Blog</Link>
                    </li>
                    <li>
                      <Link to="/contactus">Contact Us</Link>
                    </li>
                  </ul>
                </div>
              </div>

              <div className="col-xl-4 col-lg-4 col-md-6 mb-50">
                <div className="footer-widget">
                  <div className="footer-widget-heading">
                    <h3>Subscribe</h3>
                  </div>
                  <div className="footer-text mb-25">
                    <p>
                      Join out list for exclusive deals.early drops and
                      members-only perks!
                    </p>
                  </div>
                  <div>
                    <form className="sub-inp" onSubmit={handleSubscribe}>
                      <input
                        className="w-100"
                        placeholder="Enter Your Email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                      <button className="sub-btn" type="submit">
                        Subscribe Now
                      </button>
                    </form>
                    {message && (
                      <p className="text-center text-white pt-2">{message}</p>
                    )}
                  </div>

                  <ul className="flex justify-center items-center  mt-3 ">
                    <li style={{ width: "60px" }}>
                      <img src={gpayImg} alt="Google Pay" />
                    </li>
                    <li style={{ width: "60px" }}>
                      <img src={paypalImg} alt="PayPal" />
                    </li>
                    <li style={{ width: "60px" }}>
                      <img src={stImg} alt="ST" />
                    </li>
                    <li style={{ width: "60px" }}>
                      <img src={masterCardImg} alt="MasterCard" />
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="copyright-area">
          <div className="container">
            <div className="row">
              <div className="col-xl-6 col-lg-6 text-center text-lg-left">
                <div className="copyright-text">
                  <p>
                    Copyright &copy; {new Date().getFullYear()}, All Rights
                    Reserved
                  </p>
                </div>
              </div>
              <div className="col-xl-6 col-lg-6 d-none d-lg-block text-right">
                <div className="footer-menu">
                  <ul className="mb-0">
                    <li>
                      <Link className="text-black" to="/privacy-policy">
                        Privacy Policy
                      </Link>
                    </li>
                    <li>
                      <Link className="text-black" to="/shipping-policy">
                        Shipping Policies
                      </Link>
                    </li>
                    <li>
                      <Link className="text-black" to="/terms-condition">
                        Terms & Conditions
                      </Link>
                    </li>
                    <li>
                      <Link className="text-black" to="/refund-return">
                        Refund & Return
                      </Link>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}

export default Footer;
