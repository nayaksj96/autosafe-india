import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../App';
import { UserRole, IdProofType, VehicleType, LicenseType, Driver } from '../types';

// Helper components for the large form
const FormSection: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <fieldset className="border border-gray-300 dark:border-gray-600 p-4 rounded-lg mb-6">
        <legend className="text-lg font-semibold px-2 text-gray-800 dark:text-gray-200">{title}</legend>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {children}
        </div>
    </fieldset>
);

const InputField: React.FC<React.InputHTMLAttributes<HTMLInputElement> & { label: string }> = ({ label, id, ...props }) => (
    <div>
        <label htmlFor={id} className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">{label}</label>
        <input id={id} {...props} className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-yellow-500 focus:border-yellow-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white" />
    </div>
);

const SelectField: React.FC<React.SelectHTMLAttributes<HTMLSelectElement> & { label: string, children: React.ReactNode }> = ({ label, id, children, ...props }) => (
     <div>
        <label htmlFor={id} className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">{label}</label>
        <select id={id} {...props} className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-yellow-500 focus:border-yellow-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white">
            {children}
        </select>
    </div>
);

// Main Component
export default function AuthPage() {
    const { mode } = useParams<{ mode: 'signin' | 'signup' }>();
    const navigate = useNavigate();
    const { login, registerPublic, registerDriver, user } = useAuth();

    const [currentMode, setCurrentMode] = useState(mode);
    const [signupType, setSignupType] = useState<'public' | 'driver' | null>(null);
    
    // Common State
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    
    // Sign In State
    const [signInRole, setSignInRole] = useState<UserRole>(UserRole.Public);
    
    // Public Sign Up State
    const [publicName, setPublicName] = useState('');
    const [publicPhone, setPublicPhone] = useState('');

    // Driver Sign Up State
    const [driverData, setDriverData] = useState<Omit<Driver, 'id' | 'role' | 'qrCodeUrl' | 'isVerified' | 'email'>>({
        name: '', phone: '', fatherName: '', dob: '', gender: 'Male', photographUrl: '',
        permanentAddress: '', currentAddress: '', pincode: '', city: '', state: '',
        idProof: { type: IdProofType.Aadhaar, number: '', nameOnId: '', fileUrl: '' },
        drivingLicense: { number: '', type: LicenseType.LMV, issuingAuthority: '', issueDate: '', expiryDate: '', fileUrl: '' },
        vehicle: { type: VehicleType.Auto, registrationNumber: '', makeAndModel: '', color: '', rcUrl: '', pucUrl: '', insuranceUrl: '' },
        policeVerificationUrl: '', badgeNumber: '',
        emergencyContact: { name: '', number: '' },
        bloodGroup: '', languages: [],
    });

    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');


    useEffect(() => {
        if(user) {
            switch(user.role){
                case UserRole.Admin: navigate('/admin/dashboard'); break;
                case UserRole.Driver: navigate('/driver/dashboard'); break;
                case UserRole.Public: navigate('/public/dashboard'); break;
            }
        }
    }, [user, navigate]);
    
    useEffect(() => {
        setCurrentMode(mode);
        setSignupType(null);
        setError('');
        setSuccessMessage('');
    }, [mode]);

    const handleDriverDataChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        const keys = name.split('.');
        
        setDriverData(prev => {
            let newState = { ...prev };
            if (keys.length > 1) {
                const [outerKey, innerKey] = keys as [keyof typeof driverData, string];
                const nestedObject = newState[outerKey];
                if(typeof nestedObject === 'object' && nestedObject !== null && !Array.isArray(nestedObject)) {
                    (nestedObject as any)[innerKey] = value;
                }
            } else if (name === 'languages') {
                 newState.languages = value.split(',').map(s => s.trim()).filter(Boolean);
            } else {
                (newState as any)[name] = value;
            }
            return newState;
        });
    };
    
    const handleSignIn = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            await login(email, signInRole, password);
            // Redirection is handled by useEffect
        } catch (err: any) {
            setError(err.message || "Failed to sign in. Please check your credentials.");
        } finally {
            setLoading(false);
        }
    };

    const handlePublicSignUp = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccessMessage('');
        try {
            await registerPublic({ name: publicName, email, phone: publicPhone, password });
            setSuccessMessage("Registration successful! Please sign in.");
            setCurrentMode('signin');
        } catch (err: any) {
            setError(err.message || "Failed to register. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const handleDriverSignUp = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        setSuccessMessage('');
        try {
            const formData = new FormData(e.currentTarget);
            
            // Append data that is not part of the standard form inputs or needs processing
            formData.append('email', email);
            formData.append('password', password);
            formData.append('languages', driverData.languages.join(','));

            await registerDriver(formData);
            setSuccessMessage("Driver registration submitted for verification! You will be notified upon approval. You can then sign in.");
            setCurrentMode('signin');
        } catch (err: any) {
            setError(err.message || "Failed to register. Please check all fields and try again.");
        } finally {
            setLoading(false);
        }
    };

    const renderSignIn = () => (
        <form onSubmit={handleSignIn} className="space-y-4 md:space-y-6">
            <h1 className="text-xl font-bold leading-tight tracking-tight text-gray-900 md:text-2xl dark:text-white">
                Sign in to your account
            </h1>
             <div>
                <label htmlFor="role" className="block mb-2 text-sm font-medium text-gray-900 dark:text-white">I am a...</label>
                <select id="role" value={signInRole} onChange={(e) => setSignInRole(e.target.value as UserRole)} className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-yellow-500 focus:border-yellow-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white">
                    <option value={UserRole.Public}>General Public</option>
                    <option value={UserRole.Driver}>Driver</option>
                    <option value={UserRole.Admin}>Admin</option>
                </select>
            </div>
            <InputField label="Your email" type="email" id="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="name@company.com" required />
            <InputField label="Password" type="password" id="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" required />

            <button type="submit" disabled={loading} className="w-full text-white bg-yellow-500 hover:bg-yellow-600 focus:ring-4 focus:outline-none focus:ring-yellow-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center dark:bg-yellow-600 dark:hover:bg-yellow-700 dark:focus:ring-yellow-800 disabled:bg-gray-400">
                {loading ? 'Signing in...' : 'Sign in'}
            </button>
            <p className="text-sm font-light text-gray-500 dark:text-gray-400">
                Don’t have an account yet? <button type="button" onClick={() => navigate('/auth/signup')} className="font-medium text-yellow-600 hover:underline dark:text-yellow-500">Sign up</button>
            </p>
        </form>
    );

    const renderSignUpSelector = () => (
        <div>
            <h1 className="text-xl font-bold leading-tight tracking-tight text-gray-900 md:text-2xl dark:text-white mb-6">
                Join AutoSafe India
            </h1>
            <div className="space-y-4">
                <button onClick={() => setSignupType('public')} className="w-full text-left p-4 border rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center space-x-4">
                    <span className="text-2xl">👤</span>
                    <div>
                        <h2 className="font-semibold text-lg dark:text-white">I'm a Passenger</h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Create an account to scan and verify drivers.</p>
                    </div>
                </button>
                <button onClick={() => setSignupType('driver')} className="w-full text-left p-4 border rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center space-x-4">
                     <span className="text-2xl">🚖</span>
                    <div>
                        <h2 className="font-semibold text-lg dark:text-white">I'm a Driver</h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Register your vehicle and get verified.</p>
                    </div>
                </button>
            </div>
             <p className="text-sm font-light text-gray-500 dark:text-gray-400 mt-6">
                Already have an account? <button type="button" onClick={() => navigate('/auth/signin')} className="font-medium text-yellow-600 hover:underline dark:text-yellow-500">Sign in</button>
            </p>
        </div>
    );
    
    const renderPublicSignUp = () => (
        <form onSubmit={handlePublicSignUp} className="space-y-4 md:space-y-6">
             <h1 className="text-xl font-bold leading-tight tracking-tight text-gray-900 md:text-2xl dark:text-white">Create a Passenger Account</h1>
             <InputField label="Full Name" type="text" id="public-name" value={publicName} onChange={e => setPublicName(e.target.value)} required />
             <InputField label="Email" type="email" id="public-email" value={email} onChange={e => setEmail(e.target.value)} required />
             <InputField label="Phone Number" type="tel" id="public-phone" value={publicPhone} onChange={e => setPublicPhone(e.target.value)} required />
             <InputField label="Password" type="password" id="public-password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" required />
             <button type="submit" disabled={loading} className="w-full text-white bg-yellow-500 hover:bg-yellow-600 focus:ring-4 focus:outline-none focus:ring-yellow-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center disabled:bg-gray-400">
                {loading ? 'Creating Account...' : 'Create Account'}
            </button>
            <button type="button" onClick={() => setSignupType(null)} className="text-sm font-medium text-gray-600 hover:underline dark:text-gray-400">Back</button>
        </form>
    );

    const renderDriverSignUp = () => (
        <form onSubmit={handleDriverSignUp} className="space-y-4">
             <h1 className="text-xl font-bold leading-tight tracking-tight text-gray-900 md:text-2xl dark:text-white mb-4">Driver Registration</h1>
            
            <FormSection title="Account Credentials">
                <InputField label="Email" name="email" type="email" value={email} onChange={e => setEmail(e.target.value)} required />
                <InputField label="Password" name="password" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" required />
            </FormSection>

            <FormSection title="Personal Details">
                <InputField label="Full Name (as per ID)" name="name" value={driverData.name} onChange={handleDriverDataChange} required />
                <InputField label="Father's Name" name="fatherName" value={driverData.fatherName} onChange={handleDriverDataChange} required />
                <InputField label="Date of Birth" name="dob" type="date" value={driverData.dob} onChange={handleDriverDataChange} required />
                <SelectField label="Gender" name="gender" value={driverData.gender} onChange={handleDriverDataChange} required>
                    <option>Male</option><option>Female</option><option>Other</option>
                </SelectField>
                <InputField label="Phone Number" name="phone" type="tel" value={driverData.phone} onChange={handleDriverDataChange} required />
                <InputField label="Languages Spoken (comma-separated)" name="languages" value={driverData.languages.join(', ')} onChange={handleDriverDataChange} />
                <div className="md:col-span-2">
                    <InputField label="Upload Photograph" type="file" name="photograph" accept="image/*" required />
                </div>
            </FormSection>

            <FormSection title="Address Details">
                <div className="md:col-span-2"><InputField label="Permanent Address" name="permanentAddress" value={driverData.permanentAddress} onChange={handleDriverDataChange} required /></div>
                <div className="md:col-span-2"><InputField label="Current Address" name="currentAddress" value={driverData.currentAddress} onChange={handleDriverDataChange} required /></div>
                <InputField label="Pincode" name="pincode" value={driverData.pincode} onChange={handleDriverDataChange} required />
                <InputField label="City" name="city" value={driverData.city} onChange={handleDriverDataChange} required />
                <InputField label="State" name="state" value={driverData.state} onChange={handleDriverDataChange} required />
            </FormSection>

            <FormSection title="Identity Proof">
                 <SelectField label="ID Type" name="idProof.type" value={driverData.idProof.type} onChange={handleDriverDataChange}>
                    {Object.values(IdProofType).map(t => <option key={t} value={t}>{t}</option>)}
                 </SelectField>
                 <InputField label="ID Number" name="idProof.number" value={driverData.idProof.number} onChange={handleDriverDataChange} required />
                 <InputField label="Name as per ID" name="idProof.nameOnId" value={driverData.idProof.nameOnId} onChange={handleDriverDataChange} required />
                 <InputField label="Upload ID Scan" name="idProofFile" type="file" required />
            </FormSection>

            <FormSection title="Driving License Details">
                <InputField label="License Number" name="drivingLicense.number" value={driverData.drivingLicense.number} onChange={handleDriverDataChange} required />
                <SelectField label="License Type" name="drivingLicense.type" value={driverData.drivingLicense.type} onChange={handleDriverDataChange}>
                    {Object.values(LicenseType).map(t => <option key={t} value={t}>{t}</option>)}
                </SelectField>
                <InputField label="Issuing Authority" name="drivingLicense.issuingAuthority" value={driverData.drivingLicense.issuingAuthority} onChange={handleDriverDataChange} required />
                <InputField label="Issue Date" name="drivingLicense.issueDate" type="date" value={driverData.drivingLicense.issueDate} onChange={handleDriverDataChange} required />
                <InputField label="Expiry Date" name="drivingLicense.expiryDate" type="date" value={driverData.drivingLicense.expiryDate} onChange={handleDriverDataChange} required />
                <InputField label="Upload License Image" name="drivingLicenseFile" type="file" required />
            </FormSection>
             
            <FormSection title="Vehicle Details">
                <SelectField label="Vehicle Type" name="vehicle.type" value={driverData.vehicle.type} onChange={handleDriverDataChange}>
                    {Object.values(VehicleType).map(t => <option key={t} value={t}>{t}</option>)}
                </SelectField>
                <InputField label="Registration Number" name="vehicle.registrationNumber" value={driverData.vehicle.registrationNumber} onChange={handleDriverDataChange} required />
                <InputField label="Make & Model" name="vehicle.makeAndModel" value={driverData.vehicle.makeAndModel} onChange={handleDriverDataChange} required />
                <InputField label="Color" name="vehicle.color" value={driverData.vehicle.color} onChange={handleDriverDataChange} required />
                <InputField label="Upload RC" name="rcFile" type="file" required />
                <InputField label="Upload PUC" name="pucFile" type="file" required />
                <InputField label="Upload Insurance" name="insuranceFile" type="file" required />
            </FormSection>

            <FormSection title="Other Documents & Details">
                <InputField label="Police Verification Certificate" name="policeVerificationFile" type="file" required />
                <InputField label="Badge Number" name="badgeNumber" value={driverData.badgeNumber} onChange={handleDriverDataChange} required />
                <InputField label="Emergency Contact Name" name="emergencyContact.name" value={driverData.emergencyContact.name} onChange={handleDriverDataChange} required />
                <InputField label="Emergency Contact Number" name="emergencyContact.number" value={driverData.emergencyContact.number} onChange={handleDriverDataChange} required />
                <InputField label="Blood Group" name="bloodGroup" value={driverData.bloodGroup} onChange={handleDriverDataChange} />
            </FormSection>

             <button type="submit" disabled={loading} className="w-full text-white bg-yellow-500 hover:bg-yellow-600 focus:ring-4 focus:outline-none focus:ring-yellow-300 font-medium rounded-lg text-sm px-5 py-2.5 text-center disabled:bg-gray-400">
                {loading ? 'Submitting for Verification...' : 'Submit for Verification'}
            </button>
            <button type="button" onClick={() => setSignupType(null)} className="text-sm font-medium text-gray-600 hover:underline dark:text-gray-400">Back</button>
        </form>
    );

    const renderContent = () => {
        if (currentMode === 'signup') {
            if (signupType === 'public') return renderPublicSignUp();
            if (signupType === 'driver') return renderDriverSignUp();
            return renderSignUpSelector();
        }
        return renderSignIn();
    }

    return (
        <section className="bg-gray-50 dark:bg-gray-900">
            <div className="flex flex-col items-center justify-center px-6 py-8 mx-auto md:h-screen lg:py-0">
                <Link to="/" className="flex items-center mb-6 text-2xl font-semibold text-gray-900 dark:text-white text-yellow-500">
                    AutoSafe India
                </Link>
                <div className="w-full bg-white rounded-lg shadow dark:border md:mt-0 sm:max-w-4xl xl:p-0 dark:bg-gray-800 dark:border-gray-700">
                    <div className="p-6 space-y-4 md:space-y-6 sm:p-8">
                        {error && <div className="p-4 mb-4 text-sm text-red-700 bg-red-100 rounded-lg dark:bg-red-200 dark:text-red-800" role="alert">{error}</div>}
                        {successMessage && <div className="p-4 mb-4 text-sm text-green-700 bg-green-100 rounded-lg dark:bg-green-200 dark:text-green-800" role="alert">{successMessage}</div>}
                        {renderContent()}
                    </div>
                </div>
            </div>
        </section>
    );
}
