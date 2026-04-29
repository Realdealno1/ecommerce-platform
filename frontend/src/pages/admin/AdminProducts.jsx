import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '@clerk/clerk-react';
import { FiPlus, FiEdit, FiTrash2 } from 'react-icons/fi';
import toast from 'react-hot-toast';
import api from '../../utils/axios';
import Loader from '../../components/common/Loader';

const EMPTY_FORM = { name: '', description: '', price: '', discountPercent: '', category: '', brand: '', stock: '', images: '' };

function AdminProducts() {
  const { isSignedIn, user: clerkUser } = useUser();
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editId, setEditId] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isSignedIn || clerkUser?.publicMetadata?.role !== 'admin') { navigate('/'); return; }
    fetchProducts();
  }, [isSignedIn, clerkUser]);

  const fetchProducts = () => {
    api.get('/products?limit=100')
      .then(({ data }) => setProducts(data.products))
      .catch(() => toast.error('Failed to load products'))
      .finally(() => setLoading(false));
  };

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.price || !form.category || !form.stock) return toast.error('Fill in required fields');
    setSaving(true);
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        discountPercent: Number(form.discountPercent) || 0,
        stock: Number(form.stock),
        images: form.images ? form.images.split(',').map((s) => s.trim()).filter(Boolean) : [],
      };
      if (editId) {
        await api.put(`/products/${editId}`, payload);
        toast.success('Product updated');
      } else {
        await api.post('/products', payload);
        toast.success('Product created');
      }
      setForm(EMPTY_FORM);
      setEditId(null);
      setShowForm(false);
      fetchProducts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save product');
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (product) => {
    setForm({
      name: product.name, description: product.description, price: product.price,
      discountPercent: product.discountPercent || '', category: product.category,
      brand: product.brand || '', stock: product.stock,
      images: product.images?.join(', ') || '',
    });
    setEditId(product._id);
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    try {
      await api.delete(`/products/${id}`);
      toast.success('Product deleted');
      setProducts((prev) => prev.filter((p) => p._id !== id));
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete');
    }
  };

  if (loading) return <Loader />;

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-gray-800">Products ({products.length})</h1>
        <button onClick={() => { setForm(EMPTY_FORM); setEditId(null); setShowForm(!showForm); }}
          className="flex items-center gap-2 bg-[#2874f0] text-white px-4 py-2 rounded text-sm font-semibold hover:bg-blue-700">
          <FiPlus /> Add Product
        </button>
      </div>

      {/* Product Form */}
      {showForm && (
        <div className="bg-white rounded shadow-sm p-5">
          <h2 className="font-semibold text-gray-700 mb-4">{editId ? 'Edit Product' : 'Add New Product'}</h2>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { name: 'name', placeholder: 'Product Name *' },
              { name: 'category', placeholder: 'Category *' },
              { name: 'brand', placeholder: 'Brand' },
              { name: 'price', placeholder: 'Price (₹) *', type: 'number' },
              { name: 'discountPercent', placeholder: 'Discount %', type: 'number' },
              { name: 'stock', placeholder: 'Stock *', type: 'number' },
            ].map(({ name, placeholder, type = 'text' }) => (
              <input key={name} type={type} name={name} value={form[name]} onChange={handleChange}
                placeholder={placeholder}
                className="border rounded px-3 py-2 text-sm outline-none focus:border-[#2874f0]" />
            ))}
            <textarea name="description" value={form.description} onChange={handleChange}
              placeholder="Description" rows={2}
              className="border rounded px-3 py-2 text-sm outline-none focus:border-[#2874f0] sm:col-span-2 resize-none" />
            <input name="images" value={form.images} onChange={handleChange}
              placeholder="Image URLs (comma-separated)"
              className="border rounded px-3 py-2 text-sm outline-none focus:border-[#2874f0] sm:col-span-2" />
            <div className="sm:col-span-2 flex gap-3">
              <button type="submit" disabled={saving}
                className="bg-[#fb641b] text-white px-6 py-2 rounded text-sm font-semibold hover:bg-orange-600 disabled:opacity-60">
                {saving ? 'Saving...' : editId ? 'Update Product' : 'Create Product'}
              </button>
              <button type="button" onClick={() => setShowForm(false)}
                className="border border-gray-300 px-6 py-2 rounded text-sm text-gray-600 hover:bg-gray-50">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Products Table */}
      <div className="bg-white rounded shadow-sm overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="border-b text-gray-500">
            <tr>
              <th className="p-3">Product</th>
              <th className="p-3">Category</th>
              <th className="p-3">Price</th>
              <th className="p-3">Stock</th>
              <th className="p-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p._id} className="border-b last:border-0 hover:bg-gray-50">
                <td className="p-3">
                  <div className="flex items-center gap-2">
                    {p.images?.[0]
                      ? <img src={p.images[0]} alt="" className="w-10 h-10 object-contain border rounded" />
                      : <div className="w-10 h-10 bg-gray-100 rounded flex items-center justify-center text-lg">📦</div>}
                    <span className="font-medium text-gray-800 line-clamp-1 max-w-48">{p.name}</span>
                  </div>
                </td>
                <td className="p-3 text-gray-500">{p.category}</td>
                <td className="p-3 font-medium">₹{p.price.toLocaleString('en-IN')}</td>
                <td className="p-3">
                  <span className={p.stock > 0 ? 'text-green-600' : 'text-red-500'}>{p.stock}</span>
                </td>
                <td className="p-3">
                  <div className="flex gap-2">
                    <button onClick={() => handleEdit(p)} className="text-blue-500 hover:text-blue-700"><FiEdit size={16} /></button>
                    <button onClick={() => handleDelete(p._id)} className="text-red-400 hover:text-red-600"><FiTrash2 size={16} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {products.length === 0 && (
          <p className="text-center py-10 text-gray-400">No products yet. Add your first product!</p>
        )}
      </div>
    </div>
  );
}

export default AdminProducts;
