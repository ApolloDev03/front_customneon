import React, { useState, useEffect } from "react";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { clearCart } from "../store/cartSlice";
import { apiUrl } from "../config";
import { Link, useNavigate } from "react-router-dom";
import ShippingBox from "./ShippingBox";
import CryptoJS from "crypto-js";
function Checkout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const initialFormData = {
    fullName: "",
    email: "",
    address: "",
    city: "",
    state: "",
    country: "",
    postCode: "",
    phone: "",
    shippingDetails: false,
    shippingFullName: "",
    shippingEmail: "",
    shippingAddress: "",
    shippingCity: "",
    shippingState: "",
    shippingCountry: "",
    shippingPostCode: "",
    shippingPhone: "",
    paymentMethod: "", // Default payment method
  };

  const [formData, setFormData] = useState(initialFormData);
  const [countries, setCountries] = useState([]);
  const [states, setStates] = useState({
    billing: [],
    shipping: [],
  });
  const [selectedCountryID, setSelectedCountryID] = useState(null);
  const [selectedShippingCountryID, setSelectedShippingCountryID] =
    useState(null);
  const [showBillingStateInput, setShowBillingStateInput] = useState(false);
  const [showShippingStateInput, setShowShippingStateInput] = useState(false);
  const [isLoading, setIsLoading] = useState(false); // Loading state

  const cart = useSelector((state) => state.allcart.cart);
  const totalPrice = useSelector((state) => state.allcart.totalPrice);
  const totalQuantity = useSelector((state) => state.allcart.totalQuantity);
  useEffect(() => {
    axios
      .post(`${apiUrl}/countriesStateList`)
      .then((response) => {
        if (response.data.status === 1) {
          setCountries(response.data.CountryList);
        }
      })
      .catch((error) => console.error("Error fetching countries:", error));
  }, []);

  useEffect(() => {
    if (selectedCountryID) {
      axios
        .post(`${apiUrl}/countriesStateList`, { countryID: selectedCountryID })
        .then((response) => {
          if (response.data.status === 1) {
            const availableStates = response.data.StateList;
            setStates((prevStates) => ({
              ...prevStates,
              billing: availableStates,
            }));
            setShowBillingStateInput(availableStates.length === 0);
          }
        })
        .catch((error) =>
          console.error("Error fetching billing states:", error)
        );
    }
  }, [selectedCountryID]);

  useEffect(() => {
    if (selectedShippingCountryID) {
      axios
        .post(`${apiUrl}/countriesStateList`, {
          countryID: selectedShippingCountryID,
        })
        .then((response) => {
          if (response.data.status === 1) {
            const availableStates = response.data.StateList;
            setStates((prevStates) => ({
              ...prevStates,
              shipping: availableStates,
            }));
            setShowShippingStateInput(availableStates.length === 0);
          }
        })
        .catch((error) =>
          console.error("Error fetching shipping states:", error)
        );
    }
  }, [selectedShippingCountryID]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prevState) => ({
      ...prevState,
      [name]: type === "checkbox" ? checked : value,
    }));

    if (name === "country") {
      setSelectedCountryID(value);
    } else if (name === "shippingCountry") {
      setSelectedShippingCountryID(value);
    }
  };
  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true); // Show loading state

    if (formData.paymentGateway === "razorpay") {
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        alert("Failed to load Razorpay SDK. Please try again later.");
        return;
      }
      const key = "mySecretKey123!";
      const encryptedTotal = CryptoJS.AES.encrypt(
        totalPrice.toString(),
        key
      ).toString();

      try {
        const orderData = {
          ordName: formData.fullName,
          ordAddress: formData.address,
          ordCity: formData.city,
          ordState: formData.state,
          ordZip: formData.postCode,
          ordCountry: formData.country,
          ordEmail: formData.email,
          ordPhone: formData.phone,
          ordTotal: encryptedTotal,
          ProductList: cart.map((item) => ({
            productID: item.productID,
            pID: item.pID,
            pName: item.pName,
            pPrice: item.pPrice,
            dynamicPrice: item.dynamicPrice,
            quantity: item.quantity,
            selectedOptions: item.selectedOptions,
          })),
        };

        const response = await axios.post(`${apiUrl}/checkout`, orderData);
        if (response.data.status === 1) {
          const { orderId, razorpayResponce } = response.data;

          // Razorpay selected: Open Razorpay checkout
          const razorpayKey = "rzp_test_Gj5Yx894diUcgX"; // Razorpay Key
          console.log(razorpayResponce, "razorpayResponce=======");
          const options = {
            key: razorpayKey,
            amount: razorpayResponce.amount,
            currency: razorpayResponce.currency,
            name: "Your Company Name",
            description: "Order Payment",
            order_id: razorpayResponce.order_id, // Razorpay order ID
            ordID: razorpayResponce.oid,
            handler: async function (response) {
              setIsLoading(false);

              if (
                !response.razorpay_payment_id ||
                !response.razorpay_order_id ||
                !response.razorpay_signature
              ) {
                alert("Payment failed or incomplete. Please try again.");
                return;
              }

              try {
                const paymentStatusResponse = await axios.post(
                  `${apiUrl}/getPaymentStatus`,
                  {
                    ordStatus: 1,
                    jsonResponse: response,
                    order_id: orderId,
                    razorpay_order_id: response.razorpay_order_id,
                    razorpay_payment_id: response.razorpay_payment_id,
                    razorpay_signature: response.razorpay_signature,
                    amount: totalPrice,
                    ordID: razorpayResponce.oid,
                    currency: "INR",
                    status: "completed",
                  }
                );

                if (paymentStatusResponse.data.status === 1) {
                  dispatch(clearCart());
                  setFormData(initialFormData);
                  const orderId =
                    response?.order_id || response?.razorpay_order_id;

                  setTimeout(
                    () => navigate(`/success?orderId=${orderId}`),
                    500
                  );
                } else {
                  alert("Payment Successful, but status update failed.");
                }
              } catch (error) {
                console.error("Payment status update error:", error);
                alert("Payment status update failed. Please try again.");
              }
            },
            prefill: {
              name: formData.fullName,
              email: formData.email,
              contact: formData.phone,
            },
            theme: {
              color: "#F37254",
            },
          };

          const razorpay = new window.Razorpay(options);
          razorpay.open();
          setIsLoading(false);
        } else {
          setIsLoading(false);
          console.error(
            "Error creating Razorpay order:",
            response.data.message
          );
        }
      } catch (error) {
        setIsLoading(false);
        console.error("Error during payment initialization:", error);
        alert("Something went wrong. Please try again.");
      }
    } else {
      // HDFC selected: Just show an alert (you can later integrate HDFC payment gateway if needed)
      // setIsLoading(true);
      // try {
      if (
        typeof totalPrice !== "number" ||
        isNaN(totalPrice) ||
        totalPrice <= 0
      ) {
        setIsLoading(false);
        alert("Invalid total price. Cannot proceed with HDFC payment.");
        return;
      }

      // ✅ Encryption setup
      const key = "mySecretKey123!";
      const encryptedTotal = CryptoJS.AES.encrypt(
        totalPrice.toString(),
        key
      ).toString();

      const orderData = {
        ordName: formData.fullName,
        ordAddress: formData.address,
        ordCity: formData.city,
        ordState: formData.state,
        ordZip: formData.postCode,
        ordCountry: formData.country,
        ordEmail: formData.email,
        ordPhone: formData.phone,
        ordTotal: encryptedTotal,
        ProductList: cart.map((item) => ({
          pID: item.productID,
          Text: item.pName,
          Size: 0,
          Length: 0,
          AddFlashing: 0,
          Value_indoor_Outdoor: 0,
          backingStyle: 0,
          Font: 0,
          Color: 0,
          Quantity: item.quantity,
          price: item.pPrice,
        })),
      };

      const response_hdfc = await axios.post(
        `${apiUrl}/Hdfc_checkout`,
        orderData
      );

      // console.log(response_hdfc.data);
      setIsLoading(false);

      if (
        response_hdfc.data.status === 1 &&
        response_hdfc.data.hdfcSessionData?.payment_links?.web
      ) {
        try {
          localStorage.setItem(
            "hdfcPaymentResponse",
            JSON.stringify(response_hdfc.data)
          );
        } catch (error) {
          console.error("LocalStorage error:", error);
        }

        const returnUrl =
          response_hdfc.data.hdfcSessionData.sdk_payload.payload.returnUrl;

        const redirectURL =
          response_hdfc.data.hdfcSessionData.payment_links.web;

        window.location.href = redirectURL;
      } else {
        alert("Failed to initialize HDFC payment.");
        setIsLoading(false);
      }
    }
  };

  return (
    <section className="">
      <div>
        <h2 class="main-head text-center mt-5">Order Summary</h2>
      </div>

      {isLoading && (
        <div className="loading-overlay">
          <div className="spinner"></div>
        </div>
      )}
      <div className="container">
        <div className="row justify-center  mt-5 mb-5">
          <div className="col-lg-7">
            <form className="row check-out" onSubmit={handleSubmit}>
              <h3 className="check-head">Billing Address</h3>

              <div className="col-lg-12">
                <div>
                  <label htmlFor="country">Country</label>
                  <select
                    className="w-100 con-inp"
                    name="country"
                    value={formData.country}
                    onChange={handleChange}
                  >
                    <option value="">Select Country</option>
                    {countries.map((country) => (
                      <option key={country.countryID} value={country.countryID}>
                        {country.countryName}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="col-md-6">
                <div>
                  {" "}
                  <label htmlFor="fullName">
                    Full Name <span className="text-danger">*</span>
                  </label>
                </div>
                <input
                  type="text"
                  id="fullName"
                  className="w-100 con-inp"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-md-6">
                <div>
                  {" "}
                  <label htmlFor="email">
                    Email Address <span className="text-danger">*</span>
                  </label>
                </div>
                <input
                  type="email"
                  id="email"
                  className="w-100 con-inp"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-md-12">
                <div>
                  <label htmlFor="address">
                    Address <span className="text-danger">*</span>
                  </label>
                </div>
                <input
                  type="text"
                  id="address"
                  name="address"
                  className="w-100 con-inp"
                  value={formData.address}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-md-6">
                <div>
                  {" "}
                  <label htmlFor="city">
                    City <span className="text-danger">*</span>
                  </label>
                </div>
                <input
                  type="text"
                  id="city"
                  className="w-100 con-inp"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-lg-6">
                <div>
                  <label htmlFor="state">State </label>
                  {showBillingStateInput ? (
                    <input
                      className="w-100 con-inp"
                      type="text"
                      name="state"
                      value={formData.state}
                      onChange={handleChange}
                      placeholder="Enter State"
                      required
                    />
                  ) : (
                    <select
                      className="w-100 con-inp"
                      name="state"
                      value={formData.state}
                      onChange={handleChange}
                    >
                      <option value="">Select State</option>
                      {states.billing.map((state) => (
                        <option key={state.stateID} value={state.stateID}>
                          {state.stateName}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </div>

              <div className="col-md-6">
                <div>
                  {" "}
                  <label htmlFor="postCode">
                    Post Code <span className="text-danger">*</span>
                  </label>
                </div>
                <input
                  type="text"
                  id="postCode"
                  className="w-100 con-inp"
                  name="postCode"
                  value={formData.postCode}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-md-6">
                <div>
                  {" "}
                  <label htmlFor="phone">
                    Phone <span className="text-danger">*</span>
                  </label>
                </div>
                <input
                  type="text"
                  id="phone"
                  className="w-100 con-inp"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="col-md-12">
                <div>
                  <label>
                    <input
                      type="checkbox"
                      name="shippingDetails"
                      checked={formData.shippingDetails}
                      onChange={handleChange}
                    />
                    <span className="mx-2">Ship to a different address?</span>
                  </label>
                </div>
              </div>

              {formData.shippingDetails && (
                <>
                  <div className="col-md-12">
                    <h3 className="check-head mt-4">Shipping Details</h3>
                  </div>

                  {/* Shipping Form Fields */}

                  <div className="col-lg-12">
                    <div>
                      <label htmlFor="country">Country</label>
                      <select
                        className="w-100 con-inp"
                        name="country"
                        value={formData.country}
                        onChange={handleChange}
                      >
                        <option value="">Select Country</option>
                        {countries.map((country) => (
                          <option
                            key={country.countryID}
                            value={country.countryID}
                          >
                            {country.countryName}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="col-md-6">
                    <div>
                      <label htmlFor="shippingFullName">
                        Full Name <span className="text-danger">*</span>
                      </label>
                    </div>
                    <input
                      type="text"
                      className="w-100 con-inp"
                      id="shippingFullName"
                      name="shippingFullName"
                      value={formData.shippingFullName}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="col-md-6">
                    <div>
                      {" "}
                      <label htmlFor="shippingEmail">
                        Email Address <span className="text-danger">*</span>
                      </label>
                    </div>
                    <input
                      type="email"
                      className="w-100 con-inp"
                      id="shippingEmail"
                      name="shippingEmail"
                      value={formData.shippingEmail}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="col-md-12">
                    <div>
                      {" "}
                      <label htmlFor="shippingAddress">
                        Address <span className="text-danger">*</span>
                      </label>
                    </div>
                    <input
                      type="text"
                      className="w-100 con-inp"
                      id="shippingAddress"
                      name="shippingAddress"
                      value={formData.shippingAddress}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="col-md-6">
                    <div>
                      {" "}
                      <label htmlFor="shippingCity">
                        City <span className="text-danger">*</span>
                      </label>
                    </div>
                    <input
                      type="text"
                      className="w-100 con-inp"
                      id="shippingCity"
                      name="shippingCity"
                      value={formData.shippingCity}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="col-lg-6">
                    <div>
                      <label htmlFor="state">State</label>
                      {showBillingStateInput ? (
                        <input
                          className="w-100 con-inp"
                          type="text"
                          name="state"
                          value={formData.state}
                          onChange={handleChange}
                          placeholder="Enter State"
                          required
                        />
                      ) : (
                        <select
                          className="w-100 con-inp"
                          name="state"
                          value={formData.state}
                          onChange={handleChange}
                        >
                          <option value="">Select State</option>
                          {states.billing.map((state) => (
                            <option key={state.stateID} value={state.stateID}>
                              {state.stateName}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>
                  </div>

                  <div className="col-md-6">
                    <div>
                      {" "}
                      <label htmlFor="shippingPostCode">
                        Post Code <span className="text-danger">*</span>
                      </label>
                    </div>
                    <input
                      type="text"
                      id="shippingPostCode"
                      className="w-100 con-inp"
                      name="shippingPostCode"
                      value={formData.shippingPostCode}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="col-md-6">
                    <div>
                      <label htmlFor="shippingPhone">
                        Phone <span className="text-danger">*</span>
                      </label>
                    </div>
                    <input
                      type="text"
                      id="shippingPhone"
                      className="w-100 con-inp"
                      name="shippingPhone"
                      value={formData.shippingPhone}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </>
              )}
              <div className="col-md-6">
                <div>
                  <label>
                    Payment Gateway <span className="text-danger">*</span>
                  </label>
                </div>
                <div>
                  <label className="me-3">
                    <input
                      type="radio"
                      name="paymentGateway"
                      value="hdfc"
                      checked={formData.paymentGateway === "hdfc"}
                      onChange={handleChange}
                      required
                    />{" "}
                    HDFC
                  </label>
                  <label>
                    <input
                      type="radio"
                      name="paymentGateway"
                      value="razorpay"
                      checked={formData.paymentGateway === "razorpay"}
                      onChange={handleChange}
                      required
                    />{" "}
                    Razorpay
                  </label>
                </div>
              </div>

              <div className="col-md-12 mt-4">
                <button type="submit" className="pay-btn">
                  Place Order
                </button>
              </div>
            </form>
            <div id="paypal-button-container" />
          </div>
          <div className="col-lg-5 checkout-right-bg">
            <div className="mds">
              <div>
                {cart.map((data) => (
                  <>
                    <div
                      className="d-flex gap-3 ffs cart-pro-list"
                      key={data.pID}
                    >
                      <div className="checkout-img">
                        <img src={data.FirstImage} alt="" />
                      </div>
                      <div className="checkout-text">
                        <div className="chekout-Product">
                          <Link
                            className="text-black"
                            to={`/productdetail/{data.pID}`}
                          >
                            {data.pName}
                          </Link>
                        </div>
                        <div></div>
                        <div className="checkout-price">
                          <span className="rs-symbol">₹</span>
                          {data.dynamicPrice}
                        </div>
                      </div>
                    </div>
                  </>
                ))}

                <div className="row">
                  <div className="col-lg-8">
                    <div className="mt-5">
                      <div className="d-flex justify-between">
                        <p>Total Quantity</p>
                        <p>{totalQuantity}</p>
                      </div>
                      <div className="d-flex justify-between">
                        <p>Total Price</p>
                        <p>
                          <span className="rs-symbol">₹</span>
                          {totalPrice}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <ShippingBox />
    </section>
  );
}

export default Checkout;
