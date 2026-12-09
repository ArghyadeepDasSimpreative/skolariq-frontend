// src/pages/NotFound.jsx
import React from 'react';
import { Link } from 'react-router-dom';
import notFoundImage from '../assets/notFound.svg'; // Replace with your image path
import Button from '../components/Button';

const NotFound = () => {
    return (
        <div className="min-h-screen flex flex-col justify-center items-center text-center px-4">
            <img
                src={notFoundImage}
                alt="Not Found"
                className="w-full max-w-[500px] h-auto mx-auto"
            />
            <p className="text-xl mt-4">Oops! The page you're looking for doesn't exist.</p>
            <Button
                type="button"
                label="Go to Home"
                variant="secondary"
                className="mt-4"
                onClick={() => window.location.href = '/'}
            />
        </div>
    );
};

export default NotFound;
