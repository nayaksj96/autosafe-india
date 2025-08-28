import React, { useState } from 'react';
import { Layout } from '../components/Layout';
import { useAuth } from '../App';
import { Driver, UserRole } from '../types';

const QrCodeModal: React.FC<{ driver: Driver, onClose: () => void }> = ({ driver, onClose }) => {
    // Ensure QR code URL is absolute
    const qrCodeUrl = driver.qrCodeUrl.startsWith('http') ? driver.qrCodeUrl : `http://localhost:5001${driver.qrCodeUrl}`;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
            <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-xl text-center relative max-w-sm w-full">
                <button onClick={onClose} className="absolute top-2 right-2 text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-white">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
                <h3 className="text-xl font-bold mb-4 dark:text-white">Your Driver QR Code</h3>
                {driver.isVerified ? (
                    <>
                        <img src={qrCodeUrl} alt="Your QR Code" className="mx-auto" />
                        <p className="mt-4 text-sm text-gray-600 dark:text-gray-400">Ask passengers to scan this code.</p>
                    </>
                ) : (
                    <div className="p-4 text-center">
                         <p className="text-yellow-600 dark:text-yellow-400">Your account is pending verification. Your QR code will be active once an administrator approves your profile.</p>
                    </div>
                )}
            </div>
        </div>
    );
};

const DetailItem: React.FC<{label: string, value: string | undefined}> = ({label, value}) => (
    <div className="py-2">
        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{label}</p>
        <p className="text-md text-gray-900 dark:text-white">{value || 'N/A'}</p>
    </div>
);

export default function DriverDashboardPage() {
    const { user } = useAuth();
    const [isQrModalOpen, setIsQrModalOpen] = useState(false);

    if (user?.role !== UserRole.Driver) {
        return <p>Access Denied</p>;
    }

    const driver = user as Driver;

    return (
        <Layout>
            {isQrModalOpen && <QrCodeModal driver={driver} onClose={() => setIsQrModalOpen(false)} />}
            <div className="py-10">
                <header>
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <h1 className="text-3xl font-bold leading-tight text-gray-900 dark:text-white">Driver Dashboard</h1>
                    </div>
                </header>
                <main className="max-w-7xl mx-auto sm:px-6 lg:px-8 mt-8">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="md:col-span-2 bg-white dark:bg-gray-800 shadow-lg rounded-lg p-6">
                            <h2 className="text-2xl font-bold mb-4 dark:text-white">Your Profile</h2>
                             <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <DetailItem label="Full Name" value={driver.name} />
                                <DetailItem label="Email" value={driver.email} />
                                <DetailItem label="Phone" value={driver.phone} />
                                <DetailItem label="License Number" value={driver.drivingLicense.number} />
                                <DetailItem label="Vehicle" value={`${driver.vehicle.makeAndModel} (${driver.vehicle.registrationNumber})`} />
                                <DetailItem label="Verification Status" value={driver.isVerified ? "Verified" : "Pending Verification"} />
                             </div>
                        </div>
                        <div className="bg-white dark:bg-gray-800 shadow-lg rounded-lg p-6 flex flex-col items-center justify-center">
                            <h2 className="text-2xl font-bold mb-4 dark:text-white">Your QR Code</h2>
                             <p className="text-gray-600 dark:text-gray-400 text-center mb-6">
                                Display this QR code to your passengers for instant verification.
                            </p>
                            <button 
                                onClick={() => setIsQrModalOpen(true)}
                                className="w-full text-white bg-yellow-500 hover:bg-yellow-600 focus:ring-4 focus:outline-none focus:ring-yellow-300 font-medium rounded-lg text-lg px-5 py-3 text-center"
                            >
                                Show My QR Code
                            </button>
                        </div>
                    </div>
                </main>
            </div>
        </Layout>
    );
}