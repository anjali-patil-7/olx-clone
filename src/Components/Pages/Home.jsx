import { useEffect, useState } from 'react'
import Navbar from '../Navbar/Navbar'
import Login from '../Modal/Login'
import Sell from '../Modal/Sell'
import Card from '../Card/Card'
import { ItemsContext } from '../Context/Items'
import { fetchFromFirestore } from '../Firebase/Firebase'
import Footer from '../Footer/Footer'


const Home = () => {
  const [openModal, setModal] = useState(false)
  const [openModalSell, setModalSell] = useState(false)


  const toggleModal = () => { setModal(!openModal) }
  const toggleModalSell = () => { setModalSell(!openModalSell) }


  const itemsCtx = ItemsContext();

  useEffect(() => {
    if (!itemsCtx?.setItems) return;

    const getItems = async () => {
      const datas = await fetchFromFirestore();
      itemsCtx.setItems(datas);
    }

    getItems();

  }, [itemsCtx?.setItems])


  useEffect(() => {
    console.log('Updated Items:', itemsCtx.items);

  }, [itemsCtx.items])


  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(null);

  const filteredItems = itemsCtx?.items?.filter(item => {
    const title = item?.title || "";
    const category = item?.category || "";

    const matchesSearch = title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory ? category === selectedCategory : true;
    return matchesSearch && matchesCategory;
  }) || [];

  return (
    <div>
      <Navbar
        toggleModal={toggleModal}
        toggleModalSell={toggleModalSell}
        setSearchQuery={setSearchQuery}
        setSelectedCategory={setSelectedCategory}
      />
      <Login toggleModal={toggleModal} closeModal={() => setModal(false)} status={openModal} />
      <Sell setItems={itemsCtx?.setItems} toggleModalSell={toggleModalSell} status={openModalSell} />
      <Card items={filteredItems} />
      <Footer toggleModal={toggleModal} toggleModalSell={toggleModalSell} />
    </div>
  )
}

export default Home
