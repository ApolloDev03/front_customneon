import React, { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchCategories, fetchProductDetails } from "../../store/productSlice";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import {
  MDBCard,
  MDBCardBody,
  MDBCardTitle,
  MDBCardImage,
  MDBRipple,
} from "mdb-react-ui-kit";
import { Link } from "react-router-dom";

const responsiveSettings = [
  {
    breakpoint: 1024,
    settings: {
      slidesToShow: 3,
      slidesToScroll: 1,
      infinite: true,
      dots: false,
    },
  },
  {
    breakpoint: 768,
    settings: {
      slidesToShow: 2,
      slidesToScroll: 1,
      infinite: true,
      dots: false,
    },
  },
  {
    breakpoint: 480,
    settings: {
      slidesToShow: 1,
      slidesToScroll: 1,
      infinite: true,
      dots: false,
    },
  },
];

const CategoryPage = () => {
  const dispatch = useDispatch();
  const categories = useSelector((state) => state.product.categories);
  const categoryStatus = useSelector((state) => state.product.categoryStatus);
  const error = useSelector((state) => state.product.error);

  useEffect(() => {
    if (categoryStatus === "idle") {
      dispatch(fetchCategories());
    }
  }, [categoryStatus, dispatch]);

  console.log("Categories:", categories); // Debug categories
  console.log("Status:", categoryStatus); // Debug status
  console.log("Error:", error); // Debug error

  if (categoryStatus === "loading") return <div>Loading...</div>;
  if (categoryStatus === "failed") return <div>Error: {error}</div>;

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
                <Link to="#">Shop by category</Link>
              </li>
            </ol>
          </nav>
        </div>
      </nav>

      <section className="section-gap">
        <div>
          {categoryStatus === "succeeded" && categories.length === 0 && (
            <div>No Categories Found</div>
          )}
          {categoryStatus === "succeeded" && categories.length > 0 && (
            <div>
              {categories.map((category) => (
                <div className="border-b-grey" key={category.sectionID}>
                  <div className="container">
                    <div className="catagory-head">
                      <h2 className="">{category.sectionName}</h2>

                      <div className="cat-btn">
                        <Link to={`/product?sectionID=${category.sectionID}`}>View All</Link>
                      </div>
                    </div>
                    <Slider
                      dots={false}
                      infinite={true}
                      speed={500}
                      slidesToShow={4}
                      slidesToScroll={1}
                      responsive={responsiveSettings}
                    >
                      {category.productList.map((product) => (
                        <div className="container">
                          <div className="row">
                            <div className="">
                              <div key={product.pID}>
                                <MDBCard>
                                  <MDBRipple
                                    rippleColor="light"
                                    rippleTag="div"
                                    className="bg-image hover-overlay pro-img"
                                  >
                                    <MDBCardImage
                                      src={product.LargeImage}
                                      alt={product.pName}
                                    />
                                    <a>
                                      <div
                                        className="mask"
                                        style={{
                                          backgroundColor:
                                            "rgba(251, 251, 251, 0.15)",
                                        }}
                                      ></div>
                                    </a>
                                  </MDBRipple>
                                  <MDBCardBody>
                                    <MDBCardTitle>
                                      <Link
                                        to={`/productdetail/${product.pID}`}
                                      >
                                        {product.pName}
                                      </Link>
                                    </MDBCardTitle>
                                  </MDBCardBody>
                                </MDBCard>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </Slider>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
};

export default CategoryPage;
