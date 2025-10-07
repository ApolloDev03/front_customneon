import React from "react";
import sucessImg from "/images/payment_success.png";
import { useSearchParams } from "react-router-dom";

function success() {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get("orderId");
  return (
    <>
      <section className="section-gap bg-slate-300">
        <div className="payment-txt text-center">
          <img src={sucessImg} alt="" />
          <h1>Payment Successful</h1>
          <p>Order ID: {orderId}</p>
          <p>Your payment was successful. Thank you for your purchase!</p>
        </div>
      </section>
    </>
  );
}

export default success;
