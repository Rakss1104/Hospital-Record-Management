import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserCircleIcon, ArrowRightOnRectangleIcon } from '@heroicons/react/24/outline';

const Header = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="bg-white shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex-shrink-0">
            <Link to="/dashboard" className="text-2xl font-bold text-indigo-600">
              MediConnect
            </Link>
          </div>
          <div className="flex items-center">
            <span className="text-gray-600 mr-4">Welcome, {user?.Name || 'Guest'}!</span>
            <Link to="/profile" className="p-2 rounded-full text-gray-500 hover:bg-gray-100">
              <UserCircleIcon className="h-6 w-6" />
            </Link>
            <button
              onClick={handleLogout}
              className="ml-4 p-2 rounded-full text-gray-500 hover:bg-gray-100"
              title="Logout"
            >
              <ArrowRightOnRectangleIcon className="h-6 w-6" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
