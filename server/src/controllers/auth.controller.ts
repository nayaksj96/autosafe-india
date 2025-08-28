
import asyncHandler from 'express-async-handler';
import { Request, Response } from 'express';
import qrcode from 'qrcode';
import User from '../models/User.model';
import Driver from '../models/Driver.model';
import generateToken from '../utils/generateToken';

// @desc    Register a new public user
// @route   POST /api/auth/register-public
// @access  Public
export const registerPublicUser = asyncHandler(async (req: Request, res: Response) => {
    const { name, email, phone, password } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
        res.status(400);
        throw new Error('User with this email already exists');
    }
    const driverExists = await Driver.findOne({ email });
     if (driverExists) {
        res.status(400);
        throw new Error('User with this email already exists');
    }

    const user = await User.create({ name, email, phone, password, role: 'Public' });

    if (user) {
        res.status(201).json({ message: 'User registered successfully' });
    } else {
        res.status(400);
        throw new Error('Invalid user data');
    }
});

// @desc    Register a new driver
// @route   POST /api/auth/register-driver
// @access  Public
export const registerDriver = asyncHandler(async (req: Request, res: Response) => {
    const { email, password, ...driverData } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
        res.status(400);
        throw new Error('User with this email already exists');
    }
    const driverExists = await Driver.findOne({ email });
     if (driverExists) {
        res.status(400);
        throw new Error('User with this email already exists');
    }
    
    const files = req.files as { [fieldname: string]: { path: string }[] };
    const getPath = (fieldName: string) => files[fieldName]?.[0].path.replace(/\\/g, '/').replace('src/', '');

    const newDriverData = {
        ...driverData,
        email,
        password,
        role: 'Driver',
        idProof: { ...driverData['idProof'], fileUrl: getPath('idProofFile')},
        drivingLicense: { ...driverData['drivingLicense'], fileUrl: getPath('drivingLicenseFile')},
        vehicle: { ...driverData['vehicle'], rcUrl: getPath('rcFile'), pucUrl: getPath('pucFile'), insuranceUrl: getPath('insuranceFile') },
        photographUrl: getPath('photograph'),
        policeVerificationUrl: getPath('policeVerificationFile'),
        languages: req.body.languages.split(',').filter(Boolean),
    };
    
    const driver = new Driver(newDriverData);
    await driver.save();
    
    // Generate QR code and save it
    const qrCodeData = await qrcode.toDataURL(driver._id.toString());
    const qrCodePath = `/uploads/qrcodes/${driver._id}.png`;
    // In a real app, save the file properly. Here we simulate by storing the data URL or path.
    // For simplicity, let's just use the api.qrserver.com URL as before, but with the new ID
    driver.qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${driver._id.toString()}`;
    await driver.save();


    if (driver) {
        res.status(201).json({ message: 'Driver registration submitted successfully' });
    } else {
        res.status(400);
        throw new Error('Invalid driver data');
    }
});

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
export const loginUser = asyncHandler(async (req: Request, res: Response) => {
    const { email, password, role } = req.body;
    
    let user: any = null;

    if (role === 'Driver') {
        user = await Driver.findOne({ email });
    } else {
        user = await User.findOne({ email, role });
    }

    if (user && (await user.matchPassword(password))) {
        res.json({
            token: generateToken(user._id.toString()),
            user: user.toJSON(),
        });
    } else {
        res.status(401);
        throw new Error('Invalid email, password, or role');
    }
});


// @desc    Get user profile
// @route   GET /api/auth/me
// @access  Private
export const getMe = asyncHandler(async (req: any, res: Response) => {
    res.json(req.user);
});
