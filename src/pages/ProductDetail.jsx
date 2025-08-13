import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import ContainerTemplate from '../components/ContainerTemplate';
import { toast } from 'react-toastify';
import { useSelector } from 'react-redux';


const AdminProductDetail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [product, setProduct] = useState(null);
    const [selectedImage, setSelectedImage] = useState(0);
    const [editMode, setEditMode] = useState(false);
    const [formData, setFormData] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const URL = import.meta.env.VITE_BACKEND_URL + '/api/products';
    const DeleteUrl = import.meta.env.VITE_BACKEND_URL + `/api/products/${id}`
    const token = useSelector((state) => state?.user.token)
    console.log("Token :", token);
    
   
    const getSingleProduct = async () => {
        try {
            setLoading(true);
            setError(null);
            const request = await axios.get(URL);
            const result = request.data.data.find(item => item._id.toString() === id.toString());
            if (!result) {
                throw new Error('Product not found');
            }
            setProduct(result);
            setFormData({
                name: result.name,
                shopname: result.storeName,
                description: result.description,
                stock: result.stock,
                lowStockThreshold: result.lowStockThreshold,
                isActive: result.isActive,
                price: {
                    sellingPrice: result.price?.sellingPrice || 0,
                    costPrice: result.price?.costPrice || 0,
                },
                category: result.category?.title || '',
                tags: result.tags?.join(', ') || '',
            });
        } catch (err) {
            console.error('Error fetching product:', err);
            setError(err.message || 'Failed to load product');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        getSingleProduct();
    }, [id]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        if (name.includes('price.')) {
            const priceField = name.split('.')[1];
            setFormData({
                ...formData,
                price: { ...formData.price, [priceField]: parseFloat(value)  },
            });
        } else {
            setFormData({ ...formData, [name]: value });
        }
    };

    const handleSaveChanges = async () => {
        try {

            const updatedProduct = {
                ...formData,
                tags: formData.tags.split(',').map(tag => tag.trim()),
                price: {
                    sellingPrice: parseFloat(formData.price.sellingPrice) * 1000,
                    costPrice: parseFloat(formData.price.costPrice) * 1000,
                },
            };
            await axios.put(`${DeleteUrl}`, updatedProduct, {
                 headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
            setProduct({ ...product, ...updatedProduct });
            setEditMode(false);
            toast.success('Product changed successfully!');
        } catch (err) {
            console.error('Error updating product:', err);
            setError('Failed to update product');
        }
    };

    const handleToggleStatus = async () => {
        try {
            const updatedStatus = !product.isActive;
            await axios.patch(`${DeleteUrl}`, { isActive: updatedStatus });
            setProduct({ ...product, isActive: updatedStatus });
            setFormData({ ...formData, isActive: updatedStatus });
            toast.success(`Product status set to ${updatedStatus ? 'Active' : 'Inactive'}`)
        } catch (err) {
            console.error('Error updating status:', err);
            setError('Failed to update product status');
        }
    };
        const handleDeleteProduct = async () => {
             
        try {
            const response = await axios.delete(`${DeleteUrl}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
            toast.success("Products deleted successfuly")
            navigate('/allproduct');
            console.log('Delete: ', response);

        } catch (err) {
            console.error('Error deleting product:', err);
            setError('Failed to delete product');
            toast.error("O'chirishda xatolik yuz berdi")
        }

    }
  

    const formatPrice = (price) => {
        console.log("FORMAT: ", price)
        if (typeof price !== 'number') return 'N/A';

        return new Intl.NumberFormat('uz-UZ', {
            style: 'currency',
            currency: 'UZS',
        }).format(price);

    };

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <span className="loading loading-spinner loading-lg"></span>
            </div>
        );
    }

    if (error || !product) {
        return (
            <div className="min-h-screen flex-1 w-full flex items-center justify-center">
                <div className="alert alert-error">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16c-.77.833.192 2.5 1.732 2.5z" />
                    </svg>
                    <span>{error || 'Product not found'}</span>
                </div>
            </div>
        );
    }


    return (
        <ContainerTemplate>
            <div className="min-h-screen bg-base-100">
                {/* Simple Breadcrumb */}
                <nav className="text-sm text-base-content/60 mb-8">
                    <a onClick={() => navigate('/admin/products')} className="hover:text-primary cursor-pointer">
                        Products
                    </a>
                    <span className="mx-2">/</span>
                    <span className="text-base-content">{product.name}</span>
                </nav>

                {/* Header */}
                <div className="flex justify-between items-start mb-12">
                    <h1 className="text-2xl font-light text-base-content">Here is <span className='uppercase text-primary'>{product.name}</span> details</h1>
                    <div className="flex gap-3">
                        <button
                            className="px-4 py-2 text-sm border border-base-content/60 rounded-lg text-base-content hover:bg-base-300 transition-colors"
                            onClick={() => setEditMode(!editMode)}
                        >
                            {editMode ? 'Cancel' : 'Edit'}
                        </button>
                        <button
                            className={`px-4 py-2 text-sm rounded-lg transition-colors ${product.isActive
                                ? 'border border-warning text-warning hover:bg-warning/10'
                                : 'border border-success text-success hover:bg-success/10'
                                }`}
                            onClick={handleToggleStatus}
                        >
                            {product.isActive ? 'Deactivate' : 'Activate'}
                        </button>
                        <button
                            className="px-4 py-2 text-sm border rounded-lg border-error text-error hover:bg-error/10 transition-colors"
                            onClick={handleDeleteProduct}
                        >
                            Delete
                        </button>
                    </div>
                </div>

                <div className="grid lg:grid-cols-2 gap-8 mb-16">
                    {/* Product Images */}
                    <div className="backdrop-blur-sm bg-base-100/80 border border-primary/30 rounded-3xl p-8 shadow-xl hover:shadow-2xl transition-all duration-300">
                        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-base-200 to-base-300 shadow-2xl">
                            <img
                                src={`https://abdulaziz-test.onrender.com${product?.images[0]}`}
                                alt={product.name}
                                className="w-full aspect-square object-cover transition-transform duration-700 hover:scale-105"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-base-content/10 to-transparent opacity-0 hover:opacity-100 transition-opacity duration-300" />
                        </div>

                        {product.images?.length > 0 && (
                            <div className="flex gap-3 overflow-x-auto p-3 scrollbar-hide">
                                {product.images.map((image, index) => (
                                    <div
                                        key={index}
                                        className={`relative flex-shrink-0 rounded-xl overflow-hidden cursor-pointer transition-all duration-300 ${selectedImage === index
                                                ? 'ring-3 ring-primary ring-offset-2 ring-offset-base-100 scale-105 shadow-lg'
                                                : 'hover:scale-105 opacity-70 hover:opacity-100'
                                            }`}
                                        onClick={() => setSelectedImage(index)}
                                    >
                                        <img
                                            src={image}
                                            alt={`${product.name} ${index + 1}`}
                                            className="w-20 h-20 object-cover"
                                        />
                                    </div>
                                ))}
                            </div>
                        )}

                        <h1 className="text-2xl font-light text-base-content">{product.name}</h1>
                    </div>


                    {/* Product Info */}
                    <div className="space-y-8">
                        {loading ? (
                            <div className='flex w-52 flex-col gap-4'>
                                <div className='skeleton h-32 w-full'></div>
                                <div className='skeleton h-4 w-28'></div>
                                <div className='skeleton h-4 w-full'></div>
                                <div className='skeleton h-4 w-full'></div>
                            </div>
                        ) : (
                            <div className="backdrop-blur-sm bg-base-100/80 border border-primary/30 rounded-3xl p-8 shadow-xl hover:shadow-2xl transition-all duration-300">
                                {editMode ? (
                                    <div className="space-y-6 ">
                                        <div className="flex items-center gap-3 mb-8">
                                            <div className="w-2 h-8 bg-gradient-to-b from-primary to-primary/50 rounded-full"></div>
                                            <h3 className="text-2xl font-semibold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
                                                Edit Product
                                            </h3>
                                        </div>

                                        <div className="space-y-6 ">
                                            <div className="group">
                                                <label className="block text-sm font-medium text-base-content/70 mb-3 group-focus-within:text-primary transition-colors">
                                                    Product Name
                                                </label>
                                                <input
                                                    type="text"
                                                    name="name"
                                                    value={formData.name}
                                                    onChange={handleInputChange}
                                                    className="w-full px-4 py-4 rounded-xl border border-base-300 bg-base-200/50 backdrop-blur-sm focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition-all duration-300 hover:bg-base-200/80"
                                                    placeholder="Enter product name"
                                                />
                                            </div>

                                            <div className="group">
                                                <label className="block text-sm font-medium text-base-content/70 mb-3 group-focus-within:text-primary transition-colors">
                                                    Description
                                                </label>
                                                <textarea
                                                    name="description"
                                                    value={formData.description}
                                                    onChange={handleInputChange}
                                                    rows="4"
                                                    className="w-full px-4 py-4 rounded-xl border border-base-300 bg-base-200/50 backdrop-blur-sm focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition-all duration-300 resize-none hover:bg-base-200/80"
                                                    placeholder="Describe your product..."
                                                />
                                            </div>

                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                                <div className="group">
                                                    <label className="block text-sm font-medium text-base-content/70 mb-3 group-focus-within:text-primary transition-colors">
                                                        💰 Selling Price
                                                    </label>
                                                    <input
                                                        type="number"
                                                        name="price.sellingPrice"
                                                        value={formData.price.sellingPrice}
                                                        onChange={handleInputChange}
                                                        className="w-full px-4 py-4 rounded-xl border border-base-300 bg-base-200/50 backdrop-blur-sm focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition-all duration-300 hover:bg-base-200/80"
                                                    />
                                                </div>
                                                <div className="group">
                                                    <label className="block text-sm font-medium text-base-content/70 mb-3 group-focus-within:text-primary transition-colors">
                                                        📊 Cost Price
                                                    </label>
                                                    <input
                                                        type="number"
                                                        name="price.costPrice"
                                                        value={formData.price.costPrice / 1000}
                                                        onChange={handleInputChange}
                                                        className="w-full px-4 py-4 rounded-xl border border-base-300 bg-base-200/50 backdrop-blur-sm focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition-all duration-300 hover:bg-base-200/80"
                                                    />
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                                <div className="group">
                                                    <label className="block text-sm font-medium text-base-content/70 mb-3 group-focus-within:text-primary transition-colors">
                                                        📦 Stock Quantity
                                                    </label>
                                                    <input
                                                        type="number"
                                                        name="stock"
                                                        value={formData.stock}
                                                        onChange={handleInputChange}
                                                        className="w-full px-4 py-4 rounded-xl border border-base-300 bg-base-200/50 backdrop-blur-sm focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition-all duration-300 hover:bg-base-200/80"
                                                        min="0"
                                                        placeholder="0"
                                                    />
                                                </div>
                                                <div className="group">
                                                    <label className="block text-sm font-medium text-base-content/70 mb-3 group-focus-within:text-primary transition-colors">
                                                        ⚠️ Low Stock Alert
                                                    </label>
                                                    <input
                                                        type="number"
                                                        name="lowStockThreshold"
                                                        value={formData.lowStockThreshold}
                                                        onChange={handleInputChange}
                                                        className="w-full px-4 py-4 rounded-xl border border-base-300 bg-base-200/50 backdrop-blur-sm focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition-all duration-300 hover:bg-base-200/80"
                                                        min="0"
                                                        placeholder="0"
                                                    />
                                                </div>
                                            </div>

                                            <div className="group">
                                                <label className="block text-sm font-medium text-base-content/70 mb-3 group-focus-within:text-primary transition-colors">
                                                    🏷️ Category
                                                </label>
                                                <input
                                                    type="text"
                                                    name="category"
                                                    value={formData.category}
                                                    onChange={handleInputChange}
                                                    className="w-full px-4 py-4 rounded-xl border border-base-300 bg-base-200/50 backdrop-blur-sm focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition-all duration-300 hover:bg-base-200/80"
                                                    placeholder="e.g., Electronics, Fashion"
                                                />
                                            </div>

                                            <div className="group">
                                                <label className="block text-sm font-medium text-base-content/70 mb-3 group-focus-within:text-primary transition-colors">
                                                    🏷️ Tags
                                                </label>
                                                <input
                                                    type="text"
                                                    name="tags"
                                                    value={formData.tags}
                                                    onChange={handleInputChange}
                                                    className="w-full px-4 py-4 rounded-xl border border-base-300 bg-base-200/50 backdrop-blur-sm focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition-all duration-300 hover:bg-base-200/80"
                                                    placeholder="tag1, tag2, tag3"
                                                />
                                            </div>

                                            <button
                                                className="w-full py-4 px-6 bg-gradient-to-r from-primary to-primary/80 text-primary-content font-semibold rounded-xl shadow-lg hover:shadow-xl hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 hover:from-primary/90 hover:to-primary/70"
                                                onClick={handleSaveChanges}
                                            >
                                                💾 Save Changes
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="space-y-8">
                                        {/* Pricing Section */}
                                        <div className="text-center py-6 border-b border-base-300/50">
                                            <div className="flex items-center justify-center gap-6 mb-2">
                                                <div className="text-4xl flex flex-col font-bold bg-gradient-to-r from-primary via-primary to-primary/80 bg-clip-text text-transparent">
                                                    <p>{formatPrice(product?.price?.sellingPrice)}</p>
                                                    <p className='text-lg'>Selling price</p>
                                                </div>
                                                <div className="text-4xl font-bold text-warning/80">
                                                    <p>{formatPrice(product.price?.costPrice)}</p>
                                                    <p className='text-lg'>Cost Price</p>
                                                </div>
                                            </div>
                                            <div className="text-sm text-base-content/60 font-medium">
                                                Best Price Guaranteed
                                            </div>
                                        </div>

                                        {/* Product Details Grid */}
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                            <div className="bg-gradient-to-br from-info/10 to-info/20 rounded-2xl p-6 border border-info/30">
                                                <div className="flex items-center gap-3 mb-2">
                                                    <div className="w-10 h-10 rounded-full bg-info/20 flex items-center justify-center">
                                                        🏷️
                                                    </div>
                                                    <span className="text-sm font-medium text-base-content/70">Category</span>
                                                </div>
                                                <div className="text-lg font-semibold text-base-content">
                                                    {product.category?.title || 'Uncategorized'}
                                                </div>
                                            </div>

                                            <div className="bg-gradient-to-br from-success/10 to-success/20 rounded-2xl p-6 border border-success/30">
                                                <div className="flex items-center gap-3 mb-2">
                                                    <div className="w-10 h-10 rounded-full bg-success/20 flex items-center justify-center">
                                                        {product.isActive ? '✅' : '❌'}
                                                    </div>
                                                    <span className="text-sm font-medium text-base-content/70">Status</span>
                                                </div>
                                                <div className={`text-lg font-semibold ${product.isActive ? 'text-success' : 'text-error'}`}>
                                                    {product.isActive ? 'Active' : 'Inactive'}
                                                </div>
                                            </div>

                                            <div className="bg-gradient-to-br from-secondary/10 to-secondary/20 rounded-2xl p-6 border border-secondary/30">
                                                <div className="flex items-center gap-3 mb-2">
                                                    <div className="w-10 h-10 rounded-full bg-secondary/20 flex items-center justify-center">
                                                        📦
                                                    </div>
                                                    <span className="text-sm font-medium text-base-content/70">In Stock</span>
                                                </div>
                                                <div className="text-lg font-semibold text-base-content">
                                                    {product.stock} items
                                                </div>
                                            </div>

                                            <div className="bg-gradient-to-br from-warning/10 to-warning/20 rounded-2xl p-6 border border-warning/30">
                                                <div className="flex items-center gap-3 mb-2">
                                                    <div className="w-10 h-10 rounded-full bg-warning/20 flex items-center justify-center">
                                                        ⚠️
                                                    </div>
                                                    <span className="text-sm font-medium text-base-content/70">Low Stock Alert</span>
                                                </div>
                                                <div className="text-lg font-semibold text-base-content">
                                                    {product.lowStockThreshold || 0} items
                                                </div>
                                            </div>
                                        </div>

                                        {/* Seller Info Card */}
                                        <div className="bg-gradient-to-br from-base-200/50 to-base-300/50 rounded-2xl p-6 border border-base-300/50">
                                            <div className="flex items-center gap-3 mb-6">
                                                <div className="w-2 h-8 bg-gradient-to-b from-primary to-primary/50 rounded-full"></div>
                                                <h3 className="text-xl font-semibold text-base-content/80">Seller Information</h3>
                                            </div>

                                            <div className="flex items-center gap-4">
                                                <div className="relative">
                                                    <div className="w-16 h-16 rounded-2xl overflow-hidden bg-gradient-to-br from-primary/20 to-primary/10 ring-2 ring-primary/20 ring-offset-2 ring-offset-base-100">
                                                        <img
                                                            src={product.seller?.img || '/placeholder.png'}
                                                            alt={product.seller?.username || 'Seller'}
                                                            className="w-full h-full object-cover"
                                                        />
                                                    </div>
                                                    {product.seller?.isVerifiedSeller && (
                                                        <div className="absolute -top-1 -right-1 w-6 h-6 bg-success rounded-full flex items-center justify-center text-success-content text-xs">
                                                            ✓
                                                        </div>
                                                    )}
                                                </div>

                                                <div className="flex-1">
                                                    <div className="font-semibold text-lg text-base-content mb-1">
                                                        {product.seller?.storeName || 'Unknown Store'}
                                                    </div>
                                                    <div className="text-base-content/70 mb-2">
                                                        @{product.seller?.username || 'unknown'}
                                                    </div>
                                                    <div className="flex items-center gap-3">
                                                        {product.seller?.isVerifiedSeller && (
                                                            <span className="px-3 py-1 bg-success/20 text-success text-xs font-medium rounded-full">
                                                                ✓ Verified
                                                            </span>
                                                        )}
                                                        <span className="px-3 py-1 bg-primary/20 text-primary text-xs font-medium rounded-full">
                                                            {product.shop?.TariffPlan || 'Basic Plan'}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {/* Shop Ban Notice */}
                {product.shop?.isBanned?.status && (
                    <div className="border-l-2 border-warning bg-warning/10 p-4 text-sm">
                        <div className="font-medium text-warning mb-1">Shop Restriction Notice</div>
                        <div className="text-base-content/80">
                            This shop is temporarily restricted until{' '}
                            {new Date(product.shop.isBanned.to).toLocaleDateString()}. {' '}
                            Reason: {product.shop.isBanned.reason}
                        </div>
                    </div>
                )}
            </div>
        </ContainerTemplate>
    );
};

export default AdminProductDetail;