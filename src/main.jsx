import React, { useEffect } from "react";
import ReactDOM from "react-dom";
import "./index.css";
import Layout from "./Layout.jsx";
import {
  RouterProvider,
  createBrowserRouter,
  useLocation,
  useNavigate,
} from "react-router-dom";
import Home from "./Components/home.jsx";
import About from "./Components/about.jsx";
import Product from "./Components/product/shop.jsx";
import ProductSearch from "./Components/product/product-search.jsx";
import Contact from "./Components/contact.jsx";
import Login from "./Components/login.jsx";
import EroorPage from "./Components/error.jsx";
import Bestsellers from "./Components/best_seller/best_seller.jsx";
import "mdb-react-ui-kit/dist/css/mdb.min.css";
import "@fortawesome/fontawesome-free/css/all.min.css";
import { store } from "./store/store.jsx";
import { Provider } from "react-redux";
import CartPage from "./Components/cart-page.jsx";
import CheckOut from "./Components/checkout.jsx";
import Productdetail from "./Components/product/productdetail.jsx";
import CustomSign from "./Components/coustmize_design/custom-neon-sign.jsx";
import Gallery from "./Components/our-creations.jsx";
import Faq from "./Components/faq.jsx";
import FaqList from "./Components/faq-list.jsx";
import FaqDetail from "./Components/faq-detail.jsx";
import CatagoryList from "./Components/product/category.jsx";
import CustoumFrom from "./Components/get-a-quote.jsx";
import ShippinPolicy from "./Components/shipping-policy.jsx";
import PrivacyPolicy from "./Components/privacy-policy.jsx";
import TermCondition from "./Components/terms-condition.jsx";
import RefundReturn from "./Components/refund-return.jsx";
import CustoumCheckout from "./Components/coustmize_design/custom-checkout.jsx";
import Seo from "./Components/seo/seo.jsx";
import Success_hdfc from "./Components/success_hdfc.jsx";
// FOR SEO USE INCULDE THIS
import { HelmetProvider } from "react-helmet-async";
// FOR SEO USE INCULDE THIS

import Success from "./Components/success.jsx";
import Failure from "./Components/failure.jsx";
import PostExample from "./Components/Postexample.jsx";
import Failed_hdfc from "./Components/failed_hdfc.jsx";
import EncryptExample from "./App.jsx";
import Test from "./Components/test.jsx";
import Thankyou from "./Components/thankyou.jsx";

const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      {
        path: "",
        element: <Home />,
      },
      {
        path: "/app",
        element: <EncryptExample />,
      },
      {
        path: "/aboutus",
        element: <About />,
      },
      {
        path: "/shop/:sectionSlug",
        element: <Product />,
      },
      {
        path: "/product-search/:sectionSlug",
        element: <ProductSearch />,
      },

      {
        path: "/category",
        element: <CatagoryList />,
      },
      {
        path: "/contactus",
        element: <Contact />,
      },
      {
        path: "/login",
        element: <Login />,
      },
      {
        path: "/cart-page",
        element: <CartPage />,
      },
      {
        path: "/checkout",
        element: <CheckOut />,
      },
      {
        path: "custom-checkout",
        element: <CustoumCheckout />,
      },

      {
        path: "/productdetail/:id",
        element: <Productdetail />,
      },
      {
        path: "/design-your-own",
        element: <CustomSign />,
      },
      {
        path: "/best_seller",
        element: <Bestsellers />,
      },
      ,
      {
        path: "/our-creations",
        element: <Gallery />,
      },
      ,
      {
        path: "/shipping-policy",
        element: <ShippinPolicy />,
      },
      ,
      {
        path: "/privacy-policy",
        element: <PrivacyPolicy />,
      },
      {
        path: "/refund-return",
        element: <RefundReturn />,
      },

      ,
      {
        path: "/terms-condition",
        element: <TermCondition />,
      },
      ,
      {
        path: "/faq",
        element: <Faq />,
      },
      {
        path: "/faq-list/:faq_cat_slug",
        element: <FaqList />,
      },
      {
        path: "/faq-detail/:faq_cat_slug",
        element: <FaqDetail />,
      },
      {
        path: "/get-a-quote",
        element: <CustoumFrom />,
      },
      {
        path: "/success",
        element: <Success />,
      },

      {
        path: "/success_hdfc/:id/:orderId/HDFC",
        element: <Success_hdfc />,
      },
      {
        path: "/failure",
        element: <Failure />,
      },
      {
        path: "/failed_hdfc/:id/:orderId/HDFC",
        element: <Failed_hdfc />,
      },
      {
        path: "/Postexample",
        element: <PostExample />,
      },
      {
        path: "/failure",
        element: <Failure />,
      },

      {
        path: "*",
        element: <EroorPage />,
      },
      {
        path: "/seo",
        element: <Seo />,
      },
      {
        path: "/test/:sectionSlug",
        element: <Test />,
      },
      {
        path: "/thankyou",
        element: <Thankyou />,
      },
    ],
  },
]);

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <HelmetProvider>
      <Provider store={store}>
        <RouterProvider router={router} />
      </Provider>
    </HelmetProvider>
  </React.StrictMode>
);
