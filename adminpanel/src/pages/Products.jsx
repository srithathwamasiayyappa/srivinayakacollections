import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../api';
import { Plus, Edit, Trash2, X, AlertTriangle, Palette, ChevronDown, ChevronUp, Eye } from 'lucide-react';
import { getUploadUrl } from '../config/urls';

const SIZES = [
    'Free Size',
    'XS',
    'S',
    'M',
    'L',
    'XL',
    'XXL',
    '3XL',
    '4XL',
    '5XL',
    'Blouse 34',
    'Blouse 36',
    'Blouse 38',
    'Blouse 40',
    'Blouse 42',
];

// Curated saree colour palette with hex values
const SAREE_COLORS = [
    { name: 'Crimson Red', hex: '#DC143C' },
    { name: 'Deep Maroon', hex: '#800000' },
    { name: 'Royal Blue', hex: '#4169E1' },
    { name: 'Navy Blue', hex: '#001F5B' },
    { name: 'Peacock Green', hex: '#00827F' },
    { name: 'Emerald Green', hex: '#2E8B57' },
    { name: 'Bottle Green', hex: '#006A4E' },
    { name: 'Mustard Yellow', hex: '#E1A818' },
    { name: 'Turmeric Gold', hex: '#D4A520' },
    { name: 'Saffron Orange', hex: '#FF6700' },
    { name: 'Coral Pink', hex: '#F88379' },
    { name: 'Hot Pink', hex: '#FF69B4' },
    { name: 'Rose Pink', hex: '#FF007F' },
    { name: 'Pastel Pink', hex: '#FFB6C1' },
    { name: 'Lavender', hex: '#967BB6' },
    { name: 'Deep Purple', hex: '#4B0082' },
    { name: 'Ivory White', hex: '#FFFFF0' },
    { name: 'Off White', hex: '#FAF0E6' },
    { name: 'Cream', hex: '#FFFDD0' },
    { name: 'Champagne', hex: '#F7E7CE' },
    { name: 'Ash Grey', hex: '#B2BEB5' },
    { name: 'Charcoal Grey', hex: '#36454F' },
    { name: 'Black', hex: '#1C1C1C' },
    { name: 'Bronze', hex: '#CD7F32' },
    { name: 'Antique Gold', hex: '#B8860B' },
    { name: 'Copper', hex: '#B87333' },
    { name: 'Teal', hex: '#008080' },
    { name: 'Turquoise', hex: '#40E0D0' },
    { name: 'Sky Blue', hex: '#87CEEB' },
    { name: 'Mint Green', hex: '#98FF98' },
    { name: 'Sandal', hex: '#C2956C' },
    { name: 'Chocolate', hex: '#7B3F00' },
];

// Global color map for non-standard names
const ETHNIC_COLOR_MAP = {
    'emeraldgreen': '#50c878',
    'midnightblue': '#191970',
    'mustard': '#e1ad01',
    'peach': '#ffcba4',
    'olivegreen': '#808000',
    'royalview': '#4169e1',
    'rust': '#b7410e',
    'magenta': '#ff00ff',
    'gold': '#ffd700',
    'silver': '#c0c0c0',
    'beige': '#f5f5dc',
    'cream': '#fffdd0',
    'wine': '#722f37',
    'navyblue': '#000080',
    'deepmaroon': '#800000',
    'crimson': '#dc143c'
};

// Build a lookup map for quick hex retrieval
const COLOR_HEX_MAP = {
    ...Object.fromEntries(SAREE_COLORS.map(c => [c.name, c.hex])),
    ...Object.fromEntries(SAREE_COLORS.map(c => [c.name.toLowerCase(), c.hex])),
    ...ETHNIC_COLOR_MAP
};

// Reverse map for hex to name
const COLOR_NAME_MAP = {
    ...Object.fromEntries(Object.entries(COLOR_HEX_MAP).map(([name, hex]) => [hex.toLowerCase(), name])),
    '#924949': 'Rustic Rose',
    '#9b4646': 'Vintage Red',
    '#50c878': 'Emerald',
    '#191970': 'Midnight Blue',
    '#e1ad01': 'Boutique Mustard',
    '#722f37': 'Wine Berry'
};

