import React, { useEffect } from 'react';
import ContainerTemplate from '../components/ContainerTemplate';
import TitleTemplate from '../components/TitleTemplate';
import { IoIosArrowDown } from 'react-icons/io';
import { CiFilter } from 'react-icons/ci';
import { GoPlus } from 'react-icons/go';
import { useState } from 'react';
import axios from 'axios';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { confirmAlert } from 'react-confirm-alert';
import 'react-confirm-alert/src/react-confirm-alert.css';
import { fetchProducts, selectItem, views } from '../store/productSlice';
import { Link, Navigate, useNavigate } from 'react-router-dom';


// Separate ConfirmDialog Component


const AllProduct = () => {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const { products, loading, error } = useSelector(state => state.products)
  const token = useSelector((state) => state?.user.token);
  const [data, setData] = useState([])


  const [selectedProducts, setSelectedProducts] = useState([]);

  const handleSelectProduct = (e, productId) => {
    if (e.target.checked) {
      setSelectedProducts([...selectedProducts, productId]);
    } else {
      setSelectedProducts(selectedProducts.filter((id) => id !== productId));
    }
  };

  const handleEdit = (productId) => {
    console.log('Edit qilinmoqda:', productId);
  };

  useEffect(() => {
    dispatch(fetchProducts())
  }, [])

  const viewProducts = (product) => {
    dispatch(() => selectItem(product))
    if (selectItem) navigate("/product/" + product._id)
  }
  const handleDeleteSelected = () => {
    if (selectedProducts.length === 0) return;

    // Show custom confirmation dialog
    confirmAlert({
      customUI: ({ onClose }) => (
        <ConfirmDialog
          title="O'chirishni tasdiqlang"
          message={`${selectedProducts.length} ta mahsulotni o'chirishni xohlaysizmi?`}
          onConfirm={async () => {
            onClose();
            setLoading(true);
            setError(null);

            try {
              const token = localStorage.getItem('token');
              // Send individual DELETE requests
              await Promise.all(
                selectedProducts.map((id) =>
                  axios.delete(`${getURL}/${id}`, {
                    headers: { Authorization: `Bearer ${token}` },
                  })
                )
              );

              // Update products state
              setProducts(products.filter((product) => !selectedProducts.includes(product._id)));
              // Clear selected products
              setSelectedProducts([]);
              // Show success toast
              toast.success('Mahsulotlar muvaffaqiyatli o‘chirildi!');
            } catch (error) {
              console.error('O‘chirishda xato:', error);
              setError(error.response?.data?.message || 'O‘chirishda xato yuz berdi');
              // Show error toast
              toast.error(error.response?.data?.message || 'O‘chirishda xato yuz berdi');
            } finally {
              setLoading(false);
            }
          }}
          onCancel={() => onClose()}
        />
      ),
      closeOnClickOutside: true,
    });
  };

  const handleChange = (e) => {
    setData({ ...data, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    if (!data.name || !data.category || !data.price || !data.description) {
      toast.error("Iltimos, barcha maydonlarni to'ldiring");
      return;
    }
    setLoading(true);
    setError(null);

    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(getURL, data, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success('Mahsulot muvaffaqiyatli qo‘shildi!');
    } catch (error) {
      setError(error.response?.data?.message || 'Xato yuz berdi');
      toast.error(error.response?.data?.message || 'Xato yuz berdi');
    } finally {
      setLoading(false);
      setData({
        name: '',
        category: '',
        price: '',
        description: '',
      });
    }
  };


  useEffect(() => {
    console.log('PRODUCTS: ', products);
  }, [products]);

  return (
    <ContainerTemplate>
      <div className="flex items-center justify-between gap-3">
        <TitleTemplate title="Products" description="Manage your products here" />
        <div className="flex gap-2 justify-center w-2/3">
          <label className="input input-primary">
            <input type="search" required placeholder="Search" />
            <svg
              className="h-[1em] opacity-50"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
            >
              <g strokeLinejoin="round" strokeLinecap="round" strokeWidth="2.5" fill="none" stroke="currentColor">
                <circle cx="11" cy="11" r="8"></circle>
                <path d="m21 21-4.3-4.3"></path>
              </g>
            </svg>
          </label>
          <details className="dropdown">
            <summary className="btn border bg-base-100 border-primary rounded-lg">
              <span className="flex items-center gap-2">
                <p className="font-normal">
                  Show: <span className="font-bold">All products</span>
                </p>
                <IoIosArrowDown />
              </span>
            </summary>
            <ul className="menu dropdown-content bg-base-100 rounded-box z-1 w-52 p-2 shadow-sm">
              <li>
                <a>Item 1</a>
              </li>
              <li>
                <a>Item 2</a>
              </li>
            </ul>
          </details>
          <details className="dropdown">
            <summary className="btn border bg-base-100 border-primary rounded-lg">
              <span className="flex items-center gap-2">
                <p className="font-normal">
                  Sort by: <span className="font-bold">Default</span>
                </p>
                <IoIosArrowDown />
              </span>
            </summary>
            <ul className="menu dropdown-content bg-base-100 rounded-box z-1 w-52 p-2 shadow-sm">
              <li>
                <a>Item 1</a>
              </li>
              <li>
                <a>Item 2</a>
              </li>
            </ul>
          </details>
          <button className="btn bg-primary text-white rounded-lg">
            <CiFilter className="text-2xl text-white" />
            Filter
          </button>
        </div>
        <div>
          <Link className='btn btn-primary' to={'/createProduct'}>Add products</Link>
        </div>
      </div>

      {loading && (
        <div className="fixed inset-0 bg-black/55 bg-opacity-50 flex items-center justify-center z-50">
          <span className="loading loading-spinner loading-lg text-primary"></span>
        </div>
      )}

      <div className="grid grid-cols-4 mt-5 bg-base-100 p-4 rounded-lg flex-1 shadow-lg gap-2">
        <fieldset className="fieldset">
          <legend className="fieldset-legend">Category</legend>
          <details className="dropdown">
            <summary className="btn w-full border bg-base-100 border-primary rounded-lg">
              <span className="flex items-center gap-2">
                <p className="font-normal">Category</p>
                <IoIosArrowDown />
              </span>
            </summary>
            <ul className="menu dropdown-content bg-base-100 rounded-box z-1 w-52 p-2 shadow-sm">
              <li>
                <a>Item 1</a>
              </li>
              <li>
                <a>Item 2</a>
              </li>
            </ul>
          </details>
        </fieldset>
        <fieldset className="fieldset">
          <legend className="fieldset-legend">Status</legend>
          <details className="dropdown">
            <summary className="btn w-full border bg-base-100 border-primary rounded-lg">
              <span className="flex items-center gap-2">
                <p className="font-normal">Status</p>
                <IoIosArrowDown />
              </span>
            </summary>
            <ul className="menu dropdown-content bg-base-100 rounded-box z-1 w-52 p-2 shadow-sm">
              <li>
                <a>Item 1</a>
              </li>
              <li>
                <a>Item 2</a>
              </li>
            </ul>
          </details>
        </fieldset>
        <fieldset className="fieldset">
          <legend className="fieldset-legend">Price</legend>
          <details className="dropdown">
            <summary className="btn w-full border bg-base-100 border-primary rounded-lg">
              <span className="flex items-center gap-2">
                <p className="font-normal">Price</p>
                <IoIosArrowDown />
              </span>
            </summary>
            <ul className="menu dropdown-content bg-base-100 rounded-box z-1 w-52 p-2 shadow-sm">
              <li>
                <a>Item 1</a>
              </li>
              <li>
                <a>Item 2</a>
              </li>
            </ul>
          </details>
        </fieldset>
        <fieldset className="fieldset">
          <legend className="fieldset-legend">Store</legend>
          <details className="dropdown">
            <summary className="btn w-full border bg-base-100 border-primary rounded-lg">
              <span className="flex items-center gap-2">
                <p className="font-normal">Store</p>
                <IoIosArrowDown />
              </span>
            </summary>
            <ul className="menu dropdown-content bg-base-100 rounded-box z-1 w-52 p-2 shadow-sm">
              <li>
                <a>Item 1</a>
              </li>
              <li>
                <a>Item 2</a>
              </li>
            </ul>
          </details>
        </fieldset>
      </div>

      <div className="mt-5 rounded-lg bg-base-100 shadow-lg">
        <div className="overflow-x-auto">
          <table className="table">
            <thead>
              <tr>
                <th>
                  <label>
                    <input
                      type="checkbox"
                      className="checkbox"
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedProducts(products.map((p) => p._id));
                        } else {
                          setSelectedProducts([]);
                        }
                      }}
                      checked={
                        products.length > 0 &&
                        selectedProducts.length === products.length
                      }
                    />
                  </label>
                </th>
                <th>Mahsulot</th>
                <th>Kategoriya</th>
                <th>Narx</th>
                <th>Qolgan</th>
                <th>Do‘kon</th>
                <th>Sana</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {Array.isArray(products) && products.length === 0 ? (
                <tr>
                  <td
                    colSpan="8"
                    className="text-center py-4 text-gray-500"
                  >
                    Hozircha mahsulot yo‘q
                  </td>
                </tr>
              ) : (
                products.map((product, id) => (
                  <tr key={product._id || id}>
                    <th>
                      <label>
                        <input
                          type="checkbox"
                          className="checkbox"
                          checked={selectedProducts.includes(product._id)}
                          onChange={(e) => handleSelectProduct(e, product._id)}
                        />
                      </label>
                    </th>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="avatar">
                          <div className="mask mask-squircle h-12 w-12">
                            {product.images?.length > 0 ? (
                              <img
                                src={`https://abdulaziz-test.onrender.com${product?.images[0]}`}
                                alt={product.name}
                                className="object-cover"
                              />
                            ) : (
                              <img
                                src="https://media.istockphoto.com/id/1409329028/vector/no-picture-available-placeholder-thumbnail-icon-illustration-design.jpg?s=612x612&w=0&k=20&c=_zOuJu755g2eEUioiOUdz_mHKJQJn-tDgIAhQzyeKUQ="
                                alt="no-img"
                              />
                            )}
                          </div>
                        </div>
                        <div>
                          <div className="font-bold">{product.name}</div>
                          <div className="text-sm opacity-50">
                            {product?.category?.title || 'Yo‘q'}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>{product?.category?.title || 'Yo‘q'}</td>
                    <td>{product.price?.sellingPrice ?? 'Noma’lum'} so‘m</td>
                    <td>{product.stock}</td>
                    <td>{product.seller?.storeName || 'Yo‘q'}</td>
                    <td>{new Date(product.createdAt).toLocaleDateString()}</td>
                    <td>
                      <button onClick={() => viewProducts(product)} className="btn btn-ghost btn-xs">Ko‘rish</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
          {selectedProducts.length > 0 && (
            <div className="fixed bottom-5 left-1/2 -translate-x-1/2 w-[60%] bg-base-300 shadow-lg py-3 px-6 flex justify-between items-center z-50 rounded-3xl border-gray-200">
              <p className="text-sm font-medium">
                {selectedProducts.length} ta mahsulot tanlangan
              </p>
              <div className="flex gap-3">
                <button
                  className={`btn btn-warning btn-sm ${selectedProducts.length === 1 ? '' : 'btn-disabled'
                    }`}
                  onClick={() => handleEdit(selectedProducts[0])}
                >
                  O'zgartirish
                </button>
                <button
                  className="btn btn-error btn-sm"
                  onClick={handleDeleteSelected}
                  disabled={loading}
                >
                  O'chirish
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </ContainerTemplate>
  );
};

export default AllProduct;