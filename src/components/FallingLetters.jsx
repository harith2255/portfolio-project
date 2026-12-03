const ROTATIONS = [-14, 11, -9, 16, -12, 8, -15, 13, -7, 12];
const DROPS = [-56, -72, -48, -68, -58, -76, -52, -70, -60, -74];

const FallingLetters = ({ text }) => {
  const chars = text.split("");
  const total = Math.max(1, chars.length - 1);

  return (
    <>
      {chars.map((char, idx) => {
        const delay = ((idx / total) * 0.45).toFixed(3);
        const rot = char === " " ? 0 : ROTATIONS[idx % ROTATIONS.length];
        const drop = char === " " ? 0 : DROPS[idx % DROPS.length];

        return (
          <span
            key={idx}
            aria-hidden="true"
            className="falling-char"
            style={{
              "--d": delay,
              "--r": `${rot}deg`,
              "--y": `${drop}px`,
            }}
          >
            {char === " " ? "\u00A0" : char}
          </span>
        );
      })}
    </>
  );
};

export default FallingLetters;
