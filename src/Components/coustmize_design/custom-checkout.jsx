import React, { useState, useEffect } from "react";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { apiUrl } from "../../config.js";
import { Link, useNavigate } from "react-router-dom";
import { useLocation } from "react-router-dom";
import ShippingBox from "../ShippingBox.jsx";

function CustoumCheckout() {
  const location = useLocation();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(true);
  const selectedDetails = location.state || {}; // Get passed state data
  const { image } = selectedDetails;

  console.log(selectedDetails, "Hello");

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
    paymentMethod: "",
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
  const [isLoading, setIsLoading] = useState(false);
  const totalPrice = useSelector((state) => state.allcart.totalPrice);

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true); // Show loading state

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
        ordTotal: selectedDetails.calculatedPrice,
        ProductList: [
          {
            Text: selectedDetails.inputText || "", // Input text
            Size: selectedDetails.selectedSize || "", // Selected size
            Length: "", // If there's a length value, update it accordingly
            AddFlashing: selectedDetails.flashingOption || "", // Flashing option
            Value_indoor_Outdoor: "", // If you have this value, set it
            backingStyle:
              selectedDetails.selectedBackingStyle?.style_name || "", // Backstyle name
            Font: selectedDetails.selectedFont || "", // Selected font
            Color: selectedDetails.selectedColor || "", // Selected color

            price: selectedDetails.calculatedPrice || "", // Price
          },
        ],
      };

      const response = await axios.post(`${apiUrl}/ordercheckout`, orderData);

      if (response.data.status === 1) {
        const { orderId, oid, amount, currency, razorpayResponce, OrderData } =
          response.data;

        const razorpayKey = "rzp_test_2RwPgdzjFdXB0m"; // Razorpay Key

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
                // dispatch(clearCart());
                setFormData(initialFormData);
                // alert("Payment Successful!");
                const orderId =
                  response?.order_id || response?.razorpay_order_id;

                setTimeout(() => navigate(`/success?orderId=${orderId}`), 500);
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
        console.error("Error creating Razorpay order:", response.data.message);
      }
    } catch (error) {
      setIsLoading(false);
      console.error("Error during payment initialization:", error);
      alert("Something went wrong. Please try again.");
    }
  };

  return (
    <>
      <div>
        <h2 class="main-head text-center mt-5">Order Summary</h2>
      </div>

      <section className="">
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
                    {" "}
                    <label htmlFor="fullName">Full Name</label>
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
                    <label htmlFor="email">Email Address</label>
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
                    <label htmlFor="address">Address</label>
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
                    <label htmlFor="city">City</label>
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
                    <label htmlFor="state">State</label>
                    {showBillingStateInput ? (
                      <input
                        className="w-100 con-inp"
                        type="text"
                        name="state"
                        value={formData.state}
                        onChange={handleChange}
                        placeholder="Enter State"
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
                    <label htmlFor="postCode">Post Code</label>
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
                    <label htmlFor="phone">Phone</label>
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
                        <label htmlFor="shippingFullName">Full Name</label>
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
                        <label htmlFor="shippingEmail">Email Address</label>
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
                        <label htmlFor="shippingAddress">Address</label>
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
                        <label htmlFor="shippingCity">City</label>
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
                        <label htmlFor="shippingPostCode">Post Code</label>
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
                        <label htmlFor="shippingPhone">Phone</label>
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

                <div className="col-md-12 mt-4">
                  <button type="submit" className="pay-btn">
                    Place Order
                  </button>
                </div>
              </form>
              <div id="paypal-button-container" />
            </div>
            <div className="col-lg-5 checkout-right-bg">
              {/* <h4 className="order-summery mb-4 text-center text-white">
                Order Summary
              </h4> */}

              <div className="w-full max-w-lg mx-auto border border-gray-300 rounded-lg">
                {/* Accordion Header */}
                <div
                  className="flex justify-between items-center  text-white px-4 py-3 cursor-pointer rounded-t-lg"
                  onClick={() => setIsOpen(!isOpen)}
                >
                  <span className="font-semibold">Product Details</span>
                  <span className="text-xl">{isOpen ? "▲" : "▼"}</span>
                </div>

                <div className="bg-white ps-relative">
                  <div className="ab-imgs">
                    {selectedDetails.selectedImage && (
                      <img
                        src={selectedDetails.selectedImage}
                        alt="Selected Product"
                        width="200"
                      />
                    )}
                  </div>
                  {image && (
                    <img
                      src={image}
                      alt="Custom Text"
                      style={{ width: "500px" }}
                    />
                  )}
                </div>

                {/* Accordion Content */}
                {isOpen && (
                  <div className="p-4 bg-gray-100 text-gray-800 space-y-2 rounded-b-lg">
                    <p>
                      <strong>Selected Font:</strong>{" "}
                      {selectedDetails.selectedFont}
                    </p>
                    <p>
                      <strong>Selected Size:</strong>{" "}
                      {selectedDetails.selectedSize}
                    </p>
                    <p>
                      <strong>Input Text:</strong> {selectedDetails.inputText}
                    </p>
                    <p>
                      <strong>Backstyle:</strong>{" "}
                      {selectedDetails.selectedBackingStyle?.style_name}
                    </p>
                    <p>
                      <strong>Backstyle Price:</strong>{" "}
                      <span className="rs-symbol">₹</span>
                      {selectedDetails.selectedBackingStyle?.price}
                    </p>
                    <p>
                      <strong>Selected Color:</strong>{" "}
                      {selectedDetails.selectedColor}
                    </p>
                    <p>
                      <strong>Flashing:</strong>{" "}
                      {selectedDetails.flashingOption}
                    </p>
                    <p>
                      <strong>Total Price</strong>{" "}
                      <span className="rs-symbol">₹</span>
                      {selectedDetails.calculatedPrice}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <ShippingBox />
    </>
  );
}

export default CustoumCheckout;
