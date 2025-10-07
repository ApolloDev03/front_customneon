import React from "react";
import failedImg from "/images/payment_failure.png";
import { useParams } from "react-router-dom";

function failed_hdfc() {
  const { id, orderId } = useParams();
  return (
    <>
      <section className="section-gap bg-slate-300">
        <div className="payment-txt text-center">
          <img src={failedImg} alt="" />
          <h1>Payment Failed</h1>
          <p>Order ID: {orderId}</p>
          <p>Your payment was Failed. Please Try Again</p>
        </div>
      </section>
    </>
  );
}

export default failed_hdfc;