const getHexForColor = (colorName) => {
    if (!colorName || colorName === 'Colour*') return '#888888';
    // If it's something like "Rose (#924949)", extract the hex
    const hexMatch = colorName.match(/#[a-fA-F0-9]{3,6}/);
    if (hexMatch) return hexMatch[0];
    
    const clean = colorName.replace(/\s+/g, '').toLowerCase();
    const result = COLOR_HEX_MAP[clean] || colorName; 
    return result;
};

const getFriendlyColorName = (val) => {
    if (!val || val === 'Colour*') return val;
    // Handle 'Name (#Hex)' format
    if (val.includes('(#')) return val.split('(#')[0].trim();
    // Check if it's already a clean hex
    if (val.startsWith('#') && COLOR_NAME_MAP[val.toLowerCase()]) {
        const name = COLOR_NAME_MAP[val.toLowerCase()];
        return name.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
    }
    return val;
};

const getAttributeValues = (attributes = [], names = []) => {
    const normalizedNames = names.map(name => String(name).trim().toLowerCase());
    const matchedAttribute = attributes.find(attribute =>
        normalizedNames.includes(String(attribute?.name || '').trim().toLowerCase())
    );
    return matchedAttribute?.values || [];
};

// Auto-generate a variant SKU from master SKU + colour + size
const generateVariantSku = (masterSku, colorName, size) => {
    const colorCode = colorName
        .split(' ')
        .map(w => w[0]?.toUpperCase() || '')
        .join('')
        .slice(0, 3);
    const sizeCode = size.replace(/\s+/g, '').toUpperCase().slice(0, 4);
    return masterSku ? `${masterSku}-${colorCode}-${sizeCode}` : '';
};

const getProductPricingFromVariants = (variants = [], fallbackBasePrice = 0, fallbackMrp = 0) => {
    if (!variants.length) {
        return {
            basePrice: Number(fallbackBasePrice || 0),
            discountPrice: Number(fallbackMrp || 0),
        };
    }

    const sorted = [...variants].sort((a, b) => Number(a.basePrice || 0) - Number(b.basePrice || 0));
    const cheapest = sorted[0];

    return {
        basePrice: Number(cheapest?.basePrice || 0),
        discountPrice: Number(cheapest?.mrpPrice || cheapest?.basePrice || 0),
    };
};

const normalizeVariantPricing = (variant = {}, fallbackBasePrice = 0, fallbackMrp = 0) => {
    const parsedBasePrice = Number(variant.basePrice ?? 0);
    const parsedAdditionalPrice = Number(variant.additionalPrice ?? 0);
    const computedBasePrice = parsedBasePrice > 0
        ? parsedBasePrice
        : Math.max(Number(fallbackBasePrice || 0) + parsedAdditionalPrice, 0);

    const parsedMrpPrice = Number(variant.mrpPrice ?? 0);
    const computedMrpPrice = parsedMrpPrice > 0
        ? parsedMrpPrice
        : Math.max(Number(fallbackMrp || 0), computedBasePrice);

    return {
        ...variant,
        basePrice: computedBasePrice,
        mrpPrice: computedMrpPrice,
    };
};

const emptyVariant = () => ({
    color: '',
    colorHex: '#6B6B6B',
    size: 'Free Size',
    sku: '',
    basePrice: 0,
    mrpPrice: 0,
    additionalPrice: 0,
    countInStock: 0,
    imageUrl: '',
    _tempId: Date.now() + Math.random(),
});

const emptyForm = () => ({
    name: '',
    sku: 'SVC-' + Math.random().toString(36).substring(2, 8).toUpperCase(),
    basePrice: '',
    discountPrice: '',
    fabric: '',
    brand: '',
    zariType: '',
    sareeLength: '5.5 meters',
    blouseLength: '0.8 meters',
    description: '',
    category: '',
    subCategory: '',
    childCategory: '',
    images: [''],
    isFeatured: false,
    isTrending: false,
    isBestSeller: false,
    isNewArrival: false,
    isWeekendSale: false,
    isRegularCollection: false,
    variants: [],
    slug: '',
});

const ColorSearchableSelect = ({ value, onChange, options, getHex }) => {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = React.useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <div className="relative flex-1" ref={dropdownRef}>
            <div 
                onClick={() => setIsOpen(!isOpen)}
                className="w-full border bg-white border-gray-200 p-2 rounded-lg text-xs cursor-pointer flex items-center justify-between shadow-sm transition-all hover:border-amber-200"
            >
                <div className="flex items-center gap-2 overflow-hidden">
                    {value && <div className="w-3.5 h-3.5 rounded-full shrink-0 border border-gray-100 shadow-inner" style={{ backgroundColor: getHex(value) }}></div>}
                    <span className="truncate font-bold text-gray-700">{getFriendlyColorName(value) || 'Colour*'}</span>
                </div>
                <ChevronDown size={14} className={`text-gray-400 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
            </div>
            
            {isOpen && (
                <div className="absolute z-[60] left-0 mt-1 w-full bg-white border border-gray-100 rounded-xl shadow-2xl max-h-64 overflow-y-auto custom-scrollbar p-1.5 ring-4 ring-black/5 animate-in fade-in zoom-in duration-200">
                    <div 
                        onClick={() => { onChange(''); setIsOpen(false); }}
                        className="p-2 text-[10px] uppercase font-black tracking-widest text-gray-300 hover:text-red-500 cursor-pointer"
                    >
                        Clear Selection
                    </div>
                    {options.map((color, i) => {
                        const hex = getHex(color);
                        const displayName = color.includes('(#') ? color.split('(#')[0].trim() : getFriendlyColorName(color);
                        return (
                            <div 
                                key={i}
                                onClick={() => {
                                    onChange(color);
                                    setIsOpen(false);
                                }}
                                className={`flex items-center gap-3 p-2.5 hover:bg-amber-50 rounded-lg cursor-pointer transition-all group ${value === color ? 'bg-amber-50/50' : ''}`}
                            >
                                <div className="w-5 h-5 rounded-full border-2 border-white shadow-sm shrink-0 transition-transform group-hover:scale-110" style={{ backgroundColor: hex }}></div>
                                <span className={`text-xs truncate transition-colors ${value === color ? 'text-amber-900 font-bold' : 'text-gray-600'}`}>{displayName}</span>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

const Products = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [attributes, setAttributes] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [formData, setFormData] = useState(emptyForm());
    const [deleteTarget, setDeleteTarget] = useState(null);
    const [error, setError] = useState('');
    const [expandedProduct, setExpandedProduct] = useState(null);
    const [viewingProduct, setViewingProduct] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 8;

    useEffect(() => {
        fetchProducts();
        fetchCategories();
        fetchAttributes();
    }, []);

    const fetchProducts = async () => {
        try {
            const firstPageRes = await API.get('/api/products', { params: { page: 1, limit: 100 } });
            const firstPageData = firstPageRes.data;

            if (Array.isArray(firstPageData)) {
                setProducts(firstPageData);
                return;
            }

            const initialProducts = firstPageData.products || [];
            const totalPages = Number(firstPageData.pages || 1);

            if (totalPages <= 1) {
                setProducts(initialProducts);
                return;
            }

            const remainingPageRequests = Array.from({ length: totalPages - 1 }, (_, index) =>
                API.get('/api/products', { params: { page: index + 2, limit: 100 } })
            );

            const remainingResponses = await Promise.all(remainingPageRequests);
            const remainingProducts = remainingResponses.flatMap((response) => response.data?.products || []);

            setProducts([...initialProducts, ...remainingProducts]);
        } catch (err) {
            setError('Failed to load products');
        }
    };

    // Auto-open product from URL ID
    useEffect(() => {
        if (id && products.length > 0) {
            const product = products.find(p => p._id === id);
            if (product) {
                openModal(product);
            }
        }
    }, [id, products]);

    const fetchCategories = async () => {
        try {
            const { data } = await API.get('/api/categories');
            setCategories(data);
        } catch (err) { }
    };

    const fetchAttributes = async () => {
        try {
            const { data } = await API.get('/api/attributes');
            setAttributes(Array.isArray(data) ? data : []);
        } catch (err) { }
    };

    const openModal = (product = null) => {
        setError('');
        if (product) {
            setEditingProduct(product);
            setFormData({
                name: product.name ?? '',
                sku: product.sku ?? '',
                basePrice: product.basePrice ?? 0,
                discountPrice: product.discountPrice ?? 0,
                fabric: product.fabric ?? '',
                brand: product.brand ?? '',
                zariType: product.zariType ?? '',
                sareeLength: product.sareeLength ?? '5.5 meters',
                blouseLength: product.blouseLength ?? '0.8 meters',
                description: product.description ?? '',
                category: product.category?._id ?? product.category ?? '',
                subCategory: product.subCategory?._id ?? product.subCategory ?? '',
                childCategory: product.childCategory?._id ?? product.childCategory ?? '',
                images: product.images && product.images.length > 0 ? product.images : [''],
                isFeatured: product.isFeatured ?? false,
                isTrending: product.isTrending ?? false,
                isBestSeller: product.isBestSeller ?? false,
                isNewArrival: product.isNewArrival ?? false,
                isWeekendSale: product.isWeekendSale ?? false,
                isRegularCollection: product.isRegularCollection ?? false,
                slug: product.slug ?? '',
                variants: (product.variants || []).map(v => ({
                    ...normalizeVariantPricing(v, product.basePrice, product.discountPrice),
                    colorHex: getHexForColor(v.color),
                    _tempId: Math.random(),
                })),
            });
        } else {
            setEditingProduct(null);
            setFormData(emptyForm());
        }
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
        setEditingProduct(null);
        setError('');
        if (id) navigate('/products'); // Clean up URL when closing
    };

    const colorOptions = getAttributeValues(attributes, ['Color', 'Colour']);
    const sizeOptions = getAttributeValues(attributes, ['Size']);
    const fabricOptions = getAttributeValues(attributes, ['Fabric']);
    const sareeLengthOptions = getAttributeValues(attributes, ['Length', 'Saree Length']);
    const blouseLengthOptions = getAttributeValues(attributes, ['Blouse Length']);
    const mergedSizeOptions = [...new Set([...(sizeOptions || []), ...SIZES])];

    // ── Image helpers ────────────────────────────────────────
    const addImage = () => setFormData(prev => ({ ...prev, images: [...prev.images, ''] }));
    const updateImage = (idx, val) => {
        const newImages = [...formData.images];
        newImages[idx] = val;
        setFormData(prev => ({ ...prev, images: newImages }));
    };
    const removeImage = (idx) => {
        const newImages = formData.images.filter((_, i) => i !== idx);
        setFormData(prev => ({ ...prev, images: newImages.length ? newImages : [''] }));
    };

    // ── Variant helpers ──────────────────────────────────────
    const addVariant = () => {
        setFormData(prev => ({ ...prev, variants: [...prev.variants, emptyVariant()] }));
    };

    const updateVariant = (tempId, field, value) => {
        setFormData(prev => ({
            ...prev,
            variants: prev.variants.map(v => {
                if (v._tempId !== tempId) return v;
                const updated = { ...v, [field]: value };

                // When colour changes, also sync the hex and regenerate SKU
                if (field === 'color') {
                    const newHex = getHexForColor(value);
                    console.log(`COLOR UPDATE [${value}] -> Hex: [${newHex}]`);
                    updated.colorHex = newHex;
                    updated.sku = generateVariantSku(prev.sku, value, updated.size);
                }
                // When size changes, regenerate SKU
                if (field === 'size') {
                    updated.sku = generateVariantSku(prev.sku, updated.color, value);
                }
                return updated;
            }),
        }));
    };

    const updateVariantPrice = (tempId, enteredPrice) => {
        setFormData(prev => {
            return {
                ...prev,
                variants: prev.variants.map(v => (
                    v._tempId === tempId
                        ? { ...v, basePrice: Number(enteredPrice) || 0 }
                        : v
                )),
            };
        });
    };

    const updateVariantMrp = (tempId, enteredPrice) => {
        setFormData(prev => ({
            ...prev,
            variants: prev.variants.map(v => (
                v._tempId === tempId
                    ? { ...v, mrpPrice: Number(enteredPrice) || 0 }
                    : v
            )),
        }));
    };

    const removeVariant = (tempId) => {
        setFormData(prev => ({
            ...prev,
            variants: prev.variants.filter(v => v._tempId !== tempId),
        }));
    };

    const addSameColorSize = (tempId) => {
        setFormData(prev => {
            const source = prev.variants.find(v => v._tempId === tempId);
            if (!source) return prev;

            const usedSizes = prev.variants
                .filter(v => v.color === source.color)
                .map(v => v.size);
            const availableSizes = mergedSizeOptions;
            const nextSize = availableSizes.find(size => !usedSizes.includes(size)) || source.size;

            const duplicate = {
                ...emptyVariant(),
                color: source.color,
                colorHex: source.colorHex,
                size: nextSize,
                sku: generateVariantSku(prev.sku, source.color, nextSize),
                basePrice: source.basePrice || 0,
                mrpPrice: source.mrpPrice || 0,
                imageUrl: source.imageUrl || '',
            };

            return {
                ...prev,
                variants: [...prev.variants, duplicate],
            };
        });
    };

    const totalVariantStock = formData.variants.reduce((sum, v) => sum + (Number(v.countInStock) || 0), 0);

    // ── Submit ────────────────────────────────────────────────
    const onSubmit = async (e) => {
        e.preventDefault();
        setError('');

        // Validate variants
        for (const v of formData.variants) {
            if (!v.color.trim()) return setError('Each variant must have a color name.');
            if (!v.sku.trim()) return setError('Each variant must have a SKU.');
        }

        const cleanVariants = formData.variants.map(({ _tempId, ...v }) => {
            const normalizedVariant = normalizeVariantPricing(v, formData.basePrice, formData.discountPrice);
            return {
                ...normalizedVariant,
                basePrice: Number(normalizedVariant.basePrice) || 0,
                mrpPrice: Number(normalizedVariant.mrpPrice) || 0,
                additionalPrice: 0,
                countInStock: Number(v.countInStock) || 0,
            };
        });

        const productPricing = getProductPricingFromVariants(cleanVariants, formData.basePrice, formData.discountPrice);

        const payload = {
            ...formData,
            slug: formData.slug || (formData.name || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, ''),
            basePrice: formData.variants.length > 0 ? productPricing.basePrice : Number(formData.basePrice),
            discountPrice: formData.variants.length > 0 ? productPricing.discountPrice : Number(formData.discountPrice),
            images: formData.images.filter(img => img.trim() !== ''),
            variants: cleanVariants,
            // Avoid sending empty strings for optional ObjectId refs
            category: formData.category || undefined,
            subCategory: formData.subCategory || undefined,
            childCategory: formData.childCategory || undefined,
        };

        try {
            if (editingProduct) {
                await API.put(`/api/products/${editingProduct._id}`, payload);
            } else {
                await API.post('/api/products', payload);
            }
            await fetchProducts();
            closeModal();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to save product.');
        }
    };

    const confirmDelete = async () => {
        try {
            await API.delete(`/api/products/${deleteTarget._id}`);
            setDeleteTarget(null);
            await fetchProducts();
        } catch (err) {
            setDeleteTarget(null);
            setError(err.response?.data?.message || 'Delete failed.');
        }
    };

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Manage Products</h1>
                    <p className="text-sm text-gray-500">Inventory and B2C catalogue management</p>
                </div>
                <button
                    onClick={() => openModal()}
                    className="bg-amber-600 hover:bg-amber-700 text-white px-6 py-2 rounded-lg flex items-center shadow transition active:scale-95"
                >
                    <Plus size={18} className="mr-2" /> Add Product
                </button>
            </div>

            {/* Search and Filters */}
            <div className="mb-6">
                <div className="relative max-w-md">
                    <input
                        type="text"
                        placeholder="Search products by name or SKU..."
                        className="w-full border border-gray-200 pl-10 pr-4 py-2.5 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none transition shadow-sm"
                        value={searchTerm}
                        onChange={(e) => {
                            setSearchTerm(e.target.value);
                            setCurrentPage(1);
                        }}
                    />
                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                        </svg>
                    </div>
                </div>
            </div>

            {/* Error Banner */}
            {error && !isModalOpen && (
                <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex justify-between items-center">
                    <span className="flex items-center gap-2"><AlertTriangle size={16} />{error}</span>
                    <button onClick={() => setError('')}><X size={16} /></button>
                </div>
            )}

            {/* ── Product List Table ─────────────────────────────── */}
            <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase w-8"></th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Category</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Price Info</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tags</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total Stock</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {(() => {
                            const filtered = products.filter(p =>
                                p.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                p.sku?.toLowerCase().includes(searchTerm.toLowerCase())
                            );
                            const displayed = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

                            if (displayed.length === 0) {
                                return (
                                    <tr>
                                        <td colSpan="7" className="px-6 py-10 text-center text-gray-400">
                                            No products found matching your search.
                                        </td>
                                    </tr>
                                );
                            }

                            return displayed.map((product) => (
                                <React.Fragment key={product._id}>
                                    <tr className="hover:bg-amber-50/20 transition-colors">
                                        <td className="px-4 py-4">
                                            {product.variants?.length > 0 && (
                                                <button
                                                    onClick={() => setExpandedProduct(expandedProduct === product._id ? null : product._id)}
                                                    className="text-gray-400 hover:text-amber-600"
                                                >
                                                    {expandedProduct === product._id ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                                                </button>
                                            )}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-900">
                                            <div className="flex items-center gap-3">
                                                {product.images?.[0] ? (
                                                    <img src={product.images[0]} alt="" className="w-10 h-10 rounded object-cover border" />
                                                ) : (
                                                    <div className="w-10 h-10 bg-gray-100 rounded flex items-center justify-center text-gray-400"><Plus size={12} /></div>
                                                )}
                                                <div>
                                                    <div className="font-semibold">{product.name}</div>
                                                    <div className="text-[10px] text-gray-400 font-mono">SKU: {product.sku}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-600">
                                            {product.category?.name || 'Unassigned'}
                                            <div className="text-[10px] text-amber-600">{product.fabric}</div>
                                        </td>
                                        <td className="px-6 py-4 text-sm">
                                            <div className="font-bold">₹{product.basePrice?.toLocaleString('en-IN')}</div>
                                            {product.discountPrice > 0 && (
                                                <div className="text-xs text-gray-400 line-through">₹{product.discountPrice?.toLocaleString('en-IN')}</div>
                                            )}
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex flex-wrap gap-1 px-1">
                                                {product.isBestSeller && <span className="px-1.5 py-0.5 bg-amber-100 text-amber-800 text-[8px] rounded uppercase font-bold">Best</span>}
                                                {product.isFeatured && <span className="px-1.5 py-0.5 bg-blue-100 text-blue-800 text-[8px] rounded uppercase font-bold">Feat</span>}
                                                {product.isTrending && <span className="px-1.5 py-0.5 bg-purple-100 text-purple-800 text-[8px] rounded uppercase font-bold">Trend</span>}
                                                {product.isNewArrival && <span className="px-1.5 py-0.5 bg-green-100 text-green-800 text-[8px] rounded uppercase font-bold">New</span>}
                                                {product.isWeekendSale && <span className="px-1.5 py-0.5 bg-red-100 text-red-800 text-[8px] rounded uppercase font-bold">W-Sale</span>}
                                                {product.isRegularCollection && <span className="px-1.5 py-0.5 bg-gray-100 text-gray-800 text-[8px] rounded uppercase font-bold">Regular</span>}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-sm">
                                            <span className={`font-bold ${product.countInStock === 0 ? 'text-red-500' : product.countInStock < 5 ? 'text-amber-500' : 'text-green-600'}`}>
                                                {product.countInStock}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right flex justify-end">
                                            <button onClick={() => setViewingProduct(product)} className="mr-3 text-blue-600 hover:text-blue-800 bg-blue-50 hover:bg-blue-100 p-1.5 rounded transition flex items-center justify-center">
                                                <Eye size={16} />
                                            </button>
                                            <button onClick={() => openModal(product)} className="mr-3 text-amber-600 hover:text-amber-800 bg-amber-50 hover:bg-amber-100 p-1.5 rounded transition"><Edit size={16} /></button>
                                            <button onClick={() => setDeleteTarget(product)} className="text-red-500 hover:text-red-700 bg-red-50 hover:bg-red-100 p-1.5 rounded transition"><Trash2 size={16} /></button>
                                        </td>
                                    </tr>

                                    {/* Expanded variant rows */}
                                    {expandedProduct === product._id && product.variants?.map((v, i) => (
                                        <tr key={i} className="bg-gray-50 border-l-4 border-amber-400">
                                            <td></td>
                                            <td className="px-6 py-2 text-xs text-gray-500 pl-10">
                                                <div className="flex items-center gap-3">
                                                    {v.imageUrl ? (
                                                        <img src={v.imageUrl} alt="" className="w-8 h-8 rounded object-cover border border-gray-200" />
                                                    ) : (
                                                        <span className="w-8 h-8 rounded border border-dashed border-gray-300 flex items-center justify-center text-[8px] text-gray-300 leading-none text-center">No<br />Img</span>
                                                    )}
                                                    <div>
                                                        <span className="inline-flex items-center gap-1.5">
                                                            <span className="w-3 h-3 rounded-full border border-gray-200" style={{ backgroundColor: v.colorHex }}></span>
                                                            {v.color} / {v.size}
                                                        </span>
                                                        <div className="text-[10px] text-gray-400 font-mono">SKU: {v.sku}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="text-xs text-gray-400">—</td>
                                            <td className="px-6 py-2 text-xs text-gray-600">
                                                <div className="font-semibold text-gray-800">Rs. {Number(v.basePrice || 0).toLocaleString('en-IN')}</div>
                                                {Number(v.mrpPrice || 0) > Number(v.basePrice || 0) && (
                                                    <div className="text-[10px] text-gray-400 line-through">
                                                        Rs. {Number(v.mrpPrice || 0).toLocaleString('en-IN')}
                                                    </div>
                                                )}
                                            </td>
                                            <td></td>
                                            <td className="px-6 py-2 text-xs font-bold">
                                                <span className={v.countInStock === 0 ? 'text-red-500' : v.countInStock < 3 ? 'text-amber-500' : 'text-green-600'}>
                                                    {v.countInStock === 0 ? '⚠ Out of Stock' : `${v.countInStock} units`}
                                                </span>
                                            </td>
                                            <td></td>
                                        </tr>
                                    ))}
                                </React.Fragment>
                            ));
                        })()}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            {(() => {
                const filtered = products.filter(p =>
                    p.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    p.sku?.toLowerCase().includes(searchTerm.toLowerCase())
                );
                const totalPages = Math.ceil(filtered.length / itemsPerPage);
                if (totalPages <= 1) return null;

                return (
                    <div className="mt-6 flex items-center justify-between bg-white px-6 py-3 rounded-xl border border-gray-200 shadow-sm">
                        <div className="text-xs text-gray-500">
                            Showing <span className="font-bold">{(currentPage - 1) * itemsPerPage + 1}</span> to <span className="font-bold">{Math.min(currentPage * itemsPerPage, filtered.length)}</span> of <span className="font-bold">{filtered.length}</span> products
                        </div>
                        <div className="flex gap-2">
                            <button
                                disabled={currentPage === 1}
                                onClick={() => setCurrentPage(prev => prev - 1)}
                                className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs font-bold disabled:opacity-30 hover:bg-gray-50 transition active:scale-95"
                            >
                                Previous
                            </button>
                            {Array.from({ length: totalPages }).map((_, i) => (
                                <button
                                    key={i + 1}
                                    onClick={() => setCurrentPage(i + 1)}
                                    className={`w-8 h-8 rounded-lg text-xs font-bold transition ${currentPage === i + 1 ? 'bg-amber-600 text-white shadow-md' : 'text-gray-500 hover:bg-gray-50 border border-transparent hover:border-gray-200'}`}
                                >
                                    {i + 1}
                                </button>
                            ))}
                            <button
                                disabled={currentPage === totalPages}
                                onClick={() => setCurrentPage(prev => prev + 1)}
                                className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs font-bold disabled:opacity-30 hover:bg-gray-50 transition active:scale-95"
                            >
                                Next
                            </button>
                        </div>
                    </div>
                );
            })()}

            {/* ── Single Product View Modal ──────────────────────── */}
            {viewingProduct && (
                <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col relative">
                        <div className="p-6 border-b flex justify-between items-center bg-gray-50">
                            <h2 className="text-2xl font-bold font-serif">{viewingProduct.name}</h2>
                            <button onClick={() => setViewingProduct(null)} className="p-2 bg-gray-200 hover:bg-gray-300 rounded-full transition"><X size={20} /></button>
                        </div>
                        <div className="p-8 overflow-y-auto custom-scrollbar flex-1">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                                {/* Image section */}
                                <div>
                                    {viewingProduct.images && viewingProduct.images.length > 0 ? (
                                        <div className="space-y-4">
                                            <div className="w-full aspect-square rounded-2xl overflow-hidden border border-gray-200 shadow-sm">
                                                <img src={viewingProduct.images[0]} alt="Main" className="w-full h-full object-cover" />
                                            </div>
                                            <div className="flex gap-3 overflow-x-auto pb-2 custom-scrollbar snap-x">
                                                {viewingProduct.images.slice(1).map((img, idx) => (
                                                    <div key={idx} className="shrink-0 w-24 aspect-square rounded-xl overflow-hidden border border-gray-200 snap-center">
                                                        <img src={img} alt={`Thumb ${idx + 1}`} className="w-full h-full object-cover" />
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="w-full aspect-square bg-gray-100 rounded-2xl flex items-center justify-center text-gray-400 border border-gray-200">No Image Available</div>
                                    )}
                                </div>

                                {/* Details section */}
                                <div className="space-y-6">
                                    <div className="border-b pb-6">
                                        <div className="flex justify-between items-start mb-2">
                                            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest bg-gray-100 px-2 py-1 rounded">
                                                {viewingProduct.category?.name || 'Uncategorized'} {viewingProduct.subCategory?.name ? ` › ${viewingProduct.subCategory.name}` : ''}
                                            </span>
                                        </div>
                                        <div className="mt-4 flex items-baseline gap-3">
                                            <span className="text-4xl font-bold text-amber-900">₹{viewingProduct.basePrice?.toLocaleString('en-IN')}</span>
                                            {viewingProduct.discountPrice > 0 && <span className="text-lg text-gray-400 line-through">₹{viewingProduct.discountPrice?.toLocaleString('en-IN')}</span>}
                                        </div>
                                        <div className="mt-2 text-sm text-gray-500 font-mono">SKU: {viewingProduct.sku}</div>

                                        <div className="flex flex-wrap gap-2 mt-4">
                                            {viewingProduct.isBestSeller && <span className="px-2 py-1 bg-amber-100 text-amber-800 text-[10px] rounded font-bold uppercase">Bestseller</span>}
                                            {viewingProduct.isFeatured && <span className="px-2 py-1 bg-blue-100 text-blue-800 text-[10px] rounded font-bold uppercase">Featured</span>}
                                            {viewingProduct.isTrending && <span className="px-2 py-1 bg-purple-100 text-purple-800 text-[10px] rounded font-bold uppercase">Trending</span>}
                                            {viewingProduct.isNewArrival && <span className="px-2 py-1 bg-green-100 text-green-800 text-[10px] rounded font-bold uppercase">New Arrival</span>}
                                        </div>
                                    </div>

                                    <div>
                                        <h4 className="text-xs font-black uppercase tracking-[0.2em] text-amber-900 mb-3">Narrative</h4>
                                        <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">{viewingProduct.description}</p>
                                    </div>

                                    <div>
                                        <h4 className="text-xs font-black uppercase tracking-[0.2em] text-amber-900 mb-3 border-t pt-6">Technical Specs</h4>
                                        <div className="grid grid-cols-2 gap-4 text-sm bg-gray-50 p-4 rounded-xl border border-gray-100">
                                            <div><span className="text-gray-400 block text-xs mb-1">Fabric</span> <span className="font-semibold text-gray-800">{viewingProduct.fabric || '-'}</span></div>
                                            <div><span className="text-gray-400 block text-xs mb-1">Zari Type</span> <span className="font-semibold text-gray-800">{viewingProduct.zariType || '-'}</span></div>
                                            <div><span className="text-gray-400 block text-xs mb-1">Saree Length</span> <span className="font-semibold text-gray-800">{viewingProduct.sareeLength || '-'}</span></div>
                                            <div><span className="text-gray-400 block text-xs mb-1">Blouse Length</span> <span className="font-semibold text-gray-800">{viewingProduct.blouseLength || '-'}</span></div>
                                        </div>
                                    </div>

                                    {viewingProduct.variants && viewingProduct.variants.length > 0 && (
                                        <div>
                                            <h4 className="text-xs font-black uppercase tracking-[0.2em] text-amber-900 mb-3 border-t pt-6">Inventory Matrix</h4>
                                            <div className="space-y-2 max-h-48 overflow-y-auto custom-scrollbar pr-2">
                                                {viewingProduct.variants.map((v, i) => (
                                                    <div key={i} className="flex justify-between items-center text-sm p-3 border border-gray-100 bg-white rounded-xl shadow-sm">
                                                        <div className="flex items-center gap-3">
                                                            {v.imageUrl ? (
                                                                <img src={v.imageUrl} alt="" className="w-10 h-10 rounded-lg object-cover border border-gray-200 shadow-sm" />
                                                            ) : (
                                                                <span className="w-10 h-10 rounded-lg border border-dashed border-gray-200 flex items-center justify-center bg-gray-50 text-[10px] text-gray-300">No Img</span>
                                                            )}
                                                            <div>
                                                                <div className="flex items-center gap-2 mb-0.5">
                                                                    <span className="w-3 h-3 rounded-full border border-gray-200 shadow-sm" style={{ backgroundColor: v.colorHex }}></span>
                                                                    <span className="font-bold text-gray-800">{v.color}</span>
                                                                </div>
                                                                <span className="text-xs text-gray-500">{v.size} • SKU: {v.sku}</span>
                                                            </div>
                                                        </div>
                                                        <span className={`px-2 py-1 rounded-md text-xs font-bold ${v.countInStock === 0 ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-700'}`}>
                                                            {v.countInStock === 0 ? 'Out of Stock' : `${v.countInStock} Units`}
                                                        </span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* ── Delete Confirmation Modal ────────────────────────── */}
            {deleteTarget && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6 text-center">
                        <div className="w-14 h-14 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Trash2 size={28} className="text-red-600" />
                        </div>
                        <h3 className="text-lg font-bold mb-2">Delete Product?</h3>
                        <p className="text-sm text-gray-500 mb-6">
                            Delete <span className="font-semibold">"{deleteTarget.name}"</span> and all its variants? This cannot be undone.
                        </p>
                        <div className="flex gap-3">
                            <button onClick={() => setDeleteTarget(null)} className="flex-1 py-2.5 border border-gray-300 rounded-lg font-medium">Cancel</button>
                            <button onClick={confirmDelete} className="flex-1 py-2.5 bg-red-600 text-white rounded-lg font-bold">Yes, Delete</button>
                        </div>
                    </div>
                </div>
            )}

            {/* ── Add / Edit Product Modal ─────────────────────────── */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-[95vh] overflow-hidden flex flex-col">
                        {/* Header */}
                        <div className="bg-amber-900 text-white px-8 py-5 flex justify-between items-center shrink-0">
                            <div>
                                <h2 className="font-serif text-2xl font-black">{editingProduct ? 'Refine Product' : 'Create New Product'}</h2>
                                <p className="text-amber-200 text-xs">Finalize the details before publishing to the boutique</p>
                            </div>
                            <button onClick={closeModal} className="bg-white/10 p-2 rounded-full hover:bg-white/20 transition"><X size={20} /></button>
                        </div>

                        {error && (
                            <div className="px-8 pt-4 bg-white">
                                <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex justify-between items-center text-xs">
                                    <span className="flex items-center gap-2"><AlertTriangle size={14} />{error}</span>
                                    <button type="button" onClick={() => setError('')}><X size={14} /></button>
                                </div>
                            </div>
                        )}

                        <form onSubmit={onSubmit} className="overflow-y-auto p-8 bg-gray-50/50">
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                                {/* Left Column: Basic Info */}
                                <div className="lg:col-span-2 space-y-6">
                                    <section className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
                                        <h3 className="text-xs font-black text-amber-900 uppercase tracking-[0.2em] border-b pb-2">Essential Particulars</h3>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div className="md:col-span-2">
                                                <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Product Title*</label>
                                                <input required className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none" placeholder="e.g. Kanjivaram Pure Silk Saree" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
                                            </div>
                                            <div>
                                                <div className="flex justify-between items-center mb-1">
                                                    <label className="block text-[10px] font-bold text-gray-400 uppercase">Master SKU*</label>
                                                    <button type="button" onClick={() => {
                                                        const newSku = 'SVC-' + Math.random().toString(36).substring(2, 8).toUpperCase();
                                                        setFormData(prev => ({
                                                            ...prev,
                                                            sku: newSku,
                                                            variants: prev.variants.map(v => ({ ...v, sku: generateVariantSku(newSku, v.color, v.size) })),
                                                        }));
                                                    }} className="text-[9px] text-amber-600 hover:text-amber-800 font-bold bg-amber-50 px-2 py-0.5 rounded transition">Auto-Generate</button>
                                                </div>
                                                <input required className="w-full border border-gray-200 p-3 rounded-xl font-mono text-sm focus:ring-2 focus:ring-amber-500 outline-none" value={formData.sku}
                                                    onChange={e => {
                                                        const newSku = e.target.value;
                                                        setFormData(prev => ({
                                                            ...prev,
                                                            sku: newSku,
                                                            variants: prev.variants.map(v => ({ ...v, sku: generateVariantSku(newSku, v.color, v.size) })),
                                                        }));
                                                    }}
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Boutique/Brand</label>
                                                <input className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none" placeholder="e.g. Sri Vinayaka Exclusive" value={formData.brand} onChange={e => setFormData({ ...formData, brand: e.target.value })} />
                                            </div>
                                            {formData.variants.length === 0 && (
                                                <>
                                                    <div>
                                                        <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Base Price (Rs.)*</label>
                                                        <input required type="number" className="w-full border border-gray-200 p-3 rounded-xl font-bold focus:ring-2 focus:ring-amber-500 outline-none" value={formData.basePrice} onChange={e => setFormData({ ...formData, basePrice: e.target.value })} />
                                                    </div>
                                                    <div>
                                                        <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">MSRP/Strikethrough Price (Rs.)</label>
                                                        <input type="number" className="w-full border border-gray-200 p-3 rounded-xl text-gray-400 focus:ring-2 focus:ring-amber-500 outline-none" value={formData.discountPrice} onChange={e => setFormData({ ...formData, discountPrice: e.target.value })} />
                                                    </div>
                                                </>
                                            )}
                                            <div className="md:col-span-2">
                                                <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Product Narrative*</label>
                                                <textarea required className="w-full border border-gray-200 p-3 rounded-xl h-32 resize-none focus:ring-2 focus:ring-amber-500 outline-none text-sm" placeholder="Detailed description of the weave, touch, and origin..." value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} />
                                            </div>
                                        </div>
                                    </section>

                                    <section className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
                                        <h3 className="text-xs font-black text-amber-900 uppercase tracking-[0.2em] border-b pb-2">Technical Specifications</h3>
                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                            <div className="col-span-2">
                                                <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Primary Fabric*</label>
                                                {fabricOptions.length > 0 ? (
                                                    <select
                                                        required
                                                        className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none text-sm bg-white"
                                                        value={formData.fabric}
                                                        onChange={e => setFormData({ ...formData, fabric: e.target.value })}
                                                    >
                                                        <option value="">Select Fabric</option>
                                                        {fabricOptions.map(option => <option key={option} value={option}>{option}</option>)}
                                                    </select>
                                                ) : (
                                                    <input required className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none text-sm" placeholder="e.g. Mulberry Silk" value={formData.fabric} onChange={e => setFormData({ ...formData, fabric: e.target.value })} />
                                                )}
                                            </div>
                                            <div className="col-span-2">
                                                <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Weave/Zari Type</label>
                                                <input className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none text-sm" placeholder="e.g. Pure Gold Zari" value={formData.zariType} onChange={e => setFormData({ ...formData, zariType: e.target.value })} />
                                            </div>
                                            <div className="col-span-2">
                                                <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Saree Length</label>
                                                {sareeLengthOptions.length > 0 ? (
                                                    <select
                                                        className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none text-sm bg-white"
                                                        value={formData.sareeLength}
                                                        onChange={e => setFormData({ ...formData, sareeLength: e.target.value })}
                                                    >
                                                        <option value="">Select Length</option>
                                                        {sareeLengthOptions.map(option => <option key={option} value={option}>{option}</option>)}
                                                    </select>
                                                ) : (
                                                    <input className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none text-sm" value={formData.sareeLength} onChange={e => setFormData({ ...formData, sareeLength: e.target.value })} />
                                                )}
                                            </div>
                                            <div className="col-span-2">
                                                <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Blouse Length</label>
                                                {blouseLengthOptions.length > 0 ? (
                                                    <select
                                                        className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none text-sm bg-white"
                                                        value={formData.blouseLength}
                                                        onChange={e => setFormData({ ...formData, blouseLength: e.target.value })}
                                                    >
                                                        <option value="">Select Blouse Length</option>
                                                        {blouseLengthOptions.map(option => <option key={option} value={option}>{option}</option>)}
                                                    </select>
                                                ) : (
                                                    <input className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none text-sm" value={formData.blouseLength} onChange={e => setFormData({ ...formData, blouseLength: e.target.value })} />
                                                )}
                                            </div>
                                        </div>
                                    </section>
                                </div>

                                {/* Right Column: Marketing & Images */}
                                <div className="space-y-6">
                                    <section className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
                                        <h3 className="text-xs font-black text-amber-900 uppercase tracking-[0.2em] border-b pb-2">Marketing Curations</h3>
                                        <div className="grid grid-cols-2 gap-3">
                                            {[
                                                { label: 'Festive Collections', key: 'isFeatured', icon: '✨' },
                                                { label: 'Trending', key: 'isTrending', icon: '🔥' },
                                                { label: 'Bestseller', key: 'isBestSeller', icon: '🏆' },
                                                { label: 'New Arrival', key: 'isNewArrival', icon: '🆕' },
                                                { label: 'Weekend Sale', key: 'isWeekendSale', icon: '📅' },
                                                { label: 'Regular Collections', key: 'isRegularCollection', icon: '👗' },
                                            ].map(tag => (
                                                <button
                                                    key={tag.key}
                                                    type="button"
                                                    onClick={() => setFormData({ ...formData, [tag.key]: !formData[tag.key] })}
                                                    className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all ${formData[tag.key] ? 'border-amber-600 bg-amber-50' : 'border-gray-50 bg-gray-50/30'}`}
                                                >
                                                    <span className="text-lg mb-1">{tag.icon}</span>
                                                    <span className="text-[9px] font-black uppercase text-gray-600">{tag.label}</span>
                                                </button>
                                            ))}
                                        </div>
                                        <div className="pt-2">
                                            <label className="block text-[10px] font-bold text-gray-400 uppercase mb-2">Main Category*</label>
                                            <select required className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none bg-white text-sm" value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value, subCategory: '', childCategory: '' })}>
                                                <option value="">Select Main Category</option>
                                                {categories.filter(c => !c.parent || c.level === 1).map(cat => <option key={cat._id} value={cat._id}>{cat.name}</option>)}
                                            </select>
                                        </div>

                                        {/* Sub-Category Dropdown (Shown only if a parent category is selected) */}
                                        {formData.category && categories.some(c => (c.parent === formData.category || (c.parent?._id === formData.category)) && c.level === 2) && (
                                            <div className="pt-2">
                                                <label className="block text-[10px] font-bold text-gray-400 uppercase mb-2">Sub-Category</label>
                                                <select className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none bg-white text-sm" value={formData.subCategory} onChange={e => setFormData({ ...formData, subCategory: e.target.value, childCategory: '' })}>
                                                    <option value="">Select Sub-Category (Optional)</option>
                                                    {categories.filter(c => (c.parent === formData.category || (c.parent?._id === formData.category)) && c.level === 2).map(cat => <option key={cat._id} value={cat._id}>{cat.name}</option>)}
                                                </select>
                                            </div>
                                        )}

                                        {/* Child Category Dropdown (Shown only if a sub-category is selected) */}
                                        {formData.subCategory && categories.some(c => (c.parent === formData.subCategory || (c.parent?._id === formData.subCategory)) && c.level === 3) && (
                                            <div className="pt-2">
                                                <label className="block text-[10px] font-bold text-gray-400 uppercase mb-2">Child Category</label>
                                                <select className="w-full border border-gray-200 p-3 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none bg-white text-sm" value={formData.childCategory} onChange={e => setFormData({ ...formData, childCategory: e.target.value })}>
                                                    <option value="">Select Child Category (Optional)</option>
                                                    {categories.filter(c => (c.parent === formData.subCategory || (c.parent?._id === formData.subCategory)) && c.level === 3).map(cat => <option key={cat._id} value={cat._id}>{cat.name}</option>)}
                                                </select>
                                            </div>
                                        )}
                                    </section>

                                    <section className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
                                        <div className="flex justify-between items-center">
                                            <h3 className="text-xs font-black text-amber-900 uppercase tracking-[0.2em]">Visual Gallery</h3>
                                            {/* <button type="button" onClick={addImage} className="text-[10px] font-bold text-amber-700 bg-amber-50 px-3 py-1 rounded-full">+ Add Pics</button> */}
                                        </div>
                                        <div className="space-y-3 max-h-64 overflow-y-auto pr-2 custom-scrollbar">
                                            {formData.images.map((url, idx) => (
                                                <div key={idx} className="flex gap-2">
                                                    <input
                                                        type="file"
                                                        accept="image/*"
                                                        className="flex-1 border border-gray-200 p-2 rounded-lg text-[10px] focus:ring-1 focus:ring-amber-500 outline-none file:mr-4 file:py-1 file:px-3 file:rounded-full file:border-0 file:text-[10px] file:font-semibold file:bg-amber-50 file:text-amber-700 hover:file:bg-amber-100"
                                                        onChange={async (e) => {
                                                            const file = e.target.files[0];
                                                            if (!file) return;
                                                            const uploadData = new FormData();
                                                            uploadData.append('image', file);
                                                            try {
                                                                const { data } = await API.post('/api/upload', uploadData);
                                                                updateImage(idx, getUploadUrl(data));
                                                            } catch (err) {
                                                                setError('Image upload failed.');
                                                            }
                                                        }}
                                                    />
                                                    {url && <img src={url} alt="preview" className="h-8 w-8 object-cover rounded border" />}
                                                    <button type="button" onClick={() => removeImage(idx)} className="text-red-400 hover:text-red-600"><X size={14} /></button>
                                                </div>
                                            ))}
                                        </div>
                                        {formData.images.filter(img => img).length > 0 && (
                                            <div className="flex gap-3 overflow-x-auto pb-2 custom-scrollbar snap-x">
                                                {formData.images.filter(img => img).map((img, idx) => (
                                                    <div key={idx} className="shrink-0 w-48 aspect-[4/3] rounded-xl overflow-hidden border border-gray-200 shadow-sm snap-center relative">
                                                        <img src={img} alt={`Preview ${idx + 1}`} className="w-full h-full object-cover" onError={e => e.target.style.display = 'none'} />
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </section>
                                </div>
                            </div>

                            {/* Variants Section - full width below */}
                            <div className="mt-8">
                                <section className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm space-y-4">
                                    <div className="flex justify-between items-center mb-2">
                                        <div>
                                            <h3 className="text-xs font-black text-amber-900 uppercase tracking-[0.2em]">Colour & Size Matrix</h3>
                                            <p className="text-[10px] text-gray-400 mt-1">Define inventory variants. Total Stock: <span className="font-bold text-green-600">{totalVariantStock} units</span></p>
                                        </div>
                                        <button type="button" onClick={addVariant} className="bg-black text-white px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition hover:scale-105 active:scale-95"><Palette size={14} /> Add Pattern/Colour</button>
                                    </div>

                                    {formData.variants.length === 0 ? (
                                        <div className="border-2 border-dashed border-gray-100 rounded-2xl p-8 text-center text-gray-400 text-sm">No variants defined. Click the button to add colours and quantities.</div>
                                    ) : (
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            {formData.variants.map((variant, idx) => (
                                                <div key={variant._tempId} className="border border-gray-100 rounded-2xl p-4 bg-gray-50/50 flex flex-col gap-3 relative shadow-sm">
                                                    <button type="button" onClick={() => removeVariant(variant._tempId)} className="absolute top-2 right-2 text-red-300 hover:text-red-500"><X size={14} /></button>
                                                    <div className="flex items-center gap-3">
                                                        <ColorSearchableSelect 
                                                            value={variant.color} 
                                                            options={colorOptions.length > 0 ? colorOptions : SAREE_COLORS.map(c => c.name)}
                                                            getHex={getHexForColor}
                                                            onChange={val => updateVariant(variant._tempId, 'color', val)}
                                                        />
                                                        <select className="w-24 border bg-white border-gray-200 p-2 rounded-lg text-xs font-bold text-gray-700" value={variant.size} onChange={e => updateVariant(variant._tempId, 'size', e.target.value)}>
                                                            {mergedSizeOptions.map(size => <option key={size} value={size}>{size}</option>)}
                                                        </select>
                                                    </div>
                                                    <div className="flex items-center justify-between gap-2">
                                                        <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-gray-400">
                                                            {variant.color ? `${variant.color} variation` : 'Variation'}
                                                        </p>
                                                        {variant.color && (
                                                            <button
                                                                type="button"
                                                                onClick={() => addSameColorSize(variant._tempId)}
                                                                className="rounded-full bg-amber-50 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-amber-800 hover:bg-amber-100"
                                                            >
                                                                Add Size
                                                            </button>
                                                        )}
                                                    </div>
                                                    <div className="grid grid-cols-4 gap-2">
                                                        <input className="border bg-gray-100 border-gray-200 p-2 rounded-lg text-[10px] font-mono" placeholder="SKU" value={variant.sku} onChange={e => updateVariant(variant._tempId, 'sku', e.target.value)} />
                                                        <div className="relative">
                                                            <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400">Sale</span>
                                                            <input
                                                                type="number"
                                                                min="0"
                                                                className="w-full border bg-white border-gray-200 pl-10 p-2 rounded-lg text-xs font-bold"
                                                                value={variant.basePrice || 0}
                                                                onChange={e => updateVariantPrice(variant._tempId, e.target.value)}
                                                            />
                                                        </div>
                                                        <div className="relative">
                                                            <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400">MRP</span>
                                                            <input
                                                                type="number"
                                                                min="0"
                                                                className="w-full border bg-white border-gray-200 pl-10 p-2 rounded-lg text-xs font-bold"
                                                                value={variant.mrpPrice || 0}
                                                                onChange={e => updateVariantMrp(variant._tempId, e.target.value)}
                                                            />
                                                        </div>
                                                        <div className="relative">
                                                            <span className="absolute left-2 top-1/2 -translate-y-1/2 text-[10px] text-gray-400">Qty</span>
                                                            <input type="number" className="w-full border bg-white border-gray-200 pl-8 p-2 rounded-lg text-xs font-bold" value={variant.countInStock} onChange={e => updateVariant(variant._tempId, 'countInStock', e.target.value)} />
                                                        </div>
                                                    </div>
                                                    <div className="pt-1 flex items-center gap-2">
                                                        <div className="flex-1">
                                                            <label className="block text-[8px] font-bold text-gray-400 uppercase mb-1">Variant Image</label>
                                                            <input
                                                                type="file"
                                                                accept="image/*"
                                                                className="w-full text-[10px] file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:text-[10px] file:bg-amber-50 file:text-amber-700"
                                                                onChange={async (e) => {
                                                                    const file = e.target.files[0];
                                                                    if (!file) return;
                                                                    const uploadData = new FormData();
                                                                    uploadData.append('image', file);
                                                                    try {
                                                                        const { data } = await API.post('/api/upload', uploadData);
                                                                        updateVariant(variant._tempId, 'imageUrl', getUploadUrl(data));
                                                                    } catch (err) {
                                                                        setError('Variant image upload failed.');
                                                                    }
                                                                }}
                                                            />
                                                        </div>
                                                        {variant.imageUrl && (
                                                            <div className="relative mt-3 shrink-0">
                                                                <div className="w-10 h-10 rounded border overflow-hidden">
                                                                    <img src={variant.imageUrl} className="w-full h-full object-cover" alt="Variant" />
                                                                </div>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => updateVariant(variant._tempId, 'imageUrl', '')}
                                                                    className="absolute -top-1.5 -right-1.5 bg-red-500 text-white rounded-full p-0.5 hover:bg-red-600 transition shadow-sm"
                                                                >
                                                                    <X size={10} />
                                                                </button>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </section>
                            </div>

                            <div className="mt-8 flex gap-4">
                                <button type="button" onClick={closeModal} className="flex-1 py-4 border-2 border-gray-100 rounded-2xl font-black uppercase tracking-widest text-xs text-gray-400 hover:bg-gray-100 transition">Cancel</button>
                                <button type="submit" className="flex-[2] py-4 bg-amber-900 text-white rounded-2xl font-black uppercase tracking-widest text-xs shadow-xl shadow-amber-900/30 hover:bg-black transition transform active:scale-[0.98]">
                                    {editingProduct ? 'Commit Updates' : 'Publish Product'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Products;
