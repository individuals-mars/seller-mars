import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { Package, Plus, Trash2, Edit3 } from 'lucide-react';
import ContainerTemplate from '../components/ContainerTemplate';

export default function WarehouseIntakeForm() {
  const [formData, setFormData] = useState({
    source: '',
    product: '',
    quantity: '',
    cost: '',
    salePrice: '',
    addedBy: ''
  });

  const [products, setProducts] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // API bazasi
  const API_BASE = import.meta.env.VITE_BACKEND_URL;

  // ===== Product options holati =====
  const [productOptions, setProductOptions] = useState([]); // [{value, label}]
  const [isLoadingOptions, setIsLoadingOptions] = useState(false);
  const [optionsError, setOptionsError] = useState('');

  // Backend endpoint nomini shu yerda bir joyda boshqaring
  // Masalan, sizda /api/products yoki /api/catalog/products bo‘lishi mumkin

  // --- Optionsni normalizatsiya qiluvchi yordamchi ---
  const normalizeOptions = (data) => {
    // data: ['Telefon', ...] YOKI [{id, name}, ...] YOKI [{value, label}, ...]
    if (!Array.isArray(data)) return [];
    return data.map((item) => {
      if (typeof item === 'string') {
        return { value: item, label: item };
      }
      if (item && typeof item === 'object') {
        const value =
          item.value ??
          item.id ??
          item.slug ??
          item.code ??
          item.name ??
          '';
        const label = item.label ?? item.name ?? String(value);
        return { value, label };
      }
      return { value: String(item), label: String(item) };
    }).filter(opt => opt.value && opt.label);
  };

  // --- Product optionsni API dan olish ---
  const fetchProductOptions = async (signal) => {
    try {
      setIsLoadingOptions(true);
      setOptionsError('');

      const token = localStorage.getItem('token'); // agar JWT bo‘lsa
      const res = await axios.get(URL + "/api/products", {
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        signal, // AbortController uchun
      });

      const normalized = normalizeOptions(res.data);
      // fallback sifatida "Boshqa" ni list oxiriga qo‘shamiz
      const withOther = normalized.some(o => o.value === 'Boshqa' || o.label === 'Boshqa')
        ? normalized
        : [...normalized, { value: 'Boshqa', label: 'Boshqa' }];

      setProductOptions(withOther);
    } catch (err) {
      if (axios.isCancel?.(err)) return;
      console.error(err);
      setOptionsError(err?.response?.data?.message || err.message || 'Optionsni yuklashda xatolik');
    } finally {
      setIsLoadingOptions(false);
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    fetchProductOptions(controller.signal);
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleAddProduct = () => {
    // Majburiy maydonlar
    if (!formData.source || !formData.product || !formData.quantity ||
      !formData.cost || !formData.salePrice) {
      console.log('Iltimos, barcha majburiy maydonlarni to\'ldiring!');
      return;
    }

    const newProduct = {
      id: Date.now(),
      source: formData.source,
      product: formData.product, // bu yerda endi value (masalan, id yoki nom) saqlanadi
      quantity: parseInt(formData.quantity, 10),
      cost: parseFloat(formData.cost),
      salePrice: parseFloat(formData.salePrice),
      addedBy: formData.addedBy || 'Noma\'lum',
      date: new Date().toLocaleDateString('uz-UZ')
    };

    setProducts(prev => [...prev, newProduct]);

    // Formani tozalash
    setFormData({
      source: '',
      product: '',
      quantity: '',
      cost: '',
      salePrice: '',
      addedBy: ''
    });
  };

  const handleDeleteProduct = (id) => {
    setProducts(prev => prev.filter(product => product.id !== id));
  };

  const totalProducts = useMemo(
    () => products.reduce((sum, product) => sum + (Number(product.quantity) || 0), 0),
    [products]
  );
  const totalCost = useMemo(
    () => products.reduce((sum, product) => sum + ((Number(product.cost) || 0) * (Number(product.quantity) || 0)), 0),
    [products]
  );
  const totalSaleValue = useMemo(
    () => products.reduce((sum, product) => sum + ((Number(product.salePrice) || 0) * (Number(product.quantity) || 0)), 0),
    [products]
  );

  const handleConfirmDelivery = async () => {
    if (products.length === 0) {
      console.log('Hech qanday mahsulot qo\'shilmagan!');
      return;
    }

    try {
      setIsSubmitting(true);

      const token = localStorage.getItem('token'); // Agar JWT ishlatsangiz

      const payload = {
        items: products.map(p => ({
          id: p.id,
          source: p.source,
          product: p.product, // backend bu qiymatni qabul qiladigan bo‘lsin (nom yoki id)
          quantity: p.quantity,
          cost: p.cost,
          salePrice: p.salePrice,
          addedBy: p.addedBy,
          date: p.date,
        })),
        totals: {
          totalProducts,
          totalCost,
          totalSaleValue,
        },
        createdAt: new Date().toISOString(),
      };

      await axios.post(`${API_BASE}/api/stock/add`, payload, {
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      console.log(`${products.length} ta mahsulot muvaffaqiyatli tasdiqlandi va API ga yuborildi!`);
      setProducts([]);
    } catch (err) {
      console.error(err);
        console.error(err, "Xatolik");
        
        
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ContainerTemplate>
      <div className="min-h-screen">
        <div className="w-full mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

            {/* Left Side - Form */}
            <div className="bg-slate-800/50 backdrop-blur-xl rounded-3xl p-8 border border-slate-700/50 shadow-2xl">
              <div className="mb-8">
                <h2 className="text-3xl font-bold text-white mb-2 flex items-center">
                  <Package className="w-8 h-8 mr-3 text-purple-400" />
                  Данные о товаре
                </h2>
              </div>

              <div className="space-y-6">
                {/* Источник поступления */}
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-3">
                    Источник поступления
                  </label>
                  <input
                    type="text"
                    name="source"
                    value={formData.source}
                    onChange={handleChange}
                    placeholder="Введите источник (например, Магазин A)"
                    className="w-full px-4 py-4 bg-slate-700/50 border border-slate-600 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
                  />
                </div>

                {/* Продукт */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <label className="block text-sm font-medium text-slate-300">
                      Продукт
                    </label>
                    <button
                      type="button"
                      onClick={() => fetchProductOptions()}
                      className="text-xs px-3 py-1 rounded-lg border border-slate-600 text-slate-200 hover:bg-slate-700/50 transition"
                      disabled={isLoadingOptions}
                      title="Optionsni yangilash"
                    >
                      {isLoadingOptions ? 'Yuklanmoqda...' : 'Yangilash'}
                    </button>
                  </div>

                  <select
                    name="product"
                    value={formData.product}
                    onChange={handleChange}
                    className="w-full px-4 py-4 bg-slate-700/50 border border-slate-600 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300 disabled:opacity-60"
                    disabled={isLoadingOptions || !!optionsError}
                  >
                    <option value="" className="text-slate-400">
                      {isLoadingOptions ? 'Yuklanmoqda...' : (optionsError ? 'Yuklashda xato' : 'Выберите продукт')}
                    </option>
                    {!isLoadingOptions && !optionsError && productOptions.map((opt) => (
                      <option key={opt.value} value={opt.value} className="bg-slate-700">
                        {opt.label}
                      </option>
                    ))}
                  </select>

                  {optionsError && (
                    <p className="text-red-400 text-sm mt-2">
                      {optionsError}
                    </p>
                  )}
                </div>

                {/* Количество */}
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-3">
                    Количество
                  </label>
                  <input
                    type="number"
                    name="quantity"
                    value={formData.quantity}
                    onChange={handleChange}
                    placeholder="Введите количество"
                    min="1"
                    className="w-full px-4 py-4 bg-slate-700/50 border border-slate-600 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
                  />
                </div>

                {/* Себестоимость */}
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-3">
                    Себестоимость (UZS)
                  </label>
                  <input
                    type="number"
                    name="cost"
                    value={formData.cost}
                    onChange={handleChange}
                    placeholder="Введите себестоимость"
                    min="0"
                    step="0.01"
                    className="w-full px-4 py-4 bg-slate-700/50 border border-slate-600 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
                  />
                </div>

                {/* Цена продажи */}
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-3">
                    Цена продажи (UZS)
                  </label>
                  <input
                    type="number"
                    name="salePrice"
                    value={formData.salePrice}
                    onChange={handleChange}
                    placeholder="Введите цену продажи"
                    min="0"
                    step="0.01"
                    className="w-full px-4 py-4 bg-slate-700/50 border border-slate-600 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
                  />
                </div>

                {/* Добавил */}
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-3">
                    Добавил (необязательно)
                  </label>
                  <input
                    type="text"
                    name="addedBy"
                    value={formData.addedBy}
                    onChange={handleChange}
                    placeholder="Введите имя"
                    className="w-full px-4 py-4 bg-slate-700/50 border border-slate-600 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-300"
                  />
                </div>

                {/* Add Button */}
                <button
                  onClick={handleAddProduct}
                  className="w-full py-4 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white font-semibold rounded-xl transition-all duration-300 transform hover:scale-105 flex items-center justify-center mb-4"
                >
                  <Plus className="w-5 h-5 mr-2" />
                  Добавить товар в группу
                </button>
              </div>
            </div>

            {/* Right Side - Table */}
            <div className="backdrop-blur-xl rounded-3xl p-8 border border-green-700/50 shadow-2xl">
              <div className="mb-6">
                <h2 className="text-3xl font-bold text-white mb-4 flex items-center">
                  <Edit3 className="w-8 h-8 mr-3 text-blue-400" />
                  Добавленные товары
                </h2>

                {/* Stats */}
                {products.length > 0 && (
                  <div className="grid grid-cols-3 gap-4 mb-6">
                    <div className="bg-gradient-to-r from-green-500/20 to-emerald-500/20 p-4 rounded-xl border border-green-500/30">
                      <p className="text-green-400 text-sm font-medium">Jami mahsulot</p>
                      <p className="text-white text-2xl font-bold">{totalProducts}</p>
                    </div>
                    <div className="bg-gradient-to-r from-blue-500/20 to-cyan-500/20 p-4 rounded-xl border border-blue-500/30">
                      <p className="text-blue-400 text-sm font-medium">Jami tannarx</p>
                      <p className="text-white text-xl font-bold">{totalCost.toLocaleString()} UZS</p>
                    </div>
                    <div className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 p-4 rounded-xl border border-purple-500/30">
                      <p className="text-purple-400 text-sm font-medium">Sotuv qiymati</p>
                      <p className="text-white text-xl font-bold">{totalSaleValue.toLocaleString()} UZS</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Table */}
              <div className="overflow-x-auto rounded-xl">
                {products.length === 0 ? (
                  <div className="text-center py-12">
                    <Package className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                    <p className="text-slate-400 text-lg">Товары пока не добавлены</p>
                  </div>
                ) : (
                  <table className="w-full table-auto">
                    <thead>
                      <tr className="bg-base-300">
                        <th className="text-left text-xs font-medium text-slate-300 uppercase tracking-wider p-4 rounded-tl-xl border-b border-slate-600/50">
                          Продукт
                        </th>
                        <th className="text-left text-xs font-medium text-slate-300 uppercase tracking-wider p-4 border-b border-slate-600/50">
                          Количество
                        </th>
                        <th className="text-left text-xs font-medium text-slate-300 uppercase tracking-wider p-4 border-b border-slate-600/50">
                          Себестоимость
                        </th>
                        <th className="text-left text-xs font-medium text-slate-300 uppercase tracking-wider p-4 border-b border-slate-600/50">
                          Цена продажи
                        </th>
                        <th className="text-left text-xs font-medium text-slate-300 uppercase tracking-wider p-4 border-b border-slate-600/50">
                          Добавил
                        </th>
                        <th className="text-left text-xs font-medium text-slate-300 uppercase tracking-wider p-4 rounded-tr-xl border-b border-slate-600/50">
                          Действия
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {products.map((product) => (
                        <tr
                          key={product.id}
                          className="bg-base-300 hover:bg-slate-700/50 transition-all duration-200 border-b border-slate-600/30 last:border-b-0"
                        >
                          <td className="p-4 text-white font-medium">
                            {/* Tanlangan value labelini ko‘rsatish uchun label qidiramiz */}
                            {productOptions.find(o => o.value === product.product)?.label || product.product}
                          </td>
                          <td className="p-4 text-slate-300">
                            {product.quantity}
                          </td>
                          <td className="p-4 text-slate-300">
                            {Number(product.cost).toLocaleString()} UZS
                          </td>
                          <td className="p-4 text-slate-300">
                            {Number(product.salePrice).toLocaleString()} UZS
                          </td>
                          <td className="p-4 text-slate-300">
                            {product.addedBy}
                          </td>
                          <td className="p-4">
                            <button
                              onClick={() => handleDeleteProduct(product.id)}
                              className="text-red-400 hover:text-red-300 p-2 rounded-lg hover:bg-red-500/10 transition-all duration-200"
                              title="Удалить товар"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>

              <button
                onClick={handleConfirmDelivery}
                disabled={products.length === 0 || isSubmitting}
                className={`w-full py-4 mt-5 font-semibold rounded-xl transition-all duration-300 transform hover:scale-105 flex items-center justify-center ${products.length > 0 && !isSubmitting
                  ? 'bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white'
                  : 'bg-slate-600 text-slate-400 cursor-not-allowed'
                  }`}
              >
                <Package className="w-5 h-5 mr-2" />
                {isSubmitting ? 'Yuborilmoqda...' : `Подтвердить поступление (${products.length})`}
              </button>
            </div>
          </div>
        </div>
      </div>
    </ContainerTemplate>
  );
}
