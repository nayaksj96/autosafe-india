import mongoose, { Document, Schema } from 'mongoose';
import bcrypt from 'bcryptjs';
import { IdProofType, VehicleType, LicenseType } from '../../../types'; // Reusing frontend types

export interface IDriver extends Document {
    name: string;
    email: string;
    phone: string;
    password?: string;
    role: 'Driver';
    fatherName: string;
    dob: string;
    gender: 'Male' | 'Female' | 'Other';
    photographUrl: string;
    permanentAddress: string;
    currentAddress: string;
    pincode: string;
    city: string;
    state: string;
    idProof: { type: IdProofType; number: string; nameOnId: string; fileUrl: string; };
    drivingLicense: { number: string; type: LicenseType; issuingAuthority: string; issueDate: string; expiryDate: string; fileUrl: string; };
    vehicle: { type: VehicleType; registrationNumber: string; makeAndModel: string; color: string; rcUrl: string; pucUrl: string; insuranceUrl: string; };
    policeVerificationUrl: string;
    badgeNumber: string;
    emergencyContact: { name: string; number: string; };
    bloodGroup?: string;
    languages: string[];
    qrCodeUrl: string;
    isVerified: boolean;
    matchPassword(enteredPassword: string): Promise<boolean>;
}

const driverSchema = new Schema<IDriver>({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    phone: { type: String, required: true },
    password: { type: String, required: true },
    role: { type: String, required: true, default: 'Driver' },
    fatherName: { type: String, required: true },
    dob: { type: String, required: true },
    gender: { type: String, required: true, enum: ['Male', 'Female', 'Other'] },
    photographUrl: { type: String, required: true },
    permanentAddress: { type: String, required: true },
    currentAddress: { type: String, required: true },
    pincode: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    idProof: {
        type: { type: String, enum: Object.values(IdProofType), required: true },
        number: { type: String, required: true },
        nameOnId: { type: String, required: true },
        fileUrl: { type: String, required: true },
    },
    drivingLicense: {
        number: { type: String, required: true },
        type: { type: String, enum: Object.values(LicenseType), required: true },
        issuingAuthority: { type: String, required: true },
        issueDate: { type: String, required: true },
        expiryDate: { type: String, required: true },
        fileUrl: { type: String, required: true },
    },
    vehicle: {
        type: { type: String, enum: Object.values(VehicleType), required: true },
        registrationNumber: { type: String, required: true },
        makeAndModel: { type: String, required: true },
        color: { type: String, required: true },
        rcUrl: { type: String, required: true },
        pucUrl: { type: String, required: true },
        insuranceUrl: { type: String, required: true },
    },
    policeVerificationUrl: { type: String, required: true },
    badgeNumber: { type: String, required: true },
    emergencyContact: {
        name: { type: String, required: true },
        number: { type: String, required: true },
    },
    bloodGroup: { type: String },
    languages: [{ type: String }],
    qrCodeUrl: { type: String },
    isVerified: { type: Boolean, default: false },
}, {
    timestamps: true,
    toJSON: {
        transform(doc, ret) {
            ret.id = ret._id;
            delete ret._id;
            delete ret.password;
            delete ret.__v;
        }
    }
});

driverSchema.pre('save', async function (next) {
    if (!this.isModified('password') || !this.password) {
        return next();
    }
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
});

driverSchema.methods.matchPassword = async function (enteredPassword: string) {
    return await bcrypt.compare(enteredPassword, this.password || '');
};

const Driver = mongoose.model<IDriver>('Driver', driverSchema);

export default Driver;
