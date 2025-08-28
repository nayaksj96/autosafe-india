
import React from 'react';
import { Link } from 'react-router-dom';

const WelcomeNavbar = () => (
    <nav className="bg-white/80 dark:bg-gray-900/80 fixed w-full z-20 top-0 start-0 backdrop-blur-sm border-b border-gray-200 dark:border-gray-600">
        <div className="max-w-screen-xl flex flex-wrap items-center justify-between mx-auto p-4">
            <Link to="/" className="flex items-center space-x-3 rtl:space-x-reverse">
                <span className="self-center text-2xl font-semibold whitespace-nowrap dark:text-white text-yellow-500">AutoSafe India</span>
            </Link>
            <div className="flex md:order-2 space-x-3 md:space-x-0 rtl:space-x-reverse">
                <Link to="/auth/signin" className="text-gray-800 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-700 focus:ring-4 focus:ring-gray-300 font-medium rounded-lg text-sm px-4 py-2 text-center mr-3">Sign In</Link>
                <Link to="/auth/signup" className="text-white bg-yellow-500 hover:bg-yellow-600 focus:ring-4 focus:outline-none focus:ring-yellow-300 font-medium rounded-lg text-sm px-4 py-2 text-center">Sign Up</Link>
            </div>
        </div>
    </nav>
);

const FeatureCard: React.FC<{icon: React.ReactNode, title: string, description: string}> = ({icon, title, description}) => (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-lg hover:shadow-xl transition-shadow duration-300 transform hover:-translate-y-1">
        <div className="flex justify-center items-center mb-4 w-12 h-12 rounded-full bg-yellow-100 dark:bg-yellow-900">
           {icon}
        </div>
        <h3 className="mb-2 text-xl font-bold dark:text-white">{title}</h3>
        <p className="text-gray-500 dark:text-gray-400">{description}</p>
    </div>
);

export default function WelcomePage() {
    return (
        <div className="bg-gray-50 dark:bg-gray-900">
            <WelcomeNavbar />

            <section className="bg-white dark:bg-gray-900" style={{backgroundImage: "url('https://picsum.photos/1600/900?blur=5&grayscale')", backgroundSize: 'cover', backgroundPosition: 'center'}}>
                <div className="bg-black/50 w-full h-full">
                <div className="grid max-w-screen-xl px-4 py-8 mx-auto lg:gap-8 xl:gap-0 lg:py-16 lg:grid-cols-12 min-h-screen items-center">
                    <div className="mr-auto place-self-center lg:col-span-7">
                        <h1 className="max-w-2xl mb-4 text-4xl font-extrabold tracking-tight leading-none md:text-5xl xl:text-6xl text-white animate-fade-in-down">Your Safety, Our Priority.</h1>
                        <p className="max-w-2xl mb-6 font-light text-gray-300 lg:mb-8 md:text-lg lg:text-xl animate-fade-in-up">Scan, Verify, and Ride with Confidence. Get complete, verified details of your auto or taxi driver instantly. Empowering safer journeys across India.</p>
                        <Link to="/auth/signup" className="inline-flex items-center justify-center px-5 py-3 mr-3 text-base font-medium text-center text-white rounded-lg bg-yellow-500 hover:bg-yellow-600 focus:ring-4 focus:ring-yellow-300 dark:focus:ring-yellow-900">
                            Get started
                            <svg className="w-5 h-5 ml-2 -mr-1" fill="currentColor" viewBox="0 0 20 20" xmlns="http://www.w3.org/2000/svg"><path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd"></path></svg>
                        </Link>
                    </div>
                    <div className="hidden lg:mt-0 lg:col-span-5 lg:flex">
                        <img src="https://picsum.photos/seed/phone/400/600" alt="mockup" className="rounded-lg shadow-2xl"/>
                    </div>                
                </div>
                </div>
            </section>

            <section className="py-20 bg-gray-50 dark:bg-gray-900">
                <div className="max-w-screen-xl mx-auto px-4">
                    <div className="text-center mb-12">
                        <h2 className="text-4xl font-extrabold dark:text-white">How It Works</h2>
                        <p className="text-gray-600 dark:text-gray-300 mt-2">A simple process for a secure ride.</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <FeatureCard 
                            icon={<svg className="w-6 h-6 text-yellow-600 dark:text-yellow-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 14v6m-3-3h6M3 10h18M4 6h16M4 14h10M4 18h5"></path></svg>}
                            title="Driver Registration"
                            description="Drivers undergo a comprehensive verification process, uploading all necessary documents for admin approval."
                        />
                        <FeatureCard 
                            icon={<svg className="w-6 h-6 text-yellow-600 dark:text-yellow-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m14.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M12 20v-1"></path></svg>}
                            title="QR Code Generation"
                            description="Once verified, each driver is issued a unique, dynamic QR code linked to their detailed profile."
                        />
                        <FeatureCard 
                            icon={<svg className="w-6 h-6 text-yellow-600 dark:text-yellow-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"></path><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"></path></svg>}
                            title="Instant Verification"
                            description="Passengers can scan the QR code with their phone to instantly view the driver's verified credentials before their ride."
                        />
                    </div>
                </div>
            </section>
             <footer className="bg-gray-800 dark:bg-gray-900 text-white text-center p-4">
                © {new Date().getFullYear()} AutoSafe India. All rights reserved.
            </footer>
        </div>
    );
}
