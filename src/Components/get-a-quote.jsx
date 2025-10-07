// src/components/CustomForm.jsx
import React, {
  useState,
  useEffect,
  useMemo,
  useRef,
  useCallback,
  forwardRef,
  useImperativeHandle,
} from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiUrl } from "../config";

/* ── Inline chevrons (tiny, no extra deps) ─────────────────────────────── */
const IconChevronUp = (props) => (
  <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" {...props}>
    <path d="M7 14l5-5 5 5" fill="none" stroke="currentColor" strokeWidth="2" />
  </svg>
);
const IconChevronDown = (props) => (
  <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" {...props}>
    <path d="M7 10l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2" />
  </svg>
);
const IconChevronLeft = (props) => (
  <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" {...props}>
    <path
      d="M15 18l-6-6 6-6"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    />
  </svg>
);
const IconChevronRight = (props) => (
  <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true" {...props}>
    <path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" />
  </svg>
);

/* ── Tiny UA sniffer (lightweight) ─────────────────────────────────────── */
function detectDevice() {
  const ua = navigator.userAgent;
  const isMobile = /Mobi|Android/i.test(ua);
  const isTablet = /iPad|Tablet/i.test(ua);
  let browser = "Unknown";
  if (/Edg\//.test(ua)) browser = "Edge";
  else if (/OPR\//.test(ua)) browser = "Opera";
  else if (/Chrome\//.test(ua)) browser = "Chrome";
  else if (/Safari\//.test(ua)) browser = "Safari";
  else if (/Firefox\//.test(ua)) browser = "Firefox";

  return {
    deviceName: isMobile ? "Mobile" : isTablet ? "Tablet" : "Desktop",
    browser,
    os: /Win/i.test(ua)
      ? "Windows"
      : /Mac OS X/i.test(ua)
      ? "macOS"
      : /Linux/i.test(ua)
      ? "Linux"
      : "Unknown",
  };
}

/* ── Local CAPTCHA (no deps) ───────────────────────────────────────────── */
const Captcha = forwardRef(function Captcha(
  { onNewCode, width = 180, height = 50 },
  ref
) {
  const canvasRef = useRef(null);

  const makeCode = useCallback(() => {
    // avoid confusable chars
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let s = "";
    for (let i = 0; i < 6; i++)
      s += chars[Math.floor(Math.random() * chars.length)];
    return s;
  }, []);

  const draw = useCallback((code) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;

    // background
    ctx.fillStyle = "#f4f5f7";
    ctx.fillRect(0, 0, w, h);

    // noise lines
    for (let i = 0; i < 6; i++) {
      ctx.strokeStyle = `rgba(0,0,0,${0.12 + Math.random() * 0.18})`;
      ctx.beginPath();
      ctx.moveTo(Math.random() * w, Math.random() * h);
      ctx.lineTo(Math.random() * w, Math.random() * h);
      ctx.stroke();
    }

    // dots
    for (let i = 0; i < 40; i++) {
      ctx.fillStyle = `rgba(0,0,0,${0.05 + Math.random() * 0.2})`;
      ctx.beginPath();
      ctx.arc(
        Math.random() * w,
        Math.random() * h,
        Math.random() * 1.5 + 0.5,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }

    // text
    const gap = w / (code.length + 1);
    for (let i = 0; i < code.length; i++) {
      const ch = code[i];
      const fontSize = 22 + Math.floor(Math.random() * 10);
      const angle = (Math.random() - 0.5) * 0.6;

      ctx.save();
      ctx.translate(gap * (i + 1), h / 2);
      ctx.rotate(angle);
      ctx.font = `bold ${fontSize}px Roboto, system-ui, -apple-system, Segoe UI, Arial`;
      ctx.fillStyle = "#1d2734";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(ch, 0, 0);
      ctx.restore();
    }
  }, []);

  const regenerate = useCallback(() => {
    const code = makeCode();
    onNewCode?.(code);
    draw(code);
  }, [draw, makeCode, onNewCode]);

  useImperativeHandle(ref, () => ({ regenerate }), [regenerate]);

  useEffect(() => {
    regenerate();
  }, [regenerate]);

  return (
    <canvas
      ref={canvasRef}
      width={width}
      height={height}
      role="img"
      aria-label="CAPTCHA image"
      style={{ display: "block", background: "#f4f5f7", borderRadius: 6 }}
    />
  );
});

function CustomForm() {
  /* ── Client info (IP, device, browser) gathered at page load ─────────── */
  const [clientInfo, setClientInfo] = useState({
    ip_address: "Pending",
    deviceName: "",
    browser: "",
  });

  useEffect(() => {
    const dev = detectDevice();
    setClientInfo((prev) => ({
      ...prev,
      deviceName: dev.deviceName,
      browser: dev.browser,
    }));

    const ac = new AbortController();
    (async () => {
      try {
        const r = await fetch("https://api64.ipify.org?format=json", {
          signal: ac.signal,
        });
        const d = await r.json();
        setClientInfo((prev) => ({
          ...prev,
          ip_address: d?.ip || "Unknown IP",
        }));
      } catch {
        setClientInfo((prev) => ({ ...prev, ip_address: "Unknown IP" }));
      }
    })();

    return () => ac.abort();
  }, []);

  const [formData, setFormData] = useState({
    fullName: "",
    phoneNumber: "",
    email: "",
    signType: "",
    signSize: "",
    signText: "",
    color: [],
    font: "",
    fontFamily: "",
    promoCode: "",
    image: null,
    specialInstructions: "",
    city: "",
    state: "",
    address: "",
    pincode: "",
    captcha: "",
  });
  const navigate = useNavigate();
  // current captcha secret
  const [captchaCode, setCaptchaCode] = useState("");
  const captchaRef = useRef(null);

  /* UI toggles */
  const [showFontPanel, setShowFontPanel] = useState(false);
  const toggleFontPanel = () => setShowFontPanel((v) => !v);

  /* lists + ui state */
  const [sizes, setSizes] = useState([]);
  const [colors, setColors] = useState([]);
  const [errors, setErrors] = useState({});
  const [fontsGrouped, setFontsGrouped] = useState({});
  const [popupMessage, setPopupMessage] = useState("");
  const [showPopup, setShowPopup] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const closePopup = () => setShowPopup(false);

  /* Helpers */
  const sanitizeHex = (code = "") => {
    let hex = (code || "").toString().trim();
    if (!hex) return "#cccccc";
    if (hex[0] === "#") hex = hex.slice(1);
    if (hex.length === 3)
      hex = hex
        .split("")
        .map((c) => c + c)
        .join("");
    return `#${hex.substring(0, 6)}`;
  };



  /* Fonts list */
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`${apiUrl}/font_list`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ param1: "value1", param2: "value2" }),
        });
        const data = await res.json();
        if (data.status === 1) {
          const grouped = data.List.reduce((acc, f) => {
            const gid = f.iFontGroupId ?? "Default";
            (acc[gid] ||= []).push(f);
            return acc;
          }, {});
          setFontsGrouped(grouped);
        }
      } catch (e) {
        console.error("Error fetching fonts:", e);
      }
    })();
  }, []);

  const fontsFlat = useMemo(
    () => Object.values(fontsGrouped).flat(),
    [fontsGrouped]
  );

  const handleFontSelect = (fontObj) => {
    setFormData((prev) => ({
      ...prev,
      font: fontObj.fontName,
      fontFamily: fontObj.fontFamily || fontObj.fontName || "inherit",
    }));
  };

  /* Size/Color lists — call AFTER IP is known (or fails) so IP is included */
  const listsLoadedRef = useRef(false);
  useEffect(() => {
    if (listsLoadedRef.current) return;
    if (clientInfo.ip_address === "Pending") return;

    (async () => {
      try {
        const req = {
          deviceName: clientInfo.deviceName,
          ip_address: clientInfo.ip_address,
          browser: clientInfo.browser,
        };
        const r = await fetch(`${apiUrl}/submitYourIdeaListData`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(req),
        });
        const data = await r.json();
        if (data.status === 1) {
          setSizes(data.SizeList || []);
          setColors(data.ColorList || []);
        }
      } catch (e) {
        console.error("Error fetching sizes/colors:", e);
      } finally {
        listsLoadedRef.current = true;
      }
    })();
  }, [clientInfo.ip_address, clientInfo.deviceName, clientInfo.browser]);

  /* Validation */
  const validateForm = () => {
    const newErrors = {};
    if (!formData.fullName.trim())
      newErrors.fullName = "Full Name is required.";
    if (!formData.city.trim()) newErrors.city = "City is required.";
    if (!formData.state.trim()) newErrors.state = "State is required.";

    // Local captcha check (case-insensitive)
    if (
      !formData.captcha.trim() ||
      formData.captcha.trim().toLowerCase() !== captchaCode.toLowerCase()
    ) {
      newErrors.captcha = "Invalid CAPTCHA.";
    }

    if (!formData.pincode.trim()) newErrors.pincode = "Pincode is required.";
    if (!formData.address.trim()) newErrors.address = "Address is required.";
    if (!formData.phoneNumber.trim())
      newErrors.phoneNumber = "Phone Number is required.";
    else if (!/^\d{10}$/.test(formData.phoneNumber))
      newErrors.phoneNumber = "Phone Number must be 10 digits.";
    if (!formData.email.trim()) newErrors.email = "Email is required.";
    else if (!/\S+@\S+\.\S+/.test(formData.email))
      newErrors.email = "Email is invalid.";
    if (!formData.signType.trim())
      newErrors.signType = "Sign Type is required.";
    if (!formData.signSize.trim())
      newErrors.signSize = "Sign Size is required.";
    if (!formData.signText.trim())
      newErrors.signText = "Sign Text is required.";

    if (formData.image) {
      const allowed = ["image/jpeg", "image/png", "image/jpg"];
      if (!allowed.includes(formData.image.type))
        newErrors.image = "Only JPG, JPEG, and PNG formats are allowed.";
      else if (formData.image.size > 2 * 1024 * 1024)
        newErrors.image = "Image size should not exceed 2MB.";
    }
    if (formData.promoCode.trim() && !/^[\w-]+$/.test(formData.promoCode)) {
      newErrors.promoCode = "Promo Code is invalid.";
    }
    if (Object.keys(newErrors).length) {
      setErrors(newErrors);
      window.scrollTo(0, 0);
      return false;
    }
    return true;
  };

  /* Form handlers */
  const handleChange = (e) => {
    const { name, value, files, checked } = e.target;
    if (name === "color") {
      setFormData((prev) => {
        const next = checked
          ? [...prev.color, value]
          : prev.color.filter((c) => c !== value);
        return { ...prev, color: next };
      });
    } else if (name === "phoneNumber") {
      setFormData((prev) => ({
        ...prev,
        phoneNumber: value.replace(/\D/g, ""),
      }));
    } else if (name === "image") {
      setFormData((prev) => ({ ...prev, image: files?.[0] || null }));
    } else if (name === "font") {
      const chosen = fontsFlat.find((f) => f.fontName === value);
      if (chosen) handleFontSelect(chosen);
      else setFormData((prev) => ({ ...prev, font: value }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    if (value.trim()) {
      setErrors((prev) => {
        const { [name]: _omit, ...rest } = prev;
        return rest;
      });
    }
  };

  const refreshCaptcha = useCallback(() => {
    captchaRef.current?.regenerate();
    setFormData((p) => ({ ...p, captcha: "" }));
    setErrors((p) => {
      const { captcha, ...rest } = p;
      return rest;
    });
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setIsLoading(true);
    try {
      const { deviceName, browser } = detectDevice();
      const ip_address =
        clientInfo.ip_address && clientInfo.ip_address !== "Pending"
          ? clientInfo.ip_address
          : "Unknown IP";

      const dataToSend = new FormData();
      dataToSend.append("strName", formData.fullName);
      dataToSend.append("strEmail", formData.email);
      dataToSend.append("iMobile", formData.phoneNumber);
      dataToSend.append("signText", formData.signText);
      dataToSend.append("signSize", formData.signSize);
      dataToSend.append("signColor", formData.color.join(","));
      dataToSend.append("custom_font", formData.font);
      dataToSend.append("promo_code", formData.promoCode);
      dataToSend.append("address", formData.address);
      dataToSend.append("pincode", formData.pincode);
      dataToSend.append("city", formData.city);
      dataToSend.append("state", formData.state);
      dataToSend.append("specialInstructions", formData.specialInstructions);
      if (formData.image) dataToSend.append("image", formData.image);
      dataToSend.append("sign_type", formData.signType);

      // values captured
      dataToSend.append("ip_address", ip_address);
      dataToSend.append("deviceName", deviceName);
      dataToSend.append("browser", browser);

      const r = await fetch(
        "https://customneon.in/admin/api/submit_your_idea",
        {
          method: "POST",
          body: dataToSend,
        }
      );
      const data = await r.json();
      setIsLoading(false);

      if (data.status === 1) {
        setPopupMessage("Your design has been submitted successfully!");
        setShowPopup(true);
        setFormData({
          fullName: "",
          phoneNumber: "",
          email: "",
          signType: "",
          signSize: "",
          signText: "",
          color: [],
          font: "",
          fontFamily: "",
          promoCode: "",
          image: null,
          address: "",
          pincode: "",
          state: "",
          city: "",
          specialInstructions: "",
          captcha: "",
        });
        setErrors({});
        refreshCaptcha(); // regenerate after success
      } else {
        setPopupMessage("Failed to submit your design. Please try again.");
        setShowPopup(true);
        refreshCaptcha();
      }
    } catch (e) {
      setIsLoading(false);
      setPopupMessage(
        "An error occurred while submitting the form. Please try again."
      );
      setShowPopup(true);
      refreshCaptcha();
    }
  };

  /* Color scroller (no react-slick) */
  const colorsRef = useRef(null);
  const [canLeft, setCanLeft] = useState(false);
  const [canRight, setCanRight] = useState(false);

  const updateScrollButtons = useCallback(() => {
    const el = colorsRef.current;
    if (!el) return;
    setCanLeft(el.scrollLeft > 0);
    setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 1);
  }, []);

  useEffect(() => {
    const el = colorsRef.current;
    if (!el) return;
    updateScrollButtons();
    const onResize = () => updateScrollButtons();
    window.addEventListener("resize", onResize, { passive: true });
    el.addEventListener("scroll", updateScrollButtons, { passive: true });
    return () => {
      window.removeEventListener("resize", onResize);
      el.removeEventListener("scroll", updateScrollButtons);
    };
  }, [colors.length, updateScrollButtons]);

  const scrollByAmount = (dir) => {
    const el = colorsRef.current;
    if (!el) return;
    const amount = Math.round(el.clientWidth * 0.6) * (dir === "left" ? -1 : 1);
    el.scrollBy({ left: amount, behavior: "smooth" });
  };

  return (
    <>
      {/* Minimal CSS: hide scrollbar on color scroller (keeps scrolling) */}
      <style>{`
        .color-row{position:relative}
        .color-scroll{
          display:flex;gap:12px;overflow-x:auto;overflow-y:hidden;
          padding-bottom:4px;scroll-behavior:smooth;
          scrollbar-width:none;
          -ms-overflow-style:none;
        }
        .color-scroll::-webkit-scrollbar{width:0;height:0}
        .chip-grid{display:flex;flex-wrap:wrap;gap:8px}
        .chip{padding:.4rem .6rem;border-radius:9999px;border:1px solid rgba(0,0,0,.2);background:#fff}
        .chip--active{border-color:#111;box-shadow:0 0 0 2px #111 inset;font-weight:600}
      `}</style>

      <nav
        data-mdb-navbar-init
        className="navbar navbar-expand-lg bg-main section-banner"
      >
        <div className="container justify-content-center">
          <nav aria-label="breadcrumb">
            <ol className="breadcrumb justify-content-center posi-rel">
              <li className="breadcrumb-item">
                <Link to="/">Home</Link>
              </li>
              <li className="breadcrumb-item">
                <img
                  src="/images/breadcrumb.png"
                  alt="Breadcrumb divider"
                  width="16"
                  height="16"
                  loading="lazy"
                  decoding="async"
                  fetchpriority="low"
                />
              </li>
              <li className="breadcrumb-item">
                <Link to="#">Get A Quote</Link>
              </li>
            </ol>
          </nav>
        </div>
      </nav>

      <section className="section-gap">
        <div className="container">
          <div className="row justify-center">
            <div className="col-lg-8">
              <form className="row cust-form" onSubmit={handleSubmit}>
                {/* Contact fields */}
                <div className="col-lg-4">
                  <div>
                    <p className="mb-0">
                      <label htmlFor="fullName">
                        Full Name <span className="text-danger">*</span>
                      </label>
                    </p>
                    <input
                      type="text"
                      id="fullName"
                      name="fullName"
                      placeholder="Enter Your Name"
                      value={formData.fullName}
                      onBlur={handleBlur}
                      onChange={handleChange}
                    />
                    {errors.fullName && (
                      <p className="error">{errors.fullName}</p>
                    )}
                  </div>
                </div>

                <div className="col-lg-4">
                  <div>
                    <p className="mb-0">
                      <label htmlFor="phoneNumber">
                        Phone Number <span className="text-danger">*</span>
                      </label>
                    </p>
                    <input
                      type="tel"
                      id="phoneNumber"
                      name="phoneNumber"
                      placeholder="Enter Your Phone Number"
                      value={formData.phoneNumber}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      maxLength="10"
                    />
                    {errors.phoneNumber && (
                      <p className="error">{errors.phoneNumber}</p>
                    )}
                  </div>
                </div>

                <div className="col-lg-4">
                  <div>
                    <p className="mb-0">
                      <label htmlFor="email">
                        Email <span className="text-danger">*</span>
                      </label>
                    </p>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      placeholder="Enter Your Email"
                      value={formData.email}
                      onChange={handleChange}
                      onBlur={handleBlur}
                    />
                    {errors.email && <p className="error">{errors.email}</p>}
                  </div>
                </div>

                <div className="col-lg-4">
                  <div>
                    <p className="mb-0">
                      <label htmlFor="city">
                        City <span className="text-danger">*</span>
                      </label>
                    </p>
                    <input
                      type="text"
                      id="city"
                      name="city"
                      placeholder="Enter Your City Name"
                      value={formData.city}
                      onBlur={handleBlur}
                      onChange={handleChange}
                    />
                    {errors.city && <p className="error">{errors.city}</p>}
                  </div>
                </div>

                <div className="col-lg-4">
                  <div>
                    <p className="mb-0">
                      <label htmlFor="state">
                        State <span className="text-danger">*</span>
                      </label>
                    </p>
                    <input
                      type="text"
                      id="state"
                      name="state"
                      placeholder="Enter Your State Name"
                      value={formData.state}
                      onBlur={handleBlur}
                      onChange={handleChange}
                    />
                    {errors.state && <p className="error">{errors.state}</p>}
                  </div>
                </div>

                <div className="col-lg-4">
                  <div>
                    <p className="mb-0">
                      <label htmlFor="pincode">
                        Pincode <span className="text-danger">*</span>
                      </label>
                    </p>
                    <input
                      type="text"
                      id="pincode"
                      name="pincode"
                      placeholder="Enter Your Pincode"
                      value={formData.pincode}
                      onBlur={handleBlur}
                      onChange={handleChange}
                    />
                    {errors.pincode && (
                      <p className="error">{errors.pincode}</p>
                    )}
                  </div>
                </div>

                <div className="col-lg-12">
                  <div>
                    <p className="mb-0">
                      <label htmlFor="address">
                        Address <span className="text-danger">*</span>
                      </label>
                    </p>
                    <textarea
                      id="address"
                      name="address"
                      value={formData.address}
                      onBlur={handleBlur}
                      onChange={handleChange}
                    />
                    {errors.address && (
                      <p className="error">{errors.address}</p>
                    )}
                  </div>
                </div>

                {/* Sign options */}
                <div className="col-lg-6">
                  <div>
                    <p className="mb-0">
                      <label htmlFor="signType">
                        Sign Type <span className="text-danger">*</span>
                      </label>
                    </p>
                    <select
                      id="signType"
                      name="signType"
                      value={formData.signType}
                      onChange={handleChange}
                      onBlur={handleBlur}
                    >
                      <option value="">Please Select</option>
                      <option value="Neon Glass Sign">Neon Glass Sign</option>
                      <option value="LED Dot Sign">LED Dot Sign</option>
                      <option value="Neon Flex Sign">Neon Flex Sign</option>
                      <option value="Edge LIT LED">Edge LIT LED</option>
                      <option value="Neon Sculpture">Neon Sculpture</option>
                      <option value="Need help deciding">
                        Need help deciding
                      </option>
                    </select>
                    {errors.signType && (
                      <p className="error">{errors.signType}</p>
                    )}
                  </div>
                </div>

                <div className="col-lg-6">
                  <div>
                    <p className="mb-0">
                      <label htmlFor="signSize">
                        Sign Size <span className="text-danger">*</span>
                      </label>
                    </p>
                    <select
                      id="signSize"
                      name="signSize"
                      value={formData.signSize}
                      onChange={handleChange}
                      onBlur={handleBlur}
                    >
                      <option value="">Please Select</option>
                      {sizes.map((s) => (
                        <option
                          key={s.iSizeId ?? s.id}
                          value={s.strSize ?? s.size}
                        >
                          {s.strSize ?? s.size}
                        </option>
                      ))}
                    </select>
                    {errors.signSize && (
                      <p className="error">{errors.signSize}</p>
                    )}
                  </div>
                </div>

                <div className="col-lg-12">
                  <div>
                    <p className="mb-0">
                      <label htmlFor="signText">
                        What would you like your sign to say?{" "}
                        <span className="text-danger">*</span>
                      </label>
                    </p>
                    <textarea
                      id="signText"
                      name="signText"
                      value={formData.signText}
                      onBlur={handleBlur}
                      onChange={handleChange}
                    />
                    {errors.signText && (
                      <p className="error">{errors.signText}</p>
                    )}
                  </div>
                </div>

                {/* ===== FONT + COLOR (one row) ===== */}
                <div className="col-lg-12">
                  <div className="row align-items-start gy-0 mb-0">
                    {/* FONT selector */}
                    <div className="col-lg-6">
                      <p className="mb-1 fw-bold" style={{ fontSize: 22 }}>
                        Choose Font
                      </p>
                      <div className="d-flex align-items-center gap-2 mb-2">
                        <button
                          type="button"
                          className="btn btn-light border d-inline-flex align-items-center gap-2"
                          onClick={toggleFontPanel}
                          aria-expanded={showFontPanel}
                          aria-controls="font-chip-grid"
                        >
                          <span>{formData.font || "Browse fonts"}</span>
                          {showFontPanel ? (
                            <IconChevronUp />
                          ) : (
                            <IconChevronDown />
                          )}
                        </button>
                      </div>

                      {showFontPanel && (
                        <div id="font-chip-grid" className="chip-grid">
                          {fontsFlat.length === 0 ? (
                            <p className="text-danger mb-0">No fonts found.</p>
                          ) : (
                            fontsFlat.map((f, idx) => {
                              const selected = formData.font === f.fontName;
                              return (
                                <button
                                  key={`font-chip-${idx}`}
                                  type="button"
                                  onClick={() => handleFontSelect(f)}
                                  className={`chip ${
                                    selected ? "chip--active" : ""
                                  }`}
                                  style={{
                                    fontFamily:
                                      f.fontFamily || f.fontName || "inherit",
                                  }}
                                  title={f.fontName}
                                >
                                  {f.fontName}
                                </button>
                              );
                            })
                          )}
                        </div>
                      )}
                    </div>

                    {/* COLOR scroller */}
                    <div className="col-lg-6 choose-color-col pb-0 mb-0">
                      <p className="mb-1 fw-bold" style={{ fontSize: 22 }}>
                        Choose Color
                      </p>

                      {colors.length === 0 ? (
                        <p className="text-danger mb-0">No colors found.</p>
                      ) : (
                        <div className="color-row">
                          <button
                            type="button"
                            className="color-btn color-btn--left"
                            onClick={() => scrollByAmount("left")}
                            disabled={!canLeft}
                            aria-label="Previous colors"
                            style={{
                              position: "absolute",
                              left: -10,
                              top: "50%",
                              transform: "translateY(-50%)",
                              width: 36,
                              height: 36,
                              borderRadius: "50%",
                              border: "1px solid rgba(0,0,0,.2)",
                              background: "#fff",
                              boxShadow: "0 2px 6px rgba(0,0,0,.15)",
                            }}
                          >
                            <IconChevronLeft />
                          </button>

                          <div className="color-scroll" ref={colorsRef}>
                            {colors.map((c) => {
                              const id = c.iColorId ?? c.id;
                              const name = c.strColorName ?? c.colorName ?? "";
                              const code = sanitizeHex(
                                c.strColorCode ?? c.colorCode ?? "#cccccc"
                              );
                              const checked = formData.color.includes(
                                String(id)
                              );
                              return (
                                <label
                                  key={id}
                                  className="d-block text-center"
                                  title={name || code}
                                  style={{
                                    display: "inline-block",
                                    minWidth: 56,
                                    textAlign: "center",
                                  }}
                                >
                                  <input
                                    type="checkbox"
                                    name="color"
                                    value={id}
                                    checked={checked}
                                    onChange={handleChange}
                                    style={{ display: "none" }}
                                  />
                                  <span
                                    className={`swatch-outer ${
                                      checked
                                        ? "swatch-outer--active"
                                        : "swatch-outer--inactive"
                                    }`}
                                    style={{
                                      display: "inline-block",
                                      borderRadius: 9999,
                                      padding: checked ? 2 : 1,
                                      background: checked
                                        ? "linear-gradient(115deg,#628fbc,#ff6b6b,#f032a7,#329af0,#f032a7)"
                                        : "transparent",
                                      boxShadow: checked
                                        ? "none"
                                        : "0 0 0 1px rgba(0,0,0,.25) inset",
                                      transition: "transform .2s ease",
                                      transform: checked
                                        ? "scale(1.10)"
                                        : "none",
                                    }}
                                  >
                                    <span
                                      className="swatch-inner"
                                      style={{
                                        display: "block",
                                        width: 44,
                                        height: 44,
                                        borderRadius: "50%",
                                        background: code,
                                      }}
                                    />
                                  </span>
                                  {name && (
                                    <small className="mt-2 d-block">
                                      {name}
                                    </small>
                                  )}
                                </label>
                              );
                            })}
                          </div>

                          <button
                            type="button"
                            className="color-btn color-btn--right"
                            onClick={() => scrollByAmount("right")}
                            disabled={!canRight}
                            aria-label="Next colors"
                            style={{
                              position: "absolute",
                              right: -10,
                              top: "50%",
                              transform: "translateY(-50%)",
                              width: 36,
                              height: 36,
                              borderRadius: "50%",
                              border: "1px solid rgba(0,0,0,.2)",
                              background: "#fff",
                              boxShadow: "0 2px 6px rgba(0,0,0,.15)",
                            }}
                          >
                            <IconChevronRight />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Promo / image / notes */}
                <div className="col-lg-6 mt-3">
                  <div>
                    <p className="mb-0">
                      <label htmlFor="promoCode">Promo Code</label>
                    </p>
                    <input
                      type="text"
                      id="promoCode"
                      name="promoCode"
                      placeholder="Enter Your Promo Code"
                      value={formData.promoCode}
                      onChange={handleChange}
                    />
                    {errors.promoCode && (
                      <p className="error">{errors.promoCode}</p>
                    )}
                  </div>
                </div>

                <div className="col-lg-6 mt-3">
                  <div>
                    <p className="mb-0">
                      <label htmlFor="image">image</label>
                    </p>
                    <input
                      type="file"
                      id="image"
                      name="image"
                      accept="image/png, image/jpeg, image/jpg"
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="col-lg-12 mt-3">
                  <div>
                    <p className="mb-0">
                      <label htmlFor="specialInstructions">
                        Special Instructions
                      </label>
                    </p>
                    <textarea
                      id="specialInstructions"
                      name="specialInstructions"
                      value={formData.specialInstructions}
                      onBlur={handleBlur}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                {/* Captcha (local) */}
                <div className="col-lg-4 mt-3">
                  <div className="single-input">
                    <Captcha ref={captchaRef} onNewCode={setCaptchaCode} />
                    <div
                      className="d-flex align-items-baseline"
                      style={{ gap: 8, marginTop: 8 }}
                    >
                      <input
                        type="text"
                        className="w-30"
                        name="captcha"
                        placeholder="Enter Captcha"
                        value={formData.captcha}
                        onBlur={handleBlur}
                        onChange={handleChange}
                        aria-label="Captcha text"
                      />
                      <button
                        type="button"
                        onClick={refreshCaptcha}
                        className="reload-captcha-button"
                        aria-label="Reload captcha"
                        title="Reload captcha"
                      >
                        <span aria-hidden="true">⟳</span>
                      </button>
                    </div>
                    {errors.captcha && (
                      <p style={{ color: "red" }}>{errors.captcha}</p>
                    )}
                  </div>
                </div>

                {/* Submit */}
                <div className="col-lg-12">
                  <div className="text-center">
                    <button
                      type="submit"
                      className="cust-n-btn text-white bg-darkblue hover:bg-darkblue-800 focus:ring-4 focus:ring-orange-300 font-medium rounded-lg text-sm px-4 lg:px-5 py-2 lg:py-2.5 mr-2 focus:outline-none"
                      disabled={isLoading}
                    >
                      {isLoading ? "Submitting..." : "Submit Your Design"}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>

      {isLoading && (
        <div className="loader">
          <div className="spinner"></div>
        </div>
      )}

      {showPopup && (
        <div className="popup-overlay">
          <div className="popup-container">
            <div className="popup-header">
              <h3>Message</h3>
            </div>
            <div className="popup-body">
              <p>{popupMessage}</p>
            </div>
            <div className="popup-footer">
              <button className="pay-btn" onClick={closePopup}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default CustomForm;
