import React, { useEffect, useState, useRef } from "react";
import { Link, NavLink, useNavigate, useLocation } from "react-router-dom";
import LogoImg from "/images/custoum_neon.jpg";
import CartIMG from "/images/cart.png";
import SearchIMg from "/images/search.png";
import { useDispatch, useSelector } from "react-redux";
import { getCartTotal } from "../store/cartSlice";
import { fetchCategories } from "../store/productSlice";
import axios from "axios"; // Import axios for making API calls
import "./Header.css";

function Header2() {
  const { cart } = useSelector((state) => state.allcart);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation(); // Get the current location

  useEffect(() => {
    dispatch(getCartTotal());
  }, [cart, dispatch]);

  const categories = useSelector((state) => state.product.categories);
  const categoryStatus = useSelector((state) => state.product.categoryStatus);
  const error = useSelector((state) => state.product.error);

  useEffect(() => {
    if (categoryStatus === "idle") {
      dispatch(fetchCategories());
    }
  }, [categoryStatus, dispatch]);

  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const [searchBoxOpen, setSearchBoxOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const menuToggleRef = useRef(null);

  const toggleMegaMenu = () => setMegaMenuOpen((prev) => !prev);
  const closeMegaMenu = () => setMegaMenuOpen(false);

  const handleLinkClick = () => {
    if (menuToggleRef.current) {
      menuToggleRef.current.checked = false;
    }
    closeMegaMenu();
  };

  const handleSearchIconClick = () => setSearchBoxOpen(true);
  const closeSearchBox = () => setSearchBoxOpen(false);

  const handleSearch = () => {
    if (searchTerm.trim()) {
      const searchData = searchTerm.toLowerCase().replace(/\s+/g, "-");
      navigate(`/product-search/${searchData}?searchTerm=${searchTerm}`);
      setSearchTerm("");
      closeSearchBox();
    }
  };

  const handleSearchInputChange = (e) => setSearchTerm(e.target.value);

  // New useEffect to handle route changes and API call
  useEffect(() => {
    const checkRedirect = async () => {
      const oldUrl = `${window.location.origin}${location.pathname}`; // Construct full URL
      try {
        const response = await axios.post(
          "https://customneon.in/admin/api/redirect301",
          {
            old_url: oldUrl, // Send the full URL
          }
        );

        if (response.data.status === 1 && response.data.new_url) {
          // Extract the pathname from the new_url (in case it's a full URL)
          const newUrl = new URL(response.data.new_url).pathname;
          navigate(newUrl); // Redirect to the new path
        }
      } catch (error) {
        console.error("Error checking redirect:", error);
      }
    };

    checkRedirect();
  }, [location, navigate]); // Trigger on route change

  return (
    <>
      <div className="topbar">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-lg-2 text-start">
              {searchBoxOpen ? (
                <div className="search-bar">
                  <input
                    type="text"
                    className="search-input"
                    placeholder="Search for products..."
                    value={searchTerm}
                    onChange={handleSearchInputChange}
                    onKeyPress={(e) => e.key === "Enter" && handleSearch()}
                    autoFocus
                  />
                  <i
                    className="fa fa-search search-btn"
                    onClick={handleSearch}
                  ></i>
                </div>
              ) : (
                <button className="search-icon" onClick={handleSearchIconClick}>
                  <i className="fa fa-search search-btn header-icon2"></i>
                </button>
              )}
            </div>
            <div
              className={`col-lg-10 ${searchBoxOpen ? "d-none" : ""} sm-d-none`}
            ></div>

            {/* Search Bar Moved Here */}
          </div>
        </div>
      </div>

      <nav className="bg-white">
        <div className="wrapper">
          <div className="logo">
            <Link to="/" onClick={handleLinkClick}>
              <img src={LogoImg} className="mr-3" alt="Logo" />
            </Link>
          </div>

          <input type="radio" name="slider" id="menu-btn" ref={menuToggleRef} />
          <input type="radio" name="slider" id="close-btn" />

          <ul className="nav-links mb-0">
            <label
              htmlFor="close-btn"
              className="btn close-btn"
              onClick={handleLinkClick}
            >
              <i className="fas fa-times" />
            </label>

            <li>
              <NavLink to="/aboutus" onClick={handleLinkClick}>
                About Us
              </NavLink>
            </li>
            <li>
              <div className="desktop-item" onClick={toggleMegaMenu}>
                Shop
                <i className="fas fa-chevron-down ml-2"></i>
              </div>
              <input
                type="checkbox"
                id="showMega"
                checked={megaMenuOpen}
                onChange={toggleMegaMenu}
              />
              <label htmlFor="showMega" className="mobile-item">
                Shop
              </label>
              {megaMenuOpen && (
                <div className="mega-box">
                  <div className="content">
                    {categories.length > 0 ? (
                      <>
                        <div className="row">
                          {categories.slice(0, 7).map((category) => (
                            <div className="column" key={category.sectionID}>
                              <h2>
                                <NavLink
                                  to={`/shop/${category.sectionSlug}`}
                                  onClick={handleLinkClick}
                                >
                                  {category.sectionName}
                                </NavLink>
                              </h2>
                            </div>
                          ))}
                        </div>
                        <div className="row">
                          {categories.slice(8, 14).map((category) => (
                            <div className="column" key={category.sectionID}>
                              <h2>
                                <NavLink
                                  to={`/product/${category.sectionSlug}`}
                                  onClick={handleLinkClick}
                                >
                                  {category.sectionName}
                                </NavLink>
                              </h2>
                            </div>
                          ))}
                        </div>
                        <div className="row">
                          {categories.slice(15, 19).map((category) => (
                            <div className="column" key={category.sectionID}>
                              <h2>
                                <NavLink
                                  to={`/product/${category.sectionSlug}`}
                                  onClick={handleLinkClick}
                                >
                                  {category.sectionName}
                                </NavLink>
                              </h2>
                            </div>
                          ))}
                        </div>
                      </>
                    ) : (
                      <div className="no-data">
                        <h3>Not Available</h3>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </li>

            <li>
              <NavLink to="/faq" onClick={handleLinkClick}>
                FAQ
              </NavLink>
            </li>
            <li>
              <NavLink to="/our-creations" onClick={handleLinkClick}>
                Our Creations
              </NavLink>
            </li>
            <li>
              <NavLink to="/design-your-own" onClick={handleLinkClick}>
                Design Your Own
              </NavLink>
            </li>
            <li>
              <NavLink to="/get-a-quote" onClick={handleLinkClick}>
                Get A Quote
              </NavLink>
            </li>
            <li>
              <NavLink to="/contactus" onClick={handleLinkClick}>
                Contact Us
              </NavLink>
            </li>
          </ul>

          <label htmlFor="menu-btn" className="btn menu-btn">
            <i className="fas fa-bars" />
          </label>

          {/* Cart Icon Only (Search Moved to Topbar) */}
          <div className="icons-container">
            <Link to="/cart-page" className="posi-rel">
              <img className="header-icon" src={CartIMG} alt="" />
              <span className="number">{cart.length}</span>
            </Link>
          </div>
        </div>
      </nav>
    </>
  );
}

export default Header2;
