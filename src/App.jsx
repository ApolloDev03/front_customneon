import React, { useEffect, useState } from "react";

const EncryptExample = () => {
  const [encryptedTotal, setEncryptedTotal] = useState("");

  return (
    <div>
      <p>Encrypted Total: {encryptedTotal}</p>
    </div>
  );
};

export default EncryptExample;
