import React, { useState, useEffect, useCallback } from 'react';
import { Layout } from '../components/Layout';
import { apiService } from '../services/api';
import { Driver, User } from '../types';

const Spinner = () => (
    <div className="flex justify-center items-center p-8">
        <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-yellow-500"></div>
    </div>
);

const QrCodeModal: React.FC<{ driver: Driver, onClose: () => void }> = ({ driver, onClose }) => {
    const qrCodeUrl = driver.qrCodeUrl.startsWith('http') ? driver.qrCodeUrl : `http://localhost:5001${driver.qrCodeUrl}`;
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
            <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-xl text-center relative">
                <button onClick={onClose} className="absolute top-2 right-2 text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
                <h3 className="text-xl font-bold mb-4 dark:text-white">{driver.name}'s QR Code</h3>
                <img src={qrCodeUrl} alt={`QR Code for ${driver.name}`} className="mx-auto" />
                <p className="mt-4 text-sm text-gray-600 dark:text-gray-400">Scan this code to view driver details.</p>
            </div>
        </div>
    );
}

const DriverManagementTab: React.FC = () => {
    const [drivers, setDrivers] = useState<Driver[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [selectedDriver, setSelectedDriver] = useState<Driver | null>(null);

    const fetchDrivers = useCallback(async () => {
        setLoading(true);
        try {
            const data = await apiService.getDrivers();
            setDrivers(data);
        } catch (err) {
            setError('Failed to fetch drivers.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchDrivers();
    }, [fetchDrivers]);

    const handleVerificationToggle = async (driver: Driver) => {
        const updatedDriver = await apiService.updateDriver(driver.id, { isVerified: !driver.isVerified });
        if(updatedDriver) {
            setDrivers(drivers.map(d => d.id === driver.id ? updatedDriver : d));
        }
    };

    const handleDelete = async (id: string) => {
        if(window.confirm('Are you sure you want to delete this driver?')) {
            await apiService.deleteDriver(id);
            setDrivers(drivers.filter(d => d.id !== id));
        }
    };

    if (loading) return <Spinner />;
    if (error) return <p className="text-red-500">{error}</p>;

    return (
        <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg overflow-x-auto">
            {selectedDriver && <QrCodeModal driver={selectedDriver} onClose={() => setSelectedDriver(null)} />}
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-700">
                    <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300">Name</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300">Contact</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300">Vehicle</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300">Status</th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300">Actions</th>
                    </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                    {drivers.map(driver => (
                        <tr key={driver.id}>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{driver.name}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{driver.email}<br/>{driver.phone}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{driver.vehicle.makeAndModel} ({driver.vehicle.registrationNumber})</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${driver.isVerified ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                    {driver.isVerified ? 'Verified' : 'Not Verified'}
                                </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                <button onClick={() => handleVerificationToggle(driver)} className="text-indigo-600 hover:text-indigo-900 dark:text-indigo-400 dark:hover:text-indigo-200 mr-4">{driver.isVerified ? 'Unverify' : 'Verify'}</button>
                                <button onClick={() => setSelectedDriver(driver)} className="text-yellow-600 hover:text-yellow-900 dark:text-yellow-400 dark:hover:text-yellow-200 mr-4">QR</button>
                                <button onClick={() => handleDelete(driver.id)} className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-200">Delete</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

const PublicUserManagementTab: React.FC = () => {
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchUsers = async () => {
            setLoading(true);
            try {
                const data = await apiService.getPublicUsers();
                setUsers(data);
            } catch (err) {
                setError('Failed to fetch users.');
            } finally {
                setLoading(false);
            }
        };
        fetchUsers();
    }, []);

    if (loading) return <Spinner />;
    if (error) return <p className="text-red-500">{error}</p>;

    return (
        <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-700">
                     <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300">Name</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300">Contact</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-300">Role</th>
                    </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                    {users.map(user => (
                        <tr key={user.id}>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{user.name}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{user.email}<br/>{user.phone}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">{user.role}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};


export default function AdminDashboardPage() {
    const [activeTab, setActiveTab] = useState<'drivers' | 'users'>('drivers');

    return (
        <Layout>
            <div className="py-10">
                <header>
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <h1 className="text-3xl font-bold leading-tight text-gray-900 dark:text-white">Admin Dashboard</h1>
                    </div>
                </header>
                <main className="max-w-7xl mx-auto sm:px-6 lg:px-8 mt-8">
                    <div className="mb-4 border-b border-gray-200 dark:border-gray-700">
                        <ul className="flex flex-wrap -mb-px text-sm font-medium text-center" role="tablist">
                            <li className="mr-2" role="presentation">
                                <button
                                    className={`inline-block p-4 border-b-2 rounded-t-lg ${activeTab === 'drivers' ? 'border-yellow-500 text-yellow-600' : 'border-transparent hover:text-gray-600 hover:border-gray-300 dark:hover:text-gray-300'}`}
                                    onClick={() => setActiveTab('drivers')}
                                >
                                    Driver Management
                                </button>
                            </li>
                            <li className="mr-2" role="presentation">
                                <button
                                    className={`inline-block p-4 border-b-2 rounded-t-lg ${activeTab === 'users' ? 'border-yellow-500 text-yellow-600' : 'border-transparent hover:text-gray-600 hover:border-gray-300 dark:hover:text-gray-300'}`}
                                    onClick={() => setActiveTab('users')}
                                >
                                    Public Users
                                </button>
                            </li>
                        </ul>
                    </div>
                    <div>
                        {activeTab === 'drivers' && <DriverManagementTab />}
                        {activeTab === 'users' && <PublicUserManagementTab />}
                    </div>
                </main>
            </div>
        </Layout>
    );
}