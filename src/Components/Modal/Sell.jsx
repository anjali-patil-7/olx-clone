import { Modal, ModalBody } from "flowbite-react";
import { useEffect, useState } from "react";
import { UserAuth } from "../Context/Auth";
import { addDoc, collection } from "firebase/firestore";
import { fireStore, fetchFromFirestore } from "../Firebase/Firebase";
import fileUpload from "../../assets/fileUpload.svg";
import loading from "../../assets/loading.gif";
import close from "../../assets/close.svg";

const Sell = (props) => {
  const {
    toggleModal,
    toggleModalSell,
    onClose,
    status,
    setItems,
    mode = "add",
    initialData = null,
  } = props;

  useEffect(() => {
    if (mode === "edit" && initialData) {
      setTitle(initialData.title || "");
      setCategory(initialData.category || "");
      setLocation(initialData.location || "");
      setCondition(initialData.condition || "");
      setPrice(initialData.price || "");
      setDescription(initialData.description || "");
      setPostedDate(initialData.postedDate || "");
      setOilType(initialData.oilType || "");
      setKmRun(initialData.kmRun || "");
      setIsAutomatic(initialData.isAutomatic || "");
      setImages([]);
    }

    if (mode === "add") {
      resetForm();
    }
  }, [mode, initialData]);

  // select first valid close callback (if any)
  const closeCallback =
    typeof toggleModal === "function"
      ? toggleModal
      : typeof toggleModalSell === "function"
        ? toggleModalSell
        : typeof onClose === "function"
          ? onClose
          : null;

  const safeClose = (e) => {
    if (e && typeof e.stopPropagation === "function") e.stopPropagation();

    if (closeCallback) {
      try {
        closeCallback();
      } catch (err) {
        console.warn("Close callback threw an error:", err);
      }
    } else {
      console.warn(
        "Sell modal: no close callback provided. Pass a function as `toggleModal`, `toggleModalSell`, or `onClose`."
      );
    }
  };

  const auth = UserAuth();

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [location, setLocation] = useState("");
  const [condition, setCondition] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [postedDate, setPostedDate] = useState("");
  const [oilType, setOilType] = useState("");
  const [kmRun, setKmRun] = useState("");
  const [isAutomatic, setIsAutomatic] = useState("");
  const [images, setImages] = useState([]);
  const [errors, setErrors] = useState({});

  const [submitting, setSubmitting] = useState(false);

  const categories = [
    "Cars",
    "Bikes",
    "Mobiles",
    "Electronics",
    "Properties",
    "Fashion",
    "Furniture",
  ];
  const locations = [
    "Mumbai",
    "Delhi",
    "Bangalore",
    "Hyderabad",
    "Chennai",
    "Kolkata",
    "Pune",
    "Ahmedabad",
    "Jaipur",
    "Surat",
    "Lucknow",
    "Kanpur",
    "Nagpur",
    "Indore",
    "Thane",
  ];
  const conditions = ["Used", "New"];
  const oilTypes = ["Petrol", "Diesel", "Electric", "CNG", "Hybrid", "LPG"];
  const transmissionTypes = ["Automatic", "Manual"];

  const handleImageUpload = (event) => {
    if (event.target.files) {
      const files = Array.from(event.target.files);
      setImages((prev) => [...prev, ...files]);
    }
  };

  const removeImage = (index) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const readImageAsDataUrl = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const resetForm = () => {
    setTitle("");
    setCategory("");
    setLocation("");
    setCondition("");
    setPrice("");
    setDescription("");
    setPostedDate("");
    setOilType("");
    setKmRun("");
    setIsAutomatic("");
    setImages([]);
  };

  const validate = () => {
    const newErrors = {};

    if (!title.trim()) {
      newErrors.title = "Title is required";
    } else if (title.length < 3) {
      newErrors.title = "Title must be at least 3 characters";
    }

    if (!category) newErrors.category = "Category is required";
    if (!condition) newErrors.condition = "Condition is required";
    if (!location) newErrors.location = "Location is required";

    if (!price) {
      newErrors.price = "Price is required";
    } else if (Number(price) <= 0) {
      newErrors.price = "Price must be greater than 0";
    }

    if (!description.trim()) {
      newErrors.description = "Description is required";
    } else if (description.length < 10) {
      newErrors.description = "Description must be at least 10 characters";
    }

    if (!postedDate) newErrors.postedDate = "Posted Date is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!auth?.user) {
      alert("Please login to continue");
      return;
    }

    setSubmitting(true);

    let imageUrls = [];
    if (images.length > 0) {
      try {
        const imagePromises = images.map((file) => readImageAsDataUrl(file));
        imageUrls = await Promise.all(imagePromises);
      } catch (err) {
        console.log(err);
        alert("Failed to upload images");
        setSubmitting(false);
        return;
      }
    }

    if (!validate()) {
      setSubmitting(false);
      return;
    }

    try {
      const currentDate = new Date();
      await addDoc(collection(fireStore, "products"), {
        title,
        category,
        location,
        condition,
        price,
        description,
        postedDate,
        oilType: oilType || "",
        kmRun: kmRun || "",
        isAutomatic: isAutomatic || "",
        imageUrls: imageUrls.length > 0 ? imageUrls : [],
        imageUrl: imageUrls.length > 0 ? imageUrls[0] : "",
        userId: auth.user.uid,
        userName: auth.user.displayName || "Anonymous",
        createdAt: currentDate.toISOString(),
        createdAtFormatted: currentDate.toDateString(),
      });

      // refresh parent items if setter provided
      if (typeof setItems === "function") {
        try {
          const newItems = await fetchFromFirestore();
          setItems(newItems);
        } catch (err) {
          console.warn("Failed to fetch new items after add:", err);
        }
      }

      // reset form
      resetForm();

      // close modal (safe)
      safeClose();
    } catch (error) {
      console.log(error);
      alert("Failed to add product");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      show={status}
      onClick={() => {
        if (closeCallback) closeCallback();
      }}
      popup={true}
      size="4xl"
      className="bg-black bg-opacity-50 backdrop-blur-sm"
      theme={{
        content: {
          base: "relative w-full p-0 max-w-4xl mx-auto h-auto max-h-[90vh]",
          inner:
            "relative rounded-lg bg-white shadow flex flex-col max-h-[90vh]",
        },
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b shrink-0 bg-white rounded-t-lg">
        <h1 className="text-xl font-bold text-[#002f34] uppercase tracking-wider">
          {mode === "edit" ? "Edit your ad" : "POST YOUR AD"}
        </h1>

        <button
          onClick={safeClose}
          className="p-2 hover:bg-gray-100 rounded-full transition-colors"
        >
          <img src={close} alt="close" className="w-6 h-6" />
        </button>
      </div>

      <ModalBody
        onClick={(e) => e.stopPropagation()}
        className="p-0 overflow-y-auto custom-scrollbar bg-white rounded-b-lg"
      >
        <form onSubmit={handleSubmit} className="p-6 space-y-8">
          {/* Section: Include some details */}
          <div className="space-y-4 border-b pb-8">
            <h2 className="text-lg font-bold text-[#002f34]">
              INCLUDE SOME DETAILS
            </h2>

            <div className="space-y-1">
              <label className="text-sm text-gray-600">Ad Title *</label>
              <input
                type="text"
                className={`w-full p-3 border ${errors.title ? "border-red-500" : "border-gray-300"
                  } rounded focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none transition-all bg-white`}
                placeholder="Mention the key features of your item (e.g. brand, model, age, type)"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (errors.title) setErrors({ ...errors, title: "" });
                }}
                maxLength={70}
              />
              {errors.title && (
                <span className="text-red-500 text-xs">{errors.title}</span>
              )}
              <div className="flex justify-between text-xs text-gray-500">
                <span>
                  Mention the key features of your item (e.g. brand, model, age,
                  type)
                </span>
                <span>{title.length} / 70</span>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-sm text-gray-600">Description *</label>
              <textarea
                rows="4"
                className={`w-full p-3 border ${errors.description ? "border-red-500" : "border-gray-300"
                  } rounded focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none transition-all resize-none bg-white`}
                placeholder="Include condition, features and reason for selling"
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  if (errors.description)
                    setErrors({ ...errors, description: "" });
                }}
                maxLength={4096}
              ></textarea>
              {errors.description && (
                <span className="text-red-500 text-xs">
                  {errors.description}
                </span>
              )}
              <div className="flex justify-between text-xs text-gray-500">
                <span>Include condition, features and reason for selling</span>
                <span>{description.length} / 4096</span>
              </div>
            </div>
          </div>

          {/* Section: Set a price */}
          <div className="space-y-4 border-b pb-8">
            <h2 className="text-lg font-bold text-[#002f34]">SET A PRICE</h2>
            <div className="space-y-1">
              <label className="text-sm text-gray-600">Price *</label>
              <div className="relative">
                <span className="absolute left-3 top-3 text-gray-500">₹</span>
                <input
                  type="number"
                  className={`w-full pl-8 p-3 border ${errors.price ? "border-red-500" : "border-gray-300"
                    } rounded focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none transition-all bg-white`}
                  placeholder="Amount"
                  value={price}
                  onChange={(e) => {
                    setPrice(e.target.value);
                    if (errors.price) setErrors({ ...errors, price: "" });
                  }}
                />
              </div>
              {errors.price && (
                <span className="text-red-500 text-xs">{errors.price}</span>
              )}
            </div>
          </div>

          {/* Section: Upload Photos */}
          <div className="space-y-4 border-b pb-8">
            <h2 className="text-lg font-bold text-[#002f34]">
              UPLOAD UP TO 12 PHOTOS
            </h2>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {images.map((img, index) => (
                <div
                  key={index}
                  className="relative group aspect-square border-2 border-teal-500 rounded overflow-hidden bg-gray-100"
                >
                  <img
                    src={URL.createObjectURL(img)}
                    alt={`preview-${index}`}
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center hover:bg-red-600 transition-colors"
                  >
                    ×
                  </button>
                </div>
              ))}

              {images.length < 12 && (
                <label className="border-2 border-gray-300 border-dashed rounded flex flex-col items-center justify-center aspect-square cursor-pointer hover:border-teal-500 hover:bg-gray-50 transition-all bg-white">
                  <img
                    src={fileUpload}
                    className="w-8 opacity-60 mb-2"
                    alt="upload"
                  />
                  <span className="text-xs font-semibold text-[#002f34]">
                    Add photo
                  </span>
                  <input
                    type="file"
                    multiple
                    accept="image/*"
                    className="hidden"
                    onChange={handleImageUpload}
                  />
                </label>
              )}
            </div>
          </div>

          {/* Section: Details */}
          <div className="space-y-4 border-b pb-8">
            <h2 className="text-lg font-bold text-[#002f34]">DETAILS</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-sm text-gray-600">Category *</label>
                <select
                  className={`w-full p-3 border ${errors.category ? "border-red-500" : "border-gray-300"
                    } rounded focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none bg-white`}
                  value={category}
                  onChange={(e) => {
                    setCategory(e.target.value);
                    if (errors.category) setErrors({ ...errors, category: "" });
                  }}
                >
                  <option value="">Select Category</option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                {errors.category && (
                  <span className="text-red-500 text-xs">
                    {errors.category}
                  </span>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-sm text-gray-600">Condition *</label>
                <select
                  className={`w-full p-3 border ${errors.condition ? "border-red-500" : "border-gray-300"
                    } rounded focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none bg-white`}
                  value={condition}
                  onChange={(e) => {
                    setCondition(e.target.value);
                    if (errors.condition)
                      setErrors({ ...errors, condition: "" });
                  }}
                >
                  <option value="">Select Condition</option>
                  {conditions.map((cond) => (
                    <option key={cond} value={cond}>
                      {cond}
                    </option>
                  ))}
                </select>
                {errors.condition && (
                  <span className="text-red-500 text-xs">
                    {errors.condition}
                  </span>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-sm text-gray-600">Location *</label>
                <select
                  className={`w-full p-3 border ${errors.location ? "border-red-500" : "border-gray-300"
                    } rounded focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none bg-white`}
                  value={location}
                  onChange={(e) => {
                    setLocation(e.target.value);
                    if (errors.location) setErrors({ ...errors, location: "" });
                  }}
                >
                  <option value="">Select Location</option>
                  {locations.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
                {errors.location && (
                  <span className="text-red-500 text-xs">
                    {errors.location}
                  </span>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-sm text-gray-600">Posted Date *</label>
                <input
                  type="date"
                  className={`w-full p-3 border ${errors.postedDate ? "border-red-500" : "border-gray-300"
                    } rounded focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none bg-white`}
                  value={postedDate}
                  onChange={(e) => {
                    setPostedDate(e.target.value);
                    if (errors.postedDate)
                      setErrors({ ...errors, postedDate: "" });
                  }}
                />
                {errors.postedDate && (
                  <span className="text-red-500 text-xs">
                    {errors.postedDate}
                  </span>
                )}
              </div>
            </div>

            {/* Optional Details */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4">
              <div className="space-y-1">
                <label className="text-sm text-gray-600">
                  Oil Type (Optional)
                </label>
                <select
                  className="w-full p-3 border border-gray-300 rounded focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none bg-white"
                  value={oilType}
                  onChange={(e) => setOilType(e.target.value)}
                >
                  <option value="">Select</option>
                  {oilTypes.map((oil) => (
                    <option key={oil} value={oil}>
                      {oil}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-sm text-gray-600">
                  KM Run (Optional)
                </label>
                <input
                  type="number"
                  className="w-full p-3 border border-gray-300 rounded focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none bg-white"
                  value={kmRun}
                  onChange={(e) => setKmRun(e.target.value)}
                />
              </div>

              <div className="space-y-1">
                <label className="text-sm text-gray-600">
                  Transmission (Optional)
                </label>
                <select
                  className="w-full p-3 border border-gray-300 rounded focus:border-teal-500 focus:ring-1 focus:ring-teal-500 outline-none bg-white"
                  value={isAutomatic}
                  onChange={(e) => setIsAutomatic(e.target.value)}
                >
                  <option value="">Select</option>
                  {transmissionTypes.map((trans) => (
                    <option key={trans} value={trans}>
                      {trans}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="pt-4 pb-4">
            {submitting ? (
              <div className="flex justify-center">
                <img src={loading} className="w-16" alt="loading" />
              </div>
            ) : (
              <button
                type="submit"
                className="w-full p-3 bg-[#002f34] text-white font-bold rounded"
              >
                {mode === "edit" ? "Update Ad" : "Post Now"}
              </button>
            )}
          </div>
        </form>
      </ModalBody>
    </Modal>
  );
};

export default Sell;
