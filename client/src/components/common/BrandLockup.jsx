import mark from "../../assets/brand/storewise-mark.svg";

const BrandLockup = ({ compact = false, light = false, slogan = false, className = "" }) => (
  <span className={`brand-lockup ${light ? "brand-lockup-light" : ""} ${className}`.trim()}>
    <img className="brand-mark" src={mark} alt="" aria-hidden="true" />
    <span className="brand-copy">
      <span className={compact ? "brand-name brand-name-compact" : "brand-name"}>StoreWise</span>
      {slogan && <span className="brand-slogan">Run sales. Track stock. Know your numbers.</span>}
    </span>
  </span>
);

export default BrandLockup;
