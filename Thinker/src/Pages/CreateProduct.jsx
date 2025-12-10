import React, { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import ProductForm from '../Components/ProductFoem'

const CreateProduct = () => {
  const navigate = useNavigate();
  const sellerToken = useSelector((state) => state.sellerAuth.token);

  useEffect(() => {
    if (!sellerToken) {
      navigate('/seller/sellerlogin');
    }
  }, [sellerToken, navigate]);

  if (!sellerToken) return null; // optional: show loader instead

  return (
    <div>
      <ProductForm />
    </div>
  );
};

export default CreateProduct;
