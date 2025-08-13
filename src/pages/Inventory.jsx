import React, { useEffect, useMemo, useState } from 'react';
import { Search, Plus, Edit3, Trash2, Package, AlertTriangle, TrendingUp, Filter } from 'lucide-react';
import { Link } from 'react-router-dom';

const Inventory = () => {
  // .env dan URL (ixtiyoriy). Masalan: VITE_BACKEND_URL="https://api.example.com/inventory"
  const BACKEND_URL = import.meta.env.VITE_BACKEND_URL + '/api/stock/all';

  // ITEMS — endi state
  const [items, setItems] = useState([]);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [showAddForm, setShowAddForm] = useState(false);
  const [newItem, setNewItem] = useState({
    name: '', sku: '', category: 'Electronics', quantity: 0, minStock: 0, price: 0, location: ''
  });

  const getStatus = (quantity, minStock) => {
    if (Number(quantity) === 0) return 'Out of Stock';
    if (Number(quantity) <= Number(minStock)) return 'Low Stock';
    return 'In Stock';
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'In Stock': return 'bg-green-100 text-green-700 border-green-200';
      case 'Low Stock': return 'bg-warning/20 text-warning border-warning/30';
      case 'Out of Stock': return 'bg-error/20 text-error border-error/30';
      default: return 'bg-neutral/20 text-neutral border-neutral/30';
    }
  };

  // Dastlab yuklash: API bo'lsa fetch, bo'lmasa demo
  useEffect(() => {
    let isMounted = true;

    const normalize = (raw) => {
      const quantity = Number(raw.quantity ?? 0);
      const minStock = Number(raw.minStock ?? 0);
      const price = Number(raw.price ?? 0);
      return {
        id: raw.id ?? crypto.randomUUID(),
        name: String(raw.name ?? ''),
        sku: String(raw.sku ?? ''),
        category: String(raw.category ?? 'Misc'),
        quantity,
        minStock,
        price,
        location: String(raw.location ?? ''),
        status: raw.status ?? getStatus(quantity, minStock),
        lastUpdated: raw.lastUpdated ?? new Date().toISOString().split('T')[0],
      };
    };

    (async () => {
      try {
        if (BACKEND_URL) {
          const res = await map(BACKEND_URL);
          const data = await res.json();
          if (!isMounted) return;
          setItems(Array.isArray(data) ? data.map(normalize) : []);
        } else {
          const demo = [
            { name: 'MacBook Pro 14', sku: 'MBP14-2023', category: 'Electronics', quantity: 8, minStock: 5, price: 1999, location: 'A1' },
            { name: 'Office Chair', sku: 'CHR-OF-01', category: 'Furniture', quantity: 2, minStock: 5, price: 120, location: 'B2' },
            { name: 'Printer Paper A4', sku: 'PPR-A4', category: 'Stationery', quantity: 0, minStock: 10, price: 4.5, location: 'C3' },
          ].map(normalize);
          setItems(demo);
        }
      } catch {
        if (isMounted) setItems([]);
      }
    })();

    return () => { isMounted = false; };
  }, [BACKEND_URL]);

  // Kategoriyalar
  const categories = useMemo(() => {
    const set = new Set(items.map(i => i.category).filter(Boolean));
    return ['All', ...Array.from(set)];
  }, [items]);

  // Filter + Sort
  const filteredAndSortedItems = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();

    let filtered = items.filter(item => {
      const bySearch =
        item.name.toLowerCase().includes(term) ||
        item.sku.toLowerCase().includes(term);
      const byCategory = selectedCategory === 'All' || item.category === selectedCategory;
      return bySearch && byCategory;
    });

    if (sortConfig.key) {
      filtered = [...filtered].sort((a, b) => {
        const aVal = a[sortConfig.key];
        const bVal = b[sortConfig.key];

        if (typeof aVal === 'number' && typeof bVal === 'number') {
          return sortConfig.direction === 'asc' ? aVal - bVal : bVal - aVal;
        }
        return sortConfig.direction === 'asc'
          ? String(aVal).localeCompare(String(bVal))
          : String(bVal).localeCompare(String(aVal));
      });
    }

    return filtered;
  }, [items, searchTerm, selectedCategory, sortConfig]);

  const handleSort = (key) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const handleAddItem = () => {
    const quantity = Number(newItem.quantity);
    const minStock = Number(newItem.minStock);
    const price = Number(newItem.price);

    const item = {
      id: Date.now(),
      name: newItem.name.trim(),
      sku: newItem.sku.trim(),
      category: newItem.category,
      quantity,
      minStock,
      price,
      location: newItem.location.trim(),
      status: getStatus(quantity, minStock),
      lastUpdated: new Date().toISOString().split('T')[0],
    };

    setItems(prev => [item, ...prev]);
    setNewItem({ name: '', sku: '', category: 'Electronics', quantity: 0, minStock: 0, price: 0, location: '' });
    setShowAddForm(false);
  };

  const handleDeleteItem = (id) => {
    setItems(prev => prev.filter(item => item.id !== id));
  };

  // Statistika
  const totalItems = items.length;
  const lowStockItems = items.filter(item => (item.status === 'Low Stock' || item.status === 'Out of Stock')).length;
  const totalValue = items.reduce((sum, item) => sum + (Number(item.quantity) * Number(item.price || 0)), 0);

  return (
    <div className="min-h-screen bg-base-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <Package className="w-8 h-8 text-green-500" />
            <h1 className="text-3xl font-bold text-base-content">Inventory Management</h1>
          </div>
          
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <div className="bg-base-200 rounded-xl shadow-sm border border-base-300 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-base-content/70 text-sm font-medium">Total Items</p>
                  <p className="text-2xl font-bold text-base-content">{totalItems}</p>
                </div>
                <TrendingUp className="w-8 h-8 text-info" />
              </div>
            </div>
            <div className="bg-base-200 rounded-xl shadow-sm border border-base-300 p-6">
              <div className="flex items-center justify-between">
                <Link to={"/lowproducts"} className='cursor-pointer'>
                  <p className="text-base-content/70 text-sm font-medium">Low Stock Alerts</p>
                  <p className="text-2xl font-bold text-warning">{lowStockItems}</p>
                </Link>
                <AlertTriangle className="w-8 h-8 text-warning" />
              </div>
            </div>
            <div className="bg-base-200 rounded-xl shadow-sm border border-base-300 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-base-content/70 text-sm font-medium">Total Value</p>
                  <p className="text-2xl font-bold text-green-500">${totalValue.toLocaleString()}</p>
                </div>
                <Package className="w-8 h-8 text-green-500" />
              </div>
            </div>
          </div>

          {/* Controls */}
          <div className="bg-base-200 rounded-xl shadow-sm border border-base-300 p-6">
            <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
              <div className="flex flex-col md:flex-row gap-4 flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-base-content/50 w-4 h-4" />
                  <input
                    type="text"
                    placeholder="Search items..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 pr-4 py-2 border border-base-300 bg-base-100 text-base-content rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>
                <div className="relative">
                  <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-base-content/50 w-4 h-4" />
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="pl-10 pr-8 py-2 border border-base-300 bg-base-100 text-base-content rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent appearance-none"
                  >
                    {categories.map(category => (
                      <option key={category} value={category}>{category}</option>
                    ))}
                  </select>
                </div>
              </div>
              <button
                onClick={() => setShowAddForm(true)}
                className="flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg transition-colors"
              >
                <Plus className="w-4 h-4" />
                Add Item
              </button>
            </div>
          </div>
        </div>

        {/* Add Item Form */}
        {showAddForm && (
          <div className="fixed inset-0 bg-neutral/50 flex items-center justify-center z-50 p-4">
            <div className="bg-base-100 rounded-xl shadow-xl max-w-md w-full p-6 border border-base-300">
              <h3 className="text-lg font-semibold mb-4 text-base-content">Add New Item</h3>
              <div className="space-y-4">
                <input
                  type="text"
                  placeholder="Item Name"
                  value={newItem.name}
                  onChange={(e) => setNewItem({...newItem, name: e.target.value})}
                  className="w-full px-3 py-2 border border-base-300 bg-base-100 text-base-content rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                />
                <input
                  type="text"
                  placeholder="SKU"
                  value={newItem.sku}
                  onChange={(e) => setNewItem({...newItem, sku: e.target.value})}
                  className="w-full px-3 py-2 border border-base-300 bg-base-100 text-base-content rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                />
                <select
                  value={newItem.category}
                  onChange={(e) => setNewItem({...newItem, category: e.target.value})}
                  className="w-full px-3 py-2 border border-base-300 bg-base-100 text-base-content rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  <option value="Electronics">Electronics</option>
                  <option value="Furniture">Furniture</option>
                  <option value="Appliances">Appliances</option>
                  <option value="Stationery">Stationery</option>
                </select>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    placeholder="Quantity"
                    value={newItem.quantity}
                    onChange={(e) => setNewItem({...newItem, quantity: e.target.value})}
                    className="px-3 py-2 border border-base-300 bg-base-100 text-base-content rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                  <input
                    type="number"
                    placeholder="Min Stock"
                    value={newItem.minStock}
                    onChange={(e) => setNewItem({...newItem, minStock: e.target.value})}
                    className="px-3 py-2 border border-base-300 bg-base-100 text-base-content rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    step="0.01"
                    placeholder="Price"
                    value={newItem.price}
                    onChange={(e) => setNewItem({...newItem, price: e.target.value})}
                    className="px-3 py-2 border border-base-300 bg-base-100 text-base-content rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                  <input
                    type="text"
                    placeholder="Location"
                    value={newItem.location}
                    onChange={(e) => setNewItem({...newItem, location: e.target.value})}
                    className="px-3 py-2 border border-base-300 bg-base-100 text-base-content rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  />
                </div>
              </div>
              <div className="flex gap-2 mt-6">
                <button
                  onClick={handleAddItem}
                  className="flex-1 bg-green-500 hover:bg-green-600 text-white py-2 px-4 rounded-lg transition-colors"
                >
                  Add Item
                </button>
                <button
                  onClick={() => setShowAddForm(false)}
                  className="flex-1 bg-base-300 hover:bg-base-300/80 text-base-content py-2 px-4 rounded-lg transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Table */}
        <div className="bg-base-200 rounded-xl shadow-sm border border-base-300 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-base-300 border-b border-base-300">
                <tr>
                  <th 
                    className="text-left py-4 px-6 font-semibold text-base-content cursor-pointer hover:bg-base-300/50 transition-colors"
                    onClick={() => handleSort('name')}
                  >
                    Item Name
                  </th>
                  <th 
                    className="text-left py-4 px-6 font-semibold text-base-content cursor-pointer hover:bg-base-300/50 transition-colors"
                    onClick={() => handleSort('sku')}
                  >
                    SKU
                  </th>
                  <th 
                    className="text-left py-4 px-6 font-semibold text-base-content cursor-pointer hover:bg-base-300/50 transition-colors"
                    onClick={() => handleSort('category')}
                  >
                    Category
                  </th>
                  <th 
                    className="text-left py-4 px-6 font-semibold text-base-content cursor-pointer hover:bg-base-300/50 transition-colors"
                    onClick={() => handleSort('quantity')}
                  >
                    Quantity
                  </th>
                  <th 
                    className="text-left py-4 px-6 font-semibold text-base-content cursor-pointer hover:bg-base-300/50 transition-colors"
                    onClick={() => handleSort('price')}
                  >
                    Price
                  </th>
                  <th className="text-left py-4 px-6 font-semibold text-base-content">Location</th>
                  <th className="text-left py-4 px-6 font-semibold text-base-content">Status</th>
                  <th className="text-left py-4 px-6 font-semibold text-base-content">Last Updated</th>
                  <th className="text-right py-4 px-6 font-semibold text-base-content">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredAndSortedItems.map((item) => (
                  <tr key={item.id} className="border-b border-base-300 hover:bg-base-300/30 transition-colors">
                    <td className="py-4 px-6 font-medium text-base-content">{item.name}</td>
                    <td className="py-4 px-6 text-base-content/70 font-mono text-sm">{item.sku}</td>
                    <td className="py-4 px-6 text-base-content/70">{item.category}</td>
                    <td className="py-4 px-6">
                      <div className="flex flex-col">
                        <span className="font-medium text-base-content">{item.quantity}</span>
                        <span className="text-xs text-base-content/50">Min: {item.minStock}</span>
                      </div>
                    </td>
                    <td className="py-4 px-6 font-medium text-base-content">${Number(item.price || 0).toFixed(2)}</td>
                    <td className="py-4 px-6 text-base-content/70 font-mono text-sm">{item.location}</td>
                    <td className="">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(item.status)}`}>
                        {item.status}
                      </span>
                    </td>
                    <td className="py-4 px-6 text-base-content/70 text-sm">{item.lastUpdated}</td>
                    <td className="py-4 px-6 text-right">
                      <div className="flex gap-2 justify-end">
                        <button className="p-2 text-base-content/50 hover:text-secondary hover:bg-secondary/10 rounded-lg transition-colors">
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDeleteItem(item.id)}
                          className="p-2 text-base-content/50 hover:text-error hover:bg-error/10 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {filteredAndSortedItems.length === 0 && (
          <div className="text-center py-12 text-base-content/50">
            No items found matching your search criteria.
          </div>
        )}
      </div>
    </div>
  );
};

export default Inventory;
