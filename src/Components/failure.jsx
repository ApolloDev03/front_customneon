import React from "react";
import failedImg from '/images/payment_failure.png';
import { useSearchParams } from "react-router-dom";

function failure() {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get("orderId");
  return (
    <section className="section-gap ">
      <div className="payment-txt text-center border-red">
        <img src={failedImg} alt="" />
        <h1>Payment Failed</h1>
        <p>Order ID: {orderId}</p>
        <p>There was an issue with your payment. Please try again.</p>
      </div>
    </section>
  );
}

export default failure;
