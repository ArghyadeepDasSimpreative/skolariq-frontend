import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { FiEye, FiEyeOff } from "react-icons/fi";
import Button from "../../../components/Button";
import { checkResultByURL } from "../../../api/result/resultApi";
import { toast } from "react-toastify";
import logo from "../../../assets/optinovo-logo.svg";

export default function PasswordCallbackForm() {
  const location = useLocation();
  const [paramData, setParamData] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [callbackURL, setCallbackURL] = useState("");
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const cb = params.get("callback-url") || params.get("callback");
    if (cb) {
      const parsedValue = new URL(cb);
      setParamData(parsedValue);
      setCallbackURL(cb);
    }
  }, [location.search]);

  const handleSubmit = async () => {
    setIsLoading(true);
    try {
      if (!password) {
        setError("Please add some password.");
        return;
      }

      const response = await checkResultByURL(paramData, password);
      if (response.success) {
        setResult(response.data); // store the entire result object
      } else {
        throw new Error(response.message || "Invalid password or data.");
      }
    } catch (err) {
      toast.error(err.message || "Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  if (result) {
    return (
      <div className="flex justify-center items-center min-h-[60vh] mt-6">
        <div className="w-full flex flex-col max-w-4xl space-y-6 border border-gray-300 rounded-lg p-6">
          <div className="flex items-center gap-4 mb-4">
            <img src={logo} className="w-[80px] h-[80px] border border-slate-300 rounded-lg" />
            <div>
              <h2 className="text-xl font-bold text-blue-900">{result.test_name}</h2>
              <p className="text-gray-700 text-sm">{result.institute_name}</p>
            </div>
          </div>

          {result.userMarks.map((res, index) => (
            <div
              key={index}
              className="bg-gray-50 p-4 rounded-md border border-gray-200"
            >
              <h3 className="text-lg font-semibold text-blue-800 mb-3">
                Result Summary {result.userMarks.length > 1 && `#${index + 1}`}
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 text-base">
                <div>
                  <span className="text-zinc-500 text-[15px]">Name</span>
                  <p className="text-black font-semibold text-lg">{res.name}</p>
                </div>
                <div>
                  <span className="text-zinc-500 text-[15px]">Phone Number</span>
                  <p className="text-black font-semibold text-lg">{res.phone_number}</p>
                </div>
                <div>
                  <span className="text-zinc-500 text-[15px]">Total Marks</span>
                  <p className="text-orange-600 font-extrabold text-2xl">{res.total_marks}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-center items-center min-h-[50vh]">
      <div className="w-full space-y-5 max-w-md bg-white p-6 rounded-lg shadow border border-zinc-300">
        <div>
          <label className="block text-slate-700 mb-1 font-medium">Callback URL</label>
          <input
            type="text"
            value={callbackURL}
            readOnly
            className="w-full p-3 border border-gray-300 rounded text-slate-800 text-sm break-all cursor-not-allowed"
          />
        </div>

        <div>
          <label className="block text-slate-700 mb-1 font-medium">Password</label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => {
                setError("");
                setPassword(e.target.value);
              }}
              className="w-full p-3 pr-10 border border-gray-300 rounded text-slate-800 text-sm"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600"
            >
              {showPassword ? <FiEyeOff size={18} /> : <FiEye size={18} />}
            </button>
          </div>
        </div>

        <Button label="Submit" onClick={handleSubmit} isLoading={isLoading} />
        {error && <p className="text-red-500 my-2">{error}</p>}
      </div>
    </div>
  );
}
