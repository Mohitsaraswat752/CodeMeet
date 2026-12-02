import raccoonAnimation from "../../assets/raccoon.gif.gif";

export default function Mascot({ loading = "eager" }) {
  return (
    <img
      className="landing-mascot-art"
      src={raccoonAnimation}
      alt="CodeMeet raccoon mascot coding on a laptop"
      loading={loading}
    />
  );
}
