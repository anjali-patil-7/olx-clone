import { Modal, ModalBody } from "flowbite-react";
import { useState } from "react";
import google from "../../assets/google.png";
import mobile from "../../assets/mobile.svg";
import guitar from "../../assets/guita.png";
import love from "../../assets/love.png";
import avatar from "../../assets/avatar.png";
import close from "../../assets/close.svg";
import { signInWithPopup, createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile } from "firebase/auth";
import { auth, provider, fireStore } from "../Firebase/Firebase";
import { doc, setDoc } from "firebase/firestore";

const Login = ({ toggleModal, status, closeModal }) => {
  const [view, setView] = useState("selection"); // 'selection', 'login', 'signup'
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [currentSlide, setCurrentSlide] = useState(0);

  const resetForm = () => {
    setEmail("");
    setPassword("");
    setUsername("");
    setPhone("");
    setError("");
    setView("selection");
  };

  const handleClose = () => {
    resetForm();
    if (closeModal) {
      closeModal();
    } else {
      toggleModal();
    }
  };

  const handleGoogle = async () => {
    try {
      const result = await signInWithPopup(auth, provider);
      handleClose();

      // Create user document in Firestore if it doesn't exist
      const userRef = doc(fireStore, "users", result.user.uid);
      await setDoc(userRef, {
        uid: result.user.uid,
        displayName: result.user.displayName,
        email: result.user.email,
        photoURL: result.user.photoURL,
        phone: result.user.phoneNumber || "",
      }, { merge: true });

    } catch (error) {
      console.log(error);
      setError(error.message);
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const result = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(result.user, { displayName: username });

      // Save user data to Firestore
      await setDoc(doc(fireStore, "users", result.user.uid), {
        uid: result.user.uid,
        displayName: username,
        email: email,
        phone: phone,
        photoURL: null,
        createdAt: new Date().toISOString()
      });

      handleClose();
    } catch (err) {
      setError(err.message.replace("Firebase: ", ""));
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      handleClose();
    } catch (err) {
      setError("Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <Modal
        theme={{
          content: {
            base: "relative w-full p-0 md:h-auto",
            inner: "relative flex max-h-[90dvh] flex-col rounded-lg bg-white shadow",
          },
        }}
        onClick={handleClose}
        className="bg-black bg-opacity-50"
        position={"center"}
        show={status}
        size="md"
        popup={true}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="bg-white p-4 pb-0 relative rounded-t-lg"
        >
          <img
            onClick={handleClose}
            src={close}
            alt="close"
            className="w-6 absolute top-4 right-4 cursor-pointer z-20"
          />

          {view === "selection" && (
            <div className="relative w-full h-48 sm:h-56 rounded-md overflow-hidden bg-white">
              {/* Slides */}
              <div className="relative w-full h-full">
                <div className={`absolute inset-0 flex flex-col items-center justify-center transition-opacity duration-500 ease-in-out ${0 === currentSlide ? 'opacity-100 z-10' : 'opacity-0 z-0'}`}>
                  <img className="w-24 pb-3" src={guitar} alt="guitar" />
                  <p className="text-center font-semibold px-6 text-sm text-[#002f34]">
                    Help us become one of the safest places to buy and sell.
                  </p>
                </div>
                <div className={`absolute inset-0 flex flex-col items-center justify-center transition-opacity duration-500 ease-in-out ${1 === currentSlide ? 'opacity-100 z-10' : 'opacity-0 z-0'}`}>
                  <img className="w-24 pb-3" src={love} alt="love" />
                  <p className="text-center font-semibold px-6 text-sm text-[#002f34]">
                    Close deals from the comfort of your home.
                  </p>
                </div>
                <div className={`absolute inset-0 flex flex-col items-center justify-center transition-opacity duration-500 ease-in-out ${2 === currentSlide ? 'opacity-100 z-10' : 'opacity-0 z-0'}`}>
                  <img className="w-24 pb-3" src={avatar} alt="avatar" />
                  <p className="text-center font-semibold px-6 text-sm text-[#002f34]">
                    Keep all your favorites in one place.
                  </p>
                </div>
              </div>

              {/* Arrows */}
              <button
                onClick={() => setCurrentSlide(prev => (prev === 0 ? 2 : prev - 1))}
                className="absolute left-0 top-1/2 -translate-y-1/2 p-2 hover:bg-gray-100 rounded-full z-20"
              >
                <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" /></svg>
              </button>
              <button
                onClick={() => setCurrentSlide(prev => (prev === 2 ? 0 : prev + 1))}
                className="absolute right-0 top-1/2 -translate-y-1/2 p-2 hover:bg-gray-100 rounded-full z-20"
              >
                <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" /></svg>
              </button>

              {/* Indicators */}
              <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex space-x-2 z-20">
                {[0, 1, 2].map((idx) => (
                  <button
                    key={idx}
                    onClick={() => setCurrentSlide(idx)}
                    className={`h-2 w-2 rounded-full transition-colors ${currentSlide === idx ? 'bg-teal-400' : 'bg-gray-300'}`}
                  />
                ))}
              </div>
            </div>
          )}

          {view !== "selection" && (
            <div className="w-full h-32 flex flex-col items-center justify-center">
              <img className="w-20 pb-3" src={logo} alt="olx-logo" />
              <h2 className="text-xl font-bold text-[#002f34]">
                {view === "login" ? "Login" : "Signup"}
              </h2>
            </div>
          )}
        </div>

        <ModalBody
          className="bg-white p-5 sm:p-6 rounded-b-lg"
          onClick={(e) => e.stopPropagation()}
        >
          {view === "selection" && (
            <>
              <div className="flex items-center border border-black rounded-md px-4 py-3 mb-4 cursor-pointer hover:bg-gray-50 transition">
                <img src={mobile} className="w-6 mr-3" alt="mobile" />
                <p className="text-sm font-bold">Continue with phone</p>
              </div>

              <div
                onClick={handleGoogle}
                className="flex items-center border border-gray-300 rounded-md px-4 py-3 cursor-pointer active:bg-teal-100 transition relative"
              >
                <img src={google} className="w-6 mr-3" alt="google" />
                <p className="text-sm text-gray-600">Continue with Google</p>
              </div>

              <div className="pt-5 flex flex-col items-center">
                <p className="font-semibold text-xs text-gray-600">OR</p>
                <p
                  onClick={() => setView("login")}
                  className="font-bold text-sm pt-2 underline underline-offset-4 cursor-pointer hover:text-teal-700"
                >
                  Login with Email
                </p>
              </div>
            </>
          )}

          {view === "login" && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <input
                  type="email"
                  placeholder="Email"
                  className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:border-teal-500"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div>
                <input
                  type="password"
                  placeholder="Password"
                  className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:border-teal-500"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              {error && <p className="text-red-500 text-xs">{error}</p>}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#002f34] text-white font-bold py-2 rounded hover:bg-[#002f34]/90 transition"
              >
                {loading ? "Logging in..." : "Login"}
              </button>

              <div className="text-center mt-4">
                <p className="text-sm">
                  Don't have an account?{" "}
                  <span
                    onClick={() => setView("signup")}
                    className="text-teal-700 font-bold cursor-pointer hover:underline"
                  >
                    Signup
                  </span>
                </p>
                <p
                  onClick={() => setView("selection")}
                  className="text-xs text-gray-500 mt-2 cursor-pointer hover:underline"
                >
                  Back to selection
                </p>
              </div>
            </form>
          )}

          {view === "signup" && (
            <form onSubmit={handleSignup} className="space-y-4">
              <div>
                <input
                  type="text"
                  placeholder="Username"
                  className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:border-teal-500"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>
              <div>
                <input
                  type="email"
                  placeholder="Email"
                  className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:border-teal-500"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div>
                <input
                  type="tel"
                  placeholder="Phone"
                  className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:border-teal-500"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
              </div>
              <div>
                <input
                  type="password"
                  placeholder="Password"
                  className="w-full p-2 border border-gray-300 rounded focus:outline-none focus:border-teal-500"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              {error && <p className="text-red-500 text-xs">{error}</p>}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#002f34] text-white font-bold py-2 rounded hover:bg-[#002f34]/90 transition"
              >
                {loading ? "Signing up..." : "Signup"}
              </button>

              <div className="text-center mt-4">
                <p className="text-sm">
                  Already have an account?{" "}
                  <span
                    onClick={() => setView("login")}
                    className="text-teal-700 font-bold cursor-pointer hover:underline"
                  >
                    Login
                  </span>
                </p>
                <p
                  onClick={() => setView("selection")}
                  className="text-xs text-gray-500 mt-2 cursor-pointer hover:underline"
                >
                  Back to selection
                </p>
              </div>
            </form>
          )}

          {/* Terms (Only show in selection view to save space in forms, or keep it small) */}
          {view === "selection" && (
            <div className="pt-8 sm:pt-12 text-center">
              <p className="text-xs text-gray-500">
                All your personal details are safe with us.
              </p>
              <p className="text-xs pt-3 text-gray-500 px-4">
                If you continue, you are accepting{" "}
                <span className="text-blue-600">
                  OLX Terms and Conditions and Privacy Policy
                </span>
              </p>
            </div>
          )}
        </ModalBody>
      </Modal>
    </div>
  );
};

export default Login;
