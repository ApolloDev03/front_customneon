import {
  FaShippingFast,
  FaAward,
  FaClock,
  FaPlug,
  FaHome,
} from "react-icons/fa";
import { GiMaterialsScience } from "react-icons/gi";
function ShippingBox() {
  return (
    <>
      <section className="section-gap">
        <div className="container">
          <div className="row">
            <h2 class="main-head text-center mb-5">Shipping And Returns</h2>

            <div className="col-6 col-md-4 col-lg-2 ">
              <div className="shipping-box border-2 border-[#211951] p-2">
                <div className="ship-icon">
                  <FaShippingFast size={40} className="fill-slate-100" />
                </div>
                <div className="shipt-txt">
                  Ships in about 4-5 business days.
                </div>
              </div>
            </div>

            <div className="col-6 col-md-4 col-lg-2">
              <div className="shipping-box border-2 border-[#211951] p-2">
                <div className="ship-icon">
                  <FaAward size={40} className="fill-slate-100" />
                </div>
                <div className="shipt-txt">1 Year Warranty</div>
              </div>
            </div>

            <div className="col-6 col-md-4 col-lg-2">
              <div className="shipping-box border-2 border-[#211951] p-2">
                <div className="ship-icon ">
                  <FaClock size={40} className="fill-slate-100" />
                </div>
                <div className="shipt-txt">Lifespan of 50,000 hours</div>
              </div>
            </div>

            <div className="col-6 col-md-4 col-lg-2">
              <div className="shipping-box border-2 border-[#211951] p-2">
                <div className="ship-icon">
                  <FaPlug size={40} className="fill-slate-100" />
                </div>
                <div className="shipt-txt">
                  Power adapter along with necessary hardware and chain
                </div>
              </div>
            </div>

            <div className="col-6 col-md-4 col-lg-2">
              <div className="shipping-box border-2 border-[#211951] p-2">
                <div className="ship-icon">
                  <FaHome size={40} className="fill-slate-100" />
                </div>
                <div className="shipt-txt">For indoor use only</div>
              </div>
            </div>

            <div className="col-6 col-md-4 col-lg-2">
              <div className="shipping-box border-2 border-[#211951] p-2">
                <div className="ship-icon">
                  <GiMaterialsScience size={40} className="fill-slate-100" />
                </div>
                <div className="shipt-txt">ABS plastic backing</div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default ShippingBox;
