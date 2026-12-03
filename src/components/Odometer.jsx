const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

const Odometer = ({ year, odoRef }) => {
  const chars = String(year).padStart(4, "0").slice(-4).split("");

  return (
    <div ref={odoRef} className="edu-odometer" aria-hidden="true">
      {chars.map((char, idx) => {
        const digit = Number(char) || 0;
        return (
          <span key={idx} className="edu-odometer-window">
            <span
              className="edu-odometer-strip"
              style={{ transform: `translateY(-${digit * 10}%)` }}
            >
              {DIGITS.map((d) => (
                <span key={d} className="edu-odometer-digit">
                  {d}
                </span>
              ))}
            </span>
          </span>
        );
      })}
    </div>
  );
};

export default Odometer;
