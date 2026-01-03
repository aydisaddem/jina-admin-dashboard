import "../../styles/NewProduct.css";
import axios from "axios";
import { useState, useRef } from "react";
import api from "../../utils/api";

const NewProduct = () => {
  const fakeData = [
    { label: "Memory", value: "512 GB" },
    { label: "Network", value: "5G" },
    { label: "Warranty", value: "1 year" },
    { label: "Screen Size", value: 'Greater than 6"' },
    { label: "Refresh Rate", value: "120 Hz" },
    { label: "Processor Type", value: "MediaTek" },
    { label: "RAM", value: "12 GB" },
    { label: "System", value: "Android" },
    { label: "Camera", value: "200 MP" },
    { label: "Color", value: "Black" },
  ];
  const emptyForm = {
    name: "",
    reference: "",
    category: "",
    subCategory: "",
    pictures: [],
    price: 0,
    quantity: 0,
    brand: "",
    description: "",
    specifications: fakeData,
  };
  const [formData, setFormData] = useState(emptyForm);
  const dropRef = useRef();
  const [files, setFiles] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [loading, setLoading] = useState(false);

   const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

   // Highlight the drop area
  const handleDragEnter = () => {
    dropRef.current.style.borderColor = "#4A90E2";
  };

  const handleDragLeave = () => {
    dropRef.current.style.borderColor = "#aaa";
  };

  const handleDrop = (e) => {
    e.preventDefault();
    dropRef.current.style.borderColor = "#aaa";

    const droppedFiles = Array.from(e.dataTransfer.files);
    processFiles(droppedFiles);
  };

  const handleFileInput = (e) => {
    const selectedFiles = Array.from(e.target.files);
    processFiles(selectedFiles);
  };

  // Convert files to preview + store state
  const processFiles = (newFiles) => {
    const updatedFiles = [...files, ...newFiles];
    setFiles(updatedFiles);

    const newPreviews = newFiles.map((file) => URL.createObjectURL(file));
    setPreviews((prev) => [...prev, ...newPreviews]);
  };

  // Upload function
  const uploadAll = async () => {
    if (files.length === 0) return;

    setLoading(true);

    for (let i = 0; i < files.length; i++) {
      const form = new FormData();
      form.append("file", files[i]);
      form.append("upload_preset", "Jina-commerce");
      form.append("cloud_name", "dhxnksrd6");  

      const res = await axios.post(
        "https://api.cloudinary.com/v1_1/dhxnksrd6/image/upload",
        form
      );
      setFormData((prev) => ({
  ...prev,
  pictures: [...prev.pictures, res.data.secure_url],
}));
    }
    setLoading(false);
    alert("All files uploaded!");
  };


  const handleSpecChange = (index, field, value) => {
    const updated = [...formData.specifications];
    updated[index][field] = value;
  //  setFormData((prev) => ({ ...prev, specifications: updated }));
  };

  const addSpecification = () => {
    setFormData((prev) => ({
      ...prev,
      specifications: [...prev.specifications, { label: "", value: "" }],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try{
    const response = await api.post("/products", formData);
    console.log(response);
    setFormData(emptyForm);
    setPreviews([]);
    } catch(err){
     console.error (err)
    }
    
  };


  return (
   <div className="admin-container">
  <form className="product-form" onSubmit={handleSubmit}>
    <h2>Add Product</h2>

    <label>
      Name
      <input name="name" value={formData.name} onChange={handleChange} required />
    </label>

    <label>
      Reference
      <input name="reference" value={formData.reference} onChange={handleChange} />
    </label>

    <label>
      Category
      <input name="category" value={formData.category} onChange={handleChange} required />
    </label>

    <label>
      Subcategory
      <input name="subCategory" value={formData.subCategory} onChange={handleChange} />
    </label>

    <label>
      Price
      <input name="price" type="number" value={formData.price} onChange={handleChange} required />
    </label>

    <label>
      Quantity
      <input name="quantity" type="number" value={formData.quantity} onChange={handleChange} required />
    </label>

    <label>
      Brand
      <input name="brand" value={formData.brand} onChange={handleChange} />
    </label>

    <label>
      Description
      <textarea name="description" value={formData.description} onChange={handleChange} />
    </label>

    <h4>Pictures</h4>
    
    <div
      ref={dropRef}
      className={`drop-zone `}
      onDragEnter={handleDragEnter}
      onDragLeave={handleDragLeave}
      onDragOver={(e) => e.preventDefault()}
      onDrop={handleDrop}
    >
      <p>Drag & Drop images here</p>
      <p>or click to select files</p>
      <input
        type="file"
        multiple
        accept="image/*"
        onChange={handleFileInput}
      />
    </div>

    {previews.length > 0 && (
      <div className="preview-grid">
        {previews.map((src, i) => (
          <div key={i} className="preview-item">
            <img src={src} alt={`preview ${i + 1}`} />
            <button
              type="button"
              className="remove-btn"
              onClick={() => removeImage(i)}
              title="Remove image"
            >
              <i className="fas fa-times"></i>
            </button>
          </div>
        ))}
      </div>
    )}

    <button
      type="button"
      className="upload-btn"
      onClick={uploadAll}
      disabled={loading || previews.length === 0}
    >
      {loading ? (
        <>
          <i className="fas fa-spinner fa-spin"></i> Uploading...
        </>
      ) : (
        <>
          <i className="fas fa-upload"></i> Upload All Images
        </>
      )}
    </button>

    <h4>Specifications</h4>
    {formData.specifications.map((spec, i) => (
      <div key={i} className="spec-row">
        <label>
          Label
          <input
            value={spec.label}
            onChange={(e) => handleSpecChange(i, "label", e.target.value)}
            placeholder="e.g., Processor"
          />
        </label>
        <label>
          Value
          <input
            value={spec.value}
            onChange={(e) => handleSpecChange(i, "value", e.target.value)}
            placeholder="e.g., Intel Core i5"
          />
        </label>
      </div>
    ))}
    
    <button type="button" className="secondary-btn" onClick={addSpecification}>
      <i className="fas fa-plus"></i> Add Specification
    </button>

    <button type="submit" className="primary-btn">
      <i className="fas fa-check"></i> Submit Product
    </button>
  </form>

  {loading && (
    <div className="loading-overlay">
      <div className="loading-spinner">
        <i className="fas fa-spinner fa-spin"></i>
        <p>Uploading images...</p>
      </div>
    </div>
  )}
</div>
  );
};

export default NewProduct;
