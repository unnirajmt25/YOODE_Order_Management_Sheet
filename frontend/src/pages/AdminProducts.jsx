import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useAppContext } from '../context/AppContext';
import { Card, CardBody, CardHeader } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Upload, Image as ImageIcon, Save, Plus, Edit2, Trash2, X } from 'lucide-react';
import './AdminProducts.css';

export const AdminProducts = () => {
  const { currentUser } = useAppContext();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [savingId, setSavingId] = useState(null);

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('edit'); // 'add' or 'edit'
  const [currentProduct, setCurrentProduct] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const res = await fetch('/api/products', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        setProducts(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = async (productCode, file) => {
    if (!file || modalMode === 'add') return;
    setUploading(true);
    const formData = new FormData();
    formData.append('image', file);

    try {
      const res = await fetch(`/api/products/${productCode}/image`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: formData
      });

      if (res.ok) {
        const data = await res.json();

        // Update product in main state
        setProducts(products.map(p =>
          p.ProductCode === productCode ? { ...p, ImageUrl: data.imageUrl } : p
        ));

        // If editing in modal, update modal state too
        if (currentProduct && currentProduct.ProductCode === productCode) {
          setCurrentProduct({ ...currentProduct, ImageUrl: data.imageUrl });
        }
      } else {
        alert('Failed to upload image');
      }
    } catch (e) {
      console.error(e);
      alert('Error uploading image');
    } finally {
      setUploading(false);
    }
  };

  const handleSaveProduct = async (product) => {
    if (!product.ProductCode || !product.ProductName) {
      alert("Product Code and Name are required.");
      return;
    }

    if (modalMode === 'add') {
      setSavingId('new');
      try {
        const res = await fetch(`/api/products`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          },
          body: JSON.stringify(product)
        });
        if (res.ok) {
          const addedProduct = await res.json();
          setProducts([addedProduct, ...products]);
          setIsModalOpen(false);
          setCurrentProduct(null);
        } else {
          const err = await res.json();
          alert(err.error || 'Failed to add product');
        }
      } catch (e) {
        console.error(e);
        alert('Error adding product');
      } finally {
        setSavingId(null);
      }
    } else {
      setSavingId(product.ProductID);
      try {
        const res = await fetch(`/api/products/${product.ProductID}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          },
          body: JSON.stringify(product)
        });
        if (res.ok) {
          setProducts(products.map(p =>
            p.ProductID === product.ProductID ? product : p
          ));
          setIsModalOpen(false);
          setCurrentProduct(null);
        } else {
          const err = await res.json();
          alert(err.error || 'Failed to update product');
        }
      } catch (e) {
        console.error(e);
        alert('Error updating product');
      } finally {
        setSavingId(null);
      }
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!confirm('Are you sure you want to delete this product?')) return;

    try {
      const res = await fetch(`/api/products/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (res.ok) {
        setProducts(products.filter(p => p.ProductID !== id));
        setIsModalOpen(false);
        setCurrentProduct(null);
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to delete product');
      }
    } catch (e) {
      console.error(e);
      alert('Error deleting product');
    }
  };

  const openEditModal = (product) => {
    setCurrentProduct({ ...product });
    setModalMode('edit');
    setIsModalOpen(true);
  };

  const openAddModal = () => {
    setCurrentProduct({
      ProductCode: '',
      ProductName: '',
      Category: '',
      ImageUrl: null
    });
    setModalMode('add');
    setIsModalOpen(true);
  };

  if (!currentUser || currentUser.role !== 'ADMIN') {
    return <div>Access Denied</div>;
  }

  if (loading) return <div>Loading...</div>;

  return (
    <div className="admin-products-container">

      {/* PRODUCTS HEADER SECTION */}
      <div className="admin-section-header" style={{ marginTop: '2rem' }}>
        <div>
          <h2 className="admin-products-title">Products</h2>
          <p className="admin-products-subtitle">Manage products, create new ones, and upload image templates.</p>
        </div>
        <button
          className="admin-btn-primary"
          onClick={openAddModal}
        >
          <Plus size={18} className="admin-mr-2" /> Add Product
        </button>
      </div>

      <div className="admin-card">
        <div className="admin-card-body-nopad">
          <table className="admin-table">
            <thead>
              <tr>
                <th className="admin-td-center admin-td-w20">Image</th>
                <th className="admin-td-w32">Code</th>
                <th>Product Name</th>
                <th>Category</th>
                <th className="admin-td-center admin-td-action">Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <tr key={product.ProductID}>
                  <td className="admin-td-center">
                    <div
                      className={`admin-table-image-wrapper ${product.ImageUrl ? 'admin-clickable-thumbnail' : ''}`}
                      onClick={() => product.ImageUrl && setPreviewImage(product.ImageUrl)}
                    >
                      {product.ImageUrl ? (
                        <img
                          src={product.ImageUrl}
                          alt={product.ProductName}
                          className="admin-table-image"
                        />
                      ) : (
                        <ImageIcon className="admin-icon-muted" size={12} />
                      )}
                    </div>
                  </td>

                  <td>
                    <span
                      className={`admin-text-medium ${product.ImageUrl ? 'admin-clickable-text' : ''}`}
                      onClick={() => product.ImageUrl && setPreviewImage(product.ImageUrl)}
                    >
                      {product.ProductCode}
                    </span>
                  </td>

                  <td>
                    <span
                      className={`admin-text-normal ${product.ImageUrl ? 'admin-clickable-text' : ''}`}
                      onClick={() => product.ImageUrl && setPreviewImage(product.ImageUrl)}
                    >
                      {product.ProductName}
                    </span>
                  </td>

                  <td>
                    <span className="admin-text-light">
                      {product.Category || ''}
                    </span>
                  </td>

                  <td className="admin-td-center">
                    <button
                      className="admin-btn-outline mx-auto"
                      onClick={() => openEditModal(product)}
                    >
                      <Edit2 size={12} className="admin-mr-1" /> Edit
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>


      {/* ADD/EDIT MODAL */}
      {isModalOpen && currentProduct && createPortal(
        <div className="admin-modal-overlay">
          <div className="admin-modal-container">

            {/* Modal Header */}
            <div className="admin-modal-header">
              <h3 className="admin-modal-title">
                {modalMode === 'add' ? (
                  <><Plus size={20} className="admin-text-primary" /> Add Product</>
                ) : (
                  <><Edit2 size={20} className="admin-text-primary" /> Edit Product</>
                )}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="admin-modal-close"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="admin-modal-body">

              {/* Left side: Image Upload */}
              <div className="admin-flex-1 admin-shrink-0 admin-flex-col-center admin-gap-4">
                <label className="admin-label admin-w-full admin-text-center">Product Image</label>
                <div className="admin-image-upload">
                  {currentProduct.ImageUrl ? (
                    <>
                      <img
                        src={currentProduct.ImageUrl}
                        alt="Preview"
                        className="admin-image-preview"
                      />
                      <div className="admin-image-overlay"
                        onClick={() => document.getElementById('modal-image-upload').click()}>
                        <Upload size={24} className="admin-mb-2" />
                        <span className="admin-modal-upload-text">Replace Image</span>
                      </div>
                    </>
                  ) : (
                    <div className="admin-modal-upload-empty"
                      onClick={() => modalMode === 'edit' && document.getElementById('modal-image-upload').click()}>
                      <ImageIcon size={32} className="admin-mb-2 admin-icon-muted" />
                      <span className="admin-modal-upload-text-light">
                        {modalMode === 'add' ? 'Save to upload image' : 'Upload Image'}
                      </span>
                    </div>
                  )}
                  {modalMode === 'edit' && (
                    <input
                      type="file"
                      id="modal-image-upload"
                      className="admin-hidden"
                      accept="image/*"
                      onChange={(e) => handleImageUpload(currentProduct.ProductCode, e.target.files[0])}
                      disabled={uploading}
                    />
                  )}
                </div>
                {uploading && <span className="admin-uploading-text">Uploading...</span>}
              </div>

              {/* Right side: Form Fields */}
              <div className="admin-flex-2">
                <div className="admin-input-group">
                  <label className="admin-label">Product Code</label>
                  <input
                    type="text"
                    className="admin-input"
                    value={currentProduct.ProductCode}
                    onChange={e => setCurrentProduct({ ...currentProduct, ProductCode: e.target.value })}
                  />
                </div>
                <div className="admin-input-group">
                  <label className="admin-label">Product Name</label>
                  <input
                    type="text"
                    className="admin-input"
                    value={currentProduct.ProductName}
                    onChange={e => setCurrentProduct({ ...currentProduct, ProductName: e.target.value })}
                  />
                </div>
                <div className="admin-input-group">
                  <label className="admin-label">Category</label>
                  <input
                    type="text"
                    className="admin-input"
                    value={currentProduct.Category || ''}
                    onChange={e => setCurrentProduct({ ...currentProduct, Category: e.target.value })}
                  />
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="admin-modal-footer">
              {modalMode === 'edit' ? (
                <button
                  className="admin-btn-danger"
                  onClick={() => handleDeleteProduct(currentProduct.ProductID)}
                >
                  <Trash2 size={16} className="admin-mr-2" /> Delete Product
                </button>
              ) : (
                <div /> /* Empty div to keep flex justify-between alignment */
              )}

              <div className="admin-flex-row-gap3">
                <button className="admin-btn-ghost" onClick={() => setIsModalOpen(false)}>
                  Cancel
                </button>
                <button
                  className="admin-btn-primary"
                  onClick={() => handleSaveProduct(currentProduct)}
                  disabled={savingId === currentProduct.ProductID || savingId === 'new'}
                >
                  <Save size={16} className="admin-mr-2" /> Save Changes
                </button>
              </div>
            </div>

          </div>
        </div>, document.body
      )}

      {/* QUICK PREVIEW MODAL */}
      {previewImage && createPortal(
        <div className="admin-modal-overlay" onClick={() => setPreviewImage(null)}>
          <div className="admin-preview-container" onClick={e => e.stopPropagation()}>
            <button className="admin-preview-close" onClick={() => setPreviewImage(null)}>
              <X size={20} />
            </button>
            <img src={previewImage} alt="Quick Preview" className="admin-preview-image" />
          </div>
        </div>, document.body
      )}

    </div>
  );
};
