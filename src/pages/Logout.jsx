import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const Logout = () => {
  const navigate = useNavigate();

  useEffect(() => {
    localStorage.removeItem('restaurant_token');
    localStorage.removeItem('restaurant');
    navigate('/'); // redirect to login/home
  }, [navigate]);

  return null;
};

export default Logout;
