import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';

export const Dashboard = () => {
    const user = useSelector((state) => state.auth.user);
    const [userData, setUserData] = useState(user);

    useEffect(() => {
        setUserData(user);
    }, [user]);

    console.log("Dashboard user data:", userData);

    return (
        <h1 className='text-2xl font-bold bg-red-700 text-white'>Welcome to the Dashboard, {userData?.username || 'User'}!</h1>
    )
}