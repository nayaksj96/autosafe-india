import React, { useState } from 'react';
import { Layout } from '../components/Layout';
import QrScanner from '../components/QrScanner';
import { apiService } from '../services/api';
import { Driver } from '../types';

const DetailItem: React.FC<{label: string, value: string | undefined | string[]}> = ({label, value}) => (
    <div className="py-2 border-b border-gray-200 dark:border-gray-700">
        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{label}</p>
        <p className="text-md text-gray-900 dark:text-white">{Array.isArray(value) ? value.join(', ') : (value || 'N/A')}</p>
    </div>
);

const DriverDetailsCard: React.FC<{ driver: Driver, onClear: () => void }> = ({ driver, onClear }) => {
    const photographUrl = driver.photographUrl.startsWith('http') ? driver.photographUrl : `http://localhost:5001${driver.photographUrl}`;
    return (
        <div className="bg-white dark:bg-gray-800 shadow-xl rounded-lg p-6 max-w-2xl mx-auto">
            <div className="flex flex-col md:flex-row items-center md:items-start md:space-x-6">
                <img src={photographUrl} alt={driver.name} className="w-32 h-32 rounded-full object-cover border-4 border-yellow-400" />
                <div className="mt-4 md:mt-0 text-center md:text-left">
                     <h2 className="text-3xl font-bold dark:text-white">{driver.name}</h2>
                     <p className={`mt-1 px-3 py-1 inline-flex text-md leading-5 font-semibold rounded-full ${driver.isVerified ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {driver.isVerified ? 'Verified Driver' : 'Profile Not Verified'}
                    </p>
                </div>
            </div>
            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
                <DetailItem label="Vehicle" value={`${driver.vehicle.makeAndModel} (${driver.vehicle.color})`} />
                <DetailItem label="Vehicle Registration" value={driver.vehicle.registrationNumber} />
                <DetailItem label="License Number" value={driver.drivingLicense.number} />
                <DetailItem label="License Expiry" value={new Date(driver.drivingLicense.expiryDate).toLocaleDateString()} />
                <DetailItem label="Languages Spoken" value={driver.languages} />
                <DetailItem label="Emergency Contact" value={`${driver.emergencyContact.name} (${driver.emergencyContact.number})`} />
            </div>
            <div className="text-center mt-8">
                <button onClick={onClear} className="text-white bg-gray-500 hover:bg-gray-600 focus:ring-4 focus:outline-none focus:ring-gray-300 font-medium rounded-lg text-sm px-5 py-2.5">
                    Scan Another QR Code
                </button>
            </div>
        </div>
    );
};


export default function PublicDashboardPage() {
    const [isScanning, setIsScanning] = useState(false);
    const [scannedDriver, setScannedDriver] = useState<Driver | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleScanSuccess = async (decodedText: string) => {
        setIsScanning(false);
        setLoading(true);
        setError('');
        try {
            // Assuming decodedText is the driver's ID
            const driver = await apiService.getDriverById(decodedText);
            if (driver) {
                setScannedDriver(driver);
            } else {
                setError("No driver found for this QR code. It might be invalid or outdated.");
            }
        } catch (err) {
            setError("An error occurred while fetching driver details.");
        } finally {
            setLoading(false);
        }
    };

    const handleScanFailure = (error: string) => {
        setError(`QR Scan Error: ${error}`);
        setIsScanning(false);
    };

    const reset = () => {
        setIsScanning(false);
        setScannedDriver(null);
        setError('');
        setLoading(false);
    };

    const renderContent = () => {
        if (loading) {
            return (
                <div className="text-center p-8">
                    <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-yellow-500 mx-auto"></div>
                    <p className="mt-4 dark:text-gray-300">Fetching driver details...</p>
                </div>
            );
        }
        if (error) {
            return (
                <div className="text-center p-8 bg-red-50 dark:bg-red-900/20 rounded-lg">
                    <p className="text-red-600 dark:text-red-300">{error}</p>
                    <button onClick={reset} className="mt-4 text-white bg-yellow-500 hover:bg-yellow-600 focus:ring-4 focus:outline-none focus:ring-yellow-300 font-medium rounded-lg text-sm px-5 py-2.5">Try Again</button>
                </div>
            );
        }
        if (scannedDriver) {
            return <DriverDetailsCard driver={scannedDriver} onClear={reset} />;
        }
        if (isScanning) {
            return (
                <div className="max-w-md mx-auto text-center">
                    <h2 className="text-2xl font-bold mb-4 dark:text-white">Scan Driver's QR Code</h2>
                    <p className="text-gray-600 dark:text-gray-400 mb-4">Point your camera at the QR code inside the vehicle.</p>
                    <QrScanner onScanSuccess={handleScanSuccess} onScanFailure={handleScanFailure} />
                    <button onClick={() => setIsScanning(false)} className="mt-4 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-white">Cancel</button>
                </div>
            );
        }
        return (
            <div className="text-center">
                <div className="max-w-lg mx-auto">
                    <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-24 w-24 text-yellow-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                         <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 4v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m14.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M12 20v-1m-6.364-1.636l.707-.707M6.343 17.657l.707.707" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 12h14M12 5v14" />
                    </svg>
                    <h2 className="mt-6 text-3xl font-extrabold text-gray-900 dark:text-white">Ready for a Safe Ride?</h2>
                    <p className="mt-2 text-lg text-gray-500 dark:text-gray-400">
                        Click the button below to start your camera and scan the driver's QR code for instant verification.
                    </p>
                    <div className="mt-8">
                        <button
                            type="button"
                            onClick={() => setIsScanning(true)}
                            className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-yellow-500 hover:bg-yellow-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="-ml-1 mr-3 h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M3 4a1 1 0 011-1h4a1 1 0 010 2H5v10h10v-4a1 1 0 112 0v4a1 1 0 01-1 1H4a1 1 0 01-1-1V4zm9 0a1 1 0 100 2h2V4h-2z" clipRule="evenodd" />
                                <path d="M11 9a1 1 0 011-1h2a1 1 0 110 2h-2a1 1 0 01-1-1z" />
                                <path fillRule="evenodd" d="M5 7a1 1 0 011-1h2a1 1 0 110 2H6a1 1 0 01-1-1zm6 4a1 1 0 100 2h2a1 1 0 100-2h-2z" clipRule="evenodd" />
                            </svg>
                            Scan Driver QR Code
                        </button>
                    </div>
                </div>
            </div>
        );
    };

    return (
        <Layout>
            <div className="py-10">
                <header>
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <h1 className="text-3xl font-bold leading-tight text-gray-900 dark:text-white">Passenger Dashboard</h1>
                    </div>
                </header>
                <main className="max-w-7xl mx-auto sm:px-6 lg:px-8 mt-8">
                    <div className="bg-gray-50 dark:bg-gray-800/50 p-8 rounded-xl shadow-inner">
                        {renderContent()}
                    </div>
                </main>
            </div>
        </Layout>
    );
}