import { useEffect, useRef, useState } from "react";
import { useAuthState } from "react-firebase-hooks/auth";
import { auth, fireStore, fetchMyAds } from "../Firebase/Firebase";
import { doc, deleteDoc } from "firebase/firestore";
import { Modal, ModalBody } from "flowbite-react";

import Navbar from "../Navbar/Navbar";
import Footer from "../Footer/Footer";
import Login from "../Modal/Login";
import Sell from "../Modal/Sell";
import { ItemsContext } from "../Context/Items";

const EmptyState = ({ onStartSelling }) => (
  <div className="flex flex-col items-center justify-center min-h-[60vh]">
    <h2 className="text-xl font-semibold mb-2">
      You haven't listed anything yet
    </h2>
    <p className="text-gray-500 mb-6">Let go of what you don’t use anymore</p>
    <button
      onClick={onStartSelling}
      className="px-6 py-3 border border-blue-600 text-blue-600 rounded"
    >
      Start Selling
    </button>
  </div>
);

const MyAds = () => {
  const [user] = useAuthState(auth);
  const [myItems, setMyItems] = useState([]);
  const [editingItem, setEditingItem] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const [openLogin, setOpenLogin] = useState(false);
  const [openSell, setOpenSell] = useState(false);

  const itemsCtx = ItemsContext();
  const prevSellRef = useRef(false);

  /* 🔄 Load My Ads */
  const loadMyAds = async () => {
    if (user) {
      const data = await fetchMyAds(user.uid);
      setMyItems(data);
    }
  };

  useEffect(() => {
    loadMyAds();
  }, [user]);

  /* 🔄 Reload after Sell modal close */
  useEffect(() => {
    if (prevSellRef.current && !openSell && user) {
      loadMyAds();
    }
    prevSellRef.current = openSell;
  }, [openSell, user]);

  /* ❌ Delete Ad */
  const handleDelete = async () => {
    await deleteDoc(doc(fireStore, "products", deletingId));
    setMyItems((prev) => prev.filter((i) => i.id !== deletingId));
    setDeletingId(null);
  };

  if (!user) {
    return (
      <>
        <Navbar
          toggleModal={() => setOpenLogin(true)}
          toggleModalSell={() => setOpenSell(true)}
        />
        <div className="pt-24 text-center text-gray-600">
          Please log in to view your ads
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar
        toggleModal={() => setOpenLogin(true)}
        toggleModalSell={() => setOpenSell(true)}
      />

      {/* LOGIN MODAL */}
      <Login status={openLogin} toggleModal={() => setOpenLogin(false)} />

      {/* ADD / EDIT SELL MODAL */}
      <Sell
        status={openSell}
        toggleModalSell={() => {
          setOpenSell(false);
          setEditingItem(null);
        }}
        mode={editingItem ? "edit" : "add"}
        initialData={editingItem}
        setItems={itemsCtx?.setItems}
      />

      <div className="pt-6 min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4">
          <h1 className="text-xl font-semibold mb-4">My Ads</h1>

          {myItems.length === 0 ? (
            <EmptyState onStartSelling={() => setOpenSell(true)} />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {myItems.map((item) => (
                <div
                  key={item.id}
                  className="bg-white border rounded-lg overflow-hidden"
                >
                  <div className="h-48 bg-gray-100">
                    <img
                      src={item.imageUrls?.[0] || item.imageUrl}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="p-4">
                    <h3 className="font-bold text-lg">₹ {item.price}</h3>
                    <p className="text-sm text-gray-600">{item.title}</p>
                    <p className="text-xs text-gray-500">{item.category}</p>
                  </div>

                  <div className="flex border-t">
                    <button
                      onClick={() => {
                        setEditingItem(item);
                        setOpenSell(true);
                      }}
                      className="flex-1 py-2 text-blue-600 hover:bg-blue-50"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => setDeletingId(item.id)}
                      className="flex-1 py-2 text-red-600 hover:bg-red-50 border-l"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* DELETE CONFIRMATION */}
      {deletingId && (
        <Modal show={true} size="sm" popup>
          <ModalBody className="text-center p-6">
            <p className="mb-4">Are you sure you want to delete this ad?</p>
            <div className="flex justify-center gap-3">
              <button
                onClick={handleDelete}
                className="px-4 py-2 bg-red-600 text-white rounded"
              >
                Delete
              </button>
              <button
                onClick={() => setDeletingId(null)}
                className="px-4 py-2 bg-gray-200 rounded"
              >
                Cancel
              </button>
            </div>
          </ModalBody>
        </Modal>
      )}

      <Footer />
    </>
  );
};

export default MyAds;
