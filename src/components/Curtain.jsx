import { forwardRef } from "react";

const Curtain = forwardRef(function Curtain({ children }, ref) {
  return (
    <div ref={ref} className="curtain-wrapper">
      {children}
      <div className="curtain-hem" aria-hidden="true" />
    </div>
  );
});

export default Curtain;

