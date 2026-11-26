import { useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { API_BASE_URL } from '../config';

export default function CreateListing() {
  const { currentUser } = useSelector((state) => state.user);
  const navigate = useNavigate();
  const [files, setFiles] = useState([]);
  const [formData, setFormData] = useState({
    imageUrls: [],
    name: '',
    description: '',
    address: '',
    type: 'rent',
    bedrooms: 1,
    bathrooms: 1,
    regularPrice: 50,
    discountPrice: 0,
    offer: false,
    parking: false,
    furnished: false,
  });
  const [imageUploadError, setImageUploadError] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleImageSubmit = async (e) => {
    if (files.length > 0 && files.length + formData.imageUrls.length < 7) {
      setUploading(true);
      setImageUploadError(false);
      const data = new FormData();
      for (let i = 0; i < files.length; i++) {
        data.append('images', files[i]);
      }

      try {
        const res = await fetch(`${API_BASE_URL}/api/upload`, {
          method: 'POST',
          credentials: 'include',
          body: data,
        });
        const urls = await res.json();
        if (!res.ok) {
          setImageUploadError('Image upload failed');
          setUploading(false);
          return;
        }
        setFormData({
          ...formData,
          imageUrls: formData.imageUrls.concat(urls),
        });
        setImageUploadError(false);
        setUploading(false);
      } catch (error) {
        setImageUploadError('Image upload failed (2 MB max per image)');
        setUploading(false);
      }
    } else {
      setImageUploadError('You can only upload 6 images per listing');
      setUploading(false);
    }
  };

  const handleRemoveImage = (index) => {
    setFormData({
      ...formData,
      imageUrls: formData.imageUrls.filter((_, i) => i !== index),
    });
  };

  const handleChange = (e) => {
    if (e.target.id === 'sale' || e.target.id === 'rent') {
      setFormData({
        ...formData,
        type: e.target.id,
      });
    }

    if (
      e.target.id === 'parking' ||
      e.target.id === 'furnished' ||
      e.target.id === 'offer'
    ) {
      setFormData({
        ...formData,
        [e.target.id]: e.target.checked,
      });
    }

    if (
      e.target.type === 'number' ||
      e.target.type === 'text' ||
      e.target.type === 'textarea'
    ) {
      setFormData({
        ...formData,
        [e.target.id]: e.target.value,
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (formData.imageUrls.length < 1)
        return setError('You must upload at least one image');
      if (+formData.regularPrice < +formData.discountPrice)
        return setError('Discount price must be lower than regular price');
      setLoading(true);
      setError(false);
      const res = await fetch(`${API_BASE_URL}/api/listing/create`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          ...formData,
          userRef: currentUser._id,
        }),
      });
      const data = await res.json();
      setLoading(false);

      if (!res.ok || data.success === false) {
      setError(data.message || 'Could not create listing');
      return;   // ✅ stop here — do NOT navigate
      }

      navigate(`/listing/${data._id}`);
    } catch (error) {
      setError(error.message);
      setLoading(false);
    }
  };

  return (
    <main className='p-3 max-w-4xl mx-auto'>
      <h1 className='text-3xl font-bold text-center my-7 text-slate-700'>
        Create a Listing
      </h1>
      <form onSubmit={handleSubmit} className='flex flex-col sm:flex-row gap-6 bg-white p-6 rounded-lg shadow-md border border-slate-100'>
        <div className='flex flex-col gap-4 flex-1'>
          <input
            type='text'
            placeholder='Name'
            className='border border-slate-300 bg-white text-slate-700 placeholder-slate-400 p-3 rounded-lg focus:outline-none focus:border-slate-500 font-medium'
            id='name'
            maxLength='62'
            minLength='10'
            required
            onChange={handleChange}
            value={formData.name}
          />
          <textarea
            placeholder='Description'
            className='border border-slate-300 bg-white text-slate-700 placeholder-slate-400 p-3 rounded-lg focus:outline-none focus:border-slate-500 font-medium h-32 resize-none'
            id='description'
            required
            onChange={handleChange}
            value={formData.description}
          />
          <input
            type='text'
            placeholder='Address'
            className='border border-slate-300 bg-white text-slate-700 placeholder-slate-400 p-3 rounded-lg focus:outline-none focus:border-slate-500 font-medium'
            id='address'
            required
            onChange={handleChange}
            value={formData.address}
          />
          <div className='flex gap-6 flex-wrap text-slate-700 font-medium'>
            <div className='flex gap-2 items-center'>
              <input
                type='checkbox'
                id='sale'
                className='w-5 h-5 accent-slate-700 cursor-pointer'
                onChange={handleChange}
                checked={formData.type === 'sale'}
              />
              <span>Sell</span>
            </div>
            <div className='flex gap-2 items-center'>
              <input
                type='checkbox'
                id='rent'
                className='w-5 h-5 accent-slate-700 cursor-pointer'
                onChange={handleChange}
                checked={formData.type === 'rent'}
              />
              <span>Rent</span>
            </div>
            <div className='flex gap-2 items-center'>
              <input
                type='checkbox'
                id='parking'
                className='w-5 h-5 accent-slate-700 cursor-pointer'
                onChange={handleChange}
                checked={formData.parking}
              />
              <span>Parking spot</span>
            </div>
            <div className='flex gap-2 items-center'>
              <input
                type='checkbox'
                id='furnished'
                className='w-5 h-5 accent-slate-700 cursor-pointer'
                onChange={handleChange}
                checked={formData.furnished}
              />
              <span>Furnished</span>
            </div>
            <div className='flex gap-2 items-center'>
              <input
                type='checkbox'
                id='offer'
                className='w-5 h-5 accent-slate-700 cursor-pointer'
                onChange={handleChange}
                checked={formData.offer}
              />
              <span>Offer</span>
            </div>
          </div>
          <div className='flex flex-wrap gap-6 text-slate-700 font-medium'>
            <div className='flex items-center gap-2'>
              <input
                type='number'
                id='bedrooms'
                min='1'
                max='10'
                required
                className='p-3 border border-slate-300 bg-white rounded-lg text-slate-700 w-20 text-center font-semibold'
                onChange={handleChange}
                value={formData.bedrooms}
              />
              <p>Beds</p>
            </div>
            <div className='flex items-center gap-2'>
              <input
                type='number'
                id='bathrooms'
                min='1'
                max='10'
                required
                className='p-3 border border-slate-300 bg-white rounded-lg text-slate-700 w-20 text-center font-semibold'
                onChange={handleChange}
                value={formData.bathrooms}
              />
              <p>Baths</p>
            </div>
            <div className='flex items-center gap-2'>
              <input
                type='number'
                id='regularPrice'
                min='50'
                max='10000000'
                required
                className='p-3 border border-slate-300 bg-white rounded-lg text-slate-700 w-32 text-center font-semibold'
                onChange={handleChange}
                value={formData.regularPrice}
              />
              <div className='flex flex-col text-slate-700'>
                <p className='font-semibold'>Regular price</p>
                {formData.type === 'rent' && (
                  <span className='text-xs text-gray-500'>($ / month)</span>
                )}
              </div>
            </div>
            {formData.offer && (
              <div className='flex items-center gap-2'>
                <input
                  type='number'
                  id='discountPrice'
                  min='0'
                  max='10000000'
                  required
                  className='p-3 border border-slate-300 bg-white rounded-lg text-slate-700 w-32 text-center font-semibold'
                  onChange={handleChange}
                  value={formData.discountPrice}
                />
                <div className='flex flex-col text-slate-700'>
                  <p className='font-semibold'>Discounted price</p>
                  {formData.type === 'rent' && (
                    <span className='text-xs text-gray-500'>($ / month)</span>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
        <div className='flex flex-col flex-1 gap-4'>
          <p className='font-semibold text-slate-700'>
            Images:
            <span className='font-normal text-gray-500 ml-2 text-sm'>
              The first image will be the cover (max 6)
            </span>
          </p>
          <div className='flex gap-4 items-center'>
            <input
              onChange={(e) => setFiles(e.target.files)}
              className='p-3 border border-slate-300 bg-white text-slate-700 rounded-lg w-full cursor-pointer file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200'
              type='file'
              id='images'
              accept='image/*'
              multiple
            />
            <button
              type='button'
              disabled={uploading}
              onClick={handleImageSubmit}
              className='p-3 text-green-700 font-semibold border border-green-700 rounded-lg uppercase hover:shadow-lg disabled:opacity-80 bg-white transition-all whitespace-nowrap'
            >
              {uploading ? 'Uploading...' : 'Upload'}
            </button>
          </div>
          <p className='text-red-700 font-medium text-sm'>
            {imageUploadError && imageUploadError}
          </p>
          {formData.imageUrls.length > 0 &&
            formData.imageUrls.map((url, index) => (
              <div
                key={url}
                className='flex justify-between p-3 border border-slate-300 bg-white items-center rounded-lg shadow-sm'
              >
                <img
                  src={url}
                  alt='listing image'
                  className='w-20 h-20 object-cover rounded-lg border border-slate-200'
                />
                <button
                  type='button'
                  onClick={() => handleRemoveImage(index)}
                  className='p-3 text-red-700 font-semibold rounded-lg uppercase hover:opacity-75 transition-all'
                >
                  Delete
                </button>
              </div>
            ))}
          <button
            disabled={loading || uploading}
            className='p-3 bg-slate-700 hover:bg-slate-800 text-white font-semibold rounded-lg uppercase tracking-wider transition-all shadow-md disabled:opacity-80 mt-auto'
          >
            {loading ? 'Creating...' : 'Create listing'}
          </button>
          {error && <p className='text-red-700 font-medium text-sm text-center'>{error}</p>}
        </div>
      </form>
    </main>
  );
}