import React, { useState, useEffect } from "react";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { apiUrl } from "../config";
import { clearCart } from "../store/cartSlice";

function Checkout() {
  const dispatch = useDispatch();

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
    paymentMethod: "authorizeNet", // Default payment method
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

  const cart = useSelector((state) => state.allcart.cart);
  const totalPrice = useSelector((state) => state.allcart.totalPrice);
  const totalQuantity = useSelector((state) => state.allcart.totalQuantity);

  useEffect(() => {
    // Fetch countries data on component mount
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
    // Fetch states for billing address when selectedCountryID changes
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
            setShowBillingStateInput(availableStates.length === 0); // Show input if no states available
          }
        })
        .catch((error) =>
          console.error("Error fetching billing states:", error)
        );
    }
  }, [selectedCountryID]);

  useEffect(() => {
    // Fetch states for shipping address when selectedShippingCountryID changes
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
            setShowShippingStateInput(availableStates.length === 0); // Show input if no states available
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

    // Use the default payment method
    const paymentMethod = formData.paymentMethod;

    if (paymentMethod === "authorizeNet") {
      try {
        const orderData = {
          ordName: formData.fullName,
          ordAddress: formData.address,
          ordAddress2: "", // Adjust as needed
          ordCity: formData.city,
          ordState: formData.state,
          ordZip: formData.postCode,
          ordCountry: formData.country,
          ordEmail: formData.email,
          ordPhone: formData.phone,
          ordShipName: formData.shippingFullName,
          ordShipAddress: formData.shippingAddress,
          ordShipAddress2: "", // Adjust as needed
          ordShipCity: formData.shippingCity,
          ordShipState: formData.shippingState,
          ordShipZip: formData.shippingPostCode,
          ordShipCountry: formData.shippingCountry,
          ordShipPhone: formData.shippingPhone,
          ordTotal: totalPrice,
          ordDiscount: "0",
          ordDiscountText: "0",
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

        // Send order data to the backend for Authorize.net
        const response = await axios.post(`${apiUrl}/checkout`, orderData);

        if (response.data.status === 1) {
          window.location.href = response.data.razorpayURL; // Redirect to the URL provided in the response
          dispatch(clearCart());
        } else {
          dispatch(clearCart());
          console.error("Error creating order:", response.data.message);
          throw new Error(response.data.message);
        }
      } catch (error) {
        console.error("Error during order creation:", error);
        // Optionally, handle the error (e.g., show an error message to the user)
      }
      return; // Prevent further execution
    }
  };

  return (
    <>
      <nav className="navbar navbar-expand-lg bg-main">
        <div className="container">
          <nav aria-label="breadcrumb">
            <ol className="breadcrumb">
              <li className="breadcrumb-item">
                <Link to="/">Home</Link>
              </li>
              <li className="breadcrumb-item">
                <img src="/images/breadcrumb.png" alt="" />
              </li>
              <li className="breadcrumb-item text-white" aria-current="page">
                Checkout
              </li>
            </ol>
          </nav>
        </div>
      </nav>

      <section className="">
        <div className="container">
          <div className="row justify-center">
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
                        type="text"
                        className="w-100 con-inp"
                        name="state"
                        value={formData.state}
                        onChange={handleChange}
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

                {/* Shipping Address */}
                <div className="col-lg-12">
                  <label>
                    <input
                      type="checkbox"
                      name="shippingDetails"
                      checked={formData.shippingDetails}
                      onChange={handleChange}
                    />
                    Shipping address is different
                  </label>
                </div>

                {formData.shippingDetails && (
                  <>
                    <h3 className="check-head">Shipping Address</h3>

                    <div className="col-lg-12">
                      <label htmlFor="shippingCountry">Country</label>
                      <select
                        className="w-100 con-inp"
                        name="shippingCountry"
                        value={formData.shippingCountry}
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

                    <div className="col-md-6">
                      <div>
                        {" "}
                        <label htmlFor="shippingFullName">Full Name</label>
                      </div>
                      <input
                        type="text"
                        id="shippingFullName"
                        className="w-100 con-inp"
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
                        id="shippingEmail"
                        className="w-100 con-inp"
                        name="shippingEmail"
                        value={formData.shippingEmail}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="col-md-12">
                      <div>
                        <label htmlFor="shippingAddress">Address</label>
                      </div>
                      <input
                        type="text"
                        id="shippingAddress"
                        name="shippingAddress"
                        className="w-100 con-inp"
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
                        id="shippingCity"
                        className="w-100 con-inp"
                        name="shippingCity"
                        value={formData.shippingCity}
                        onChange={handleChange}
                        required
                      />
                    </div>

                    <div className="col-lg-6">
                      <div>
                        <label htmlFor="shippingState">State</label>
                        {showShippingStateInput ? (
                          <input
                            type="text"
                            className="w-100 con-inp"
                            name="shippingState"
                            value={formData.shippingState}
                            onChange={handleChange}
                            required
                          />
                        ) : (
                          <select
                            className="w-100 con-inp"
                            name="shippingState"
                            value={formData.shippingState}
                            onChange={handleChange}
                          >
                            <option value="">Select State</option>
                            {states.shipping.map((state) => (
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

                <div className="col-lg-12">
                  <button
                    type="submit"
                    className="btn w-100 btn btn-primary btn-lg btn-block bg-nre-btn"
                  >
                    Place Order
                  </button>
                </div>
              </form>
            </div>
            <div className="col-lg-5 checkout-right-bg">
              <h4 className="order-summery">Order Summary</h4>
              <div>
                <div>
                  {cart.map((data) => (
                    <>
                      <div
                        className="d-flex gap-3 cart-pro-list"
                        key={data.pID}
                      >
                        <div className="checkout-img">
                          <img src={data.LargeImage} alt="" />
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
                          <p>{totalPrice}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default Checkout;
