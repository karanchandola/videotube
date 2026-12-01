import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';

export const Dashboard = () => {
    const user = useSelector((state) => state.auth.user);
    const [userData, setUserData] = useState(user);
    const navigate = useNavigate();

    useEffect(() => {
        setUserData(user);
        if(!user) {
            navigate('/login');
        }
    }, [user]);


    return (
        <h1 className='text-2xl font-bold bg-red-700 text-white'>Welcome to the Dashboard, {userData?.username || 'User'}!</h1>
    )
}