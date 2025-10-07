import React from "react";
import { Link } from "react-router-dom";

const MegaMenu = () => {
  const menuItems = Array.from({ length: 20 }, (_, i) => `Submenu ${i + 1}`);

  return (
    <div className="absolute z-10 bg-white shadow-lg w-full mt-2">
      <div className="container mx-auto py-6 px-4 lg:px-6 grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {menuItems.map((item, index) => (
          <Link
            key={index}
            to={`/submenu${index + 1}`}
            className="block py-2 px-4 hover:bg-gray-100"
          >
            {item}
          </Link>
        ))}
      </div>
    </div>
  );
};

export default MegaMenu;
