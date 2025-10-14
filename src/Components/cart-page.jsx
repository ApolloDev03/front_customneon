import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  getCartTotal,
  removeItem,
  increceQuantity,
  decreaseQuantity,
} from "../store/cartSlice";
import { Link } from "react-router-dom";
import EmptyCartImg from "/images/empty-cart.png";
import ShippingBox from "./ShippingBox";

function CartPage() {
  const { cart, totalQuantity, totalPrice } = useSelector(
    (state) => state.allcart
  );

  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(getCartTotal());
  }, [cart, dispatch]);
console.log(cart,"carthello=================sdsfhdsfdfu")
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
                Cart
              </li>
            </ol>
          </nav>
        </div>
      </nav>

      <section className="h-100 gradient-custom">
        <div className="container py-5">
          <div className="row d-flex justify-content-center my-4">
            <div className="col-md-8">
              <div className="card mb-4">
                {cart.length > 0 && (
                  <div className="card-header py-3">
                    <h5 className="mb-0 text-black">Cart: {cart.length}</h5>
                  </div>
                )}
                <div className="card-body">
                  {cart.length > 0 ? (
                    cart.map((data) => (
                      <div className="row cartpage" key={data.pID || data.id}>
                        <div className="col-lg-3 col-md-12 mb-4 mb-lg-0">
                          <div
                            className="bg-image hover-overlay hover-zoom ripple rounded"
                            data-mdb-ripple-color="light"
                          >
                            <Link to={`/productdetail/${data.pID}`}>
                              <img
                                src={
                                  data.FirstImage
                                    ? data.FirstImage
                                    : "https://upload.wikimedia.org/wikipedia/commons/1/14/No_Image_Available.jpg"
                                }
                                className="w-100"
                                alt={data.pName || "No Image Available"}
                              />
                            </Link>
                          </div>
                        </div>
                        <div className="col-lg-5 col-md-6 mb-4 mb-lg-0">
                          <p>
                            <Link
                              className="text-black"
                              to={`/productdetail/${data.pID}`}
                            >
                              {data.pName}
                            </Link>
                          </p>
                          {data.selectedOptions &&
                            data.selectedOptions.length > 0 && (
                              <div className="selected-options">
                                {data.selectedOptions.map((option, index) => (
                                  <div key={index}>
                                    <strong>{option.optName}</strong>:
                                    {option.optPriceDiff}
                                  </div>
                                ))}
                              </div>
                            )}
                          <button
                            type="button"
                            className="btn btn-primary btn-sm me-1 mb-2 bg-main-btn"
                            title="Remove item"
                            onClick={() => dispatch(removeItem(data.pID))}
                          >
                            <i className="fas fa-trash" />
                          </button>
                        </div>
                        <div className="col-lg-4 col-md-6 mb-4 mb-lg-0">
                          <div
                            className="d-flex mb-4 justify-center"
                            style={{ maxWidth: 300 }}
                          >
                            <button
                              className="btn btn-primary px-3 me-2 bg-main-btn"
                              onClick={() =>
                                dispatch(decreaseQuantity(data.pID))
                              }
                            >
                              <i className="fas fa-minus" />
                            </button>
                            <div className="form-outline w-25">
                              <input
                                id={`quantity-{data.pID}`}
                                min={0}
                                name="quantity"
                                value={data.quantity}
                                type="number"
                                className="form-control"
                                readOnly
                              />
                            </div>
                            <button
                              className="btn btn-primary px-3 ms-2 bg-main-btn"
                              onClick={() =>
                                dispatch(increceQuantity(data.pID))
                              }
                            >
                              <i className="fas fa-plus" />
                            </button>
                          </div>
                          <p className="text-start text-md-center">
                            <strong>
                              <span className="rs-symbol">₹</span>
                              {data.dynamicPrice}
                            </strong>
                          </p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="col-12">
                      <div className="empty-cart">
                        <img src={EmptyCartImg} alt="" />
                      </div>
                      <div className="text-center">
                        <strong className="empty-cart">
                          Your Cart Is Empty
                        </strong>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
            {cart.length > 0 && (
              <div className="col-md-4">
                <div className="card mb-4">
                  <div className="card-header py-3">
                    <h5 className="mb-0">Summary</h5>
                  </div>
                  <div className="card-body">
                    <ul className="list-group list-group-flush">
                      <li className="list-group-item d-flex justify-content-between align-items-center border-0 px-0 pb-0">
                        Total Quantity
                        <span>{totalQuantity}</span>
                      </li>
                      <li className="list-group-item d-flex justify-content-between align-items-center border-0 px-0 mb-3">
                        <div>
                          <strong>Total amount</strong>
                        </div>
                        <span>
                          <strong>
                            <span className="rs-symbol">₹</span>
                            {totalPrice}
                          </strong>
                        </span>
                      </li>
                    </ul>
                    <button
                      type="button"
                      className="btn btn-primary btn-lg btn-block bg-main-btn"
                    >
                      <Link
                        to={{
                          pathname: "/checkout",
                          state: { cart, totalPrice, totalQuantity }, // Pass cart data and totalPrice
                        }}
                        className="text-white"
                      >
                        Process To Checkout
                      </Link>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
      <ShippingBox />
    </>
  );
}

export default CartPage;
