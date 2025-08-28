
import React, { useEffect } from 'react';

declare const Html5Qrcode: any;

interface QrScannerProps {
    onScanSuccess: (decodedText: string) => void;
    onScanFailure: (error: string) => void;
}

const qrCodeRegionId = "qr-code-reader";

const QrScanner: React.FC<QrScannerProps> = ({ onScanSuccess, onScanFailure }) => {
    useEffect(() => {
        let html5QrCode: any;
        
        const startScanner = async () => {
            if (!document.getElementById(qrCodeRegionId)) {
                console.error("QR Code reader element not found");
                return;
            }

            html5QrCode = new Html5Qrcode(qrCodeRegionId);

            try {
                const cameras = await Html5Qrcode.getCameras();
                if (cameras && cameras.length) {
                    const cameraId = cameras[0].id; // Use the first camera
                    await html5QrCode.start(
                        cameraId,
                        {
                            fps: 10,
                            qrbox: { width: 250, height: 250 }
                        },
                        (decodedText: string, decodedResult: any) => {
                             onScanSuccess(decodedText);
                        },
                        (errorMessage: string) => {
                            // parse error, ignore it.
                        }
                    );
                } else {
                    onScanFailure("No cameras found on this device.");
                }
            } catch (err: any) {
                onScanFailure(err?.message || "Failed to start QR scanner.");
            }
        };

        startScanner();

        return () => {
            if (html5QrCode && html5QrCode.isScanning) {
                html5QrCode.stop().catch((err: any) => {
                    console.error("Failed to stop the scanner.", err);
                });
            }
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return <div id={qrCodeRegionId} className="w-full max-w-md mx-auto border-2 border-dashed border-gray-400 rounded-lg"></div>;
};

export default QrScanner;
