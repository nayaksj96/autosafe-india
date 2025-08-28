import asyncHandler from 'express-async-handler';
import { Request, Response } from 'express';
import Driver from '../models/Driver.model';

// @desc    Get all drivers
// @route   GET /api/drivers
// @access  Private/Admin
export const getAllDrivers = asyncHandler(async (req: Request, res: Response) => {
    const drivers = await Driver.find({});
    res.json(drivers);
});

// @desc    Get driver by ID
// @route   GET /api/drivers/:id
// @access  Public
export const getDriverById = asyncHandler(async (req: Request, res: Response) => {
    const driver = await Driver.findById(req.params.id);
    if (driver) {
        res.json(driver);
    } else {
        res.status(404);
        throw new Error('Driver not found');
    }
});

// @desc    Update a driver
// @route   PUT /api/drivers/:id
// @access  Private/Admin
export const updateDriver = asyncHandler(async (req: Request, res: Response) => {
    const driver = await Driver.findById(req.params.id);

    if (driver) {
        // Only allow certain fields to be updated by admin, e.g., isVerified
        driver.isVerified = req.body.isVerified ?? driver.isVerified;
        // Add any other fields admin can update
        
        const updatedDriver = await driver.save();
        res.json(updatedDriver);
    } else {
        res.status(404);
        throw new Error('Driver not found');
    }
});

// @desc    Delete a driver
// @route   DELETE /api/drivers/:id
// @access  Private/Admin
export const deleteDriver = asyncHandler(async (req: Request, res: Response) => {
    const driver = await Driver.findById(req.params.id);

    if (driver) {
        await driver.deleteOne();
        res.json({ message: 'Driver removed' });
    } else {
        res.status(404);
        throw new Error('Driver not found');
    }
});
